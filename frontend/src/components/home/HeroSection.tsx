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
        background: 'linear-gradient(155deg, var(--bg-blush) 0%, var(--bg) 55%, var(--surface-alt) 100%)',
        color: 'var(--text)',
        paddingTop: '4rem',
        paddingBottom: '5rem',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="container-custom" style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-pill)',
            padding: '0.4rem 1.15rem',
            marginBottom: '1.5rem',
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--brand-rose)', display: 'inline-block' }} />
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)', letterSpacing: '0.02em', fontFamily: 'var(--font-sans)' }}>
            1st National Conference · Physical Mode · NSIT Bihta, Patna
          </span>
        </div>

        <h1 style={{ color: 'var(--burgundy)', marginBottom: '1rem', letterSpacing: '-0.03em' }}>
          ETIMS <span style={{ color: 'var(--accent-gold)' }}>2027</span>
        </h1>

        <p style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.45rem)', color: 'var(--text)', maxWidth: '850px', margin: '0 auto 1.25rem auto', fontWeight: 500, lineHeight: 1.4 }}>
          {BROCHURE_DATA.conference.name}
        </p>

        <p style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(0.8125rem, 1.8vw, 0.95rem)', color: 'var(--brand-rose)', fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700, maxWidth: '780px', margin: '0 auto 1.75rem auto' }}>
          &ldquo;{BROCHURE_DATA.conference.tagline}&rdquo;
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.875rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-pill)', padding: '0.45rem 1rem', fontSize: '0.8125rem', color: 'var(--burgundy)' }}>
            <Calendar size={15} style={{ color: 'var(--accent-gold)' }} />
            <span style={{ fontWeight: 600 }}>{BROCHURE_DATA.conference.dates}</span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-pill)', padding: '0.45rem 1rem', fontSize: '0.8125rem', color: 'var(--burgundy)' }}>
            <MapPin size={15} style={{ color: 'var(--brand-rose)' }} />
            <span style={{ fontWeight: 600 }}>{BROCHURE_DATA.conference.venueAddress}</span>
          </div>
        </div>

        <Countdown />

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link href="/participant/submit-paper" className="btn-primary">
            <span>Submit Full Paper</span>
            <ArrowRight size={17} />
          </Link>

          <Link href="/participant/signup" className="btn-secondary">
            <UserPlus size={17} />
            <span>Register as Delegate</span>
          </Link>

          <Link href="/tracks" className="btn-gold">
            <Layers size={17} />
            <span>Explore 8 Tracks</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
