'use client';

import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const TopBar: React.FC = () => {
  return (
    <header
      className="top-bar-wrapper"
      style={{
        backgroundColor: 'var(--surface-alt)',
        color: 'var(--burgundy)',
        borderBottom: '1px solid var(--border)',
        fontSize: '0.8125rem',
        width: '100%',
        maxWidth: '100vw',
        boxSizing: 'border-box',
      }}
    >
      <div
        className="container-custom"
        style={{
          minHeight: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.35rem 1rem',
          width: '100%',
          maxWidth: '1240px',
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'nowrap', minWidth: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--gold-bright)', display: 'inline-block', flexShrink: 0 }} />
            <MapPin size={13} style={{ color: 'var(--brand-rose)', flexShrink: 0 }} />
            <span style={{ color: 'var(--burgundy)', fontWeight: 600, fontSize: '0.75rem', fontFamily: 'var(--font-sans)' }}>
              NSIT Bihta, Patna – 801106
            </span>
          </span>
        </div>

        <div className="d-none d-md-flex" style={{ alignItems: 'center', gap: '1.25rem', fontFamily: 'var(--font-sans)', fontSize: '0.76rem' }}>
          <a
            href={`mailto:${BROCHURE_DATA.contact.email}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--burgundy)', textDecoration: 'none', fontWeight: 600 }}
            title="Email Conference Convenor"
          >
            <Mail size={13} style={{ color: 'var(--brand-rose)' }} />
            <span>{BROCHURE_DATA.contact.email}</span>
          </a>

          <a
            href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--burgundy)', textDecoration: 'none', fontWeight: 600 }}
            title="Call Conference Convenor"
          >
            <Phone size={13} style={{ color: 'var(--accent-gold)' }} />
            <span>{BROCHURE_DATA.contact.phone}</span>
          </a>
        </div>
      </div>
    </header>
  );
};
