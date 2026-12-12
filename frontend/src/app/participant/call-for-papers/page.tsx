'use client';

import React from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { BROCHURE_DATA } from '@/data/brochureData';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';

export default function DelegateCallForPapersPage() {
  return (
    <DelegateGate>
      <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
        <div className="container-custom">
          <div style={{ marginBottom: '2rem' }}>
            <Link
              href="/participant"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--blue-600)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}
            >
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge-pill">Participant Research Portal</div>
            <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)' }}>
              Call for Papers & Track Submission
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.9375rem' }}>
              Select your domain and submit your research directly from your participant session.
            </p>
          </div>

          <div className="row g-4">
            {BROCHURE_DATA.tracks.map(track => (
              <div key={track.id} className="col-lg-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="mono-track-pill">{track.code}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{track.department}</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                    {track.title}
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0, marginBottom: '1rem' }}>
                    {track.description}
                  </p>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--amber-600)', fontWeight: 600 }}>
                      Submissions open Jan 2027
                    </span>
                    <Link
                      href={`/participant/submit-paper?track=${track.id}`}
                      className="btn-primary"
                      style={{ padding: '0.4rem 1rem', fontSize: '0.8125rem' }}
                    >
                      <span>Submit to {track.id}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DelegateGate>
  );
}
