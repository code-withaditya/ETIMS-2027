'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Calendar, FileText, UserCheck, ShieldCheck, Award } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function SubmissionPage() {
  const criticalDates = [
    { label: 'Call for Papers', date: '5 January 2027' },
    { label: 'Full Paper Submission Deadline', date: '30 March 2027' },
    { label: 'Acceptance Notification', date: '31 May 2027' },
    { label: 'Camera-Ready Submission', date: '20 June 2027' },
    { label: 'Early Registration', date: '20 June 2027' },
    { label: 'Final Registration', date: '10 July 2027' },
    { label: 'Conference Dates', date: '23–24 July 2027' }
  ];

  const trackSubtopicCounts: Record<string, string> = {
    T1: '6 subtopics included',
    T2: '6 subtopics included',
    T3: '7 subtopics included',
    T4: '6 subtopics included',
    T5: '7 subtopics included',
    T6: '8 subtopics included',
    T7: '8 subtopics included',
    T8: '8 subtopics included',
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        
        {/* 1. Hero Header Card */}
        <div style={{ 
          background: 'var(--surface)', 
          border: '1px solid var(--border)', 
          borderRadius: '24px', 
          padding: '3rem 2.5rem', 
          marginBottom: '3rem', 
          textAlign: 'center', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.03)' 
        }}>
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
            RESEARCH PORTAL / SUBMISSION
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Full Paper Submission — ETIMS 2027
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '850px', margin: '0 auto 2rem auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Inviting original, unpublished research manuscripts across eight multidisciplinary tracks. Review author guidelines, presentation obligations, and submission milestones below.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              href="/participant/submit-paper"
              style={{
                background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                color: '#FFFFFF',
                padding: '0.85rem 1.85rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.9rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(190, 24, 93, 0.28)'
              }}
            >
              <span>SUBMIT PAPER ONLINE</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/tracks"
              style={{
                background: 'transparent',
                color: 'var(--burgundy)',
                border: '1.5px solid var(--border)',
                padding: '0.85rem 1.85rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.9rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif'
              }}
            >
              <span>BROWSE 8 TRACKS</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* 2. Two-Column Main Content Grid */}
        <div className="row g-4 mb-5">
          
          {/* Left Column (lg:col-span-7) */}
          <div className="col-lg-7" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            
            {/* Author Submission Rules & Requirements Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--info-blue-soft)', color: 'var(--info-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                  Author Submission Rules & Requirements
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                  <CheckCircle2 size={16} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Originality:</strong> Original unpublished full-length papers only.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                  <CheckCircle2 size={16} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Abstract & Keywords:</strong> Abstract ~250–300 words with 4–5 keywords per final publisher template.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                  <CheckCircle2 size={16} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>File Formats:</strong> Accepted formats PDF or DOCX (max 10 MB).</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                  <CheckCircle2 size={16} style={{ color: '#16A34A', marginTop: '0.25rem', flexShrink: 0 }} />
                  <span><strong>Presentation Obligation:</strong> At least one author of each accepted paper must register and present in person at NSIT Bihta.</span>
                </div>
              </div>
            </div>

            {/* Manuscript Evaluation Stages Card (STAGE 01 – STAGE 04) */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                  Manuscript Evaluation Stages
                </h3>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--info-blue)', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>STAGE 01</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--burgundy)', marginBottom: '0.2rem' }}>Preliminary Screening</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif' }}>Scope, relevance, originality, and similarity check.</div>
                </div>

                <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--info-blue)', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>STAGE 02</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--burgundy)', marginBottom: '0.2rem' }}>Independent Peer Review</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif' }}>Double-blind review by technical domain experts.</div>
                </div>

                <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--info-blue)', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>STAGE 03</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--burgundy)', marginBottom: '0.2rem' }}>Acceptance Notification</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif' }}>Notification of acceptance, revisions, or rejection.</div>
                </div>

                <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--info-blue)', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>STAGE 04</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--burgundy)', marginBottom: '0.2rem' }}>Camera-Ready Submission</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif' }}>Final submission conforming to publisher template.</div>
                </div>
              </div>
            </div>

            {/* Review & Publication Policy Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(5, 150, 105, 0.12)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Award size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                  Review & Publication Policy Note
                </h3>
              </div>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                Note that publisher and indexing arrangements are under exploration with no publication or indexing guarantee at this preliminary stage.
              </p>
            </div>

          </div>

          {/* Right Column (lg:col-span-5) */}
          <div className="col-lg-5" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            
            {/* Critical Dates Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                  Critical Milestone Dates
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem' }}>
                {criticalDates.map((cd, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: idx < criticalDates.length - 1 ? '1px solid var(--border)' : 'none', paddingBottom: idx < criticalDates.length - 1 ? '0.75rem' : '0' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{cd.label}</span>
                    <span className="tabular-nums" style={{ color: 'var(--burgundy)', fontWeight: 700 }}>{cd.date}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delegate Authentication / Ready to Submit Card */}
            <div className="cream-note-box live-card" style={{ borderRadius: '20px', padding: '2.25rem', textAlign: 'center', borderTop: '3px solid var(--brand-rose)' }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--burgundy)' }}>
                Ready to Submit Your Manuscript?
              </h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: 'var(--muted)', fontStyle: 'italic', marginBottom: '1.5rem' }}>
                Sign in or create a delegate account to submit manuscripts and track review status.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                <Link href="/participant/submit-paper" className="btn-primary" style={{ width: '100%' }}>
                  <span>Submit Paper Online</span>
                  <ArrowRight size={16} />
                </Link>

                <Link href="/participant/login" className="btn-secondary" style={{ width: '100%' }}>
                  <span>Delegate Sign In</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

          </div>

        </div>

        {/* 3. Eligible Conference Tracks Grid (T1–T8) — Minimal Data Only */}
        <div style={{ marginTop: '4rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-gold)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              SUBMISSION DOMAINS
            </span>
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--burgundy)', margin: '0.2rem 0 0.5rem 0' }}>
              Eligible Conference Tracks (T1–T8)
            </h2>
          </div>

          <div className="row g-4">
            {BROCHURE_DATA.tracks.map(track => (
              <div key={track.id} className="col-lg-3 col-md-6">
                <Link
                  href={`/tracks#${track.id}`}
                  style={{ textDecoration: 'none', display: 'block', height: '100%' }}
                >
                  <div style={{ 
                    background: 'var(--surface)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '16px', 
                    padding: '1.5rem', 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.02)',
                    transition: 'transform 0.2s ease, border-color 0.2s ease'
                  }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span style={{ background: 'linear-gradient(135deg, #F472B6, #BE185D)', color: '#FFFFFF', padding: '0.15rem 0.6rem', borderRadius: '50px', fontSize: '0.7rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>
                          {track.code}
                        </span>
                        <span className="tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
                          {trackSubtopicCounts[track.id] || '6 subtopics included'}
                        </span>
                      </div>

                      <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0, lineHeight: 1.35 }}>
                        {track.title}
                      </h3>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '1rem', fontSize: '0.775rem', fontWeight: 700, color: 'var(--info-blue)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                      <span>View Track Details</span>
                      <ArrowRight size={13} />
                    </div>

                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
