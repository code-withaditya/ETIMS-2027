'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FileText, UserCheck, ShieldCheck, Award, ArrowRight, Search, CheckCircle2 } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function CallForPapersPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTracks = BROCHURE_DATA.tracks.filter(t => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      t.title.toLowerCase().includes(term) ||
      t.code.toLowerCase().includes(term) ||
      t.description.toLowerCase().includes(term) ||
      t.topics.some(tp => tp.toLowerCase().includes(term))
    );
  });

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-pill">Call for Papers (Provisional)</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Call for Papers & Tracks
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '750px', margin: '0 auto' }}>
            Inviting original, high-quality, unpublished research manuscripts across eight multidisciplinary tracks.
          </p>
        </div>

        {/* 3 Core Info Cards */}
        <div className="row g-4 mb-5">
          <div className="col-lg-4">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div className="icon-tile icon-tile-blue" style={{ marginBottom: '1.25rem' }}>
                <FileText size={22} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                Original Full-Length Papers
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                Manuscripts must report original, previously unpublished research. Abstract strictly 250–300 words. Accepted formats: PDF or DOCX (max 10 MB).
              </p>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div className="icon-tile icon-tile-green" style={{ marginBottom: '1.25rem' }}>
                <UserCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                In-Person Presentation
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                At least one author of each accepted paper must complete delegate registration and present the research in person at NSIT Bihta, Patna.
              </p>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div className="icon-tile icon-tile-amber" style={{ marginBottom: '1.25rem' }}>
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                Screening & Peer Review
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                Submissions undergo preliminary screening for relevance, originality, and similarity, followed by independent peer review. No publication guarantee is made.
              </p>
            </div>
          </div>
        </div>

        {/* 2 Cards: Awards & Who Should Submit */}
        <div className="row g-4 mb-5">
          <div className="col-lg-6">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                <div className="icon-tile icon-tile-purple">
                  <Award size={20} />
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Conference Awards
                </h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                {BROCHURE_DATA.conference.awards.map((aw, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--green-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                      {aw.title} — <span style={{ color: 'var(--muted)', fontWeight: 400 }}>{aw.description}</span>
                    </span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.775rem', color: 'var(--muted)', margin: 0, fontStyle: 'italic' }}>
                *Track-wise awards depend on the volume and quality of eligible submissions and committee evaluation.
              </p>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                <div className="icon-tile icon-tile-blue">
                  <UserCheck size={20} />
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Who Should Submit?
                </h3>
              </div>
              <div className="row g-2">
                {BROCHURE_DATA.conference.whoShouldAttend.map((att, i) => (
                  <div key={i} className="col-sm-6">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                      <CheckCircle2 size={15} style={{ color: 'var(--green-600)', flexShrink: 0 }} />
                      <span>{att}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tracks Explorer Section with Search */}
        <div style={{ marginTop: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <span className="eyebrow">SUBMISSION DOMAINS</span>
              <h2 style={{ color: 'var(--navy-900)' }}>Explore All 8 Technical Tracks</h2>
              <p style={{ color: 'var(--muted)', margin: 0, fontSize: '0.9375rem' }}>
                Select a track to inspect verified brochure topics and submit your manuscript.
              </p>
            </div>

            <div style={{ width: '100%', maxWidth: '320px', position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                type="text"
                placeholder="Search tracks or topics..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="form-control-custom"
                style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
              />
            </div>
          </div>

          <div className="row g-4">
            {filteredTracks.map(track => (
              <div key={track.id} className="col-lg-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span className="mono-track-pill">{track.code}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 500 }}>
                      {track.department}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                    {track.title}
                  </h3>

                  <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                    {track.description}
                  </p>

                  <div style={{ marginBottom: '1.5rem', flex: 1 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-600)', marginBottom: '0.625rem' }}>
                      KEY TOPICS COVERED:
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--text)' }}>
                      {track.topics.map((tp, idx) => (
                        <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                          <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', marginTop: '0.45rem', flexShrink: 0 }} />
                          <span>{tp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--amber-600)', fontWeight: 600 }}>
                      Submissions open after Call for Papers · Jan 2027 (Tentative)
                    </span>

                    <Link
                      href={`/delegate/submit-paper?track=${track.id}`}
                      className="btn-primary"
                      style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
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
    </div>
  );
}
