'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { DEMO_ADMIN_ACCOUNTS, DEMO_ADMIN_PASSWORD, ROLES, AdminRole } from '@/config/roles';
import { Shield, Lock, Eye, EyeOff, AlertTriangle, AlertCircle, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAdminAuth();

  const [email, setEmail] = useState('superadmin@etims.demo');
  const [password, setPassword] = useState('Etims@2027');
  const [selectedRole, setSelectedRole] = useState<AdminRole>('SUPER_ADMIN');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [showDemoBox, setShowDemoBox] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lockedRemaining, setLockedRemaining] = useState<number>(0);

  // If already authenticated, redirect to /admin
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/admin');
    }
  }, [isAuthenticated, router]);

  // Lockout check
  useEffect(() => {
    const checkLock = () => {
      const res = AuthService.isAccountLocked();
      if (res.isLocked) {
        setLockedRemaining(res.remainingSeconds);
      } else {
        setLockedRemaining(0);
      }
    };
    checkLock();
    const timer = setInterval(checkLock, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.getModifierState && e.getModifierState('CapsLock')) {
      setCapsLockActive(true);
    } else {
      setCapsLockActive(false);
    }
  };

  const handleSelectDemoAccount = (acc: typeof DEMO_ADMIN_ACCOUNTS[0]) => {
    setEmail(acc.email);
    setSelectedRole(acc.role);
    setPassword(DEMO_ADMIN_PASSWORD);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (lockedRemaining > 0) {
      setErrorMsg(`Portal is locked due to multiple failed attempts. Please wait ${lockedRemaining}s.`);
      return;
    }

    const res = login(email, password, selectedRole);
    if (res.success) {
      router.push('/admin');
    } else {
      setErrorMsg(res.error || 'Email or password is incorrect.');
      // Refresh lock remaining
      const lockRes = AuthService.isAccountLocked();
      if (lockRes.isLocked) {
        setLockedRemaining(lockRes.remainingSeconds);
      }
    }
  };

  return (
    <div style={{ minHeight: '90vh', padding: '3.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
      <div className="card-form" style={{ width: '100%', maxWidth: '520px', padding: '2.5rem' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="badge-pill badge-amber">Restricted Staff Access</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
            Staff Admin Login
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            Official CMS & Verification Portal
          </p>
        </div>

        {/* Demo Mode Notice Banner */}
        <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: 'var(--radius-md)', padding: '0.65rem 0.85rem', fontSize: '0.75rem', color: '#92400E', marginBottom: '1.5rem', lineHeight: 1.4 }}>
          <strong>Demo mode:</strong> Real server-side authentication, password hashing, and rate limiting arrive in Release 2.
        </div>

        {/* Lockout Warning */}
        {lockedRemaining > 0 && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.85rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>
              <strong>Security Lockout:</strong> 5 failed attempts triggered a 5-minute lockout. Try again in <strong>{lockedRemaining}s</strong>.
            </span>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && lockedRemaining === 0 && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Role Selector */}
          <div>
            <label className="form-label" htmlFor="admin-role-select">
              Staff RBAC Role <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <select
              id="admin-role-select"
              value={selectedRole}
              onChange={e => {
                const r = e.target.value as AdminRole;
                setSelectedRole(r);
                const matchAcc = DEMO_ADMIN_ACCOUNTS.find(a => a.role === r);
                if (matchAcc) setEmail(matchAcc.email);
              }}
              className="form-control-custom"
            >
              {(Object.keys(ROLES) as AdminRole[]).map(r => (
                <option key={r} value={r}>
                  {ROLES[r].label}
                </option>
              ))}
            </select>
          </div>

          {/* Email */}
          <div>
            <label className="form-label" htmlFor="admin-email">
              Staff Email Address <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <input
              id="admin-email"
              type="email"
              required
              disabled={lockedRemaining > 0}
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="form-control-custom"
            />
          </div>

          {/* Password with Caps Lock Warning */}
          <div>
            <label className="form-label" htmlFor="admin-password">
              Admin Password <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                disabled={lockedRemaining > 0}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="form-control-custom"
                style={{ paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--muted)',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {capsLockActive && (
              <div style={{ color: '#D97706', fontSize: '0.75rem', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <AlertTriangle size={13} />
                <span>Caps Lock is ON</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={lockedRemaining > 0 || !email || !password}
            className="btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
          >
            <span>{lockedRemaining > 0 ? `Locked (${lockedRemaining}s)` : 'Authenticate as Staff'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Collapsible Demo Credentials Box */}
        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
          <button
            type="button"
            onClick={() => setShowDemoBox(!showDemoBox)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'none',
              border: 'none',
              color: 'var(--blue-600)',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              padding: '0.25rem 0'
            }}
          >
            <span>Demo credentials (Click to auto-fill)</span>
            {showDemoBox ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showDemoBox && (
            <div style={{ marginTop: '0.75rem', backgroundColor: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', padding: '0.85rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
              <div style={{ fontWeight: 700, color: 'var(--amber-700)', marginBottom: '0.5rem' }}>
                Demo only — not real security • Common Password: <code>Etims@2027</code>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {DEMO_ADMIN_ACCOUNTS.map(acc => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleSelectDemoAccount(acc)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.35rem 0.6rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: email === acc.email ? 'var(--blue-50)' : 'var(--surface)',
                      border: `1px solid ${email === acc.email ? 'var(--blue-200)' : 'var(--border)'}`,
                      color: email === acc.email ? 'var(--blue-700)' : 'var(--text)',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <span><strong>{acc.name}</strong> ({ROLES[acc.role].label})</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>{acc.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
