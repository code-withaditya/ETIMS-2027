'use client';

import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const TopBar: React.FC = () => {
  return (
    <header className="top-bar-wrapper" style={{ backgroundColor: 'var(--navy-900)', color: '#E2E8F0', fontSize: '0.8125rem', width: '100%', maxWidth: '100vw', overflowX: 'hidden', boxSizing: 'border-box' }}>
      <div className="container-custom" style={{ minHeight: '38px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.375rem 1rem', width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }}>
        {/* Left Side: Address only */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'nowrap', minWidth: 0, overflow: 'hidden' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--amber-500)', display: 'inline-block', flexShrink: 0 }} />
            <MapPin size={13} style={{ color: 'var(--amber-500)', flexShrink: 0 }} />
            <span style={{ color: '#F8FAFC', fontWeight: 500, fontSize: '0.75rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>NSIT Bihta, Patna – 801106</span>
          </span>
        </div>

        {/* Right Side: Convenor Email & Phone (Desktop only, per Section 3 Change #1) */}
        <div className="d-none d-md-flex" style={{ alignItems: 'center', gap: '1.25rem' }}>
          <a
            href={`mailto:${BROCHURE_DATA.contact.email}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#E2E8F0', textDecoration: 'none' }}
            title="Email Conference Convenor"
          >
            <Mail size={13} style={{ color: 'var(--amber-500)' }} />
            <span>{BROCHURE_DATA.contact.email}</span>
          </a>

          <a
            href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', color: '#E2E8F0', textDecoration: 'none' }}
            title="Call Conference Convenor"
          >
            <Phone size={13} style={{ color: 'var(--amber-500)' }} />
            <span>{BROCHURE_DATA.contact.phone}</span>
          </a>
        </div>
      </div>
    </header>
  );
};
