'use client';

import React from 'react';
import { evaluatePasswordStrength } from '@/utils/passwordStrength';
import { Check, X } from 'lucide-react';

interface StrengthMeterProps {
  password: string;
}

export const StrengthMeter: React.FC<StrengthMeterProps> = ({ password }) => {
  const strength = evaluatePasswordStrength(password);

  const checks = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'One uppercase letter (A–Z)', valid: /[A-Z]/.test(password) },
    { label: 'One lowercase letter (a–z)', valid: /[a-z]/.test(password) },
    { label: 'One numeric digit (0–9)', valid: /[0-9]/.test(password) }
  ];

  if (!password) return null;

  return (
    <div style={{ marginTop: '0.625rem' }}>
      {/* Progress Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted)' }}>Password Strength:</span>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: strength.color }}>{strength.label}</span>
      </div>

      <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--border)', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.75rem' }}>
        <div
          style={{
            width: `${strength.percent}%`,
            height: '100%',
            backgroundColor: strength.color,
            transition: 'width 0.3s ease, background-color 0.3s ease'
          }}
        />
      </div>

      {/* Rules checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.75rem' }}>
        {checks.map((c, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: c.valid ? 'var(--green-600)' : 'var(--muted)' }}>
            {c.valid ? <Check size={12} /> : <X size={12} />}
            <span>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
