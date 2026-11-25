'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Award, Handshake, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function AboutConferencePage() {
  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-pill">About ETIMS 2027</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Conference Vision & Scope
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.1rem', maxWidth: '750px', margin: '0 auto' }}>
            A national premier multidisciplinary platform advancing cross-disciplinary technical research and real-world innovation.
          </p>
        </div>

        {/* 3 Numbered Vision Cards */}
        <div className="row g-4 mb-5">
          <div className="col-lg-4">
            <div className="card-academic" style={{ height: '100%' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--blue-50)',
                  color: 'var(--blue-600)',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}
              >
                01
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                Multidisciplinary Vision
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                Integrating Science, Engineering, Management, and Humanities to foster solutions for contemporary technological and societal challenges through cross-disciplinary synergy.
              </p>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card-academic" style={{ height: '100%' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--amber-50)',
                  color: 'var(--amber-600)',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}
              >
                02
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                Physical Mode at NSIT Bihta
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                Hosted physically on the ~9.2-acre campus of Netaji Subhas Institute of Technology, ~30 km west of Patna. Ensuring rich face-to-face peer interactions and session deliberations.
              </p>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card-academic" style={{ height: '100%' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--green-50)',
                  color: 'var(--green-600)',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}
              >
                03
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                Expected Scale & Impact
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                Convening 200–300 delegates across 8 technical tracks with keynote addresses, oral presentations, interactive poster sessions, and panel discussions with eminent academicians.
              </p>
            </div>
          </div>
        </div>

        {/* Amber-50 Policy Callout Box (Verbatim Brochure Statement) */}
        <div
          style={{
            backgroundColor: 'var(--amber-50)',
            border: '1px solid var(--amber-500)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            marginBottom: '3rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="icon-tile icon-tile-amber" style={{ width: '36px', height: '36px', borderRadius: '8px' }}>
              <ShieldCheck size={20} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#92400E', margin: 0 }}>
              Review & Publication Policy (Official Statement)
            </h3>
          </div>
          <p style={{ fontSize: '0.9375rem', color: '#78350F', lineHeight: 1.7, margin: 0, fontWeight: 500 }}>
            {BROCHURE_DATA.conference.reviewPolicyStatement}
          </p>
        </div>

        {/* 2 Cards: Awards and Sponsorship */}
        <div className="row g-4 mb-5">
          <div className="col-lg-6">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div className="icon-tile icon-tile-purple">
                  <Award size={22} />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900)', margin: 0 }}>
                  Conference Awards
                </h3>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
                To encourage scientific excellence and high-impact scholarship, the following honours may be presented based on review and committee decisions:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {BROCHURE_DATA.conference.awards.map((a, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--green-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                    <div>
                      <span style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.875rem' }}>{a.title}: </span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{a.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div className="icon-tile icon-tile-blue">
                  <Handshake size={22} />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900)', margin: 0 }}>
                  Sponsorship Invitation
                </h3>
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                {BROCHURE_DATA.conference.sponsorshipInvitation}
              </p>
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--navy-900)' }}>
                <strong>Partnership Inquiries:</strong> Contact Dr. Atif Hussain at{' '}
                <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>
                  {BROCHURE_DATA.contact.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Centered CTA */}
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link
            href="/registration"
            className="btn-primary"
            style={{ padding: '0.85rem 2rem', fontSize: '1rem' }}
          >
            <span>Proceed to Registration</span>
            <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </div>
  );
}
