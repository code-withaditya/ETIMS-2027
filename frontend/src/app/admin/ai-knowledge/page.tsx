'use client';

import React from 'react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { Bot, ExternalLink, ShieldCheck } from 'lucide-react';

export default function AdminAiKnowledgePage() {
  const knowledgeTopics = [
    { topic: 'Registration & Delegate Fees', file: '/registration', chunks: 1, desc: 'Fee amounts across 5 delegate categories and early-bird windows.' },
    { topic: 'Important Dates & Timeline', file: '/important-dates', chunks: 1, desc: 'All 7 milestones from CFP to conference opening.' },
    { topic: '8 Technical Tracks & Topics', file: '/tracks', chunks: 8, desc: 'Verbatim topics split at semicolons across T1–T8.' },
    { topic: 'Author Abstract & Rules', file: '/papers/submit', chunks: 1, desc: 'Strict 250–300 words limit, physical in-person presentation.' },
    { topic: 'Venue & Travel Coordinates', file: '/contact', chunks: 1, desc: 'NSIT Amhara Bihta campus, ~30 km west of Patna, 25.5689° N, 84.8569° E.' },
    { topic: 'About NSIT Bihta', file: '/about-nsit', chunks: 1, desc: '2007 establishment, AICTE approval, BEU, SBTE, AKU affiliations.' },
    { topic: 'Committees & Leadership', file: '/committees', chunks: 1, desc: 'Patrons, Convenor Dr. Atif Hussain, Co-convenors, Advisory.' },
    { topic: 'Publication & Indexing Policy', file: '/about', chunks: 1, desc: 'Independent peer review, no publication or indexing guarantees.' }
  ];

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          AI Knowledge Base (Brochure-Grounded)
        </h2>
        <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
          Approved structured data chunks powering client-side assistant queries
        </span>
      </div>

      <div className="card-academic mb-4" style={{ backgroundColor: 'var(--blue-50)', borderColor: 'var(--blue-200)', padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
          <ShieldCheck size={20} style={{ color: 'var(--blue-600)' }} />
          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--blue-900)', margin: 0 }}>
            Strict Brochure Grounding Guarantee
          </h4>
        </div>
        <p style={{ fontSize: '0.8125rem', color: 'var(--blue-800)', margin: 0, lineHeight: 1.5 }}>
          The embedded assistant is hard-coded with brochure boundaries. Any inquiry concerning indexing guarantees, hotels, or unannounced timings triggers the strict Convenor fallback contact statement.
        </p>
      </div>

      <div className="row g-4">
        {knowledgeTopics.map((kt, idx) => (
          <div key={idx} className="col-md-6">
            <div className="card-academic" style={{ height: '100%', padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem' }}>
                  Chunk #{idx + 1}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                  {kt.file}
                </span>
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                {kt.topic}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                {kt.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
