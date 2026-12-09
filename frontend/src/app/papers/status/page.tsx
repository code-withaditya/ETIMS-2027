'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, FileText, CheckCircle2, Clock, AlertCircle, ArrowLeft } from 'lucide-react';
import { PaperService } from '@/services/paper.service';
import { api } from '@/services/apiClient';
import { PaperSubmission } from '@/types';

export default function PaperStatusLookupPage() {
  const [paperId, setPaperId] = useState('');
  const [searchedPaper, setSearchedPaper] = useState<PaperSubmission | null | 'NOT_FOUND'>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = paperId.trim();
    if (!cleanId) return;

    try {
      const res = await api.get<{ success: boolean; paper: any }>(`/papers/public/${encodeURIComponent(cleanId)}`);
      const p = res.paper;
      if (p) {
        const up = String(p.status || '').toUpperCase();
        const mappedStatus =
          up === 'ACCEPTED' ? 'accepted'
          : up === 'REJECTED' ? 'rejected'
          : up === 'PEER_REVIEW' ? 'peer_review'
          : up === 'UNDER_REVIEW' || up === 'UNDER_SCREENING' ? 'under_screening'
          : 'submitted';
        setSearchedPaper({
          id: p.id,
          delegateId: '',
          trackId: p.track_id,
          title: p.title,
          abstractText: '',
          wordCount: 0,
          keywords: String(p.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean),
          correspondingAuthor: {
            name: p.author_name || 'Author',
            email: '',
            mobile: '',
            institution: p.author_institution || '',
            presentingInPerson: true,
          },
          coAuthors: [],
          fileName: '',
          fileSize: 0,
          status: mappedStatus as any,
          statusNote: p.screening_notes || '',
          uploadedAt: p.created_at,
          updatedAt: p.updated_at,
        });
        return;
      }
    } catch {
      // fallback to local cache if backend returns 404
    }

    const paper = PaperService.getById(cleanId);
    if (paper) {
      setSearchedPaper(paper);
    } else {
      setSearchedPaper('NOT_FOUND');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <span className="badge-pill badge-blue">Submitted</span>;
      case 'under_screening':
        return <span className="badge-pill badge-amber">Under Screening</span>;
      case 'peer_review':
        return <span className="badge-pill badge-purple">In Peer Review</span>;
      case 'accepted':
        return <span className="badge-pill badge-green">Accepted</span>;
      case 'rejected':
        return <span className="badge-pill badge-red" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA' }}>Decision Communicated</span>;
      default:
        return <span className="badge-pill">{status}</span>;
    }
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-narrow">
        <div style={{ marginBottom: '2rem' }}>
          <Link
            href="/papers/submit"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--blue-600)',
              fontWeight: 600,
              fontSize: '0.875rem',
              textDecoration: 'none'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Paper Submission</span>
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="badge-pill">Status Inquiry</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Track Paper Review Status
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: '0 auto' }}>
            Enter your unique Paper Submission Reference ID (e.g. ETIMS27-T1-1042) to inspect screening and peer-review milestones.
          </p>
        </div>

        <div className="card-academic" style={{ padding: '2.5rem', marginBottom: '3rem' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
              <input
                type="text"
                placeholder="Enter Paper ID (e.g. ETIMS27-T1-1042)..."
                value={paperId}
                onChange={e => setPaperId(e.target.value)}
                className="form-control-custom"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', textTransform: 'uppercase' }}
                required
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              style={{ padding: '0.65rem 1.75rem' }}
            >
              <Search size={16} />
              <span>Track Status</span>
            </button>
          </form>

          {/* Result view */}
          {searchedPaper === 'NOT_FOUND' && (
            <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <AlertCircle size={28} style={{ color: 'var(--amber-600)', margin: '0 auto 0.5rem auto' }} />
              <h4 style={{ fontSize: '1.05rem', color: 'var(--navy-900)', margin: '0 0 0.25rem 0' }}>
                No Submission Found
              </h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
                 No paper matches the reference code <strong>{paperId}</strong> in local records. Please check the ID or log into your participant dashboard.
              </p>
            </div>
          )}

          {searchedPaper && searchedPaper !== 'NOT_FOUND' && (
            <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div>
                  <span className="mono-track-pill" style={{ marginRight: '0.5rem' }}>
                    {searchedPaper.id}
                  </span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                    Track {searchedPaper.trackId}
                  </span>
                </div>
                <div>{getStatusBadge(searchedPaper.status)}</div>
              </div>

              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.85rem' }}>
                {searchedPaper.title}
              </h3>

              <div style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                <strong>Corresponding Author:</strong> {searchedPaper.correspondingAuthor.name} ({searchedPaper.correspondingAuthor.institution})
              </div>

              {searchedPaper.statusNote && (
                <div style={{ backgroundColor: 'var(--blue-50)', border: '1px solid var(--blue-100)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: 'var(--navy-900)' }}>
                  <strong>Committee Note:</strong> {searchedPaper.statusNote}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
