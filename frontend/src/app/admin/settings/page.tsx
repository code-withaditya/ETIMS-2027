'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { Shield, Key, Trash2, AlertTriangle, CheckCircle2, Lock, Unlock, Users, Award, Plus, Edit2, Check, X, ArrowRight } from 'lucide-react';
import { AuthService } from '@/services/auth.service';
import { SponsorsService, SponsorItem } from '@/components/home/SponsorsSection';
import { CmsService } from '@/services/cms.service';
import { api } from '@/services/apiClient';

export default function AdminSettingsPage() {
  const { session, logout } = useAdminAuth();
  const [resetConfirm, setResetConfirm] = useState('');
  const [resetDone, setResetDone] = useState(false);

  // Registration control states
  const [regOpen, setRegOpen] = useState(true);
  const [maxRegLimit, setMaxRegLimit] = useState(500);
  const [closedMessage, setClosedMessage] = useState('Registrations for ETIMS 2027 have been temporarily suspended by the Admin.');
  const [savedSettings, setSavedSettings] = useState(false);

  // Payment Gateway Mode states (Direct Bank Transfer with QR & Screenshot)
  const [bankName, setBankName] = useState('State Bank of India (NSIT Bihta Conference A/C)');
  const [bankAccNo, setBankAccNo] = useState('39820100012345');
  const [bankIfsc, setBankIfsc] = useState('SBIN0015123');
  const [upiId, setUpiId] = useState('nsit.etims2027@sbi');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [savedPaymentSettings, setSavedPaymentSettings] = useState(false);

  // Sponsors Manager states
  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);
  const [spName, setSpName] = useState('');
  const [spTier, setSpTier] = useState<string>('Gold Sponsor');
  const [spLogo, setSpLogo] = useState('');
  const [spWebsite, setSpWebsite] = useState('');
  const [spOrder, setSpOrder] = useState(1);
  const [spActive, setSpActive] = useState(true);
  const [showOptionalFields, setShowOptionalFields] = useState(false);
  const [editingSpId, setEditingSpId] = useState<string | null>(null);

  // Real TOTP 2FA state
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [totpLoading, setTotpLoading] = useState(true);
  const [totpSetupData, setTotpSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
  const [totpCodeInput, setTotpCodeInput] = useState('');
  const [totpMsg, setTotpMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [totpBusy, setTotpBusy] = useState(false);

  useEffect(() => {
    const storedOpen = localStorage.getItem('etims_reg_open');
    if (storedOpen !== null) setRegOpen(storedOpen === 'true');
    const storedLimit = localStorage.getItem('etims_reg_limit');
    if (storedLimit !== null) setMaxRegLimit(parseInt(storedLimit, 10) || 500);
    const storedMsg = localStorage.getItem('etims_reg_closed_msg');
    if (storedMsg !== null) setClosedMessage(storedMsg);

    const storedBName = localStorage.getItem('etims_bank_name');
    if (storedBName) setBankName(storedBName);
    const storedBAcc = localStorage.getItem('etims_bank_acc');
    if (storedBAcc) setBankAccNo(storedBAcc);
    const storedBIfsc = localStorage.getItem('etims_bank_ifsc');
    if (storedBIfsc) setBankIfsc(storedBIfsc);
    const storedUpi = localStorage.getItem('etims_bank_upi');
    if (storedUpi) setUpiId(storedUpi);
    const storedQr = localStorage.getItem('etims_bank_qr');
    if (storedQr) setQrCodeUrl(storedQr);

    setSponsors(SponsorsService.getAll());

    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings.registration_controls) {
          setRegOpen(settings.registration_controls.isOpen ?? true);
          setMaxRegLimit(Number(settings.registration_controls.maxLimit) || 500);
          if (settings.registration_controls.closedMsg) {
            setClosedMessage(settings.registration_controls.closedMsg);
          }
        }
        if (settings.bank_upi_settings) {
          if (settings.bank_upi_settings.bankName) setBankName(settings.bank_upi_settings.bankName);
          if (settings.bank_upi_settings.bankAccNo) setBankAccNo(settings.bank_upi_settings.bankAccNo);
          if (settings.bank_upi_settings.bankIfsc) setBankIfsc(settings.bank_upi_settings.bankIfsc);
          if (settings.bank_upi_settings.upiId) setUpiId(settings.bank_upi_settings.upiId);
          if (settings.bank_upi_settings.qrCodeUrl !== undefined) setQrCodeUrl(settings.bank_upi_settings.qrCodeUrl || '');
        }
      })
      .catch(() => {});

    SponsorsService.fetchAll()
      .then((list) => setSponsors(list))
      .catch(() => {});

    api.get<{ success: boolean; totpEnabled: boolean }>('/auth/totp/status')
      .then((res) => setTotpEnabled(Boolean(res?.totpEnabled)))
      .catch(() => {})
      .finally(() => setTotpLoading(false));
  }, []);

  const handleSaveRegistrationSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('etims_reg_open', String(regOpen));
    localStorage.setItem('etims_reg_limit', String(maxRegLimit));
    localStorage.setItem('etims_reg_closed_msg', closedMessage);
    try {
      await CmsService.saveSetting('registration_controls', {
        isOpen: regOpen,
        maxLimit: Number(maxRegLimit) || 500,
        closedMsg: closedMessage,
      });
    } catch (err: any) {
      alert(err?.message || 'Failed to save registration controls to server.');
      return;
    }
    setSavedSettings(true);
    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Super Admin',
      'UPDATE_REGISTRATION_CONTROLS',
      `Registration Status: ${regOpen ? 'OPEN' : 'CLOSED'}, Limit: ${maxRegLimit}`
    );
    setTimeout(() => setSavedSettings(false), 3000);
  };

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('etims_gateway_mode', 'bank_transfer');
    localStorage.setItem('etims_bank_name', bankName);
    localStorage.setItem('etims_bank_acc', bankAccNo);
    localStorage.setItem('etims_bank_ifsc', bankIfsc);
    localStorage.setItem('etims_bank_upi', upiId);
    if (qrCodeUrl) {
      localStorage.setItem('etims_bank_qr', qrCodeUrl);
    }
    try {
      await CmsService.saveSetting('bank_upi_settings', {
        gatewayMode: 'bank_transfer',
        bankName,
        bankAccNo,
        bankIfsc,
        upiId,
        qrCodeUrl,
      });
    } catch (err: any) {
      alert(err?.message || 'Failed to save bank/UPI settings to server.');
      return;
    }
    setSavedPaymentSettings(true);
    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Super Admin',
      'UPDATE_PAYMENT_GATEWAY_MODE',
      `Active Payment Gateway Mode: Direct Bank Transfer + QR Code & Screenshot Verification`
    );
    setTimeout(() => setSavedPaymentSettings(false), 3000);
  };

  const handleSaveSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spName.trim()) return;

    try {
      if (editingSpId) {
        await SponsorsService.updateRemote(editingSpId, {
          name: spName.trim(),
          tier: spTier,
          logoUrl: spLogo.trim(),
          websiteUrl: spWebsite.trim() || undefined,
          displayOrder: Number(spOrder) || 1,
          isActive: spActive,
        });
        AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Admin', 'UPDATE_SPONSOR', `Updated sponsor: ${spName}`);
        setEditingSpId(null);
      } else {
        await SponsorsService.createRemote({
          name: spName.trim(),
          tier: spTier,
          logoUrl: spLogo.trim(),
          websiteUrl: spWebsite.trim() || undefined,
          displayOrder: Number(spOrder) || 1,
          isActive: spActive,
        });
        AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Admin', 'ADD_SPONSOR', `Added sponsor: ${spName}`);
      }
      const latest = await SponsorsService.fetchAll();
      setSponsors(latest);
    } catch (err: any) {
      alert(err?.message || 'Failed to save sponsor to server.');
      return;
    }

    setSpName('');
    setSpLogo('');
    setSpWebsite('');
    setSpOrder(sponsors.length + 1);
    setSpActive(true);
  };

  const handleEditSponsor = (sp: SponsorItem) => {
    setEditingSpId(sp.id);
    setSpName(sp.name);
    setSpTier(sp.tier || '');
    setSpLogo(sp.logoUrl || '');
    setSpWebsite(sp.websiteUrl || '');
    setSpOrder(sp.displayOrder);
    setSpActive(sp.isActive);
  };

  const handleToggleSponsor = async (id: string) => {
    const sp = sponsors.find(s => s.id === id);
    if (!sp) return;
    try {
      await SponsorsService.updateRemote(id, { isActive: !sp.isActive });
      setSponsors(await SponsorsService.fetchAll());
      AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Admin', 'TOGGLE_SPONSOR', `Toggled sponsor status: ${sp.name}`);
    } catch (err: any) {
      alert(err?.message || 'Failed to toggle sponsor.');
    }
  };

  const handleDeleteSponsor = async (id: string) => {
    const sp = sponsors.find(s => s.id === id);
    if (confirm(`Are you sure you want to remove sponsor "${sp?.name || id}"?`)) {
      try {
        await SponsorsService.removeRemote(id);
        setSponsors(await SponsorsService.fetchAll());
        AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Admin', 'REMOVE_SPONSOR', `Removed sponsor ID: ${id}`);
      } catch (err: any) {
        alert(err?.message || 'Failed to remove sponsor.');
      }
    }
  };

  const handleResetSessionData = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetConfirm.trim() !== 'RESET ETIMS') {
      alert('Please type "RESET ETIMS" exactly to confirm.');
      return;
    }

    localStorage.clear();
    sessionStorage.clear();
    setResetDone(true);
    AuthService.logAudit('SUPER_ADMIN', session?.name || 'Super Admin', 'FACTORY_RESET_BROWSER', 'Cleared local browser cache and session storage (PostgreSQL preserved).');
    setTimeout(() => {
      logout();
      window.location.href = '/admin/login';
    }, 1500);
  };

  const handleStartTotpSetup = async () => {
    setTotpBusy(true);
    setTotpMsg(null);
    try {
      const res = await api.post<{ success: boolean; secret: string; qrCodeUrl: string }>('/auth/totp/setup', {});
      setTotpSetupData({ secret: res.secret, qrCodeUrl: res.qrCodeUrl });
      setTotpCodeInput('');
    } catch (err: any) {
      setTotpMsg({ kind: 'error', text: err?.message || 'Could not initialize authenticator setup.' });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleVerifyEnableTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCodeInput.trim() || totpBusy) return;
    setTotpBusy(true);
    setTotpMsg(null);
    try {
      await api.post('/auth/totp/enable', { token: totpCodeInput.trim() });
      setTotpEnabled(true);
      setTotpSetupData(null);
      setTotpCodeInput('');
      setTotpMsg({ kind: 'success', text: 'Multi-Factor Authentication (TOTP) is now ACTIVE for your admin login.' });
    } catch (err: any) {
      setTotpMsg({ kind: 'error', text: err?.message || 'Invalid 6-digit authenticator code.' });
    } finally {
      setTotpBusy(false);
    }
  };

  const handleDisableTotp = async () => {
    if (!confirm('Disable Two-Factor Authenticator (TOTP) for your admin account?')) return;
    setTotpBusy(true);
    setTotpMsg(null);
    try {
      await api.post('/auth/totp/disable', {});
      setTotpEnabled(false);
      setTotpSetupData(null);
      setTotpMsg({ kind: 'success', text: 'TOTP Multi-Factor Authentication disabled for your account.' });
    } catch (err: any) {
      setTotpMsg({ kind: 'error', text: err?.message || 'Failed to disable TOTP.' });
    } finally {
      setTotpBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          System Security & Operational Settings
        </h2>
        <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
          Environment configuration, session policies, and Release 2 roadmap
        </span>
      </div>

      {/* Registration Portal Controls (Start/Stop & Limit) */}
      <div className="card-academic mb-4 gateway-controls-card" style={{ padding: '2rem', minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile" style={{ backgroundColor: regOpen ? 'var(--green-50)' : 'var(--red-50)', color: regOpen ? 'var(--green-600)' : 'var(--red-600)', flexShrink: 0 }}>
            {regOpen ? <Unlock size={20} /> : <Lock size={20} />}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Participant Registration Gateway Controls
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Globally open or stop new participant registrations and set seating/capacity limits
            </span>
          </div>
        </div>

        {savedSettings && (
          <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} /> Registration portal settings saved successfully!
          </div>
        )}

        <form onSubmit={handleSaveRegistrationSettings} style={{ minWidth: 0 }}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Portal Gateway Status
            </label>
            <div className="gateway-buttons-row" style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => setRegOpen(true)}
                className="gateway-btn"
                style={{
                  flex: 1,
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 750,
                  fontSize: '0.875rem',
                  border: regOpen ? '2px solid var(--green-600)' : '1px solid var(--border)',
                  backgroundColor: regOpen ? 'var(--green-50)' : 'var(--surface)',
                  color: regOpen ? 'var(--green-800)' : 'var(--muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  minHeight: '48px',
                  whiteSpace: 'nowrap'
                }}
              >
                <Unlock size={16} /> OPEN REGISTRATIONS
              </button>
              <button
                type="button"
                onClick={() => setRegOpen(false)}
                className="gateway-btn"
                style={{
                  flex: 1,
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 750,
                  fontSize: '0.875rem',
                  border: !regOpen ? '2px solid var(--red-600)' : '1px solid var(--border)',
                  backgroundColor: !regOpen ? 'var(--red-50)' : 'var(--surface)',
                  color: !regOpen ? 'var(--red-800)' : 'var(--muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  minHeight: '48px',
                  whiteSpace: 'nowrap'
                }}
              >
                <Lock size={16} /> STOP REGISTRATIONS
              </button>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.35rem', display: 'block' }}>
              {regOpen ? '🟢 New delegates can currently sign up and register for ETIMS 2027.' : '🔴 Registration is frozen. Visitors see a notice that registrations are closed.'}
            </span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Maximum Registration Limit (Hall Capacity Seating)
            </label>
            <div className="gateway-limit-row" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <input
                type="number"
                min="1"
                max="5000"
                value={maxRegLimit}
                onChange={e => setMaxRegLimit(parseInt(e.target.value, 10) || 500)}
                className="form-control-custom gateway-input"
                style={{ width: '130px', fontSize: '1rem', minHeight: '44px' }}
              />
              <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                Delegates (Automatically closes when this cap is reached)
              </span>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem', minWidth: 0 }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Custom Closed / Limit Exceeded Announcement Message
            </label>
            <textarea
              rows={3}
              value={closedMessage}
              onChange={e => setClosedMessage(e.target.value)}
              className="form-control-custom"
              style={{ width: '100%', maxWidth: '100%', minWidth: 0, resize: 'vertical', minHeight: '120px', fontSize: '1rem' }}
              placeholder="Enter custom message to show when registration is closed or limit is reached..."
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.35rem', display: 'block' }}>
              This message will be displayed on the delegate signup screen when registrations are stopped or the limit is crossed.
            </span>
          </div>
          <style jsx global>{`
            @media (max-width: 639.98px) {
              .gateway-buttons-row {
                flex-direction: column !important;
              }
              .gateway-btn {
                width: 100% !important;
                flex: none !important;
              }
              .gateway-limit-row {
                flex-direction: column !important;
                align-items: stretch !important;
              }
              .gateway-input {
                width: 100% !important;
              }
              .gateway-controls-card {
                padding: 1.25rem !important;
              }
            }
          `}</style>

          <button type="submit" className="btn-primary">
            Save Registration Gateway Settings
          </button>
        </form>
      </div>

      {/* Payment Gateway Mode Management */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)' }}>
            <Key size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Bank Details & QR Code Manager (Sole Payment Mode)
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Configure conference bank remittance details and upload the active Payment QR Code image for delegate screenshot verification
            </span>
          </div>
        </div>

        {savedPaymentSettings && (
          <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} /> Bank remittance and QR code settings updated successfully!
          </div>
        )}

        <form onSubmit={handleSavePaymentSettings}>
          <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 750, color: 'var(--navy-900)', margin: 0 }}>
              Conference Bank Account, UPI & QR Code
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Bank & Account Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={e => setBankName(e.target.value)}
                  className="form-control-custom"
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Account Number</label>
                <input
                  type="text"
                  value={bankAccNo}
                  onChange={e => setBankAccNo(e.target.value)}
                  className="form-control-custom"
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>IFSC Code</label>
                <input
                  type="text"
                  value={bankIfsc}
                  onChange={e => setBankIfsc(e.target.value)}
                  className="form-control-custom"
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Conference UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  className="form-control-custom"
                />
              </div>
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.8125rem' }}>Payment QR Code Image (Upload / Replace)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                {qrCodeUrl && (
                  <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', background: '#fff' }}>
                    <img src={qrCodeUrl} alt="QR Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = ev => {
                        if (ev.target?.result) setQrCodeUrl(ev.target.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="form-control-custom"
                  style={{ padding: '0.4rem', fontSize: '0.8125rem', flex: 1 }}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Save Payment & QR Code Settings
          </button>
        </form>
      </div>

      {/* Sponsors Manager Section */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--amber-50)', color: 'var(--amber-600)' }}>
            <Award size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Dynamic Sponsors Manager
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Add, edit, toggle visibility, and remove sponsors that render dynamically on the public landing page
            </span>
          </div>
        </div>

        {/* Add / Edit Sponsor Form */}
        <form onSubmit={handleSaveSponsor} style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 750, color: 'var(--navy-900)', marginBottom: '1rem' }}>
            {editingSpId ? 'Edit Sponsor' : 'Add New Sponsor'}
          </h4>

          {/* Core Required Inputs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.8125rem' }}>Sponsor Name *</label>
              <input
                type="text"
                required
                value={spName}
                onChange={e => setSpName(e.target.value)}
                placeholder="e.g. IEEE Bihar Subsection"
                className="form-control-custom"
              />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.8125rem' }}>Direct Image Upload *</label>
              <input
                type="file"
                accept="image/*"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (uploadEvent) => {
                      if (uploadEvent.target?.result) {
                        setSpLogo(uploadEvent.target.result as string);
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="form-control-custom"
                style={{ padding: '0.4rem', fontSize: '0.8125rem' }}
              />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.8125rem' }}>Display Order *</label>
              <input
                type="number"
                min="1"
                required
                value={spOrder}
                onChange={e => setSpOrder(parseInt(e.target.value, 10) || 1)}
                className="form-control-custom"
              />
            </div>
          </div>

          {/* Optional Fields Toggle */}
          <div style={{ marginBottom: '1rem' }}>
            <button
              type="button"
              onClick={() => setShowOptionalFields(!showOptionalFields)}
              style={{ background: 'none', border: 'none', color: 'var(--blue-600)', fontWeight: 700, fontSize: '0.8125rem', cursor: 'pointer', padding: 0 }}
            >
              {showOptionalFields ? '▾ Hide Optional Fields (Tier, Fallback URL, Website, Status)' : '▸ Show Optional Fields (Tier, Fallback URL, Website, Status)'}
            </button>
          </div>

          {showOptionalFields && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem', backgroundColor: 'var(--surface)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Tier / Category (Optional)</label>
                <input
                  type="text"
                  value={spTier}
                  onChange={e => setSpTier(e.target.value)}
                  placeholder="e.g. Title, Gold, Silver, Partner"
                  className="form-control-custom"
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Logo URL / Path Fallback (Optional)</label>
                <input
                  type="text"
                  value={spLogo}
                  onChange={e => setSpLogo(e.target.value)}
                  placeholder="https://... or /college-logo.png"
                  className="form-control-custom"
                />
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.8125rem' }}>Website URL (Optional)</label>
                <input
                  type="url"
                  value={spWebsite}
                  onChange={e => setSpWebsite(e.target.value)}
                  placeholder="https://example.com"
                  className="form-control-custom"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', paddingTop: '1.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={spActive}
                    onChange={e => setSpActive(e.target.checked)}
                  />
                  Active & Visible on Landing Page
                </label>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {editingSpId && (
              <button
                type="button"
                onClick={() => {
                  setEditingSpId(null);
                  setSpName('');
                  setSpLogo('');
                  setSpWebsite('');
                }}
                className="btn-secondary"
              >
                Cancel Edit
              </button>
            )}
            <button type="submit" className="btn-primary">
              {editingSpId ? 'Update Sponsor' : 'Add Sponsor'}
            </button>
          </div>
        </form>

        {/* Existing Sponsors List */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem' }}>Logo</th>
                <th style={{ padding: '0.75rem' }}>Name & Tier</th>
                <th style={{ padding: '0.75rem' }}>Website</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sponsors.map(sp => (
                <tr key={sp.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--surface-alt)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                      {sp.logoUrl ? (
                        <img src={sp.logoUrl} alt={sp.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '0.7rem', fontWeight: 800 }}>{sp.name.substring(0, 2)}</span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ fontWeight: 750, color: 'var(--navy-900)' }}>{sp.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--blue-600)', fontWeight: 700 }}>{sp.tier} (Order: {sp.displayOrder})</div>
                  </td>
                  <td style={{ padding: '0.75rem', color: 'var(--muted)', fontSize: '0.8125rem' }}>
                    {sp.websiteUrl ? <a href={sp.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue-600)' }}>Link ↗</a> : '—'}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-pill)', backgroundColor: sp.isActive ? 'var(--green-50)' : 'var(--surface-alt)', color: sp.isActive ? 'var(--green-700)' : 'var(--muted)' }}>
                      {sp.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => handleToggleSponsor(sp.id)}
                        className="btn-secondary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                      >
                        {sp.isActive ? 'Hide' : 'Show'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditSponsor(sp)}
                        className="btn-secondary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSponsor(sp.id)}
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700 }}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {sponsors.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted)' }}>
                    No sponsors configured. Add your first sponsor above!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MFA Security Setting (Live TOTP Authenticator) */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile icon-tile-purple">
            <Key size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Multi-Factor Authentication (TOTP)
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              2FA Google Authenticator / Authy protection for your Staff Admin login
            </span>
          </div>
        </div>

        {totpMsg && (
          <div
            style={{
              backgroundColor: totpMsg.kind === 'success' ? 'var(--green-50)' : 'var(--red-50)',
              color: totpMsg.kind === 'success' ? 'var(--green-700)' : 'var(--red-600)',
              padding: '0.7rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.82rem',
              fontWeight: 600,
              marginBottom: '1rem',
            }}
          >
            {totpMsg.text}
          </div>
        )}

        <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.875rem' }}>
              Authenticator Status: {totpLoading ? 'Checking…' : totpEnabled ? 'ENABLED (Protected)' : 'Not Enabled'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Requires a 6-digit authenticator app code at login when enabled.
            </div>
          </div>

          {!totpLoading && (
            totpEnabled ? (
              <button
                type="button"
                onClick={handleDisableTotp}
                disabled={totpBusy}
                style={{ padding: '0.45rem 0.95rem', fontSize: '0.8rem', fontWeight: 700, backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: '8px', cursor: 'pointer' }}
              >
                {totpBusy ? 'Updating…' : 'Disable TOTP'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartTotpSetup}
                disabled={totpBusy}
                className="btn-primary"
                style={{ padding: '0.45rem 1rem', fontSize: '0.8rem' }}
              >
                {totpBusy ? 'Initializing…' : 'Enable TOTP 2FA'}
              </button>
            )
          )}
        </div>

        {totpSetupData && (
          <form onSubmit={handleVerifyEnableTotp} style={{ marginTop: '1.25rem', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <img src={totpSetupData.qrCodeUrl} alt="TOTP Authenticator QR Code" style={{ width: '130px', height: '130px', borderRadius: '8px', border: '1px solid var(--border)' }} />
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                  1. Scan QR code in Google Authenticator / Authy
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginBottom: '0.75rem' }}>
                  Manual Key: {totpSetupData.secret}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={totpCodeInput}
                    onChange={(e) => setTotpCodeInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="form-control-custom"
                    style={{ width: '165px', fontFamily: 'var(--font-mono)' }}
                  />
                  <button type="submit" disabled={totpBusy || totpCodeInput.length < 6} className="btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.82rem' }}>
                    {totpBusy ? 'Verifying…' : 'Verify & Activate'}
                  </button>
                  <button type="button" onClick={() => setTotpSetupData(null)} className="btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* High-Security Database Participant Directory & Deletion Launcher */}
      {session?.role === 'SUPER_ADMIN' && (
        <div className="card-academic mb-4" style={{ padding: '2rem', border: '1px solid #FECACA', backgroundColor: 'var(--surface)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
            <div className="icon-tile" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>
              <Users size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--burgundy)', margin: 0 }}>
                Participant Directory &amp; Secure Database Deletion
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                Super Admin Only — view every participant profile in PostgreSQL and safely remove test/duplicate entries using typed confirmation
              </span>
            </div>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.5, marginBottom: '1.15rem' }}>
            Opens the dedicated Participants Cleanup Console displaying full names, emails, participant codes, payment status, and paper counts. Each deletion requires manually re-typing a strict security phrase so no database record can ever be removed by accident.
          </p>
          <Link
            href="/admin/settings/participants"
            className="btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', textDecoration: 'none' }}
          >
            <span>Open Participant Management &amp; Deletion</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Factory Reset Browser Store (Local Cache Only) */}
      <div className="card-academic" style={{ padding: '2rem', border: '1px solid #FECACA' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>
            <Trash2 size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--red-700)', margin: 0 }}>
              Factory Reset Browser Store (Local Cache Only)
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Clears only this browser’s localStorage / sessionStorage cache and signs out your active tab — PostgreSQL database records remain completely untouched
            </span>
          </div>
        </div>

        <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
          Use this to reset UI preferences or cached browser state on this device. To proceed, type <code>RESET ETIMS</code> below and click confirm.
        </p>

        {resetDone ? (
          <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600 }}>
            Session store cleared! Redirecting to login...
          </div>
        ) : (
          <form onSubmit={handleResetSessionData} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              required
              placeholder='Type "RESET ETIMS"...'
              value={resetConfirm}
              onChange={e => setResetConfirm(e.target.value)}
              className="form-control-custom"
              style={{ flex: 1, minWidth: '200px' }}
            />
            <button
              type="submit"
              disabled={resetConfirm !== 'RESET ETIMS'}
              className="btn-primary"
              style={{ backgroundColor: 'var(--red-600)', borderColor: 'var(--red-600)' }}
            >
              Confirm Factory Reset
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
