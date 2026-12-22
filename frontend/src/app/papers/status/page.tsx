'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search, FileText, CheckCircle2, Clock, AlertCircle, ArrowLeft,
  ArrowRight, ShieldCheck, Copy, Check, Sparkles, CreditCard, BookOpen
} from 'lucide-react';
import { PaperService } from '@/services/paper.service';
import { api } from '@/services/apiClient';
import { PaperSubmission } from '@/types';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

const TIMELINE_STAGES = [
  { key: 'submitted', label: 'Submitted', sub: 'Paper Received' },
  { key: 'under_screening', label: 'Screening', sub: 'Scope & Plagiarism' },
  { key: 'peer_review', label: 'Peer Review', sub: 'Expert Evaluation' },
  { key: 'decision', label: 'Decision', sub: 'Committee Verdict' },
  { key: 'camera_ready', label: 'Camera-Ready', sub: 'Final Proceedings' },
];

function mapStatusToNormalized(raw?: string): string {
  const up = String(raw || '').toUpperCase();
  if (up === 'CAMERA_READY' || up === 'CAMERA-READY') return 'camera_ready';
  if (up === 'ACCEPTED') return 'accepted';
  if (up === 'REJECTED') return 'rejected';
  if (up === 'REVISE' || up === 'REVISION') return 'revise';
  if (up === 'PEER_REVIEW' || up === 'REVIEW') return 'peer_review';
  if (up === 'UNDER_REVIEW' || up === 'UNDER_SCREENING' || up === 'SCREENING') return 'under_screening';
  return 'submitted';
}

function getStageProgressIndex(status: string): number {
  switch (status) {
    case 'submitted': return 0;
    case 'under_screening': return 1;
    case 'peer_review': return 2;
    case 'revise':
    case 'accepted':
    case 'rejected': return 3;
    case 'camera_ready': return 4;
    default: return 0;
  }
}

function mapApiPaper(p: any): PaperSubmission {
  const absText = p.abstract || '';
  return {
    id: p.id,
    delegateId: p.delegate_id || '',
    trackId: p.track_id || '',
    title: p.title || '',
    abstractText: absText,
    wordCount: absText ? String(absText).trim().split(/\s+/).filter(Boolean).length : 0,
    keywords: String(p.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean),
    correspondingAuthor: {
      name: p.author_name || p.corresponding_author_name || 'Author',
      email: '',
      mobile: '',
      institution: p.author_institution || '',
      presentingInPerson: true,
    },
    coAuthors: Array.isArray(p.authors) ? p.authors : [],
    fileName: p.file_name || '',
    fileSize: Number(p.file_size || 0),
    status: mapStatusToNormalized(p.status) as any,
    statusNote: p.screening_notes || '',
    uploadedAt: p.created_at,
    updatedAt: p.updated_at,
  };
}

