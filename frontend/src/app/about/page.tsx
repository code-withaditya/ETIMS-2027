'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin, Layers, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function AboutConferencePage() {
  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom">
        
        {/* Header & Event Overview */}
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
            CONFERENCE OVERVIEW
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
            About ETIMS 2027
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.25rem', color: 'var(--muted, #475569)', maxWidth: '850px', margin: '0 auto 1.5rem auto', fontStyle: 'italic', lineHeight: 1.4 }}>
            1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '25px', padding: '0.4rem 1.1rem', fontSize: '0.825rem', fontWeight: 600, color: 'var(--text, #0F172A)', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <Calendar size={14} style={{ color: '#D97706' }} />
              <span className="tabular-nums">23–24 July 2027 (Tentative)</span>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '25px', padding: '0.4rem 1.1rem', fontSize: '0.825rem', fontWeight: 600, color: 'var(--text, #0F172A)', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <MapPin size={14} style={{ color: '#2563EB' }} />
              <span>Physical Mode · NSIT Campus, Bihta, Patna (~30 km west of Patna, Bihar; Est. 2007; BEU, SBTE & AKU)</span>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '25px', padding: '0.4rem 1.1rem', fontSize: '0.825rem', fontWeight: 600, color: 'var(--text, #0F172A)', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
              <Layers size={14} style={{ color: '#059669' }} />
              <span className="tabular-nums">8 Tracks · 200–300 Delegates</span>
            </div>
          </div>
        </div>

        {/* Main Two-Column Layout */}
        <div className="row g-4 mb-5">
          
          {/* Left Column: Background & Objectives + Highlights */}
          <div className="col-lg-7">
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.25rem' }}>
                Conference Background & Objectives
              </h2>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', lineHeight: 1.75, marginBottom: '1.25rem' }}>
                Emerging technologies and complex societal challenges require multidisciplinary approaches integrating engineering, science, management, and humanities. ETIMS 2027 provides a common forum for researchers, academicians, scientists, industry professionals, and students to present findings, exchange ideas, and explore collaboration.
              </p>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', lineHeight: 1.75, marginBottom: '2rem' }}>
                The two-day physical conference at NSIT Bihta (9.2-acre campus) features keynote and invited lectures, parallel technical sessions (oral and poster presentations), industry interactions, and panel discussions across 8 academic tracks (T1–T8).
              </p>

              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.25rem' }}>
                Conference Highlights
              </h3>
              <div className="row g-3">
                <div className="col-md-6">
                  <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', padding: '1.25rem', borderRadius: '14px', height: '100%' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Keynote & Plenary Lectures</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Distinguished faculty and industry researchers.</div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', padding: '1.25rem', borderRadius: '14px', height: '100%' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Parallel Technical Sessions</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Track-wise oral presentations and Q&A.</div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', padding: '1.25rem', borderRadius: '14px', height: '100%' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Industry Panel Discussions</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Bridging academic research with real-world needs.</div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', padding: '1.25rem', borderRadius: '14px', height: '100%' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Poster Presentations</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Interactive display of emerging prototypes and findings.</div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Volunteers, Sponsorship & Ready to Participate */}
          <div className="col-lg-5" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Student Volunteers */}
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '1.75rem 2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                  Student Volunteers
                </h3>
                <Link
                  href="/volunteers/register"
                  style={{
                    background: 'rgba(245, 158, 11, 0.12)',
                    color: '#D97706',
                    padding: '0.2rem 0.75rem',
                    borderRadius: '50px',
                    fontSize: '0.725rem',
                    fontWeight: 800,
                    textDecoration: 'none',
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    border: '1px solid rgba(245, 158, 11, 0.3)'
                  }}
                >
                  Register Now →
                </Link>
              </div>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted, #475569)', lineHeight: 1.6, marginBottom: '1rem' }}>
                Drawn from every department to support registration and help desk, hall management and session assistance, guest reception and hospitality, publicity and outreach, photography and documentation, and audio-visual and IT support.
              </p>
              <Link
                href="/volunteers/register"
                style={{
                  color: '#2563EB',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontFamily: '"Plus Jakarta Sans", sans-serif'
                }}
              >
                <span>Join NSIT Student Volunteer Corps</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Industry Sponsorship */}
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '1.75rem 2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem' }}>
                Industry Sponsorship
              </h3>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted, #475569)', lineHeight: 1.6, marginBottom: '1rem' }}>
                Invites industries, PSUs, research organizations, and professional bodies to partner with ETIMS 2027 (institutional visibility, exhibition stalls, souvenir advertisements; categories and packages communicated separately).
              </p>
              <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: '#D97706', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                <span>Inquire About Sponsorship</span>
                <ArrowRight size={14} />
              </a>
            </div>

            {/* Ready to Participate? Callout Card */}
            <div style={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #101D30 100%)', border: '1.5px solid rgba(245, 158, 11, 0.4)', borderRadius: '20px', padding: '2rem', color: '#FFFFFF', textAlign: 'center', boxShadow: '0 8px 25px rgba(11, 31, 58, 0.25)' }}>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: '#FFFFFF' }}>
                Ready to Participate?
              </h3>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: '#FCD34D', fontStyle: 'italic', marginBottom: '1.25rem' }}>
                Register as a presenter or delegate today.
              </p>
              <a
                href="http://localhost:3000/participant/signup/"
                style={{ 
                  background: '#F59E0B', 
                  color: '#0F172A', 
                  padding: '0.85rem 1.75rem', 
                  borderRadius: '50px', 
                  fontWeight: 700, 
                  fontSize: '0.9rem', 
                  textDecoration: 'none', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '0.5rem', 
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)' 
                }}
              >
                <span>GO TO REGISTRATION</span>
                <ArrowRight size={16} />
              </a>
            </div>

          </div>

        </div>

        {/* Awards & Review Policy Block */}
        <div className="row g-4">
          
          {/* Conference Awards Card */}
          <div className="col-lg-6">
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Award size={22} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                  Conference Awards
                </h3>
              </div>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted, #475569)', marginBottom: '1.25rem' }}>
                To encourage scientific excellence and high-impact scholarship, the following honours may be presented:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.2rem', flexShrink: 0 }} />
                  <div>
                    <span style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '0.95rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Best Paper Award: </span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Recognizing exceptional originality, technical depth, and rigorous methodology.</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.2rem', flexShrink: 0 }} />
                  <div>
                    <span style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '0.95rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Best Student Paper Award: </span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Honoring compelling research authored primarily by undergraduate or postgraduate students.</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: '#16A34A', marginTop: '0.2rem', flexShrink: 0 }} />
                  <div>
                    <span style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '0.95rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Best Poster Award: </span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>Awarded for visual clarity, interactive presentation, and concise delivery of findings.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Review & Publication Policy Card */}
          <div className="col-lg-6">
            <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(37, 99, 235, 0.12)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShieldCheck size={22} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                  Review & Publication Policy
                </h3>
              </div>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: 'var(--muted, #475569)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                {BROCHURE_DATA.conference.reviewPolicyStatement}
              </p>
              <div style={{ backgroundColor: 'var(--surface-alt, #F8FAFC)', padding: '1.25rem', borderRadius: '14px', fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', border: '1px solid var(--border, #E2E8F0)', lineHeight: 1.6 }}>
                <strong>Note:</strong> Preliminary screening for relevance, originality, and similarity, followed by independent peer review. Publication arrangements with an academic publisher are being explored; proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation with no guarantee made prior to confirmation.
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
