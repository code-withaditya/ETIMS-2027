import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Calendar, ShieldCheck, Download } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export async function generateStaticParams() {
  return BROCHURE_DATA.tracks.map((track) => ({
    slug: track.id.toLowerCase(),
  }));
}

export default function SingleTrackPage({ params }: { params: { slug: string } }) {
  const trackId = params.slug.toUpperCase();
  const track = BROCHURE_DATA.tracks.find(t => t.id === trackId);

  if (!track) {
    notFound();
  }

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-narrow">
        <div style={{ marginBottom: '2rem' }}>
          <Link
            href="/tracks"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--blue-600)',
              fontWeight: 600,
              fontSize: '0.875rem',
              textDecoration: 'none'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to All 8 Tracks</span>
          </Link>
        </div>

        <div className="card-academic" style={{ padding: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <span className="mono-track-pill" style={{ fontSize: '0.875rem', padding: '0.35rem 0.85rem' }}>
              {track.code}
            </span>
            <span style={{ fontSize: '0.875rem', color: 'var(--muted)', fontWeight: 600 }}>
              {track.department}
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', color: 'var(--navy-900)', marginBottom: '1rem' }}>
            {track.title}
          </h1>

          <p style={{ fontSize: '1.05rem', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '2rem' }}>
            {track.description}
          </p>

          <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.75rem', borderRadius: 'var(--radius-lg)', marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--blue-600)', marginBottom: '1rem' }}>
              OFFICIAL BROCHURE TOPICS INCLUDED:
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {track.topics.map((tp, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--blue-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.9375rem', fontWeight: 500, color: 'var(--navy-900)' }}>
                    {tp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Submission CTA box */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.9375rem' }}>
                Submission Window
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--amber-600)', fontWeight: 600 }}>
                Opens January 2027 (Tentative) • Full papers due 30 March 2027
              </div>
            </div>

            <Link
              href={`/participant/submit-paper?track=${track.id}`}
              className="btn-primary"
            >
              <span>Submit Manuscript to {track.id}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
