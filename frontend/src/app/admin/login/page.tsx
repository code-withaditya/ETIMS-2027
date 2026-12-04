'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { AdminRole } from '@/config/roles';
import { Shield, Lock, Eye, EyeOff, AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<AdminRole>('SUPER_ADMIN');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (lockedRemaining > 0) {
      setErrorMsg(`Portal is locked due to multiple failed attempts. Please wait ${lockedRemaining}s.`);
      return;
    }

    const res = login(email, password);
    if (res.success) {
      router.push('/admin');
    } else {
      setErrorMsg(res.error || 'Email or password is incorrect.');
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
          <div className="badge-pill badge-purple">Restricted Staff Access</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
            Staff Admin Login
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            Official CMS & Verification Portal (SQLite + Gmail SMTP)
          </p>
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
          
          {/* Role / Account Type */}
          <div>
            <label className="form-label" htmlFor="admin-role-select">
              Staff Portal Access <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <select
              id="admin-role-select"
              value={selectedRole}
              onChange={e => {
                const r = e.target.value as AdminRole;
                setSelectedRole(r);
              }}
              className="form-control-custom"
            >
              <option value="SUPER_ADMIN">Super Admin (Full Platform Access)</option>
              <option value="CUSTOM_ADMIN">Custom Staff Admin (Email ID Login)</option>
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
              autoComplete="username"
              disabled={lockedRemaining > 0}
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="form-control-custom"
              placeholder="admin@etims2027.nsiterp.in"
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
                autoComplete="current-password"
                disabled={lockedRemaining > 0}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="form-control-custom"
                style={{ paddingRight: '2.5rem' }}
                placeholder="••••••••"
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

      </div>
    </div>
  );
}
