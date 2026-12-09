'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, CheckCircle2, ShieldCheck, Award } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function TrackGuidelinesPage() {
  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom">
        
        {/* Hero Header Card */}
        <div style={{ 
          background: 'var(--surface, #FFFFFF)', 
          border: '1px solid var(--border, #E2E8F0)', 
          borderRadius: '24px', 
          padding: '3rem 2.5rem', 
          marginBottom: '3.5rem', 
          textAlign: 'center', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.03)' 
        }}>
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
            AUTHOR INSTRUCTIONS & REVIEW PROTOCOL
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Track Guidelines & Author Instructions
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted, #475569)', maxWidth: '850px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            ETIMS 2027 · Netaji Subhas Institute of Technology (NSIT), Bihta, Patna
          </p>
        </div>

        {/* Two-Column Main Content */}
        <div className="row g-4 mb-5">
          
          {/* Left Column: Manuscript & Abstract Rules */}
          <div className="col-lg-7">
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(37, 99, 235, 0.12)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                  Manuscript & Abstract Rules
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted, #475569)', lineHeight: 1.7 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Originality & Scope:</strong> All submissions must report original, previously unpublished full-length research manuscripts addressing contemporary challenges across technical and multidisciplinary domains.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Abstract Guideline:</strong> Abstracts must be strictly 250–300 words with 4–5 keywords, formatted according to standard IEEE/academic templates.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Screening & Peer Review:</strong> Submissions undergo preliminary similarity and relevance screening, followed by double-blind or independent peer review by academic experts.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Presentation Obligation:</strong> At least one author of each accepted paper must complete delegate registration and present the research in person at NSIT Bihta, Patna.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Review & Publication Notice */}
          <div className="col-lg-5" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={20} />
                  </div>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                    Review & Publication Notice
                  </h3>
                </div>
                <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted, #475569)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                  {BROCHURE_DATA.conference.reviewPolicyStatement}
                </p>
              </div>

              <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '1rem', fontSize: '0.85rem', color: '#DC2626', fontFamily: '"Newsreader", Georgia, serif', fontStyle: 'italic' }}>
                *No absolute publication or indexing guarantee is made prior to formal publisher confirmation.
              </div>
            </div>
          </div>

        </div>

        {/* Track-Wise Scope Summary (T1–T8) */}
        <div>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.4rem' }}>
              Track-Wise Scope Summary (T1–T8)
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted, #475569)', margin: 0 }}>
              Review the eight multidisciplinary research tracks accepted for ETIMS 2027.
            </p>
          </div>

          <div className="row g-4">
            {BROCHURE_DATA.tracks.map(track => (
              <div key={track.id} className="col-lg-6">
                <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ background: '#F59E0B', color: '#0F172A', padding: '0.2rem 0.75rem', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>
                      {track.code}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted, #475569)', fontWeight: 500, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                      {track.department}
                    </span>
                  </div>

                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
                    {track.title}
                  </h3>

                  <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted, #475569)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                    {track.description}
                  </p>

                  <div style={{ borderTop: '1px solid var(--border, #E2E8F0)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: 'auto' }}>
                    <Link
                      href="/tracks"
                      style={{ color: '#2563EB', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
                    >
                      View All Track Topics →
                    </Link>

                    <a
                       href="http://localhost:3000/participant/login/"
                      style={{
                        background: '#0B1F3A',
                        color: '#FFFFFF',
                        padding: '0.5rem 1.25rem',
                        borderRadius: '50px',
                        fontWeight: 700,
                        fontSize: '0.825rem',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontFamily: '"Plus Jakarta Sans", sans-serif'
                      }}
                    >
                      <span>Submit Paper</span>
                      <ArrowRight size={14} />
                    </a>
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
