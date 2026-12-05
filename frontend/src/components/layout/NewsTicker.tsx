'use client';

import React, { useState, useEffect } from 'react';
import { Volume2, Pause, Play, X, Bell } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import { Announcement } from '@/types';

export const NewsTicker: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>(BROCHURE_DATA.announcementsDefault);
  const [isPaused, setIsPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const stored = StorageService.get<Announcement[]>(STORE_KEYS.ANNOUNCEMENTS, []);
    if (stored && stored.length > 0) {
      const active = stored.filter(a => a.isTicker && !a.archived);
      if (active.length > 0) {
        setAnnouncements(active);
      }
    }
  }, []);

  if (!isVisible || announcements.length === 0) return null;

  const tickerText = announcements.map(a => a.title).join('  •  ');

  return (
    <div
      role="region"
      aria-label="Conference Notices and Announcements"
      style={{
        backgroundColor: 'var(--amber-50)',
        borderBottom: '1px solid var(--amber-100)',
        padding: '0.4rem 1rem',
        fontSize: '0.8125rem',
        color: '#78350F',
        overflowX: 'hidden',
        width: '100%',
        maxWidth: '100vw'
      }}
    >
      <div className="container-custom" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }}>
        {/* Notice Pill Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', flexShrink: 0 }}>
          <span
            style={{
              backgroundColor: 'var(--amber-500)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.06em',
              padding: '0.15rem 0.5rem',
              borderRadius: 'var(--radius-pill)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            <Bell size={10} />
            NOTICE
          </span>
        </div>

        {/* Marquee/Ticker Track */}
        <div
          style={{ flex: 1, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap', position: 'relative' }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div
            style={{
              display: 'inline-block',
              paddingLeft: '100%',
              animation: isPaused ? 'none' : 'tickerScroll 35s linear infinite',
              fontWeight: 500
            }}
          >
            {tickerText}  •  {tickerText}
          </div>
        </div>

        {/* Controls: Pause/Play & Dismiss */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            aria-label={isPaused ? "Play notice ticker" : "Pause notice ticker"}
            style={{
              background: 'none',
              border: 'none',
              color: '#92400E',
              cursor: 'pointer',
              padding: '0.2rem',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setIsVisible(false)}
            aria-label="Dismiss notice bar"
            style={{
              background: 'none',
              border: 'none',
              color: '#92400E',
              cursor: 'pointer',
              padding: '0.2rem',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes tickerScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
};
