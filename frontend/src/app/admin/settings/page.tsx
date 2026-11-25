'use client';

import React, { useState } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { Shield, Key, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AuthService } from '@/services/auth.service';

export default function AdminSettingsPage() {
  const { session, logout } = useAdminAuth();
  const [resetConfirm, setResetConfirm] = useState('');
  const [resetDone, setResetDone] = useState(false);

  const handleResetSessionData = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetConfirm.trim() !== 'RESET ETIMS') {
      alert('Please type "RESET ETIMS" exactly to confirm.');
      return;
    }

    localStorage.clear();
    setResetDone(true);
    AuthService.logAudit('SUPER_ADMIN', session?.name || 'Super Admin', 'FACTORY_RESET', 'Cleared all session storage and mock databases.');
    setTimeout(() => {
      logout();
      window.location.href = '/admin/login';
    }, 1500);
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

      {/* MFA Security Setting */}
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
              Hardware token / Authenticator app integration
            </span>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.875rem' }}>
              Enforce TOTP for Staff Logins
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Coming in Release 2 (Backend NestJS / RFC 6238 TOTP)
            </div>
          </div>

          <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px' }}>
            <input type="checkbox" disabled style={{ opacity: 0, width: 0, height: 0 }} />
            <span style={{ position: 'absolute', cursor: 'not-allowed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'var(--border-strong)', borderRadius: '24px' }} />
          </label>
        </div>
      </div>

      {/* Factory Reset / Clear Data */}
      <div className="card-academic" style={{ padding: '2rem', border: '1px solid #FECACA' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>
            <Trash2 size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--red-700)', margin: 0 }}>
              Factory Reset Browser Store
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Destructive action: removes all local registrations, mock payments, and test submissions
            </span>
          </div>
        </div>

        <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
          To confirm reset of all demo data, type <code>RESET ETIMS</code> below and click the confirmation button.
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
