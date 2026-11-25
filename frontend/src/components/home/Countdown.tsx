'use client';

import React from 'react';
import { useCountdown } from '@/hooks/useCountdown';
import { BROCHURE_DATA } from '@/data/brochureData';

export const Countdown: React.FC = () => {
  const { formatted, isComplete, isMounted } = useCountdown(BROCHURE_DATA.conference.startDateIso);

  // Don't render on server — avoids hydration mismatch from time-dependent values
  if (!isMounted) return null;

  const tiles = [
    { label: 'DAYS', value: formatted.days, color: 'var(--amber-500)', bg: 'rgba(245, 158, 11, 0.12)' },
    { label: 'HOURS', value: formatted.hours, color: 'var(--blue-600)', bg: 'rgba(29, 78, 216, 0.12)' },
    { label: 'MINUTES', value: formatted.minutes, color: 'var(--green-600)', bg: 'rgba(22, 163, 74, 0.12)' },
    { label: 'SECONDS', value: formatted.seconds, color: 'var(--purple-500)', bg: 'rgba(168, 85, 247, 0.12)' }
  ];

  return (
    <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '2.5rem' }}>
      <div
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '0.8125rem',
          fontWeight: 700,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'rgba(255, 255, 255, 0.7)',
          marginBottom: '1rem'
        }}
      >
        COUNTDOWN TO CONFERENCE OPENING
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {tiles.map((tile, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: 'rgba(7, 15, 31, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 'var(--radius-lg)',
              padding: '1rem 1.25rem',
              minWidth: '90px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                fontWeight: 800,
                color: tile.color,
                lineHeight: 1
              }}
            >
              {tile.value}
            </div>
            <div
              style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'rgba(255, 255, 255, 0.6)',
                marginTop: '0.35rem'
              }}
            >
              {tile.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
