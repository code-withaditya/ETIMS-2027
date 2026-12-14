'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, FileText, CheckCircle2, Clock, AlertCircle, ArrowLeft } from 'lucide-react';
import { PaperService } from '@/services/paper.service';
import { api } from '@/services/apiClient';
import { PaperSubmission } from '@/types';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

const TIMELINE_STAGES = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'under_screening', label: 'Screening' },
  { key: 'peer_review', label: 'Review' },
  { key: 'decision', label: 'Decision' },
  { key: 'camera_ready', label: 'Camera-ready' },
];

function mapStatusToNormalized(raw?: string): string {
  const up = String(raw || '').toUpperCase();
  if (up === 'CAMERA_READY' || up === 'CAMERA-READY') return 'camera_ready';
  if (up === 'ACCEPTED') return 'accepted';
  if (up === 'REJECTED') return 'rejected';
  if (up === 'PEER_REVIEW' || up === 'REVIEW') return 'peer_review';
  if (up === 'UNDER_REVIEW' || up === 'UNDER_SCREENING' || up === 'SCREENING') return 'under_screening';
  return 'submitted';
}

function getStageProgressIndex(status: string): number {
  switch (status) {
    case 'submitted': return 0;
    case 'under_screening': return 1;
    case 'peer_review': return 2;
    case 'accepted':
    case 'rejected': return 3;
    case 'camera_ready': return 4;
    default: return 0;
  }
}

function mapApiPaper(p: any): PaperSubmission {
  return {
    id: p.id,
    delegateId: p.delegate_id || '',
    trackId: p.track_id || '',
    title: p.title || '',
    abstractText: p.abstract || '',
    wordCount: 0,
    keywords: String(p.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean),
    correspondingAuthor: {
      name: p.author_name || p.corresponding_author_name || 'Author',
      email: '',
      mobile: '',
      institution: p.author_institution || '',
      presentingInPerson: true,
    },
    coAuthors: [],
    fileName: p.file_name || '',
    fileSize: Number(p.file_size || 0),
    status: mapStatusToNormalized(p.status) as any,
    statusNote: p.screening_notes || '',
    uploadedAt: p.created_at,
    updatedAt: p.updated_at,
  };
}

