'use client';

import React from 'react';
import { useCountdown } from '@/hooks/useCountdown';
import { BROCHURE_DATA } from '@/data/brochureData';

export const Countdown: React.FC = () => {
  const { formatted, isMounted } = useCountdown(BROCHURE_DATA.conference.startDateIso);

  if (!isMounted) return null;

  const tiles = [
    { label: 'DAYS', value: formatted.days, color: 'var(--brand-rose)' },
    { label: 'HOURS', value: formatted.hours, color: 'var(--accent-gold)' },
    { label: 'MINUTES', value: formatted.minutes, color: 'var(--brand-rose)' },
    { label: 'SECONDS', value: formatted.seconds, color: 'var(--info-blue)' },
  ];

  return (
    <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '2.5rem' }}>
      <div
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.78rem',
          fontWeight: 800,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--accent-gold)',
          marginBottom: '1rem',
        }}
      >
        COUNTDOWN TO CONFERENCE OPENING
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        {tiles.map((tile, idx) => (
          <div
            key={idx}
            className="live-card"
            style={{
              padding: '1rem 1.25rem',
              minWidth: '92px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(1.75rem, 4vw, 2.35rem)',
                fontWeight: 800,
                color: tile.color,
                lineHeight: 1,
              }}
            >
              {tile.value}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.6875rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'var(--muted)',
                marginTop: '0.35rem',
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
