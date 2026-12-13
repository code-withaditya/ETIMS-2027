'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { OtpInput } from '@/components/delegate/OtpInput';
import { PasswordField } from '@/components/delegate/PasswordField';
import { StrengthMeter } from '@/components/delegate/StrengthMeter';
import { validateEmail, validateIndianMobile, validatePassword } from '@/utils/validators';
import { api } from '@/services/apiClient';
import { CmsService } from '@/services/cms.service';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

export default function DelegateSignupPage() {
  const router = useRouter();
  const { loginWithToken } = useDelegateAuth();
  const { secondsRemaining, canResend, startTimer } = useOtpTimer();

  const [regOpen, setRegOpen] = useState(true);
  const [customMsg, setCustomMsg] = useState('Registrations for ETIMS 2027 have been temporarily suspended by the Admin.');

  useEffect(() => {
    const storedOpen = localStorage.getItem('etims_reg_open');
    if (storedOpen !== null) setRegOpen(storedOpen === 'true');
    const storedMsg = localStorage.getItem('etims_reg_closed_msg');
    if (storedMsg !== null) setCustomMsg(storedMsg);

    CmsService.fetchPublicSettings()
      .then(({ settings, counts }) => {
        const ctrl = settings?.registration_controls;
        if (ctrl) {
          const limit = Number(ctrl.maxLimit) || 500;
          const overLimit = limit > 0 && (counts?.delegates || 0) >= limit;
          setRegOpen(ctrl.isOpen !== false && !overLimit);
          if (overLimit) {
            setCustomMsg(`Maximum delegate registration capacity (${limit}) has been reached.`);
          } else if (ctrl.closedMsg) {
            setCustomMsg(ctrl.closedMsg);
          }
        }
      })
      .catch(() => {});
  }, []);

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [otpValue, setOtpValue] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!regOpen) {
    return (
      <div style={{ minHeight: '80vh', padding: '4rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
        <div className="live-card" style={{ width: '100%', maxWidth: '480px', padding: '3rem 2rem', textAlign: 'center' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', margin: '0 auto 1.5rem auto', width: '64px', height: '64px', borderRadius: '50%' }}>
            <AlertCircle size={32} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '1rem' }}>
            New Registrations Stopped
          </h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '2rem' }}>
            {customMsg}
          </p>
          <Link href="/" className="btn-primary">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  // Send Email OTP via Backend SMTP + PostgreSQL otps table
  const handleSendOtp = async () => {
    setErrorMsg(null);
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    if (!validateEmail(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!validateIndianMobile(cleanMobile)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.post<{ success: boolean; message?: string; accountExists?: boolean; conflictType?: 'email' | 'mobile' | 'both' }>('/auth/send-otp', {
        identifier: cleanEmail,
        mobile: cleanMobile,
        name: 'Participant',
      });
      if (!data.success) {
        if (data.accountExists) {
          setAccountConflict(data.conflictType || 'email');
          return;
        }
        setErrorMsg(data.message || 'Failed to send verification email OTP.');
        return;
      }
      setIsOtpSent(true);
      startTimer(30);
    } catch (e: any) {
      if (e?.status === 409 || /already exists|already registered/i.test(e?.message || '')) {
        setAccountConflict(/mobile/i.test(e?.message || '') ? 'mobile' : 'email');
      } else {
        setErrorMsg(e.message || 'Unable to connect to conference backend server.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const [accountConflict, setAccountConflict] = useState<'email' | 'mobile' | 'both' | null>(null);

  // Verify OTP against PostgreSQL otps table (without consuming until final account creation)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanEmail = email.trim().toLowerCase();

    setIsSubmitting(true);
    try {
      const data = await api.post<{
        success: boolean;
        message?: string;
        accountStatus?: 'new' | 'exists';
        conflict?: null | 'email' | 'mobile' | 'both';
      }>('/auth/verify-otp', {
        identifier: cleanEmail,
        mobile: mobile.trim(),
        otp: otpValue.trim(),
        consume: false,
      });

      if (data.success) {
        if (data.accountStatus === 'exists') {
          setAccountConflict(data.conflict || 'email');
        } else {
          setAccountConflict(null);
          setStep(2);
        }
        setErrorMsg(null);
      } else {
        setErrorMsg(data.message || 'Invalid or expired OTP.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid or expired verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Create Account in PostgreSQL via Backend API
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const passValidation = validatePassword(password);
    if (!passValidation.isValid) {
      setErrorMsg(passValidation.errors[0]);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    setIsSubmitting(true);
    try {
      const res = await api.post<{
        success: boolean;
        token: string;
        user: { id: string; email: string; mobile: string; name: string; hasProfile?: boolean; createdAt?: string };
        message?: string;
      }>('/auth/delegate-signup', {
        email: cleanEmail,
        mobile: cleanMobile,
        password,
        name: cleanEmail.split('@')[0],
        otp: otpValue.trim(),
      });

      if (!res.success || !res.token || !res.user) {
        setErrorMsg(res.message || 'Could not complete signup.');
        return;
      }

      loginWithToken(res.token, res.user, null);
      // Clear admin and volunteer sessions so only this participant session is active
      localStorage.removeItem('etims.admin_jwt_token');
      localStorage.removeItem('etims_admin_session');
      localStorage.removeItem('etims2027_current_volunteer');
      window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
      router.push('/participant/register');
    } catch (err: any) {
      setErrorMsg(err.message || 'Signup failed. Please try again.');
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
            {step === 1 ? 'Participant Registration' : 'Set Your Password'}
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            {step === 1 ? 'Both Email & Mobile Number are mandatory' : 'Step 2 of 2: Secure Your Account'}
          </p>
        </div>

        {errorMsg && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid rgba(220, 38, 38, 0.3)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {step === 1 && (
          <div>
            {accountConflict ? (
              <div style={{ backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-200)', borderRadius: 'var(--radius-lg)', padding: '1.75rem', textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                  <AlertCircle size={24} />
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#92400E', marginBottom: '0.75rem' }}>
                  Account Already Exists
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#78350F', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  {accountConflict === 'mobile'
                    ? 'This mobile number is already registered with another account. Please use a different mobile number, or log in with the email you used earlier.'
                    : `You already have an account with ${email}.`}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {accountConflict !== 'mobile' && (
                    <>
                      <Link
                        href={`/participant/login?email=${encodeURIComponent(email)}`}
                        className="btn-primary"
                        style={{ display: 'block', textDecoration: 'none', padding: '0.65rem' }}
                      >
                        Log in
                      </Link>
                      <Link
                        href={`/participant/forgot-password?email=${encodeURIComponent(email)}`}
                        className="btn-secondary"
                        style={{ display: 'block', textDecoration: 'none', padding: '0.65rem' }}
                      >
                        Reset password
                      </Link>
                    </>
                  )}
                  {accountConflict === 'mobile' && (
                    <Link
                      href="/participant/login"
                      className="btn-primary"
                      style={{ display: 'block', textDecoration: 'none', padding: '0.65rem' }}
                    >
                      Log in
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountConflict(null);
                      setIsOtpSent(false);
                      setOtpValue('');
                    }}
                    className="btn-secondary"
                    style={{ padding: '0.65rem', backgroundColor: 'transparent', border: 'none', color: 'var(--burgundy)', textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {accountConflict === 'mobile' ? 'Change mobile number' : 'Use a different email'}
                  </button>
                </div>
              </div>
            ) : !isOtpSent ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label className="form-label" htmlFor="signup-email">
                    Email Address <span style={{ color: 'var(--red-600)' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                    <input
                      id="signup-email"
                      type="email"
                      required
                      placeholder="e.g. author@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-control-custom"
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label" htmlFor="signup-mobile">
                    10-Digit Mobile Number <span style={{ color: 'var(--red-600)' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.5rem 0.85rem', backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--burgundy)' }}>
                      +91
                    </span>
                    <input
                      id="signup-mobile"
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                      className="form-control-custom"
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSendOtp}
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
                >
                  <span>{isSubmitting ? 'Sending OTP...' : 'Send Verification OTP'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ backgroundColor: 'var(--brand-rose-soft)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--burgundy)' }}>
                  <div><strong>Email:</strong> {email}</div>
                  <div><strong>Mobile:</strong> +91 {mobile}</div>
                </div>

                <div>
                  <label className="form-label" style={{ textAlign: 'center', marginBottom: '0.75rem', display: 'block' }}>
                    Enter 6-Digit Verification Code
                  </label>
                  <OtpInput value={otpValue} onChange={setOtpValue} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsOtpSent(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--brand-rose)', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Edit Email / Mobile
                  </button>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={!canResend || isSubmitting}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: canResend ? 'var(--brand-rose)' : 'var(--muted)',
                      cursor: canResend ? 'pointer' : 'default',
                      fontWeight: 600,
                    }}
                  >
                    {canResend ? 'Resend Code' : `Resend in ${secondsRemaining}s`}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={otpValue.length !== 6 || isSubmitting}
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.75rem' }}
                >
                  <span>{isSubmitting ? 'Verifying...' : 'Verify OTP & Continue'}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleCreateAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--green-700)', fontWeight: 600 }}>
              <CheckCircle2 size={16} />
              <span>Email verified successfully.</span>
            </div>

            <div>
              <PasswordField
                id="signup-pass"
                label="Create Password"
                value={password}
                onChange={setPassword}
              />
              <StrengthMeter password={password} />
            </div>

            <div>
              <PasswordField
                id="signup-confirm-pass"
                label="Confirm Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
              style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
            >
              <span>{isSubmitting ? 'Creating Account...' : 'Complete Signup & Register Profile'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', fontSize: '0.875rem', color: 'var(--muted)' }}>
          Already have a participant account?{' '}
          <Link href="/participant/login" style={{ fontWeight: 700, color: 'var(--brand-rose)' }}>
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
}
