'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, ShieldAlert, Lock, CheckCircle2, ArrowRight, Search } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function PublicPaperSubmitPage() {
  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-narrow">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="badge-pill">Research Portal</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Full Paper Submission
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: '0 auto' }}>
            Author guidelines, presentation obligations, and manuscript submission portal.
          </p>
        </div>

        {/* Light-Blue Author Rules Box */}
        <div
          style={{
            backgroundColor: 'var(--blue-50)',
            border: '1px solid var(--blue-200)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            marginBottom: '3rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
            <FileText size={20} style={{ color: 'var(--blue-600)' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Author Submission Rules & Requirements
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {BROCHURE_DATA.conference.authorSubmissionRules.map((rule, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem' }}>
                <CheckCircle2 size={16} style={{ color: 'var(--blue-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                <span style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                  {rule}
                </span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--blue-200)', fontSize: '0.8125rem', color: 'var(--muted)' }}>
            <strong>Official Policy Note:</strong> {BROCHURE_DATA.conference.reviewPolicyStatement}
          </div>
        </div>

        {/* Locked Form Preview (Change #4: Informational + Log in to submit) */}
        <div
          className="card-academic"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '3rem 2rem',
            textAlign: 'center',
            backgroundColor: 'var(--surface)',
            border: '2px dashed var(--border-strong)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--blue-50)',
              color: 'var(--blue-600)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem auto'
            }}
          >
            <Lock size={28} />
          </div>

          <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Delegate Authentication Required
          </h3>

          <p style={{ fontSize: '0.95rem', color: 'var(--muted)', maxWidth: '520px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
            To submit your manuscript, attach co-authors, and track screening and peer review milestones, please log in with your verified delegate account.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              href="/delegate/login?redirect=/delegate/submit-paper"
              className="btn-primary"
              style={{ padding: '0.75rem 2rem' }}
            >
              <span>Log in to Submit Paper</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/delegate/signup"
              className="btn-secondary"
              style={{ padding: '0.75rem 2rem' }}
            >
              <span>Create Delegate Account</span>
            </Link>
          </div>

          <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
              Already submitted a manuscript?{' '}
            </span>
            <Link href="/papers/status" style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--blue-600)' }}>
              Check Paper Review Status →
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
