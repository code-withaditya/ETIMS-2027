'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Copy, Check, ArrowRight, Cpu, Building2, Zap, Cog, Radio, Atom, BarChart3, BookOpen, Layers } from 'lucide-react';
import { BROCHURE_DATA, SHARED_TRACK_IMAGES } from '@/data/brochureData';

export default function TracksPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedTrack, setCopiedTrack] = useState<string | null>(null);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu': return <Cpu size={20} />;
      case 'Building2': return <Building2 size={20} />;
      case 'Zap': return <Zap size={20} />;
      case 'Cog': return <Cog size={20} />;
      case 'Radio': return <Radio size={20} />;
      case 'Atom': return <Atom size={20} />;
      case 'BarChart3': return <BarChart3 size={20} />;
      case 'BookOpen': return <BookOpen size={20} />;
      default: return <Cpu size={20} />;
    }
  };

  // Map each track to its image path and count using SHARED_TRACK_IMAGES
  const trackDetails: Record<string, { image: string; alt: string; countLabel: string }> = {
    T1: { image: SHARED_TRACK_IMAGES.T1.image, alt: SHARED_TRACK_IMAGES.T1.alt, countLabel: '6 official topics' },
    T2: { image: SHARED_TRACK_IMAGES.T2.image, alt: SHARED_TRACK_IMAGES.T2.alt, countLabel: '6 official topics' },
    T3: { image: SHARED_TRACK_IMAGES.T3.image, alt: SHARED_TRACK_IMAGES.T3.alt, countLabel: '7 official topics' },
    T4: { image: SHARED_TRACK_IMAGES.T4.image, alt: SHARED_TRACK_IMAGES.T4.alt, countLabel: '6 official topics' },
    T5: { image: SHARED_TRACK_IMAGES.T5.image, alt: SHARED_TRACK_IMAGES.T5.alt, countLabel: '7 official topics' },
    T6: { image: SHARED_TRACK_IMAGES.T6.image, alt: SHARED_TRACK_IMAGES.T6.alt, countLabel: '8 official topics' },
    T7: { image: SHARED_TRACK_IMAGES.T7.image, alt: SHARED_TRACK_IMAGES.T7.alt, countLabel: '8 official topics' },
    T8: { image: SHARED_TRACK_IMAGES.T8.image, alt: SHARED_TRACK_IMAGES.T8.alt, countLabel: '8 official topics' },
  };

  const copyTrackInfo = (track: typeof BROCHURE_DATA.tracks[0]) => {
    const text = `${track.code}: ${track.title}\n\nTopics:\n• ${track.topics.join('\n• ')}\n\nETIMS 2027 — NSIT Bihta, Patna`;
    navigator.clipboard.writeText(text);
    setCopiedTrack(track.id);
    setTimeout(() => setCopiedTrack(null), 2000);
  };

  const filteredTracks = BROCHURE_DATA.tracks.filter(t => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return true;
    
    // Check if query matches "ai" for artificial intelligence or general substrings
    const titleMatch = t.title.toLowerCase().includes(query) || (query === 'ai' && t.title.toLowerCase().includes('artificial intelligence'));
    const codeMatch = t.code.toLowerCase().includes(query);
    const descMatch = t.description.toLowerCase().includes(query) || (query === 'ai' && t.description.toLowerCase().includes('artificial intelligence'));
    const topicMatch = t.topics.some(tp => tp.toLowerCase().includes(query) || (query === 'ai' && tp.toLowerCase().includes('artificial intelligence')));

    return titleMatch || codeMatch || descMatch || topicMatch;
  });

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt)', 
            color: 'var(--burgundy)', 
            border: '1px solid var(--border)', 
            padding: '0.25rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.8rem', 
            fontWeight: 700, 
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            TECHNICAL DOMAINS
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Conference Tracks & Subthemes
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '800px', margin: '0 auto 1.5rem auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            ETIMS 2027 invites original, unpublished research papers across eight tracks. Related multidisciplinary contributions are also welcome.
          </p>
        </div>

        {/* Search Bar */}
        <div style={{ maxWidth: '620px', margin: '0 auto 3.5rem auto', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search tracks, subthemes, keywords (e.g., AI, VLSI, Smart Grid, ESG)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.9rem 1.25rem 0.9rem 3.25rem',
              borderRadius: '50px',
              border: '1px solid var(--border)',
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              fontSize: '0.95rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
              outline: 'none'
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              style={{
                position: 'absolute',
                right: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'var(--surface-alt)',
                border: 'none',
                borderRadius: '50px',
                padding: '0.25rem 0.75rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--muted)',
                cursor: 'pointer',
                fontFamily: '"Plus Jakarta Sans", sans-serif'
              }}
            >
              Clear
            </button>
          )}
        </div>

        {/* 2-Column Track Cards Grid */}
        {filteredTracks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
              No matching tracks found
            </h3>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
              No tracks or subthemes match &quot;{searchTerm}&quot;. Try adjusting your search query or clear the search to view all tracks.
            </p>
            <button
              onClick={() => setSearchTerm('')}
              style={{
                background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                color: '#FFFFFF',
                border: 'none',
                padding: '0.75rem 1.75rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(190, 24, 93, 0.25)'
              }}
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredTracks.map(track => {
              const detail = trackDetails[track.id] || { image: '/track/t1-cs-ai.png', countLabel: `${track.topics.length} official topics` };
              return (
                <div key={track.id} id={track.id} className="col-lg-6">
                  <div className="live-card" style={{ 
                    borderRadius: '20px', 
                    overflow: 'hidden', 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                  }}>
                    
                    {/* Track Image Banner */}
                    <div style={{ width: '100%', height: '180px', position: 'relative', backgroundColor: 'var(--surface-alt)', overflow: 'hidden' }}>
                       <Image 
                         src={detail.image} 
                         alt={detail.alt} 
                         fill 
                         style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', opacity: 0.92 }} 
                         onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                       />
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(122, 31, 61, 0.88) 0%, rgba(122, 31, 61, 0.22) 60%, transparent 100%)' }} />
                      
                      {/* Floating Pill & Copy Button */}
                      <div style={{ position: 'absolute', bottom: '1rem', left: '1.25rem', right: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span className="track-badge-circle" style={{ width: '38px', height: '38px', fontSize: '0.82rem', border: '1.5px solid rgba(251, 191, 36, 0.7)' }}>
                            {track.code.replace('TRACK ', '')}
                          </span>
                          <div style={{ fontSize: '0.78rem', color: '#FDF2F8', fontFamily: 'var(--font-sans)', fontWeight: 700 }}>
                            {track.id === 'T3' ? 'Department of Electrical Engineering' : track.department}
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
                            borderRadius: 'var(--radius-md, 8px)',
                            backgroundColor: 'rgba(255, 255, 255, 0.94)',
                            border: 'none',
                            fontSize: '0.75rem',
                            color: '#1F1A1C',
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontFamily: 'var(--font-sans)'
                          }}
                        >
                          {copiedTrack === track.id ? (
                            <>
                              <Check size={13} style={{ color: '#16A34A' }} />
                              <span style={{ color: '#16A34A' }}>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Body Content */}
                    <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      
                      {/* Title with Icon */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', marginBottom: '0.75rem' }}>
                        <div className="icon-tile icon-tile-rose" style={{ marginTop: '0.1rem' }}>
                          {getIcon(track.icon)}
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--burgundy)', lineHeight: 1.25, margin: 0 }}>
                          {track.title}
                        </h3>
                      </div>

                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.96rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                        {track.description}
                      </p>

                      {/* Scope & Topics List */}
                      <div style={{ marginBottom: '1.75rem', flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-gold)', fontFamily: 'var(--font-sans)' }}>
                            SCOPE & SUBTHEMES:
                          </span>
                          <span className="tabular-nums" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--burgundy)', backgroundColor: 'var(--surface-alt)', padding: '0.15rem 0.55rem', borderRadius: '999px' }}>
                            {detail.countLabel}
                          </span>
                        </div>

                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text)' }}>
                          {track.topics.map((tp, idx) => (
                            <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontFamily: 'var(--font-body)' }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--brand-rose)', marginTop: '0.45rem', flexShrink: 0 }} />
                              <span style={{ lineHeight: 1.5 }}>{tp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Card Footer */}
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <span className="tabular-nums" style={{ fontSize: '0.775rem', color: 'var(--accent-gold)', fontWeight: 700, fontFamily: 'var(--font-sans)' }}>
                          Submissions Open · ETIMS 2027
                        </span>

                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <Link
                            href={`/topics/${track.id.toLowerCase()}`}
                            className="btn-secondary"
                            style={{ padding: '0.5rem 1rem', fontSize: '0.825rem' }}
                          >
                            Topics
                          </Link>
                          <Link
                            href="/participant/login"
                            className="btn-primary"
                            style={{ padding: '0.5rem 1.15rem', fontSize: '0.825rem' }}
                          >
                            <span>Submit to {track.id}</span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
