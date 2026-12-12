'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { PasswordField } from '@/components/delegate/PasswordField';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { api } from '@/services/apiClient';
import { DelegateProfile } from '@/types';

const FAILED_LOGIN_KEY = 'etims.delegate_failed_logins';
const MAX_FAILS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

export default function DelegateLoginPage() {
  return (
    <React.Suspense fallback={<div className="container py-5 text-center" style={{ minHeight: '60vh' }}>Loading login portal...</div>}>
      <DelegateLoginForm />
    </React.Suspense>
  );
}

function DelegateLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/participant';
  const resetSuccess = searchParams.get('reset') === 'success';
  const { loginWithToken } = useDelegateAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  useEffect(() => {
    const raw = localStorage.getItem(FAILED_LOGIN_KEY);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        if (data.lockedUntil && Date.now() < data.lockedUntil) {
          setIsLockedOut(true);
          setLockoutRemaining(Math.ceil((data.lockedUntil - Date.now()) / 1000));
        }
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!isLockedOut || lockoutRemaining <= 0) return;
    const timer = setInterval(() => {
      setLockoutRemaining((prev) => {
        if (prev <= 1) {
          setIsLockedOut(false);
          localStorage.removeItem(FAILED_LOGIN_KEY);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isLockedOut, lockoutRemaining]);

  const recordFailedAttempt = () => {
    const raw = localStorage.getItem(FAILED_LOGIN_KEY);
    let data = { count: 0, lockedUntil: null as number | null };
    if (raw) {
      try { data = JSON.parse(raw); } catch {}
    }
    data.count += 1;
    if (data.count >= MAX_FAILS) {
      data.lockedUntil = Date.now() + LOCKOUT_MS;
      setIsLockedOut(true);
      setLockoutRemaining(Math.ceil(LOCKOUT_MS / 1000));
    }
    localStorage.setItem(FAILED_LOGIN_KEY, JSON.stringify(data));
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isLockedOut) {
      setErrorMsg(`Too many failed attempts. Account locked for ${lockoutRemaining} seconds.`);
      return;
    }

    const cleanId = identifier.trim().toLowerCase();
    setIsSubmitting(true);

    try {
      const res = await api.post<{
        success: boolean;
        token: string;
        user: { id: string; email: string; mobile: string; name: string; hasProfile?: boolean; createdAt?: string };
        profile?: DelegateProfile | null;
        message?: string;
      }>('/auth/delegate-login', {
        identifier: cleanId,
        password,
      });

      if (!res.success || !res.token || !res.user) {
        recordFailedAttempt();
        setErrorMsg(res.message || 'Invalid email/mobile or password.');
        return;
      }

      localStorage.removeItem(FAILED_LOGIN_KEY);
      // Clear admin and volunteer sessions so only this participant session is active
      localStorage.removeItem('etims.admin_jwt_token');
      localStorage.removeItem('etims_admin_session');
      localStorage.removeItem('etims2027_current_volunteer');
      loginWithToken(res.token, res.user, res.profile || null);
      window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));

      if (!res.user.hasProfile) {
        router.push('/participant/register');
      } else {
        router.push(redirectUrl);
      }
    } catch (err: any) {
      if (err?.status === 401) {
        recordFailedAttempt();
      }
      setErrorMsg(err.message || 'Invalid email/mobile or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', padding: '3.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
      <div className="live-card" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="badge-pill">Participant Portal</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
            Participant Sign In
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            Access paper submission, fee payments, and conference pass
          </p>
        </div>

        {resetSuccess && (
          <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--green-700)', fontSize: '0.8125rem', marginBottom: '1.5rem' }}>
            Password updated successfully. Please sign in with your new password.
          </div>
        )}

        {errorMsg && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid rgba(220, 38, 38, 0.3)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handlePasswordLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label className="form-label" htmlFor="login-identifier">
              Email or 10-Digit Mobile Number <span style={{ color: 'var(--red-600)' }}>*</span>
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              disabled={isLockedOut}
              placeholder="author@institution.edu or 9876543210"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="form-control-custom"
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label className="form-label" htmlFor="login-pass" style={{ margin: 0 }}>
                Password <span style={{ color: 'var(--red-600)' }}>*</span>
              </label>
              <Link href="/participant/forgot-password" style={{ fontSize: '0.8125rem', color: 'var(--brand-rose)', fontWeight: 600 }}>
                Forgot password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="login-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-control-custom"
                style={{ paddingRight: '2.75rem' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLockedOut || isSubmitting || !identifier || !password}
            className="btn-primary"
            style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
          >
            <span>{isLockedOut ? `Locked (${lockoutRemaining}s)` : isSubmitting ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', fontSize: '0.875rem', color: 'var(--muted)' }}>
          Don&apos;t have a participant account?{' '}
          <Link href="/participant/signup" style={{ fontWeight: 700, color: 'var(--brand-rose)' }}>
            Sign up now
          </Link>
        </div>
      </div>
    </div>
  );
}
