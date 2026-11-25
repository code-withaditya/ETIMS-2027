'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Copy, Check, ArrowRight, Cpu, Building2, Zap, Cog, Radio, Atom, BarChart3, BookOpen } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function TracksPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedTrack, setCopiedTrack] = useState<string | null>(null);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu': return <Cpu size={22} />;
      case 'Building2': return <Building2 size={22} />;
      case 'Zap': return <Zap size={22} />;
      case 'Cog': return <Cog size={22} />;
      case 'Radio': return <Radio size={22} />;
      case 'Atom': return <Atom size={22} />;
      case 'BarChart3': return <BarChart3 size={22} />;
      case 'BookOpen': return <BookOpen size={22} />;
      default: return <Cpu size={22} />;
    }
  };

  const copyTrackInfo = (track: typeof BROCHURE_DATA.tracks[0]) => {
    const text = `${track.code}: ${track.title}\n\nTopics:\n• ${track.topics.join('\n• ')}\n\nETIMS 2027 — NSIT Bihta, Patna`;
    navigator.clipboard.writeText(text);
    setCopiedTrack(track.id);
    setTimeout(() => setCopiedTrack(null), 2000);
  };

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
          <div className="badge-pill">Call for Papers</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            8 Technical Tracks (T1–T8)
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '750px', margin: '0 auto' }}>
            Verified topic domains spanning Engineering, Science, Management, and Humanities disciplines.
          </p>
        </div>

        {/* Search Bar */}
        <div style={{ maxWidth: '580px', margin: '0 auto 3rem auto', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search tracks or topics (e.g. AI, VLSI, smart grids, FinTech)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="form-control-custom"
            style={{ paddingLeft: '2.75rem', borderRadius: 'var(--radius-pill)' }}
          />
        </div>

        {/* 2-Column Track Cards */}
        <div className="row g-4">
          {filteredTracks.map(track => (
            <div key={track.id} id={track.id} className="col-lg-6">
              <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '2rem' }}>
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className="icon-tile icon-tile-blue">
                      {getIcon(track.icon)}
                    </div>
                    <div>
                      <span className="mono-track-pill">{track.code}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                        {track.department}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyTrackInfo(track)}
                    title="Copy track topics to clipboard"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.35rem 0.65rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--surface-alt)',
                      border: '1px solid var(--border)',
                      fontSize: '0.75rem',
                      color: 'var(--muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {copiedTrack === track.id ? (
                      <>
                        <Check size={13} style={{ color: 'var(--green-600)' }} />
                        <span style={{ color: 'var(--green-600)', fontWeight: 600 }}>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Title & Description */}
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                  {track.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  {track.description}
                </p>

                {/* Topics list */}
                <div style={{ marginBottom: '1.75rem', flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-600)', marginBottom: '0.625rem' }}>
                    KEY TOPICS COVERED:
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.8125rem', color: 'var(--text)' }}>
                    {track.topics.map((tp, idx) => (
                      <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', marginTop: '0.45rem', flexShrink: 0 }} />
                        <span style={{ lineHeight: 1.45 }}>{tp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer with computed status and action */}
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
  );
}
