'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin, ArrowRight, UserPlus, Layers } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { Countdown } from './Countdown';

export const HeroSection: React.FC = () => {
  return (
    <section
      style={{
        background: 'linear-gradient(180deg, var(--navy-900) 0%, var(--navy-950) 100%)',
        color: '#FFFFFF',
        paddingTop: '4rem',
        paddingBottom: '5rem',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div className="container-custom" style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
        
        {/* Green-Dot Badge Pill */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: 'var(--radius-pill)', padding: '0.4rem 1.15rem', marginBottom: '1.5rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--green-600)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#E2E8F0', letterSpacing: '0.02em' }}>
            1st National Conference • Physical Mode • NSIT Bihta, Patna
          </span>
        </div>

        {/* Big H1 Header */}
        <h1 style={{ color: '#FFFFFF', marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          ETIMS <span style={{ color: '#60A5FA' }}>2027</span>
        </h1>

        {/* Subtitle */}
        <p style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.45rem)', color: '#CBD5E1', maxWidth: '850px', margin: '0 auto 1.25rem auto', fontWeight: 500, lineHeight: 1.4 }}>
          {BROCHURE_DATA.conference.name}
        </p>

        {/* Amber Italic Uppercase Tagline */}
        <p style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(0.8125rem, 1.8vw, 0.95rem)', color: 'var(--amber-500)', fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, maxWidth: '780px', margin: '0 auto 1.75rem auto' }}>
          &ldquo;{BROCHURE_DATA.conference.tagline}&rdquo;
        </p>

        {/* Two Information Chips */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.875rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 'var(--radius-pill)', padding: '0.45rem 1rem', fontSize: '0.8125rem', color: '#F1F5F9' }}>
            <Calendar size={15} style={{ color: 'var(--amber-500)' }} />
            <span style={{ fontWeight: 600 }}>{BROCHURE_DATA.conference.dates}</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: 'var(--radius-pill)', padding: '0.45rem 1rem', fontSize: '0.8125rem', color: '#F1F5F9' }}>
            <MapPin size={15} style={{ color: 'var(--amber-500)' }} />
            <span style={{ fontWeight: 600 }}>{BROCHURE_DATA.conference.venueAddress}</span>
          </div>
        </div>

        {/* Countdown Timer */}
        <Countdown />

        {/* Three Primary CTAs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link
            href="/participant/submit-paper"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--blue-600)',
              color: '#FFFFFF',
              padding: '0.85rem 1.75rem',
              borderRadius: 'var(--radius-pill)',
              fontWeight: 700,
              fontSize: '0.9375rem',
              textDecoration: 'none',
              boxShadow: '0 0 25px rgba(29, 78, 216, 0.5), 0 4px 12px rgba(29, 78, 216, 0.3)',
              transition: 'all 0.2s ease'
            }}
          >
            <span>Submit Full Paper</span>
            <ArrowRight size={17} />
          </Link>

          <Link
            href="/participant/signup"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              padding: '0.85rem 1.75rem',
              borderRadius: 'var(--radius-pill)',
              fontWeight: 600,
              fontSize: '0.9375rem',
              textDecoration: 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <UserPlus size={17} />
            <span>Register as Delegate</span>
          </Link>

          <Link
            href="/tracks"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'var(--amber-500)',
              color: '#FFFFFF',
              padding: '0.85rem 1.75rem',
              borderRadius: 'var(--radius-pill)',
              fontWeight: 700,
              fontSize: '0.9375rem',
              textDecoration: 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <Layers size={17} />
            <span>Explore 8 Tracks</span>
          </Link>
        </div>

      </div>
    </section>
  );
};
