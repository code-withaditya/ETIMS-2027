'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Shield, ExternalLink, Calendar, Info } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--navy-900)',
        color: '#E2E8F0',
        paddingTop: '4rem',
        paddingBottom: '5rem', // Space for mobile bottom bar
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip'
      }}
    >
      <div className="container-custom" style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
        <div className="row gy-4 mb-5">
          {/* Column 1: Brand & Official Notice Reference */}
          <div className="col-lg-4 col-md-6">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
              <img
                src="/college-logo.png"
                alt="NSIT College Logo"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  objectFit: 'contain',
                  flexShrink: 0,
                  backgroundColor: '#FFFFFF',
                  padding: '3px',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              />
              <div>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF' }}>
                  ETIMS 2027
                </span>
                <div style={{ fontSize: '0.75rem', color: 'var(--amber-500)', fontWeight: 600 }}>
                  NSIT Bihta, Patna
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies. Organized in physical mode at Netaji Subhas Institute of Technology.
            </p>

            {/* Dark Date Card */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 'var(--radius-md)',
                padding: '0.875rem 1rem',
                fontSize: '0.8125rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--amber-500)', fontWeight: 700, marginBottom: '0.25rem' }}>
                <Calendar size={14} />
                <span>23–24 July 2027 (Tentative)</span>
              </div>
              <div style={{ color: '#CBD5E1', fontSize: '0.75rem' }}>
                Netaji Subhas Institute of Technology
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-lg-3 col-md-6">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.25rem' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem' }}>
              <li>
                <Link href="/about" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  About Conference
                </Link>
              </li>
              <li>
                <Link href="/about-nsit" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  About NSIT Bihta
                </Link>
              </li>
              <li>
                <Link href="/committees" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  Organising Committees
                </Link>
              </li>
              <li>
                <Link href="/call-for-papers" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  Call for Papers
                </Link>
              </li>
              <li>
                <Link href="/tracks" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  8 Technical Tracks (T1–T8)
                </Link>
              </li>
              <li>
                <Link href="/important-dates" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  Important Dates & Timeline
                </Link>
              </li>
              <li>
                <Link href="/papers/submit" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  Paper Submission Portal
                </Link>
              </li>
              <li>
                <Link href="/registration" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  Registration & PhonePe
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Conference Contact */}
          <div className="col-lg-3 col-md-6">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.25rem' }}>
              Conference Contact
            </h4>
            <div style={{ fontSize: '0.875rem', color: '#CBD5E1', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{BROCHURE_DATA.contact.convenor}</div>
                <div style={{ fontSize: '0.8125rem', color: '#94A3B8' }}>{BROCHURE_DATA.contact.convenorDesignation}</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ color: 'var(--amber-500)', flexShrink: 0, marginTop: '0.2rem' }} />
                <span>{BROCHURE_DATA.contact.address}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Mail size={15} style={{ color: 'var(--amber-500)', flexShrink: 0 }} />
                <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  {BROCHURE_DATA.contact.email}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Phone size={15} style={{ color: 'var(--amber-500)', flexShrink: 0 }} />
                <a href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`} style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  {BROCHURE_DATA.contact.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Policies & Staff Portal Entry */}
          <div className="col-lg-2 col-md-6">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.25rem' }}>
              Management
            </h4>
            <p style={{ fontSize: '0.775rem', color: '#94A3B8', lineHeight: 1.5, marginBottom: '1.25rem' }}>
              Peer review is strictly independent. Publication arrangements are being explored. No publication or indexing guarantee is made.
            </p>

            {/* Amber-outlined Shield Button (Change #2: Sole public entry point to Staff Admin) */}
            <Link
              href="/admin/login"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 0.85rem',
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                color: 'var(--amber-500)',
                border: '1px solid var(--amber-500)',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.785rem',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'all var(--duration-fast) ease'
              }}
            >
              <Shield size={14} />
              <span>Staff Admin CMS Portal</span>
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            alignItems: 'center',
            textAlign: 'center',
            fontSize: '0.775rem',
            color: '#64748B'
          }}
        >
          <div>
            © 2027 ETIMS, Netaji Subhas Institute of Technology (NSIT), Bihta, Patna. All rights reserved.
          </div>
          <div>
            Built for ETIMS 2027 Conference Platform • Developed by Student Engineering Team
          </div>
        </div>
      </div>
    </footer>
  );
};
