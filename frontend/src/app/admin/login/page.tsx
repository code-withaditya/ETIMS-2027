'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { VolunteerService } from '@/services/volunteer.service';
import { AdminRole } from '@/config/roles';
import { Shield, Lock, Eye, EyeOff, AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<AdminRole | 'VOLUNTEER'>('SUPER_ADMIN');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lockedRemaining, setLockedRemaining] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (selectedRole === 'VOLUNTEER') {
        const found = (await VolunteerService.loginRemote(email, password)) || VolunteerService.login(email, password);
        if (found) {
          // Clear admin and participant sessions so only one account is active
          localStorage.removeItem('etims.admin_jwt_token');
          localStorage.removeItem('etims_admin_session');
          localStorage.removeItem('etims.jwt_token');
          localStorage.removeItem('etims_delegate_session');
          localStorage.setItem('etims2027_current_volunteer', JSON.stringify(found));
          window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
          router.push('/volunteers');
        } else {
          setErrorMsg('Invalid Volunteer Email ID or Password, or application is pending Super Admin approval.');
        }
        return;
      }

      if (lockedRemaining > 0) {
        setErrorMsg(`Portal is locked due to multiple failed attempts. Please wait ${lockedRemaining}s.`);
        return;
      }

      const res = await login(email, password, selectedRole as AdminRole);
      if (res.success) {
        // Clear participant and volunteer sessions so only admin is active
        localStorage.removeItem('etims.jwt_token');
        localStorage.removeItem('etims_delegate_session');
        localStorage.removeItem('etims2027_current_volunteer');
        window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
        router.push('/admin');
      } else {
        setErrorMsg(res.error || 'Email or password is incorrect.');
        const lockRes = AuthService.isAccountLocked();
        if (lockRes.isLocked) {
          setLockedRemaining(lockRes.remainingSeconds);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '90vh', padding: '3.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
      <div className="live-card" style={{ width: '100%', maxWidth: '520px', padding: '2.5rem' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="badge-pill badge-purple">Restricted Staff Access</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
            Staff Admin & Volunteer Login
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            Official CMS & Student Corps Verification Portal
          </p>
        </div>

        {/* Lockout Warning */}
        {lockedRemaining > 0 && selectedRole !== 'VOLUNTEER' && (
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
                setSelectedRole(e.target.value as any);
              }}
              className="form-control-custom"
            >
              <option value="SUPER_ADMIN">Super Admin (Full Platform Access)</option>
              <option value="CUSTOM_ADMIN">Custom Staff Admin (Email ID Login)</option>
              <option value="VOLUNTEER">Student Volunteer Login</option>
            </select>
          </div>

          {/* Email */}
          <div>
            <label className="form-label" htmlFor="admin-email">
              {selectedRole === 'VOLUNTEER' ? 'Volunteer Email ID' : 'Staff Email Address'} <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              disabled={lockedRemaining > 0 && selectedRole !== 'VOLUNTEER'}
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="form-control-custom"
              placeholder={selectedRole === 'VOLUNTEER' ? 'your.email@nsiterp.in' : 'admin@etims2027.nsiterp.in'}
            />
          </div>

          {/* Password with Caps Lock Warning */}
          <div>
            <label className="form-label" htmlFor="admin-password">
              {selectedRole === 'VOLUNTEER' ? 'Assigned Password' : 'Admin Password'} <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                disabled={lockedRemaining > 0 && selectedRole !== 'VOLUNTEER'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="form-control-custom"
                style={{ paddingRight: '2.5rem', fontFamily: selectedRole === 'VOLUNTEER' ? 'var(--font-mono)' : 'inherit' }}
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
            disabled={isSubmitting || (lockedRemaining > 0 && selectedRole !== 'VOLUNTEER') || !email || !password}
            className="btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem', opacity: isSubmitting ? 0.7 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}
          >
            <span>{isSubmitting ? 'Authenticating...' : lockedRemaining > 0 && selectedRole !== 'VOLUNTEER' ? `Locked (${lockedRemaining}s)` : selectedRole === 'VOLUNTEER' ? 'Sign In as Volunteer' : 'Authenticate as Staff'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
          <Link
            href="/volunteers/register"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '0.65rem', fontSize: '0.85rem', textDecoration: 'none' }}
          >
            Register as Student Volunteer
          </Link>
        </div>

      </div>
    </div>
  );
}