function PaperStatusContent() {
  const searchParams = useSearchParams();
  const { isAuthenticated, session } = useDelegateAuth();
  const [paperId, setPaperId] = useState(searchParams.get('id') || '');
  const [searchedPaper, setSearchedPaper] = useState<PaperSubmission | null | 'NOT_FOUND'>(null);
  const [searching, setSearching] = useState(false);
  const [myPapers, setMyPapers] = useState<PaperSubmission[]>([]);
  const [loadingMyPapers, setLoadingMyPapers] = useState(false);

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
      // fallback to local cache if backend returns 404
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
      return;
    }
    setLoadingMyPapers(true);
    api
      .get<{ success: boolean; papers: any[] }>('/papers/my')
      .then((res) => {
        if (Array.isArray(res?.papers)) {
          const mapped = res.papers.map(mapApiPaper);
          setMyPapers(mapped);
          if (!searchParams.get('id') && mapped.length > 0) {
            setSearchedPaper((prev) => prev ?? mapped[0]);
          }
        }
      })
      .catch(() => {
        const local = PaperService.getByDelegateId(session.delegateId);
        if (local.length > 0) {
          setMyPapers(local.map((p) => ({ ...p, status: mapStatusToNormalized(p.status) as any })));
        }
      })
      .finally(() => setLoadingMyPapers(false));
  }, [isAuthenticated, session?.delegateId, searchParams]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLookup(paperId);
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
      case 'camera_ready':
        return <span className="badge-pill badge-green">Camera-ready</span>;
      case 'rejected':
        return <span className="badge-pill" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA' }}>Decision Communicated</span>;
      default:
        return <span className="badge-pill">{status}</span>;
    }
  };

  const renderTimeline = (status: string) => {
    const activeIdx = getStageProgressIndex(status);
    return (
      <div style={{ margin: '1.75rem 0 1.5rem 0', width: '100%' }}>
        {/* Desktop Horizontal Timeline */}
        <div className="d-none d-md-block" style={{ position: 'relative' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', alignItems: 'start' }}>
            {TIMELINE_STAGES.map((stage, idx) => {
              const isDone = idx < activeIdx;
              const isCurrent = idx === activeIdx;
              const isRejectedDecision = status === 'rejected' && idx === 3;
              const circleBg = isRejectedDecision
                ? '#DC2626'
                : isDone
                  ? '#15803D'
                  : isCurrent
                    ? '#7A1F3D'
                    : 'var(--surface-alt)';
              const circleColor = isDone || isCurrent || isRejectedDecision ? '#FFFFFF' : 'var(--muted)';
              const borderColor = isRejectedDecision
                ? '#DC2626'
                : isDone
                  ? '#15803D'
                  : isCurrent
                    ? '#BE185D'
                    : 'var(--border-strong)';

              return (
                <div key={stage.key} style={{ textAlign: 'center', position: 'relative' }}>
                  {idx > 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '14px',
                        right: '50%',
                        width: '100%',
                        height: '3px',
                        backgroundColor: idx <= activeIdx ? '#15803D' : 'var(--border)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      margin: '0 auto 0.4rem auto',
                      backgroundColor: circleBg,
                      color: circleColor,
                      border: `2px solid ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      zIndex: 1,
                      fontSize: '0.75rem',
                      fontWeight: 800,
                    }}
                  >
                    {isDone ? <CheckCircle2 size={15} /> : isCurrent ? <Clock size={14} /> : idx + 1}
                  </div>
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: isCurrent || isDone ? 700 : 500,
                      color: isCurrent ? 'var(--burgundy)' : isDone ? 'var(--navy-900)' : 'var(--muted)',
                      lineHeight: 1.25,
                    }}
                  >
                    {stage.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Vertical Timeline */}
        <div className="d-block d-md-none" style={{ position: 'relative', paddingLeft: '1.5rem' }}>
          <div style={{ position: 'absolute', left: '7px', top: '10px', bottom: '10px', width: '2px', backgroundColor: 'var(--border)' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {TIMELINE_STAGES.map((stage, idx) => {
              const isDone = idx < activeIdx;
              const isCurrent = idx === activeIdx;
              const isRejectedDecision = status === 'rejected' && idx === 3;
              const circleBg = isRejectedDecision
                ? '#DC2626'
                : isDone
                  ? '#15803D'
                  : isCurrent
                    ? '#7A1F3D'
                    : 'var(--surface-alt)';
              const circleColor = isDone || isCurrent || isRejectedDecision ? '#FFFFFF' : 'var(--muted)';
              const borderColor = isRejectedDecision
                ? '#DC2626'
                : isDone
                  ? '#15803D'
                  : isCurrent
                    ? '#BE185D'
                    : 'var(--border-strong)';

              return (
                <div key={stage.key} style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}>
                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      backgroundColor: circleBg,
                      color: circleColor,
                      border: `2px solid ${borderColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      zIndex: 1,
                      fontSize: '0.7rem',
                      fontWeight: 800,
                    }}
                  >
                    {isDone ? <CheckCircle2 size={13} /> : isCurrent ? <Clock size={12} /> : idx + 1}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: isCurrent || isDone ? 700 : 500,
                        color: isCurrent ? 'var(--burgundy)' : isDone ? 'var(--navy-900)' : 'var(--muted)',
                      }}
                    >
                      {stage.label}
                    </div>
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
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-narrow">
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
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
          {isAuthenticated && (
            <Link
              href="/participant"
              className="btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.9rem', fontSize: '0.8125rem', textDecoration: 'none' }}
            >
              <ArrowLeft size={15} />
              <span>Return to Dashboard</span>
            </Link>
          )}
        </div>

        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Status Inquiry</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Track Paper Review Status
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: '0 auto' }}>
            Enter your unique Paper Submission Reference ID (e.g. ETIMS27-T1-1042) to inspect screening and peer-review milestones.
          </p>
        </div>

        {/* Logged-in Participant's Own Papers */}
        {isAuthenticated && (
          <div className="card-academic" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} style={{ color: 'var(--burgundy)' }} />
                <span>My Submitted Papers</span>
              </h2>
              <Link href="/participant/submit-paper" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--blue-600)', textDecoration: 'none' }}>
                + Submit Paper
              </Link>
            </div>

            {loadingMyPapers ? (
              <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Loading your papers...</div>
            ) : myPapers.length === 0 ? (
              <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
                You haven&apos;t submitted any papers yet. Use the link above to submit your manuscript.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {myPapers.map((p) => {
                  const isSelected = searchedPaper && searchedPaper !== 'NOT_FOUND' && searchedPaper.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPaperId(p.id);
                        setSearchedPaper(p);
                      }}
                      style={{
                        textAlign: 'left',
                        width: '100%',
                        padding: '0.9rem 1.1rem',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '1.5px solid var(--burgundy)' : '1px solid var(--border)',
                        backgroundColor: isSelected ? 'var(--surface-alt)' : 'var(--surface)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <span className="mono-track-pill">{p.id}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>Track {p.trackId}</span>
                        </div>
                        <div style={{ fontSize: '0.925rem', fontWeight: 700, color: 'var(--navy-900)' }}>{p.title}</div>
                      </div>
                      <div>{getStatusBadge(p.status)}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="card-academic" style={{ padding: '2.25rem', marginBottom: '3rem' }}>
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
              disabled={searching}
              className="btn-primary"
              style={{ padding: '0.65rem 1.75rem' }}
            >
              <Search size={16} />
              <span>{searching ? 'Searching...' : 'Track Status'}</span>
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
                No paper matches the reference code <strong>{paperId}</strong>. Please check the ID or log into your participant dashboard.
              </p>
            </div>
          )}

          {searchedPaper && searchedPaper !== 'NOT_FOUND' && (
            <div style={{ marginTop: '2.25rem', borderTop: '1px solid var(--border)', paddingTop: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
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

              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                {searchedPaper.title}
              </h3>

              <div style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1rem', lineHeight: 1.6 }}>
                <strong>Corresponding Author:</strong> {searchedPaper.correspondingAuthor.name}
                {searchedPaper.correspondingAuthor.institution ? ` (${searchedPaper.correspondingAuthor.institution})` : ''}
              </div>

              {renderTimeline(searchedPaper.status)}

              {searchedPaper.statusNote && (
                <div style={{ backgroundColor: 'var(--blue-50)', border: '1px solid var(--blue-100)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', color: 'var(--navy-900)', display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginTop: '1rem' }}>
                  <AlertCircle size={20} style={{ color: 'var(--blue-600)', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Committee Note:</strong> {searchedPaper.statusNote}
                  </div>
                </div>
              )}

              <div style={{ marginTop: '1.25rem', padding: '0.85rem 1rem', backgroundColor: 'var(--surface-alt)', borderRadius: 'var(--radius-sm)', fontSize: '0.825rem', color: 'var(--navy-900)' }}>
                <strong>Next step:</strong> {
                  searchedPaper.status === 'accepted' ? 'Please prepare your camera-ready manuscript and complete your conference registration.' :
                  searchedPaper.status === 'rejected' ? 'Review decision has been communicated. Contact convenor for any queries.' :
                  searchedPaper.status === 'peer_review' ? 'Your manuscript is undergoing rigorous independent peer review by technical committee experts.' :
                  searchedPaper.status === 'under_screening' ? 'Preliminary screening for alignment, abstract word count, and scope is in progress.' :
                  'Your submission is queued in the review pipeline.'
                }
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaperStatusLookupPage() {
  return (
    <React.Suspense fallback={<div className="container py-5 text-center" style={{ minHeight: '60vh' }}>Loading status tracker...</div>}>
      <PaperStatusContent />
    </React.Suspense>
  );
}
