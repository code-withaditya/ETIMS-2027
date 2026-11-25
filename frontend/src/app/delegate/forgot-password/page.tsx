'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { OtpInput } from '@/components/delegate/OtpInput';
import { PasswordField } from '@/components/delegate/PasswordField';
import { StrengthMeter } from '@/components/delegate/StrengthMeter';
import { DelegateService } from '@/services/delegate.service';
import { issueOtp, verifyOtp } from '@/utils/otp';
import { validatePassword } from '@/utils/validators';
import { useOtpTimer } from '@/hooks/useOtpTimer';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { secondsRemaining, canResend, startTimer } = useOtpTimer();

  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Identifier, 2: OTP, 3: New Password
  const [identifier, setIdentifier] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [demoOtpDisplay, setDemoOtpDisplay] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanId = identifier.trim().toLowerCase();
    const account = DelegateService.getAccountByIdentifier(cleanId);
    if (!account) {
      setErrorMsg('No delegate account found with this email or mobile.');
      return;
    }

    const { otp } = issueOtp(cleanId);
    setDemoOtpDisplay(otp);
    setStep(2);
    startTimer(30);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanId = identifier.trim().toLowerCase();
    const res = verifyOtp(cleanId, otpValue);

    if (res.success) {
      setStep(3);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const passValidation = validatePassword(newPassword);
    if (!passValidation.isValid) {
      setErrorMsg(passValidation.errors[0]);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const cleanId = identifier.trim().toLowerCase();
    const updated = DelegateService.updatePassword(cleanId, newPassword);

    if (updated) {
      router.push('/delegate/login?reset=success');
    } else {
      setErrorMsg('Failed to update password. Please try again.');
    }
  };

  return (
    <div style={{ minHeight: '80vh', padding: '3.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg)' }}>
      <div
        className="card-form"
        style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="badge-pill">Account Recovery</div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
            Reset Password
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
            {step === 1 && 'Enter your registered email or mobile number'}
            {step === 2 && 'Enter the verification code sent to your device'}
            {step === 3 && 'Choose a strong new password for your account'}
          </p>
        </div>

        {errorMsg && (
          <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', color: 'var(--red-600)', fontSize: '0.8125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label className="form-label" htmlFor="forgot-id">
                Email or Mobile Number <span style={{ color: 'var(--red-600)' }}>*</span>
              </label>
              <input
                id="forgot-id"
                type="text"
                required
                placeholder="author@institution.edu or 9876543210"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                className="form-control-custom"
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.75rem' }}>
              <span>Send Recovery Code</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {demoOtpDisplay && (
              <div style={{ backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-500)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--amber-600)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Demo Recovery OTP
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', letterSpacing: '0.2em', marginTop: '0.2rem' }}>
                  {demoOtpDisplay}
                </div>
              </div>
            )}

            <div>
              <label className="form-label" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                Enter 6-Digit Verification Code
              </label>
              <OtpInput value={otpValue} onChange={setOtpValue} />
            </div>

            <button
              type="submit"
              disabled={otpValue.length !== 6}
              className="btn-primary"
              style={{ width: '100%', padding: '0.75rem' }}
            >
              <span>Verify Code</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <PasswordField
                id="new-pass"
                label="New Password"
                value={newPassword}
                onChange={setNewPassword}
              />
              <StrengthMeter password={newPassword} />
            </div>

            <div>
              <PasswordField
                id="confirm-new-pass"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.75rem' }}>
              <span>Update Password & Log In</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
          <Link href="/delegate/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--blue-600)', fontSize: '0.875rem', fontWeight: 600 }}>
            <ArrowLeft size={15} />
            <span>Back to login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
