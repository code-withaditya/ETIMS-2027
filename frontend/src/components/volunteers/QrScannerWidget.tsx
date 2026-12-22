'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '@/services/apiClient';
import { CmsService } from '@/services/cms.service';
import { DEFAULT_REGISTRATION_FORM_CONFIG, mergeRegistrationFormConfig } from '@/data/registrationFormData';
import {
  Camera, Upload, Search, X, RefreshCw, Flashlight,
  CheckCircle2, AlertTriangle, XCircle, UtensilsCrossed, QrCode
} from 'lucide-react';

interface ScanResult {
  kind: 'valid' | 'duplicate' | 'error';
  title: string;
  message: string;
  participantName?: string;
  registrationId?: string;
  category?: string;
  institution?: string;
  checkedInAt?: string;
}

export function QrScannerWidget({
  idPrefix = 'vol-qr',
  onCheckedIn,
}: {
  idPrefix?: string;
  onCheckedIn?: () => void;
}) {
  const [manualCode, setManualCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanMode, setScanMode] = useState<'gate' | 'meal'>('gate');
  const [mealQrEnabled, setMealQrEnabled] = useState(false);
  const [mealSlots, setMealSlots] = useState<string[]>(DEFAULT_REGISTRATION_FORM_CONFIG.meal.mealSlots);
  const [mealSlot, setMealSlot] = useState<string>(DEFAULT_REGISTRATION_FORM_CONFIG.meal.mealSlots[0] || 'Day 1 Lunch');

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.registration_form_config) {
          const cfg = mergeRegistrationFormConfig(settings.registration_form_config);
          setMealQrEnabled(cfg.meal.mealQrEnabled);
          if (cfg.meal.mealSlots.length > 0) {
            setMealSlots(cfg.meal.mealSlots);
            setMealSlot(cfg.meal.mealSlots[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [activeCamIdx, setActiveCamIdx] = useState(0);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanLockRef = useRef(false);
  const readerId = `${idPrefix}-reader`;

  const stopCamera = async () => {
    try {
      if (scannerRef.current && scannerRef.current.isScanning) {
        await scannerRef.current.stop();
      }
      scannerRef.current?.clear();
    } catch {
      // ignore cleanup errors
    } finally {
      scannerRef.current = null;
      setCameraOpen(false);
      setTorchOn(false);
      setTorchSupported(false);
    }
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const submitPassPayload = async (rawPayload: string) => {
    const val = rawPayload.trim();
    if (!val || scanLockRef.current) return;
    scanLockRef.current = true;
    setSubmitting(true);
    setScanResult(null);
    try {
      if (scanMode === 'meal') {
        const resp = await api.post<{ success: boolean; status: string; message: string; participant?: any }>(
          '/checkin/meal-scan',
          { rawPayload: val, mealSlot }
        );
        const isDup = resp.status === 'DUPLICATE';
        const isOk = resp.success && resp.status === 'SERVED';
        setScanResult({
          kind: isOk ? 'valid' : isDup ? 'duplicate' : 'error',
          title: isOk ? `MEAL SERVED (${mealSlot})` : isDup ? 'MEAL ALREADY CLAIMED' : 'MEAL QR INVALID / DISABLED',
          message: resp.message,
          participantName: resp.participant?.name || 'Registered Participant',
          registrationId: resp.participant?.delegateId || val,
          category: resp.participant?.mealPreference || 'Meal Pass',
          institution: mealSlot,
          checkedInAt: resp.participant?.servedAt,
        });
        onCheckedIn?.();
      } else {
        const resp = await api.post<{ success: boolean; status: string; message: string; delegate?: any }>(
          '/checkin/scan',
          { rawPayload: val }
        );
        if (resp.success) {
          const isDup = resp.status === 'DUPLICATE';
          setScanResult({
            kind: isDup ? 'duplicate' : 'valid',
            title: isDup ? 'ALREADY CHECKED IN' : 'VALID & CHECKED IN',
            message: resp.message,
            participantName: resp.delegate?.name || 'Registered Participant',
            registrationId: resp.delegate?.registrationId || val,
            category: resp.delegate?.category || 'Participant',
            institution: resp.delegate?.institution || 'NSIT Bihta',
            checkedInAt: resp.delegate?.checkedInAt,
          });
          onCheckedIn?.();
        } else {
          setScanResult({
            kind: 'error',
            title: 'INVALID / NOT PAID',
            message: resp.message || 'Pass verification failed or payment is not verified.',
          });
        }
      }
    } catch (err: any) {
      setScanResult({
        kind: 'error',
        title: 'CHECK-IN FAILED',
        message: err?.message || 'Permission denied or server error.',
      });
    } finally {
      scanLockRef.current = false;
      setSubmitting(false);
    }
  };

  const formatCameraError = (err: any): string => {
    if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost') {
      return 'Camera access requires HTTPS. Please open the site over HTTPS or use the "Upload QR Photo" / "Enter code manually" options below.';
    }
    const name = String(err?.name || err?.message || '');
    if (/NotAllowedError|Permission/i.test(name)) {
      return 'Camera permission denied. Chrome (Android): tap the lock/settings icon in the address bar → Permissions → Camera → Allow. iOS Safari: Settings → Safari → Camera → Allow. Or upload a QR photo below.';
    }
    if (/NotFoundError|DevicesNotFound/i.test(name)) {
      return 'No camera was detected on this device. Use "Upload QR Photo" or enter the pass code manually below.';
    }
    if (/NotReadableError|TrackStartError/i.test(name)) {
      return 'Camera is currently in use by another application. Close the other app and try again, or upload a QR photo below.';
    }
    return `Could not start camera (${err?.message || 'unknown error'}). Use "Upload QR Photo" or enter the code manually below.`;
  };

  const checkTorchSupport = () => {
    try {
      const video = document.querySelector(`#${readerId} video`) as HTMLVideoElement | null;
      const track = (video?.srcObject as MediaStream | null)?.getVideoTracks?.()[0];
      const caps = track?.getCapabilities?.() as any;
      setTorchSupported(Boolean(caps?.torch));
    } catch {
      setTorchSupported(false);
    }
  };

  const startWithSource = async (source: string | MediaTrackConstraints) => {
    const qr = new Html5Qrcode(readerId);
    scannerRef.current = qr;
    await qr.start(
      source,
      { fps: 10, qrbox: { width: 240, height: 240 } },
      async (decodedText) => {
        setManualCode(decodedText);
        await stopCamera();
        await submitPassPayload(decodedText);
      },
      () => {}
    );
    checkTorchSupport();
  };

  const handleStartCamera = async (preferredDeviceId?: string) => {
    setCameraError(null);
    if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost') {
      setCameraError(formatCameraError({ name: 'InsecureContext' }));
      return;
    }

    await stopCamera();
    setCameraOpen(true);

    // Wait a tick for #readerId div to mount
    await new Promise((r) => setTimeout(r, 60));

    let availableCams: { id: string; label: string }[] = [];
    try {
      const list = await Html5Qrcode.getCameras();
      availableCams = list.map((c) => ({ id: c.id, label: c.label || 'Camera' }));
      setCameras(availableCams);
    } catch {
      availableCams = [];
    }

    const attempts: Array<string | MediaTrackConstraints> = preferredDeviceId
      ? [preferredDeviceId]
      : [
          { facingMode: { exact: 'environment' } },
          { facingMode: { ideal: 'environment' } },
          ...(availableCams.length > 0 ? [availableCams[availableCams.length - 1].id] : []),
          ...(availableCams.length > 1 ? [availableCams[0].id] : []),
        ];

    let lastErr: any = null;
    for (const src of attempts) {
      try {
        await startWithSource(src);
        return;
      } catch (err) {
        lastErr = err;
        try {
          if (scannerRef.current?.isScanning) await scannerRef.current.stop();
          scannerRef.current?.clear();
        } catch {
          // ignore
        }
      }
    }

    setCameraOpen(false);
    setCameraError(formatCameraError(lastErr));
  };

  const handleSwitchCamera = async () => {
    if (cameras.length < 2) return;
    const nextIdx = (activeCamIdx + 1) % cameras.length;
    setActiveCamIdx(nextIdx);
    await handleStartCamera(cameras[nextIdx].id);
  };

  const handleToggleTorch = async () => {
    try {
      const video = document.querySelector(`#${readerId} video`) as HTMLVideoElement | null;
      const track = (video?.srcObject as MediaStream | null)?.getVideoTracks?.()[0];
      if (!track) return;
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next } as any] });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const handleScanImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCameraError(null);
    setSubmitting(true);
    try {
      const fileScanner = new Html5Qrcode(`${idPrefix}-file-tmp`);
      const decoded = await fileScanner.scanFile(file, true);
      fileScanner.clear();
      setManualCode(decoded);
      await submitPassPayload(decoded);
    } catch {
      setSubmitting(false);
      setScanResult({
        kind: 'error',
        title: 'QR NOT DETECTED',
        message: 'Could not read a valid QR code from that image. Try a clearer photo or enter the pass code manually.',
      });
    }
  };

  return (
    <div>
      {mealQrEnabled && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', marginBottom: '0.9rem', padding: '0.7rem 0.9rem', borderRadius: '10px', backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              onClick={() => { setScanMode('gate'); setScanResult(null); }}
              className={scanMode === 'gate' ? 'btn-primary' : 'btn-secondary'}
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.8rem' }}
            >
              <QrCode size={14} /> Gate Entry Pass
            </button>
            <button
              type="button"
              onClick={() => { setScanMode('meal'); setScanResult(null); }}
              className={scanMode === 'meal' ? 'btn-primary' : 'btn-secondary'}
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.8rem', backgroundColor: scanMode === 'meal' ? '#0F766E' : undefined, borderColor: scanMode === 'meal' ? '#0F766E' : undefined }}
            >
              <UtensilsCrossed size={14} /> Meal QR Mode
            </button>
          </div>
          {scanMode === 'meal' && (
            <select
              value={mealSlot}
              onChange={(e) => setMealSlot(e.target.value)}
              className="form-control-custom"
              style={{ width: 'auto', minWidth: '175px', padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
            >
              {mealSlots.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Manual Code Form + Action Buttons */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPassPayload(manualCode);
        }}
        style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}
      >
        <input
          type="text"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          placeholder="Scan QR or enter pass code (e.g. REG-ETIMS27-...)"
          className="form-control-custom"
          style={{ flex: 1, minWidth: '240px', fontWeight: 600, fontFamily: 'var(--font-mono)' }}
          required
        />
        <button
          type="submit"
          disabled={submitting || !manualCode.trim()}
          className="btn-primary"
          style={{ padding: '0.7rem 1.5rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
        >
          <Search size={16} />
          <span>{submitting ? 'Verifying…' : 'Verify & Check-In'}</span>
        </button>

        {!cameraOpen ? (
          <button
            type="button"
            onClick={() => handleStartCamera()}
            className="btn-secondary"
            style={{ padding: '0.7rem 1.25rem', fontWeight: 700 }}
          >
            <Camera size={16} />
            <span>Start Camera Scan</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="btn-secondary"
            style={{ padding: '0.7rem 1.25rem', fontWeight: 700, color: 'var(--red-600)' }}
          >
            <X size={16} />
            <span>Close Camera</span>
          </button>
        )}

        <label
          className="btn-secondary"
          style={{ padding: '0.7rem 1.25rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}
        >
          <Upload size={16} />
          <span>Upload QR Photo</span>
          <input type="file" accept="image/*" onChange={handleScanImageFile} style={{ display: 'none' }} />
        </label>
      </form>

      {/* Hidden scratch node for file scanning */}
      <div id={`${idPrefix}-file-tmp`} style={{ display: 'none' }} />

      {/* Camera Error Banner */}
      {cameraError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-700)', border: '1px solid #FECACA', padding: '0.9rem 1rem', borderRadius: '12px', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.5 }}>
          <strong>Camera Unavailable:</strong> {cameraError}
        </div>
      )}

      {/* Live Camera Viewport */}
      {cameraOpen && (
        <div style={{ maxWidth: '420px', margin: '0.75rem auto 1.25rem auto', backgroundColor: '#0F172A', padding: '0.85rem', borderRadius: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ color: '#E2E8F0', fontSize: '0.75rem', fontWeight: 700 }}>Point camera at Participant QR Pass</span>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {cameras.length > 1 && (
                <button type="button" onClick={handleSwitchCamera} className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }}>
                  <RefreshCw size={12} /> Switch
                </button>
              )}
              {torchSupported && (
                <button type="button" onClick={handleToggleTorch} className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }}>
                  <Flashlight size={12} /> {torchOn ? 'Torch Off' : 'Torch On'}
                </button>
              )}
            </div>
          </div>
          <div id={readerId} style={{ width: '100%', borderRadius: '10px', overflow: 'hidden' }} />
        </div>
      )}

      {/* Scan Result Card */}
      {scanResult && (
        <div
          style={{
            marginTop: '1rem',
            background: scanResult.kind === 'error' ? 'rgba(239,68,68,0.08)' : 'var(--surface-alt)',
            border: `2px solid ${scanResult.kind === 'valid' ? '#10B981' : scanResult.kind === 'duplicate' ? '#F59E0B' : '#EF4444'}`,
            borderRadius: '12px',
            padding: '1.25rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontWeight: 800,
              fontSize: '1rem',
              marginBottom: '0.5rem',
              color: scanResult.kind === 'valid' ? '#059669' : scanResult.kind === 'duplicate' ? '#D97706' : '#DC2626',
            }}
          >
            {scanResult.kind === 'valid' && <CheckCircle2 size={18} />}
            {scanResult.kind === 'duplicate' && <AlertTriangle size={18} />}
            {scanResult.kind === 'error' && <XCircle size={18} />}
            <span>{scanResult.title}</span>
          </div>

          {scanResult.kind !== 'error' ? (
            <div style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.6 }}>
              <div><strong>Participant Name:</strong> {scanResult.participantName}</div>
              <div><strong>Category:</strong> {scanResult.category} • <strong>Payment:</strong> Verified</div>
              <div><strong>Pass ID:</strong> <code style={{ fontFamily: 'var(--font-mono)' }}>{scanResult.registrationId}</code></div>
              <div><strong>Institution:</strong> {scanResult.institution}</div>
              {scanResult.checkedInAt && <div><strong>Checked-In At:</strong> {new Date(scanResult.checkedInAt).toLocaleString('en-IN')}</div>}
              <div style={{ marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--muted)' }}>{scanResult.message}</div>
            </div>
          ) : (
            <div style={{ fontSize: '0.875rem', color: '#DC2626' }}>{scanResult.message}</div>
          )}
        </div>
      )}
    </div>
  );
}
