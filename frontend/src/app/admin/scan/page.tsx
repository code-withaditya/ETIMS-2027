'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { CheckinService, ScanCheckinResult } from '@/services/checkin.service';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import {
  QrCode, Camera, Upload, CheckCircle2, AlertTriangle,
  XCircle, RotateCcw, Volume2, VolumeX, Smartphone, Users
} from 'lucide-react';

export default function AdminScanPage() {
  const { session } = useAdminAuth();

  const [activeTab, setActiveTab] = useState<'camera' | 'manual' | 'file'>('camera');
  const [manualInput, setManualInput] = useState('');
  const [lastScanResult, setLastScanResult] = useState<ScanCheckinResult | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Undo countdown
  const [undoCountdown, setUndoCountdown] = useState<number>(0);
  const undoIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stats & recent DB check-in logs
  const [stats, setStats] = useState({ totalRegistered: 0, totalPaid: 0, checkedInCount: 0 });
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'etims-qr-reader';

  const refreshStats = () => {
    CheckinService.fetchStatsRemote()
      .then((remote) => {
        setStats({
          totalRegistered: remote.totalRegistered,
          totalPaid: remote.totalPaid,
          checkedInCount: remote.checkedInCount,
        });
        if (remote.recentLogs) setRecentLogs(remote.recentLogs);
      })
      .catch(() => {
        setStats(CheckinService.getStats());
      });
  };

  useEffect(() => {
    refreshStats();
  }, [lastScanResult]);

  // Audio effects
  const playFeedbackSound = (type: 'GREEN' | 'AMBER' | 'RED') => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'GREEN') {
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'AMBER') {
        osc.frequency.setValueAtTime(500, ctx.currentTime);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        osc.frequency.setValueAtTime(250, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch {}

    // Vibration on mobile
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      if (type === 'GREEN') navigator.vibrate(100);
      else if (type === 'AMBER') navigator.vibrate([100, 50, 100]);
      else navigator.vibrate([200, 100, 200]);
    }
  };

  const handleProcessCode = async (code: string) => {
    const actor = session?.name || 'Volunteer Staff';
    const result = await CheckinService.processScanRemote(code, actor);
    setLastScanResult(result);
    playFeedbackSound(result.status);
    refreshStats();

    if (result.status === 'GREEN') {
      // Start 60s undo timer
      setUndoCountdown(60);
      if (undoIntervalRef.current) clearInterval(undoIntervalRef.current);
      undoIntervalRef.current = setInterval(() => {
        setUndoCountdown(prev => {
          if (prev <= 1) {
            clearInterval(undoIntervalRef.current!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleUndo = async () => {
    if (!lastScanResult?.registration) return;
    const actor = session?.name || 'Volunteer Staff';
    const success = await CheckinService.undoCheckinRemote(lastScanResult.registration.id, actor);
    if (success) {
      setLastScanResult(null);
      setUndoCountdown(0);
      if (undoIntervalRef.current) clearInterval(undoIntervalRef.current);
      refreshStats();
    }
  };

  // Camera start / stop
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
      }
      setIsScanning(true);
      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        decodedText => {
          handleProcessCode(decodedText);
        },
        () => {}
      );
    } catch (err: any) {
      setIsScanning(false);
      setCameraError(err?.message || 'Unable to access device camera. Please check browser permissions or use Manual Entry.');
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        setIsScanning(false);
      } catch {}
    }
  };

  useEffect(() => {
    if (activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [activeTab]);

  const handleFileScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const html5QrCode = new Html5Qrcode('file-scanner-temp');
      const text = await html5QrCode.scanFile(file, true);
      handleProcessCode(text);
    } catch {
      alert('No valid QR pass detected in uploaded image.');
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      
      {/* Title & Live Counter Bar */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Delegate Check-In Scanner
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
            Staff Scanner: {session?.name} ({session?.role})
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled(!soundEnabled)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            padding: '0.35rem 0.65rem',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            fontSize: '0.75rem',
            color: soundEnabled ? 'var(--blue-600)' : 'var(--muted)',
            cursor: 'pointer'
          }}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          <span>Audio: {soundEnabled ? 'ON' : 'MUTED'}</span>
        </button>
      </div>

      {/* Live Counter Tile */}
      <div
        className="card-dark mb-4"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          textAlign: 'center'
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>Checked In</span>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: '#34D399' }}>
            {stats.checkedInCount}
          </div>
        </div>

        <div style={{ width: '1px', height: '36px', backgroundColor: 'rgba(255, 255, 255, 0.15)' }} />

        <div>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>Total Paid Passes</span>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: '#FFFFFF' }}>
            {stats.totalPaid}
          </div>
        </div>

        <div style={{ width: '1px', height: '36px', backgroundColor: 'rgba(255, 255, 255, 0.15)' }} />

        <div>
          <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase' }}>Total Profiles</span>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: 'var(--amber-500)' }}>
            {stats.totalRegistered}
          </div>
        </div>
      </div>

      {/* Scanner Mode Switcher (Camera | Manual | Image) */}
      <div style={{ display: 'flex', backgroundColor: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', padding: '0.25rem', marginBottom: '1.5rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('camera')}
          style={{
            flex: 1,
            padding: '0.5rem',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: activeTab === 'camera' ? 'var(--surface)' : 'transparent',
            color: activeTab === 'camera' ? 'var(--blue-600)' : 'var(--muted)',
            fontWeight: 700,
            fontSize: '0.8125rem',
            cursor: 'pointer'
          }}
        >
          <Camera size={14} style={{ display: 'inline', marginRight: '0.35rem' }} />
          Camera Stream
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('manual')}
          style={{
            flex: 1,
            padding: '0.5rem',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: activeTab === 'manual' ? 'var(--surface)' : 'transparent',
            color: activeTab === 'manual' ? 'var(--blue-600)' : 'var(--muted)',
            fontWeight: 700,
            fontSize: '0.8125rem',
            cursor: 'pointer'
          }}
        >
          Manual Pass ID
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('file')}
          style={{
            flex: 1,
            padding: '0.5rem',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: activeTab === 'file' ? 'var(--surface)' : 'transparent',
            color: activeTab === 'file' ? 'var(--blue-600)' : 'var(--muted)',
            fontWeight: 700,
            fontSize: '0.8125rem',
            cursor: 'pointer'
          }}
        >
          <Upload size={14} style={{ display: 'inline', marginRight: '0.35rem' }} />
          Scan Image
        </button>
      </div>

      {/* Scanner View Area */}
      <div className="card-academic mb-4" style={{ padding: '1.5rem', textAlign: 'center' }}>
        {activeTab === 'camera' && (
          <div>
            {cameraError ? (
              <div style={{ padding: '2rem 1rem', color: 'var(--amber-700)', backgroundColor: 'var(--amber-50)', borderRadius: 'var(--radius-md)' }}>
                <AlertTriangle size={32} style={{ margin: '0 auto 0.75rem auto' }} />
                <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Camera Permission Blocked or Unavailable</div>
                <p style={{ fontSize: '0.8125rem', margin: '0 0 1rem 0' }}>{cameraError}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('manual')}
                  className="btn-primary"
                  style={{ fontSize: '0.8125rem', padding: '0.45rem 1rem' }}
                >
                  Use Manual Entry Instead
                </button>
              </div>
            ) : (
              <div>
                <div
                  id={scannerContainerId}
                  style={{
                    width: '100%',
                    maxWidth: '380px',
                    margin: '0 auto',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '2px solid var(--border)'
                  }}
                />
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.75rem' }}>
                  Point camera at delegate QR pass to scan automatically.
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'manual' && (
          <form
            onSubmit={e => {
              e.preventDefault();
              if (manualInput.trim()) handleProcessCode(manualInput.trim());
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem 0' }}
          >
            <div>
              <label className="form-label">Registration Pass ID or Full QR String</label>
              <input
                type="text"
                required
                placeholder="e.g. REG-ETIMS27-8492 or full QR code"
                value={manualInput}
                onChange={e => setManualInput(e.target.value)}
                className="form-control-custom"
                style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '1rem' }}
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              style={{ padding: '0.75rem' }}
            >
              Verify & Check In
            </button>
          </form>
        )}

        {activeTab === 'file' && (
          <div style={{ padding: '2rem 1rem' }}>
            <div id="file-scanner-temp" style={{ display: 'none' }} />
            <input
              type="file"
              accept="image/*"
              onChange={handleFileScan}
              style={{ display: 'none' }}
              id="qr-file-input"
            />
            <label
              htmlFor="qr-file-input"
              className="btn-secondary"
              style={{ cursor: 'pointer', padding: '0.75rem 1.5rem', display: 'inline-flex' }}
            >
              <Upload size={16} />
              <span>Select QR Image File</span>
            </label>
          </div>
        )}
      </div>

      {/* Result Card: Large High-Contrast Display (GREEN / AMBER / RED) */}
      {lastScanResult && (
        <div
          className="card-academic mb-4"
          style={{
            padding: '2rem',
            border: `3px solid ${
              lastScanResult.status === 'GREEN'
                ? 'var(--green-600)'
                : lastScanResult.status === 'AMBER'
                ? 'var(--amber-500)'
                : 'var(--red-600)'
            }`,
            backgroundColor:
              lastScanResult.status === 'GREEN'
                ? 'var(--green-50)'
                : lastScanResult.status === 'AMBER'
                ? 'var(--amber-50)'
                : 'var(--red-50)',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            {lastScanResult.status === 'GREEN' && (
              <CheckCircle2 size={32} style={{ color: 'var(--green-600)', flexShrink: 0 }} />
            )}
            {lastScanResult.status === 'AMBER' && (
              <AlertTriangle size={32} style={{ color: 'var(--amber-600)', flexShrink: 0 }} />
            )}
            {lastScanResult.status === 'RED' && (
              <XCircle size={32} style={{ color: 'var(--red-600)', flexShrink: 0 }} />
            )}

            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color:
                    lastScanResult.status === 'GREEN'
                      ? 'var(--green-800)'
                      : lastScanResult.status === 'AMBER'
                      ? '#92400E'
                      : 'var(--red-800)'
                }}
              >
                {lastScanResult.status === 'GREEN'
                  ? 'CHECK-IN CONFIRMED'
                  : lastScanResult.status === 'AMBER'
                  ? 'ALREADY CHECKED IN'
                  : 'CHECK-IN FAILED'}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.2rem 0 0 0' }}>
                {lastScanResult.message}
              </h3>
            </div>
          </div>

          {lastScanResult.registration && (
            <div style={{ backgroundColor: '#FFFFFF', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div><strong>Delegate:</strong> {lastScanResult.registration.delegateName}</div>
              <div><strong>Category:</strong> {lastScanResult.registration.categoryLabel}</div>
              <div><strong>Institution:</strong> {lastScanResult.registration.institution}</div>
              <div><strong>Pass ID:</strong> <code>{lastScanResult.registration.id}</code></div>
              {lastScanResult.checkedInTimeFormatted && (
                <div style={{ color: 'var(--green-700)', fontWeight: 700 }}>
                  Time: {lastScanResult.checkedInTimeFormatted}
                </div>
              )}
            </div>
          )}

          {/* 60s Undo Option */}
          {lastScanResult.status === 'GREEN' && undoCountdown > 0 && (
            <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                Mistake? Undo available for {undoCountdown}s
              </span>
              <button
                type="button"
                onClick={handleUndo}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--red-600)',
                  cursor: 'pointer'
                }}
              >
                <RotateCcw size={13} />
                <span>Undo Check-in</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Recent PostgreSQL Check-In Logs */}
      {recentLogs.length > 0 && (
        <div className="card-academic" style={{ marginTop: '2rem', padding: '1.5rem', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
            Recent Gate Check-In Logs ({recentLogs.length})
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.8125rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.5rem' }}>Time</th>
                <th style={{ padding: '0.5rem' }}>Pass ID</th>
                <th style={{ padding: '0.5rem' }}>Delegate</th>
                <th style={{ padding: '0.5rem' }}>Status</th>
                <th style={{ padding: '0.5rem' }}>Scanned By</th>
              </tr>
            </thead>
            <tbody>
              {recentLogs.slice(0, 15).map((log: any) => (
                <tr key={log.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.55rem 0.5rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                    {new Date(log.scanned_at).toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem', fontFamily: 'monospace', fontWeight: 700 }}>{log.registration_id}</td>
                  <td style={{ padding: '0.55rem 0.5rem' }}>{log.delegate_name || '—'}</td>
                  <td style={{ padding: '0.55rem 0.5rem' }}>
                    <span className={log.status === 'SUCCESS' ? 'badge-pill badge-green' : log.status === 'DUPLICATE' ? 'badge-pill badge-amber' : 'badge-pill'} style={{ margin: 0, fontSize: '0.68rem' }}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.55rem 0.5rem', color: 'var(--muted)' }}>{log.scanned_by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <MealQrScannerCard />

    </div>
  );
}

function MealQrScannerCard() {
  const [mealQrEnabled, setMealQrEnabled] = React.useState(false);
  const [mealSlots, setMealSlots] = React.useState<string[]>(['Day 1 Lunch', 'Day 1 High Tea', 'Day 2 Lunch', 'Day 2 High Tea']);
  const [selectedSlot, setSelectedSlot] = React.useState('Day 1 Lunch');
  const [mealCode, setMealCode] = React.useState('');
  const [mealLogs, setMealLogs] = React.useState<any[]>([]);
  const [mealSummary, setMealSummary] = React.useState<any[]>([]);
  const [mealResult, setMealResult] = React.useState<{ status: 'GREEN' | 'AMBER' | 'RED'; message: string; participant?: any } | null>(null);
  const [scanning, setScanning] = React.useState(false);

  const loadMealState = React.useCallback(async () => {
    const data = await CheckinService.fetchMealConfigRemote();
    setMealQrEnabled(data.mealQrEnabled);
    if (data.mealSlots.length > 0) {
      setMealSlots(data.mealSlots);
      setSelectedSlot((prev) => (data.mealSlots.includes(prev) ? prev : data.mealSlots[0]));
    }
    setMealSummary(data.summary || []);
    setMealLogs(data.recentLogs || []);
  }, []);

  React.useEffect(() => {
    loadMealState();
  }, [loadMealState]);

  const handleMealScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealCode.trim() || scanning) return;
    setScanning(true);
    const res = await CheckinService.processMealScanRemote(mealCode.trim(), selectedSlot);
    setMealResult(res);
    setScanning(false);
    setMealCode('');
    loadMealState();
  };

  if (!mealQrEnabled) {
    return (
      <div className="card-academic" style={{ marginTop: '1.5rem', padding: '1.25rem 1.5rem', fontSize: '0.84rem', color: 'var(--muted)' }}>
        <strong style={{ color: 'var(--navy-900)' }}>Meal Pass QR Scanner:</strong> Currently disabled by Admin/Faculty. Enable it anytime in <code>Registration &amp; Meal CMS</code>.
      </div>
    );
  }

  return (
    <div className="card-academic" style={{ marginTop: '2rem', padding: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F766E', margin: 0 }}>
            Meal Pass QR Scanner (Active)
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
            Scan or enter Participant ID / Meal QR to prevent duplicate meal claims
          </span>
        </div>
        <select
          value={selectedSlot}
          onChange={(e) => setSelectedSlot(e.target.value)}
          className="form-control-custom"
          style={{ width: 'auto', minWidth: '180px' }}
        >
          {mealSlots.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>
      </div>

      <form onSubmit={handleMealScan} style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <input
          type="text"
          value={mealCode}
          onChange={(e) => setMealCode(e.target.value)}
          placeholder="Paste ETIMS27|MEAL|... or Participant Code"
          className="form-control-custom"
          style={{ flex: 1, minWidth: '220px', fontFamily: 'var(--font-mono)' }}
          required
        />
        <button
          type="submit"
          disabled={scanning || !mealCode.trim()}
          className="btn-primary"
          style={{ backgroundColor: '#0F766E', borderColor: '#0F766E' }}
        >
          {scanning ? 'Checking...' : 'Verify Meal QR'}
        </button>
      </form>

      {mealResult && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '10px',
            marginBottom: '1rem',
            border: `2px solid ${mealResult.status === 'GREEN' ? '#10B981' : mealResult.status === 'AMBER' ? '#F59E0B' : '#EF4444'}`,
            backgroundColor: mealResult.status === 'GREEN' ? '#ECFDF5' : mealResult.status === 'AMBER' ? '#FFFBEB' : '#FEF2F2',
          }}
        >
          <div style={{ fontWeight: 800, color: mealResult.status === 'GREEN' ? '#065F46' : mealResult.status === 'AMBER' ? '#92400E' : '#991B1B' }}>
            {mealResult.message}
          </div>
          {mealResult.participant && (
            <div style={{ fontSize: '0.8rem', marginTop: '0.35rem', color: 'var(--text)' }}>
              <strong>{mealResult.participant.name}</strong> • Menu: {mealResult.participant.mealPreference} • Slot: {mealResult.participant.mealSlot}
            </div>
          )}
        </div>
      )}

      {mealSummary.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          {mealSummary.map((row: any, idx: number) => (
            <span key={idx} className="badge-pill" style={{ margin: 0 }}>
              {row.meal_slot} • {row.meal_preference}: <strong>{row.served_count}</strong>
            </span>
          ))}
        </div>
      )}

      {mealLogs.length > 0 && (
        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          Latest meal scans: {mealLogs.slice(0, 5).map((l: any) => `${l.participant_name} (${l.meal_slot})`).join(' • ')}
        </div>
      )}
    </div>
  );
}