function getStatusMeta(status: string): { label: string; bg: string; color: string; border: string } {
  switch (status) {
    case 'submitted':
      return { label: 'Submitted', bg: '#EFF6FF', color: '#1E40AF', border: '#BFDBFE' };
    case 'under_screening':
      return { label: 'Under Screening', bg: '#FFFBEB', color: '#92400E', border: '#FDE68A' };
    case 'peer_review':
      return { label: 'In Peer Review', bg: '#F3E8FF', color: '#6B21A8', border: '#DDD6FE' };
    case 'revise':
      return { label: 'Revision Requested', bg: '#FFF7ED', color: '#9A3412', border: '#FED7AA' };
    case 'accepted':
      return { label: 'Accepted', bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0' };
    case 'camera_ready':
      return { label: 'Camera-Ready Approved', bg: '#DCFCE7', color: '#166534', border: '#86EFAC' };
    case 'rejected':
      return { label: 'Not Accepted', bg: '#FEF2F2', color: '#991B1B', border: '#FECACA' };
    default:
      return { label: status, bg: 'var(--surface-alt)', color: 'var(--navy-900)', border: 'var(--border)' };
  }
}

function PaperStatusContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated, session } = useDelegateAuth();
  const [paperId, setPaperId] = useState(searchParams.get('id') || '');
  const [searchedPaper, setSearchedPaper] = useState<PaperSubmission | null | 'NOT_FOUND'>(null);
  const [searching, setSearching] = useState(false);
  const [myPapers, setMyPapers] = useState<PaperSubmission[]>([]);
  const [loadingMyPapers, setLoadingMyPapers] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState<boolean | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const performLookup = useCallback(async (idInput: string) => {
    const cleanId = idInput.trim();
    if (!cleanId) return;
    setSearching(true);
    try {
      const res = await api.get<{ success: boolean; paper: any }>(`/papers/public/${encodeURIComponent(cleanId)}`);
      if (res?.paper) {
        setSearchedPaper(mapApiPaper(res.paper));
        return;
      }
    } catch {
      // fall through
    } finally {
      setSearching(false);
    }

    const paper = PaperService.getById(cleanId);
    if (paper) {
      setSearchedPaper({ ...paper, status: mapStatusToNormalized(paper.status) as any });
    } else {
      setSearchedPaper('NOT_FOUND');
    }
  }, []);

  useEffect(() => {
    const qId = searchParams.get('id');
    if (qId) {
      setPaperId(qId);
      performLookup(qId);
    }
  }, [searchParams, performLookup]);

  useEffect(() => {
    if (!isAuthenticated || !session?.delegateId) {
      setMyPapers([]);
      setPaymentVerified(null);
      return;
    }
    setLoadingMyPapers(true);
    Promise.allSettled([
      api.get<{ success: boolean; papers: any[] }>('/papers/my').then((res) => {
        if (Array.isArray(res?.papers)) {
          const mapped = res.papers.map(mapApiPaper);
          setMyPapers(mapped);
          if (!searchParams.get('id') && mapped.length > 0) {
            setSearchedPaper((prev) => prev ?? mapped[0]);
          }
        }
      }),
      api.get<{ success: boolean; registration: any }>('/payments/my').then((res) => {
        const ps = String(res?.registration?.payment_status || '').toUpperCase();
        setPaymentVerified(['VERIFIED', 'SUCCESS', 'PAID'].includes(ps));
      }),
    ]).finally(() => setLoadingMyPapers(false));
  }, [isAuthenticated, session?.delegateId, searchParams]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLookup(paperId);
  };

  const copyId = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const renderTimeline = (status: string) => {
    const activeIdx = getStageProgressIndex(status);
    return (
      <div style={{ margin: '1.5rem 0', padding: '1.25rem', borderRadius: '14px', backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--muted)', marginBottom: '1rem' }}>
          Review Pipeline Milestone Tracker
        </div>

        {/* Desktop 5-step pipeline */}
        <div className="d-none d-md-block">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', alignItems: 'start' }}>
            {TIMELINE_STAGES.map((stage, idx) => {
              const isDone = idx < activeIdx || (status === 'camera_ready' && idx === 4);
              const isCurrent = idx === activeIdx && status !== 'camera_ready';
              const isRejected = status === 'rejected' && idx === 3;
              const circleBg = isRejected ? '#DC2626' : isDone ? '#15803D' : isCurrent ? '#7A1F3D' : '#FFFFFF';
              const circleColor = isDone || isCurrent || isRejected ? '#FFFFFF' : 'var(--muted)';
              const borderColor = isRejected ? '#DC2626' : isDone ? '#15803D' : isCurrent ? '#BE185D' : 'var(--border-strong)';

              return (
                <div key={stage.key} style={{ textAlign: 'center', position: 'relative' }}>
                  {idx > 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '16px',
                        right: '50%',
                        width: '100%',
                        height: '3px',
                        backgroundColor: idx <= activeIdx ? (isRejected ? '#FCA5A5' : '#15803D') : 'var(--border)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      margin: '0 auto 0.5rem auto',
                      backgroundColor: circleBg,
                      color: circleColor,
                      border: `2px solid ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      zIndex: 1,
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      boxShadow: isCurrent ? '0 0 0 4px rgba(190, 24, 93, 0.16)' : undefined,
                    }}
                  >
                    {isDone ? <CheckCircle2 size={16} /> : isCurrent ? <Clock size={15} /> : idx + 1}
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: isCurrent || isDone ? 800 : 600, color: isRejected ? '#B91C1C' : isCurrent ? 'var(--burgundy)' : isDone ? 'var(--navy-900)' : 'var(--muted)' }}>
                    {stage.label}
                  </div>
                  <div style={{ fontSize: '0.67rem', color: 'var(--muted)', marginTop: '0.1rem' }}>
                    {stage.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile vertical pipeline */}
        <div className="d-block d-md-none" style={{ position: 'relative', paddingLeft: '1.5rem' }}>
          <div style={{ position: 'absolute', left: '11px', top: '10px', bottom: '10px', width: '2px', backgroundColor: 'var(--border)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {TIMELINE_STAGES.map((stage, idx) => {
              const isDone = idx < activeIdx;
              const isCurrent = idx === activeIdx;
              const isRejected = status === 'rejected' && idx === 3;
              const circleBg = isRejected ? '#DC2626' : isDone ? '#15803D' : isCurrent ? '#7A1F3D' : '#FFFFFF';
              return (
                <div key={stage.key} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', position: 'relative' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: circleBg,
                      color: isDone || isCurrent || isRejected ? '#FFFFFF' : 'var(--muted)',
                      border: '2px solid var(--border-strong)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      zIndex: 1,
                    }}
                  >
                    {isDone ? <CheckCircle2 size={13} /> : idx + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: isCurrent || isDone ? 800 : 600, color: isCurrent ? 'var(--burgundy)' : 'var(--navy-900)' }}>
                      {stage.label}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{stage.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: '3rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '940px' }}>
        {/* Top Action Row */}
        <div style={{ marginBottom: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link
            href={isAuthenticated ? '/participant/submit-paper' : '/papers/submit'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--blue-600)', fontWeight: 700, fontSize: '0.86rem', textDecoration: 'none' }}
          >
            <ArrowLeft size={16} />
            <span>Back to Paper Submission</span>
          </Link>
          {isAuthenticated && (
            <Link
              href="/participant"
              className="btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.95rem', fontSize: '0.82rem', textDecoration: 'none' }}
            >
              <ArrowLeft size={15} />
              <span>Return to Dashboard</span>
            </Link>
          )}
        </div>

        {/* Hero Header */}
        <div
          className="card-academic mb-4"
          style={{
            padding: '2.25rem 2rem',
            background: 'linear-gradient(135deg, #5C132B 0%, #7A1F3D 60%, #9D174D 100%)',
            color: '#FFFFFF',
            border: '2px solid #B45309',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.3)', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            <Sparkles size={13} /> ETIMS 2027 Manuscript Review Tracker
          </span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', fontWeight: 800, color: '#FFFFFF', margin: '0 0 0.5rem 0' }}>
            Track Paper Review Status
          </h1>
          <p style={{ color: '#FCE7F0', fontSize: '0.94rem', margin: '0 0 1.35rem 0', maxWidth: '640px', lineHeight: 1.55 }}>
            Select one of your submitted manuscripts below or enter any Paper Reference ID (e.g. <code>ETIMS27-T1-XXXX</code>) to check live technical screening, peer review, and committee remarks.
          </p>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Enter Paper ID (e.g. ETIMS27-T1-8F3A1C)"
              value={paperId}
              onChange={(e) => setPaperId(e.target.value)}
              className="form-control-custom"
              style={{
                flex: 1,
                minWidth: '240px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.92rem',
                textTransform: 'uppercase',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
              }}
              required
            />
            <button
              type="submit"
              disabled={searching}
              className="btn-primary"
              style={{ padding: '0.65rem 1.5rem', backgroundColor: '#B45309', borderColor: '#FBBF24' }}
            >
              <Search size={16} />
              <span>{searching ? 'Checking…' : 'Track Status'}</span>
            </button>
          </form>
        </div>

        {/* Fee Payment Reminder Banner (when logged in with papers & unpaid fee) */}
        {isAuthenticated && myPapers.length > 0 && paymentVerified === false && (
          <div
            className="card-academic mb-4"
            style={{
              padding: '1rem 1.25rem',
              backgroundColor: '#FFFBEB',
              border: '1.5px solid #F59E0B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#92400E', fontSize: '0.86rem' }}>
              <AlertCircle size={20} style={{ color: '#D97706', flexShrink: 0 }} />
              <span>
                <strong>Registration Fee Pending / Not Verified:</strong> You have submitted manuscript(s), please pay &amp; verify your conference fee for final evaluation and presentation scheduling.
              </span>
            </div>
            <Link href="/participant/fees" className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.45rem 0.9rem', textDecoration: 'none' }}>
              <CreditCard size={14} /> Complete Fee Payment
            </Link>
          </div>
        )}

        {/* Logged-in Participant's Papers Grid */}
        {isAuthenticated && (
          <div className="card-academic mb-4" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <BookOpen size={18} style={{ color: 'var(--burgundy)' }} />
                <span>My Submitted Papers ({myPapers.length})</span>
              </h2>
              <Link href="/participant/submit-paper" className="btn-secondary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.85rem', textDecoration: 'none' }}>
                + Submit Another Paper
              </Link>
            </div>

            {loadingMyPapers ? (
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>Loading your submitted papers…</div>
            ) : myPapers.length === 0 ? (
              <div style={{ fontSize: '0.86rem', color: 'var(--muted)', padding: '1rem', backgroundColor: 'var(--surface-alt)', borderRadius: '10px' }}>
                You have not submitted any research manuscripts yet. Click <strong>Submit Another Paper</strong> to upload your manuscript.
              </div>
            ) : (
              <div className="row g-3">
                {myPapers.map((p) => {
                  const st = getStatusMeta(p.status);
                  const isSel = searchedPaper && searchedPaper !== 'NOT_FOUND' && searchedPaper.id === p.id;
                  return (
                    <div className="col-md-6" key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setPaperId(p.id);
                          setSearchedPaper(p);
                        }}
                        style={{
                          width: '100%',
                          height: '100%',
                          textAlign: 'left',
                          padding: '1rem 1.15rem',
                          borderRadius: '12px',
                          border: isSel ? '2px solid var(--burgundy)' : '1px solid var(--border)',
                          backgroundColor: isSel ? 'var(--brand-rose-soft)' : 'var(--surface-alt)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '0.6rem',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                            <span className="mono-track-pill">{p.id}</span>
                            <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.18rem 0.55rem', borderRadius: '999px', backgroundColor: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                              {st.label}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--navy-900)', lineHeight: 1.35 }}>
                            {p.title}
                          </div>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Track {p.trackId}</span>
                          <span>{p.uploadedAt ? new Date(p.uploadedAt).toLocaleDateString('en-IN') : ''}</span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Result Detail Card */}
        {searchedPaper === 'NOT_FOUND' && (
          <div className="card-academic" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <AlertCircle size={32} style={{ color: '#D97706', margin: '0 auto 0.65rem auto' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.35rem 0' }}>
              No Manuscript Found
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: 0 }}>
              No paper matched reference ID <strong>{paperId}</strong>. Double-check the ID or sign in to view your submitted papers.
            </p>
          </div>
        )}

        {searchedPaper && searchedPaper !== 'NOT_FOUND' && (() => {
          const st = getStatusMeta(searchedPaper.status);
          return (
            <div className="card-academic" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="mono-track-pill">{searchedPaper.id}</span>
                  <button
                    type="button"
                    onClick={() => copyId(searchedPaper.id)}
                    className="btn-secondary"
                    style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem' }}
                  >
                    {copiedId ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedId ? 'Copied' : 'Copy ID'}</span>
                  </button>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--muted)' }}>Track {searchedPaper.trackId}</span>
                </div>

                <span style={{ fontSize: '0.78rem', fontWeight: 800, padding: '0.3rem 0.85rem', borderRadius: '999px', backgroundColor: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                  {st.label}
                </span>
              </div>

              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', lineHeight: 1.35, marginBottom: '0.6rem' }}>
                {searchedPaper.title}
              </h2>

              <div className="row g-2 mb-2" style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                <div className="col-sm-6">
                  <strong>Corresponding Author:</strong> {searchedPaper.correspondingAuthor.name}
                  {searchedPaper.correspondingAuthor.institution ? ` (${searchedPaper.correspondingAuthor.institution})` : ''}
                </div>
                <div className="col-sm-6">
                  <strong>File:</strong> {searchedPaper.fileName || 'Submitted Manuscript'}
                  {searchedPaper.uploadedAt ? ` • Submitted ${new Date(searchedPaper.uploadedAt).toLocaleDateString('en-IN')}` : ''}
                </div>
              </div>

              {renderTimeline(searchedPaper.status)}

              {searchedPaper.statusNote && (
                <div style={{ backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', padding: '1rem 1.15rem', borderRadius: '12px', fontSize: '0.88rem', color: '#1E3A8A', display: 'flex', alignItems: 'flex-start', gap: '0.65rem', marginBottom: '1rem' }}>
                  <ShieldCheck size={20} style={{ color: '#1D4ED8', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 800, marginBottom: '0.15rem' }}>Reviewer &amp; Committee Remarks</div>
                    <div>{searchedPaper.statusNote}</div>
                  </div>
                </div>
              )}

              <div style={{ padding: '1rem 1.15rem', backgroundColor: 'var(--surface-alt)', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.84rem', color: 'var(--navy-900)', flex: '1 1 320px' }}>
                  <strong>Next Recommended Action:</strong>{' '}
                  {String(searchedPaper.status) === 'accepted' || String(searchedPaper.status) === 'camera_ready'
                    ? 'Your paper is accepted! Ensure your registration fee is paid and verified to unlock your Participant Pass & presentation slot.'
                    : String(searchedPaper.status) === 'rejected'
                    ? 'Review decision has been finalized. Contact the Technical Program Committee for clarification.'
                    : String(searchedPaper.status) === 'revise'
                    ? 'Please review the committee remarks above and submit the requested revisions.'
                    : String(searchedPaper.status) === 'peer_review'
                    ? 'Your manuscript is actively under expert peer review. Updates are sent automatically via email.'
                    : 'Preliminary screening (scope, format & originality check) is in progress.'}
                </div>
                {isAuthenticated && paymentVerified === false && (
                  <Link href="/participant/fees" className="btn-primary" style={{ fontSize: '0.8rem', padding: '0.45rem 0.95rem', textDecoration: 'none' }}>
                    <span>Pay Registration Fee</span>
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

export default function PaperStatusLookupPage() {
  return (
    <React.Suspense fallback={<div className="container py-5 text-center" style={{ minHeight: '60vh' }}>Loading paper status tracker…</div>}>
      <PaperStatusContent />
    </React.Suspense>
  );
}
