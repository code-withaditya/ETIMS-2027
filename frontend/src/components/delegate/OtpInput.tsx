'use client';

import React, { useRef, useEffect } from 'react';

interface OtpInputProps {
  value: string;
  onChange: (otp: string) => void;
  disabled?: boolean;
}

export const OtpInput: React.FC<OtpInputProps> = ({ value, onChange, disabled }) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Split string into 6 characters
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const val = e.target.value;
    const lastChar = val.slice(-1);

    if (!/^\d*$/.test(lastChar)) return;

    const newDigits = [...digits];
    newDigits[idx] = lastChar;
    const combined = newDigits.join('').slice(0, 6);
    onChange(combined);

    // Auto-advance
    if (lastChar && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim();
    const numeric = pasted.replace(/\D/g, '').slice(0, 6);
    if (numeric) {
      onChange(numeric);
      const focusIndex = Math.min(numeric.length, 5);
      inputsRef.current[focusIndex]?.focus();
    }
  };

  return (
    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
      {Array.from({ length: 6 }).map((_, idx) => (
        <input
          key={idx}
          ref={el => { inputsRef.current[idx] = el; }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digits[idx] || ''}
          onChange={e => handleChange(e, idx)}
          onKeyDown={e => handleKeyDown(e, idx)}
          onPaste={handlePaste}
          disabled={disabled}
          aria-label={`Digit ${idx + 1} of verification code`}
          style={{
            width: '46px',
            height: '52px',
            textAlign: 'center',
            fontSize: '1.35rem',
            fontFamily: 'var(--font-mono)',
            fontWeight: 800,
            borderRadius: 'var(--radius-md)',
            border: digits[idx] ? '2px solid var(--blue-600)' : '1px solid var(--border-strong)',
            backgroundColor: 'var(--surface)',
            color: 'var(--navy-900)',
            outline: 'none',
            boxShadow: digits[idx] ? '0 0 0 3px rgba(29, 78, 216, 0.15)' : 'none'
          }}
        />
      ))}
    </div>
  );
};
