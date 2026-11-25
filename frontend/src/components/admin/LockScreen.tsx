'use client';

import React, { useState } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { useAdminLock } from '@/context/AdminLockProvider';
import { Lock, Shield, KeyRound, LogOut, AlertCircle } from 'lucide-react';

export const LockScreen: React.FC = () => {
  const { session, logout } = useAdminAuth();
  const { unlock } = useAdminLock();

  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const success = unlock(password);
    if (!success) {
      setErrorMsg('Incorrect master password. Demo password is: Etims@2027');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(7, 15, 31, 0.92)',
        backdropFilter: 'blur(10px)',
        zIndex: 9998,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem'
      }}
    >
      <div
        className="card-academic"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '2.5rem',
          textAlign: 'center',
          backgroundColor: 'var(--surface)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--amber-50)',
            color: 'var(--amber-600)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem auto'
          }}
        >
          <Lock size={30} />
        </div>

        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.25rem' }}>
          Staff Console Locked
        </h2>

        <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
          Console locked due to inactivity or manual lock (Alt+L). Unsaved session forms remain preserved in memory.
        </p>

        {/* Staff badge */}
        <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          <Shield size={16} style={{ color: 'var(--blue-600)' }} />
          <span style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.875rem' }}>
            {session?.name} ({session?.role})
          </span>
        </div>

        {errorMsg && (
          <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', padding: '0.65rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <AlertCircle size={14} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <input
              type="password"
              required
              autoFocus
              placeholder="Enter password (Etims@2027)..."
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="form-control-custom"
              style={{ textAlign: 'center' }}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '0.75rem' }}
          >
            <KeyRound size={16} />
            <span>Unlock Console</span>
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <button
            type="button"
            onClick={logout}
            style={{ background: 'none', border: 'none', color: 'var(--red-600)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <LogOut size={14} />
            <span>Sign out and clear session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
