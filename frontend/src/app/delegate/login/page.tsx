'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Phone, Lock, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { PasswordField } from '@/components/delegate/PasswordField';
import { OtpInput } from '@/components/delegate/OtpInput';
import { DelegateService } from '@/services/delegate.service';
import { EtimsEmailService } from '@/services/etimsEmail.service';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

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
  const redirectUrl = searchParams.get('redirect') || '/delegate';
  const { login } = useDelegateAuth();
  const { secondsRemaining, canResend, startTimer } = useOtpTimer();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLockedOut, setIsLockedOut] = useState(false);
  const [lockoutRemaining, setLockoutRemaining] = useState(0);

  // Check lockout
  useEffect(() => {
    const raw = localStorage.getItem(FAILED_LOGIN_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data.lockedUntil && Date.now() < data.lockedUntil) {
        setIsLockedOut(true);
        setLockoutRemaining(Math.ceil((data.lockedUntil - Date.now()) / 1000));
      }
    }
  }, []);

  // Countdown timer for lockout
  useEffect(() => {
    if (!isLockedOut || lockoutRemaining <= 0) return;
    const timer = setInterval(() => {
      setLockoutRemaining(prev => {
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
    const data = raw ? JSON.parse(raw) : { count: 0, lockedUntil: null };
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
    const account = DelegateService.getAccountByIdentifier(cleanId);

    if (!account || account.password !== password) {
      recordFailedAttempt();
      setErrorMsg('Invalid email/mobile or password.');
      return;
    }

    // Step 2: Request 2FA OTP via Brevo API
    setIsSendingOtp(true);
    try {
      const res = await EtimsEmailService.sendOtp(cleanId, 'Delegate Login 2FA');
      if (res.success) {
        setIsOtpStep(true);
        startTimer(60);
      } else {
        setErrorMsg(res.message || 'Failed to send OTP.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error while sending OTP.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsVerifyingOtp(true);

    const cleanId = identifier.trim().toLowerCase();
    try {
      const res = await EtimsEmailService.verifyOtp(
        cleanId,
        otpValue,
        `LOGIN-${cleanId}`,
        'Delegate Login 2FA',
        'Delegate Login',
        `Successful login verified for ${cleanId}.`
      );

      if (res.success) {
        // Clear failed logins
        localStorage.removeItem(FAILED_LOGIN_KEY);

        const account = DelegateService.getAccountByIdentifier(cleanId)!;
        const profile = DelegateService.getProfileByDelegateId(account.id);

        login(account, profile?.fullName);

        if (!account.profileCompleted) {
          router.push('/delegate/register');
        } else {
          router.push(redirectUrl);
        }
      } else {
        setErrorMsg(res.message || 'Invalid OTP code.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', padding: '3.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
      <div
        className="card-form"
        style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="badge-pill">Delegate Portal</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
            {isOtpStep ? 'Two-Factor Verification' : 'Delegate Sign In'}
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            {isOtpStep ? 'Enter security code sent to your verified device' : 'Access paper submission, fee payments, and conference pass'}
          </p>
        </div>

        {errorMsg && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {!isOtpStep ? (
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
                onChange={e => setIdentifier(e.target.value)}
                className="form-control-custom"
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span className="form-label" style={{ margin: 0 }}>Password</span>
                <Link href="/delegate/forgot-password" style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 600 }}>
                  Forgot password?
                </Link>
              </div>
              <PasswordField
                id="login-pass"
                label=""
                value={password}
                onChange={setPassword}
              />
            </div>

            <button
                  type="submit"
                  disabled={isLockedOut || !identifier || !password || isSendingOtp}
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
                >
                  <span>{isLockedOut ? `Locked (${lockoutRemaining}s)` : isSendingOtp ? 'Sending Brevo OTP...' : 'Verify Credentials'}</span>
                  <ArrowRight size={16} />
                </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ backgroundColor: 'var(--blue-50)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--blue-900)', textAlign: 'center' }}>
              Secure 6-digit OTP sent to <strong>{identifier}</strong> via Brevo Email.
            </div>

            <div>
              <label className="form-label" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                Enter 6-Digit Login OTP
              </label>
              <OtpInput value={otpValue} onChange={setOtpValue} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem' }}>
              <button
                type="button"
                onClick={() => setIsOtpStep(false)}
                style={{ background: 'none', border: 'none', color: 'var(--blue-600)', cursor: 'pointer', fontWeight: 600 }}
              >
                Back to credentials
              </button>

              <button
                type="button"
                onClick={async () => {
                  await EtimsEmailService.sendOtp(identifier.trim().toLowerCase(), 'Delegate Login 2FA');
                  startTimer(60);
                }}
                disabled={!canResend}
                style={{
                  background: 'none',
                  border: 'none',
                  color: canResend ? 'var(--blue-600)' : 'var(--muted)',
                  cursor: canResend ? 'pointer' : 'default',
                  fontWeight: 600
                }}
              >
                {canResend ? 'Resend Code' : `Resend in ${secondsRemaining}s`}
              </button>
            </div>

            <button
              type="submit"
              disabled={otpValue.length !== 6 || isVerifyingOtp}
              className="btn-primary"
              style={{ width: '100%', padding: '0.75rem' }}
            >
              <span>{isVerifyingOtp ? 'Verifying & Sending Confirmation...' : 'Verify & Access Portal'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', fontSize: '0.875rem', color: 'var(--muted)' }}>
          Don&apos;t have a delegate account?{' '}
          <Link href="/delegate/signup" style={{ fontWeight: 700, color: 'var(--blue-600)' }}>
            Sign up now
          </Link>
        </div>
      </div>
    </div>
  );
}
