'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Copy, Check, ArrowRight, Cpu, Building2, Zap, Cog, Radio, Atom, BarChart3, BookOpen, Layers } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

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

  // Map each track to its image path and count
  const trackDetails: Record<string, { image: string; countLabel: string }> = {
    T1: { image: '/track/t7-management.png', countLabel: '6 official topics' },
    T2: { image: '/track/t6-applied-science.png', countLabel: '6 official topics' },
    T3: { image: '/track/t3-electrical.png', countLabel: '7 official topics' },
    T4: { image: '/track/t4-mechanical.png', countLabel: '6 official topics' },
    T5: { image: '/track/t5-ece.png', countLabel: '7 official topics' },
    T6: { image: '/track/t2-civil.png', countLabel: '8 official topics' },
    T7: { image: '/track/t1-cs-ai.png', countLabel: '8 official topics' },
    T8: { image: '/track/t8-humanities.png', countLabel: '8 official topics' },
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
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom">
        
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt, #F1F5F9)', 
            color: 'var(--navy-900, #0B1F3A)', 
            border: '1px solid var(--border, #E2E8F0)', 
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
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Conference Tracks & Subthemes
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted, #475569)', maxWidth: '800px', margin: '0 auto 1.5rem auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            ETIMS 2027 invites original, unpublished research papers across eight tracks. Related multidisciplinary contributions are also welcome.
          </p>
        </div>

        {/* Search Bar */}
        <div style={{ maxWidth: '620px', margin: '0 auto 3.5rem auto', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted, #475569)' }} />
          <input
            type="text"
            placeholder="Search tracks, subthemes, keywords (e.g., AI, VLSI, Smart Grid, ESG)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.9rem 1.25rem 0.9rem 3.25rem',
              borderRadius: '50px',
              border: '1px solid var(--border, #E2E8F0)',
              backgroundColor: 'var(--surface, #FFFFFF)',
              color: 'var(--text, #0F172A)',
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
                background: 'var(--surface-alt, #F1F5F9)',
                border: 'none',
                borderRadius: '50px',
                padding: '0.25rem 0.75rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--muted, #475569)',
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
          <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              No matching tracks found
            </h3>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted, #475569)', marginBottom: '1.5rem' }}>
              No tracks or subthemes match &quot;{searchTerm}&quot;. Try adjusting your search query or clear the search to view all tracks.
            </p>
            <button
              onClick={() => setSearchTerm('')}
              style={{
                background: '#F59E0B',
                color: '#0F172A',
                border: 'none',
                padding: '0.75rem 1.75rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)'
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
                  <div style={{ 
                    background: 'var(--surface, #FFFFFF)', 
                    border: '1px solid var(--border, #E2E8F0)', 
                    borderRadius: '20px', 
                    overflow: 'hidden', 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                  }}>
                    
                    {/* Track Image Banner */}
                    <div style={{ width: '100%', height: '180px', position: 'relative', backgroundColor: '#0B1F3A', overflow: 'hidden' }}>
                      <Image 
                        src={detail.image} 
                        alt={track.title} 
                        fill 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', opacity: 0.9 }} 
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(11,31,58,0.85) 0%, rgba(11,31,58,0.2) 60%, transparent 100%)' }} />
                      
                      {/* Floating Pill & Copy Button */}
                      <div style={{ position: 'absolute', bottom: '1rem', left: '1.25rem', right: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 2 }}>
                        <div>
                          <span style={{ 
                            display: 'inline-block',
                            background: '#F59E0B', 
                            color: '#0F172A', 
                            padding: '0.2rem 0.75rem', 
                            borderRadius: '50px', 
                            fontSize: '0.75rem', 
                            fontWeight: 800, 
                            fontFamily: '"Plus Jakarta Sans", sans-serif',
                            letterSpacing: '0.05em',
                            marginBottom: '0.3rem'
                          }}>
                            {track.code.replace('TRACK ', '')}
                          </span>
                          <div style={{ fontSize: '0.75rem', color: '#E2E8F0', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
                            {track.department}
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
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            border: 'none',
                            fontSize: '0.75rem',
                            color: '#0F172A',
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontFamily: '"Plus Jakarta Sans", sans-serif'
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
                        <div style={{ 
                          width: '40px', 
                          height: '40px', 
                          borderRadius: '12px', 
                          background: 'rgba(245, 158, 11, 0.15)', 
                          color: '#D97706', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '0.1rem'
                        }}>
                          {getIcon(track.icon)}
                        </div>
                        <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', lineHeight: 1.25, margin: 0 }}>
                          {track.title}
                        </h3>
                      </div>

                      <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted, #475569)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                        {track.description}
                      </p>

                      {/* Scope & Topics List */}
                      <div style={{ marginBottom: '1.75rem', flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D97706', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                            SCOPE & SUBTHEMES:
                          </span>
                          <span className="tabular-nums" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted, #475569)', backgroundColor: 'var(--surface-alt, #F1F5F9)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                            {detail.countLabel}
                          </span>
                        </div>

                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text, #0F172A)' }}>
                          {track.topics.map((tp, idx) => (
                            <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontFamily: '"Newsreader", Georgia, serif' }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#D97706', marginTop: '0.45rem', flexShrink: 0 }} />
                              <span style={{ lineHeight: 1.5 }}>{tp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Card Footer */}
                      <div style={{ borderTop: '1px solid var(--border, #E2E8F0)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <span className="tabular-nums" style={{ fontSize: '0.775rem', color: '#D97706', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                          Submissions Open · ETIMS 2027
                        </span>

                        <Link
                          href={`/participant/submit-paper?track=${track.id}`}
                          style={{
                            background: '#0B1F3A',
                            color: '#FFFFFF',
                            padding: '0.5rem 1.1rem',
                            borderRadius: '50px',
                            fontWeight: 700,
                            fontSize: '0.825rem',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontFamily: '"Plus Jakarta Sans", sans-serif',
                            transition: 'background 0.2s ease'
                          }}
                        >
                          <span>Submit to {track.id}</span>
                          <ArrowRight size={14} />
                        </Link>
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
