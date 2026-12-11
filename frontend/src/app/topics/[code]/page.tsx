'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search, ArrowRight, ArrowLeft, Calendar, FileText, Download,
  CheckCircle2, Sparkles, Building2, Award, Settings, Cpu, Atom, Briefcase, GraduationCap
} from 'lucide-react';
import { TRACK_TOPICS_MAP, TrackContent } from '@/data/trackTopics';
import { CmsService } from '@/services/cms.service';

export default function TrackTopicDetailPage() {
  const params = useParams();
  const rawCode = (params?.code as string || '').toLowerCase();
  const track: TrackContent | undefined = TRACK_TOPICS_MAP[rawCode];

  const [searchQuery, setSearchQuery] = useState('');
  const [dates, setDates] = useState({
    cfp: 'January 2027',
    submission: '30 March 2027',
    acceptance: '31 May 2027',
    cameraReady: '20 June 2027',
    conference: '23–24 July 2027',
  });

  useEffect(() => {
    CmsService.fetchMilestones()
      .then(mList => {
        if (mList && mList.length > 0) {
          const map: any = {};
          mList.forEach(m => {
            if (m.id === 'cfp') map.cfp = m.dateFormatted || m.date;
            if (m.id === 'submission') map.submission = m.dateFormatted || m.date;
            if (m.id === 'acceptance') map.acceptance = m.dateFormatted || m.date;
            if (m.id === 'camera_ready') map.cameraReady = m.dateFormatted || m.date;
            if (m.id === 'conference') map.conference = m.dateFormatted || m.date;
          });
          setDates(prev => ({ ...prev, ...map }));
        }
      })
      .catch(() => {});
  }, []);

  if (!track) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '1rem' }}>Track Not Found</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>The requested track code does not exist.</p>
          <Link href="/tracks" className="btn-primary">View All Tracks</Link>
        </div>
      </div>
    );
  }

  const filteredTopics = track.topics.filter(t => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return t.name.toLowerCase().includes(q) || t.explanation.toLowerCase().includes(q) || t.keywords.some(k => k.toLowerCase().includes(q));
  });

  const allCodes = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'];
  const currentIndex = allCodes.indexOf(track.code);
  const prevCode = allCodes[(currentIndex - 1 + allCodes.length) % allCodes.length];
  const nextCode = allCodes[(currentIndex + 1) % allCodes.length];

  return (
    <div style={{ backgroundColor: 'var(--bg)', padding: '3.5rem 0 6rem 0' }}>
      <div className="container-custom" style={{ maxWidth: '1000px' }}>
        
        {/* Back breadcrumb */}
        <div style={{ marginBottom: '2rem' }}>
          <Link href="/tracks" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none' }}>
            <ArrowLeft size={15} />
            <span>Back to All Tracks</span>
          </Link>
        </div>

        {/* 1. Hero Section */}
        <div
          className="card-academic"
          style={{
            padding: '2.75rem',
            marginBottom: '3rem',
            background: 'linear-gradient(135deg, var(--surface) 0%, var(--surface-alt) 100%)',
            border: `2px solid ${track.accent}`,
            boxShadow: 'var(--shadow-xl)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{ position: 'absolute', right: '-40px', bottom: '-40px', opacity: 0.06, width: '280px', height: '280px', pointerEvents: 'none' }}>
            <Image src={track.image} alt="" width={280} height={280} style={{ objectFit: 'contain' }} />
          </div>

          <div className="row align-items-center gy-4">
            <div className="col-lg-8">
              <div style={{ display: 'inline-block', backgroundColor: 'var(--amber-50)', color: track.accent, border: `1px solid ${track.accent}`, padding: '0.2rem 0.8rem', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
                {track.trackId} • {track.department}
              </div>

              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.75rem', lineHeight: 1.25 }}>
                {track.title}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', fontSize: '0.875rem', color: 'var(--muted)', fontWeight: 600 }}>
                <span>{track.topics.length} Official Topics</span>
                <span>•</span>
                <span>Physical Mode (23–24 July 2027)</span>
              </div>
            </div>

            <div className="col-lg-4 text-center">
              <div style={{ width: '130px', height: '130px', borderRadius: '50%', overflow: 'hidden', margin: '0 auto', border: `3px solid ${track.accent}`, boxShadow: 'var(--shadow-md)', backgroundColor: '#FFFFFF', padding: '10px' }}>
                <Image src={track.image} alt={track.title} width={110} height={110} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
            </div>
          </div>
        </div>

        {/* 2. About this track */}
        <div style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
            About This Track
          </h2>
          <div className="card-academic" style={{ padding: '2rem', backgroundColor: 'var(--surface)' }}>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--text)', margin: 0, fontStyle: 'italic', fontFamily: 'var(--font-body)' }}>
              &ldquo;{track.description}&rdquo; This track provides a dedicated scholarly forum for cutting-edge investigations, methodological innovations, and multidisciplinary applications. Researchers are encouraged to present novel findings that address critical challenges in {track.title.toLowerCase()}.
            </p>
          </div>
        </div>

        {/* 4. Find your topic (Search box + Related tracks) */}
        <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
            <Search size={17} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
            <input
              type="text"
              placeholder="Filter topics by name, keyword or subtheme..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 2.75rem',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-strong)',
                backgroundColor: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '0.9rem',
                fontWeight: 600,
                outline: 'none',
                boxShadow: 'var(--shadow-sm)'
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.8125rem' }}>
            <span style={{ color: 'var(--muted)', fontWeight: 700 }}>Related Tracks:</span>
            {track.relatedTracks.map(rt => (
              <Link
                key={rt.code}
                href={`/topics/${rt.code}`}
                style={{
                  backgroundColor: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  color: 'var(--burgundy)',
                  padding: '0.3rem 0.75rem',
                  borderRadius: 'var(--radius-pill)',
                  fontWeight: 700,
                  textDecoration: 'none',
                  fontSize: '0.8rem'
                }}
              >
                {rt.title.split(' ')[0]} ({rt.code.toUpperCase()})
              </Link>
            ))}
          </div>
        </div>

        {/* 3. Official topics explained */}
        <div style={{ marginBottom: '4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Official Topics Explained ({filteredTopics.length})
            </h2>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'none', border: 'none', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Clear Filter
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredTopics.length > 0 ? (
              filteredTopics.map((topic, idx) => (
                <div
                  key={idx}
                  className="card-academic"
                  style={{
                    padding: '1.5rem 2rem',
                    borderLeft: `4px solid ${track.accent}`,
                    backgroundColor: 'var(--surface)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--burgundy)', margin: 0 }}>
                      {topic.name}
                    </h3>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: track.accent, fontFamily: 'var(--font-mono)', backgroundColor: 'var(--surface-alt)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                      TOPIC {idx + 1}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.6, marginBottom: '0.85rem' }}>
                    {topic.explanation}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Good fit if your work involves:</span>
                    {topic.keywords.map((kw, kwi) => (
                      <span
                        key={kwi}
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          color: 'var(--navy-900)',
                          border: '1px solid var(--border)',
                          padding: '0.12rem 0.55rem',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--surface)', borderRadius: '14px', border: '1px solid var(--border)' }}>
                <p style={{ color: 'var(--muted)', margin: 0 }}>No topics match &ldquo;{searchQuery}&rdquo; in this track.</p>
              </div>
            )}
          </div>
        </div>

        {/* 5. Submission at a glance */}
        <div
          className="card-academic"
          style={{
            padding: '2.5rem',
            backgroundColor: 'var(--surface)',
            border: '1.5px solid var(--gold-bright)',
            marginBottom: '3rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
            <FileText size={24} style={{ color: 'var(--accent-gold)' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Submission at a Glance
            </h2>
          </div>

          <div className="row g-4" style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.6 }}>
            <div className="col-md-6">
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.35rem' }}>Abstract &amp; File Formats</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Original and unpublished full-length papers. Abstract strictly 250–300 words (subject to final publisher template). Accepted formats: PDF or DOCX (max file size: 10 MB). Related multidisciplinary contributions are also welcome.
              </p>
            </div>

            <div className="col-md-6">
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.35rem' }}>Key Dates &amp; Registration</h3>
              <p style={{ margin: 0, color: 'var(--muted)' }}>
                Full Paper Submission deadline: <strong>{dates.submission}</strong>. Acceptance Notification: <strong>{dates.acceptance}</strong>. Camera-Ready &amp; Early Registration: <strong>{dates.cameraReady}</strong>. At least one author of each accepted paper must register and present in person at NSIT Bihta.
              </p>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-200)', borderRadius: '8px', padding: '0.85rem 1.15rem', fontSize: '0.8rem', color: '#92400E', fontWeight: 600 }}>
            <strong>Publisher &amp; Indexing Notice:</strong> Publication arrangements with an academic publisher are currently being explored. Proceedings outlet, indexing, manuscript requirements, and publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link href="/participant/login" className="btn-primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.84rem' }}>
              Submit Paper Now
            </Link>
            <Link href="/track-guidelines" className="btn-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.84rem' }}>
              View Track Guidelines
            </Link>
          </div>
        </div>

        {/* 6. Navigation Buttons (Prev / Next / All tracks) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
          <Link href={`/topics/${prevCode}`} className="btn-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.8125rem' }}>
            <ArrowLeft size={15} />
            <span>Previous Track</span>
          </Link>

          <Link href="/tracks" className="btn-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.8125rem' }}>
            All Tracks
          </Link>

          <Link href={`/topics/${nextCode}`} className="btn-primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.8125rem', backgroundColor: 'var(--navy-900)', borderColor: 'var(--navy-900)' }}>
            <span>Next Track</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* 7. Disclaimer Note */}
        <div style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic' }}>
          Explanations are provided to help you choose a track. The official topic list is as in the conference brochure.
        </div>

      </div>
    </div>
  );
}
