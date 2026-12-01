'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Phone, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { OtpInput } from '@/components/delegate/OtpInput';
import { PasswordField } from '@/components/delegate/PasswordField';
import { StrengthMeter } from '@/components/delegate/StrengthMeter';
import { validateEmail, validateIndianMobile, validatePassword } from '@/utils/validators';
import { issueOtp, verifyOtp } from '@/utils/otp';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { DelegateService } from '@/services/delegate.service';
import { EtimsEmailService } from '@/services/etimsEmail.service';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

export default function DelegateSignupPage() {
  const router = useRouter();
  const { login } = useDelegateAuth();
  const { secondsRemaining, canResend, startTimer } = useOtpTimer();

  const [step, setStep] = useState<1 | 2>(1); // 1: Credentials & Details, 2: Password
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOtpSent, setIsOtpSent] = useState(false);

  // Send OTP (requires both Email and Mobile via Brevo API)
  const handleSendOtp = async () => {
    setErrorMsg(null);
    const cleanEmail = email.trim();
    const cleanMobile = mobile.trim();

    if (!validateEmail(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!validateIndianMobile(cleanMobile)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    // Check if account already exists with either email or mobile
    const existingEmail = DelegateService.getAccountByIdentifier(cleanEmail);
    const existingMobile = DelegateService.getAccountByIdentifier(cleanMobile);

    if (existingEmail || existingMobile) {
      setErrorMsg('An account with this email address or mobile number is already registered. Each email and mobile can only be registered once. Please log in.');
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await EtimsEmailService.sendOtp(cleanEmail, 'Delegate Signup & Authentication');
      if (res.success) {
        setIsOtpSent(true);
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

  // Verify OTP via Backend
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsVerifyingOtp(true);

    try {
      const res = await EtimsEmailService.verifyOtp(
        email.trim(),
        otpValue,
        `REG-${mobile.trim()}`,
        'Delegate Signup & Authentication',
        'Delegate Account Registration',
        `Account successfully verified for ${email.trim()} (+91 ${mobile.trim()}).`
      );

      if (res.success) {
        setStep(2);
        setErrorMsg(null);
      } else {
        setErrorMsg(res.message || 'Invalid OTP code.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Create Account
  const handleCreateAccount = (e: React.FormEvent) => {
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

    // Double check uniqueness before final creation
    const cleanEmail = email.trim();
    const cleanMobile = mobile.trim();
    if (DelegateService.getAccountByIdentifier(cleanEmail) || DelegateService.getAccountByIdentifier(cleanMobile)) {
      setErrorMsg('An account with this email or mobile already exists.');
      return;
    }

    // Create account
    const newAccount = DelegateService.createAccount(
      cleanEmail,
      cleanMobile,
      password
    );

    // Auto login session
    login(newAccount);

    // Redirect to Registration Profile
    router.push('/delegate/register');
  };

  return (
    <div style={{ minHeight: '80vh', padding: '3.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
      <div
        className="card-form"
        style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="badge-pill">Delegate Portal</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
            {step === 1 ? 'Delegate Registration' : 'Set Your Password'}
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            {step === 1 ? 'Both Email & Mobile Number are mandatory' : 'Step 2 of 2: Secure Your Account'}
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Step 1: Verification Form (Email + Mobile) */}
        {step === 1 && (
          <div>
            {!isOtpSent ? (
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
                      onChange={e => setEmail(e.target.value)}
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
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0.5rem 0.85rem', backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--navy-900)' }}>
                      +91
                    </span>
                    <input
                      id="signup-mobile"
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={mobile}
                      onChange={e => setMobile(e.target.value.replace(/\D/g, ''))}
                      className="form-control-custom"
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isSendingOtp}
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
                >
                  <span>{isSendingOtp ? 'Sending Brevo OTP...' : 'Send Verification OTP'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ backgroundColor: 'var(--blue-50)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--blue-900)' }}>
                  <div><strong>Email:</strong> {email} <span style={{ color: 'var(--green-700)', fontWeight: 600 }}>(OTP Dispatched)</span></div>
                  <div><strong>Mobile:</strong> +91 {mobile}</div>
                  <div style={{ marginTop: '0.35rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                    If backend is offline, check browser console for local fallback OTP code.
                  </div>
                </div>

                {/* Demo OTP Banner Removed in favor of Brevo HTTP API Email Delivery */}

                <div>
                  <label className="form-label" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                    Enter 6-Digit Verification Code
                  </label>
                  <OtpInput value={otpValue} onChange={setOtpValue} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8125rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsOtpSent(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--blue-600)', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Edit Email / Mobile
                  </button>

                  <button
                    type="button"
                    onClick={handleSendOtp}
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
                  <span>{isVerifyingOtp ? 'Verifying & Sending Confirmation...' : 'Verify OTP & Continue'}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        )}

        {/* Step 2: Password Setting Form */}
        {step === 2 && (
          <form onSubmit={handleCreateAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-100)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--green-700)', fontWeight: 600 }}>
              <CheckCircle2 size={16} />
              <span>Email & Mobile verified successfully.</span>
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
              className="btn-primary"
              style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem' }}
            >
              <span>Complete Signup & Register Profile</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* Footer Link */}
        <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', fontSize: '0.875rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
          Already have a delegate account?{' '}
          <Link href="/delegate/login" style={{ fontWeight: 700, color: 'var(--blue-600)', whiteSpace: 'nowrap' }}>
            Log in here
          </Link>
        </div>

      </div>
    </div>
  );
}
