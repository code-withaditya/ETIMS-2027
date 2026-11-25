'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, UserCheck } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const ProgrammePanel: React.FC = () => {
  return (
    <section style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        <div
          style={{
            backgroundColor: '#F1F5F9',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: '3rem 2.5rem'
          }}
        >
          <div className="row gy-4">
            {/* Programme Format */}
            <div className="col-lg-5">
              <span className="eyebrow">ACADEMIC SESSIONS</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1.25rem' }}>
                Programme Format
              </h3>
              <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Structured over two rigorous days of interdisciplinary dissemination, presentation, and collaborative networking.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {BROCHURE_DATA.conference.programmeFormat.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <CheckCircle2 size={18} style={{ color: 'var(--green-600)', flexShrink: 0, marginTop: '0.2rem' }} />
                    <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '2rem' }}>
                <Link
                  href="/about"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    color: 'var(--blue-600)',
                    fontWeight: 700,
                    fontSize: '0.9375rem',
                    textDecoration: 'none'
                  }}
                >
                  <span>Read full conference scope and review policies</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Who Should Attend */}
            <div className="col-lg-7">
              <span className="eyebrow">PARTICIPANT PROFILE</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1.25rem' }}>
                Who Should Attend?
              </h3>
              <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
                ETIMS 2027 welcomes registrations and papers from across the academic, corporate, and government spectrum.
              </p>

              <div className="row g-2">
                {BROCHURE_DATA.conference.whoShouldAttend.map((attendee, idx) => (
                  <div key={idx} className="col-sm-6">
                    <div
                      style={{
                        backgroundColor: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.85rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.625rem',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      <div className="icon-tile icon-tile-green" style={{ width: '30px', height: '30px', borderRadius: '6px' }}>
                        <UserCheck size={16} />
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                        {attendee}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
