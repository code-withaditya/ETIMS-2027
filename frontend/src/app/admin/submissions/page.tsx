'use client';

import React, { useState, useEffect } from 'react';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { AuthService } from '@/services/auth.service';
import { PaperSubmission, PaperStatus } from '@/types';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { api } from '@/services/apiClient';
import { CmsService } from '@/services/cms.service';
import { Search, Filter, AlertTriangle, CheckCircle2, XCircle, Clock, Eye, Edit3, Download, RefreshCw } from 'lucide-react';

export default function AdminSubmissionsPage() {
  const { session } = useAdminAuth();
  const [papers, setPapers] = useState<PaperSubmission[]>([]);
  const [filterTrack, setFilterTrack] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [aiReviewEnabled, setAiReviewEnabled] = useState(true);
  const [aiReport, setAiReport] = useState<{
    summary: string;
    strengths: string[];
    weaknesses: string[];
    methodologyConcerns: string[];
    trackFit: string;
    languageQuality: string;
    suggestedQuestions: string[];
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiErrorMsg, setAiErrorMsg] = useState<string | null>(null);
  const [savedAiReports, setSavedAiReports] = useState<Record<string, any>>({});

  const [activeModalPaper, setActiveModalPaper] = useState<PaperSubmission | null>(null);
  const [newStatus, setNewStatus] = useState<PaperStatus>('under_screening');
  const [statusNote, setStatusNote] = useState('');
  const [deepLinkPaperId, setDeepLinkPaperId] = useState<string | null>(null);

  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<string | null>(null);

  // The real manuscript bytes for the open paper
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const openPaperId = activeModalPaper?.id;

  useEffect(() => {
    setPdfUrl(null);
    setPdfError(null);
    if (!openPaperId) return;
    let cancelled = false;
    let url: string | null = null;
    api
      .getBlob(`/papers/${encodeURIComponent(openPaperId)}/file`)
      .then((bytes) => {
        if (cancelled) return;
        const header = String.fromCharCode(...Array.from(new Uint8Array(bytes.slice(0, 5))));
        if (header !== '%PDF-') {
          // Non-PDF (e.g. DOCX): still allow download, explain inline preview is PDF-only
          url = URL.createObjectURL(new Blob([bytes]));
          setPdfUrl(url);
          setPdfError('Inline preview is available for PDF files. Use "Download Manuscript" to open DOCX.');
          return;
        }
        url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        setPdfUrl(url);
      })
      .catch((err) => {
        if (!cancelled) setPdfError(err?.message || 'Could not load the manuscript.');
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [openPaperId]);
  const [savingStatus, setSavingStatus] = useState(false);
  const [refreshingList, setRefreshingList] = useState(false);

  const refreshPapers = async () => {
    setRefreshingList(true);
    const localPapers = PaperService.getAll();
    try {
      const res = await api.get<{ success: boolean; papers: any[] }>('/papers');
      const mapDbStatus = (st?: string): PaperStatus => {
        const up = String(st || '').toUpperCase();
        if (up === 'ACCEPTED') return 'accepted';
        if (up === 'REJECTED') return 'rejected';
        if (up === 'PEER_REVIEW') return 'peer_review';
        if (up === 'UNDER_REVIEW' || up === 'UNDER_SCREENING') return 'under_screening';
        return 'submitted';
      };
      const dbMapped: PaperSubmission[] = (res.papers || []).map((p) => {
        const words = String(p.abstract || '').trim().split(/\s+/).filter(Boolean).length;
        return {
          id: p.id,
          delegateId: p.delegate_id,
          trackId: p.track_id,
          title: p.title,
          abstractText: p.abstract || '',
          wordCount: words,
          keywords: String(p.keywords || '').split(',').map((k: string) => k.trim()).filter(Boolean),
          correspondingAuthor: {
            name: p.author_name || 'Author',
            email: p.author_email || '',
            mobile: '',
            institution: p.author_institution || 'Author Institution',
            presentingInPerson: true,
          },
          coAuthors: [],
          fileName: p.file_name || 'manuscript.pdf',
          fileSize: p.file_size || 0,
          status: mapDbStatus(p.status),
          statusNote: p.screening_notes || '',
          uploadedAt: p.created_at,
          updatedAt: p.updated_at,
        };
      });
      const seen = new Set(dbMapped.map((p) => p.id));
      const merged = [...dbMapped, ...localPapers.filter((lp) => !seen.has(lp.id))];
      setPapers(merged);
    } catch {
      setPapers(localPapers);
    } finally {
      setRefreshingList(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const qPaper = sp.get('paperId');
      const qSearch = sp.get('search');
      if (qPaper) {
        setDeepLinkPaperId(qPaper);
        setSearch(qPaper);
      } else if (qSearch) {
        setSearch(qSearch);
      }
    }
    refreshPapers();
    const storedAi = localStorage.getItem('etims_ai_paper_review_enabled');
    if (storedAi !== null) {
      setAiReviewEnabled(storedAi === 'true');
    }
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.ai_settings !== undefined) {
          setAiReviewEnabled(Boolean(settings.ai_settings.aiPaperReviewEnabled ?? true));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!deepLinkPaperId || papers.length === 0) return;
    const match = papers.find((p) => p.id.toLowerCase() === deepLinkPaperId.toLowerCase());
    if (match) {
      setActiveModalPaper(match);
      setNewStatus(match.status);
      setStatusNote(match.statusNote || '');
      setShowPdfPreview(true);
      setDeepLinkPaperId(null);
    }
  }, [deepLinkPaperId, papers]);

  const handleToggleAiReview = () => {
    const nextState = !aiReviewEnabled;
    setAiReviewEnabled(nextState);
    localStorage.setItem('etims_ai_paper_review_enabled', String(nextState));
    CmsService.saveSetting('ai_settings', { aiPaperReviewEnabled: nextState }).catch(() => {});
    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Admin',
      'TOGGLE_AI_PAPER_REVIEW',
      `AI Paper Review toggled to: ${nextState ? 'ON' : 'OFF'}`
    );
  };

  const handleRunAiAnalysis = async (paper: PaperSubmission) => {
    if (savedAiReports[paper.id]) {
      setAiReport(savedAiReports[paper.id]);
      return;
    }
    setIsAnalyzing(true);
    setAiReport(null);
    setAiErrorMsg(null);
    try {
      const res = await fetch('/api/ai-paper-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: paper.title,
          abstractText: paper.abstractText,
          keywords: paper.keywords,
          wordCount: paper.wordCount,
          trackName: paper.trackId
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const reportObj = {
          summary: data.summary,
          strengths: data.strengths || [],
          weaknesses: data.weaknesses || [],
          methodologyConcerns: data.methodologyConcerns || [],
          trackFit: data.trackFit || '',
          languageQuality: data.languageQuality || '',
          suggestedQuestions: data.suggestedQuestions || []
        };
        setAiReport(reportObj);
        setSavedAiReports(prev => ({ ...prev, [paper.id]: reportObj }));
      } else {
        setAiErrorMsg(data?.message || 'AI analysis is unavailable right now.');
      }
    } catch (err: any) {
      console.error('AI Paper Analysis Error:', err);
      setAiErrorMsg('AI analysis is unavailable right now.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filtered = papers.filter(p => {
    const matchesTrack = filterTrack === 'all' || p.trackId === filterTrack;
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const term = search.toLowerCase();
    const matchesSearch = !search ||
      p.id.toLowerCase().includes(term) ||
      p.title.toLowerCase().includes(term) ||
      p.correspondingAuthor.name.toLowerCase().includes(term);
    return matchesTrack && matchesStatus && matchesSearch;
  });

  const handleUpdateStatus = async () => {
    if (!activeModalPaper || savingStatus) return;
    setSavingStatus(true);
    PaperService.updateStatus(activeModalPaper.id, newStatus, statusNote, session?.name);

    const authorEmail = activeModalPaper.correspondingAuthor?.email;
    const authorName = activeModalPaper.correspondingAuthor?.name || 'Participant';

    if (authorEmail) {
      try {
        let emailSent = false;
        let emailError = '';
        try {
          const patchRes = await api.patch<{ success: boolean; emailSent?: boolean; emailError?: string }>(
            `/papers/${activeModalPaper.id}/status`,
            {
              status: newStatus.toUpperCase(),
              screeningNotes: statusNote,
            }
          );
          emailSent = Boolean(patchRes?.emailSent);
          emailError = patchRes?.emailError || '';
        } catch (err: any) {
          emailError = err?.message || 'Server patch error';
        }

        if (emailSent) {
          setEmailStatusMsg(`Decision saved! Review notification email sent to ${authorEmail}.`);
        } else {
          setEmailStatusMsg(
            `Decision saved, but email failed${emailError ? `: ${emailError}` : ' (check /admin/email logs)'}.`
          );
        }
      } catch (err: any) {
        setEmailStatusMsg(
          `Decision saved, but email failed (${err?.message || 'see /admin/email logs'}).`
        );
      }
    } else {
      setEmailStatusMsg('Decision saved successfully! (No author email found).');
    }

    refreshPapers();
    setTimeout(() => {
      setEmailStatusMsg(null);
      setActiveModalPaper(null);
      setSavingStatus(false);
    }, 2500);
  };

  const getStatusBadge = (status: PaperStatus) => {
    switch (status) {
      case 'submitted': return <span className="badge-pill badge-blue" style={{ margin: 0, fontSize: '0.7rem' }}>Submitted</span>;
      case 'under_screening': return <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.7rem' }}>Under Screening</span>;
      case 'peer_review': return <span className="badge-pill badge-purple" style={{ margin: 0, fontSize: '0.7rem' }}>Peer Review</span>;
      case 'accepted': return <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>Accepted</span>;
      case 'rejected': return <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>Rejected</span>;
    }
  };

  // Flag if accepted paper author hasn't registered / paid
  const isAcceptedWithoutPaidRegistration = (paper: PaperSubmission) => {
    if (paper.status !== 'accepted') return false;
    const reg = PaymentService.getByDelegateId(paper.delegateId);
    return !reg || reg.paymentStatus !== 'paid';
  };

  const totalCount = papers.length;
  const screeningCount = papers.filter((p) => p.status === 'submitted' || p.status === 'under_screening' || p.status === 'peer_review').length;
  const acceptedCount = papers.filter((p) => p.status === 'accepted').length;
  const rejectedCount = papers.filter((p) => p.status === 'rejected').length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
            Manuscripts Screening &amp; Review Desk
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Showing {filtered.length} of {totalCount} manuscripts from live PostgreSQL
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={refreshPapers}
            disabled={refreshingList}
            className="btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.95rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <RefreshCw size={14} className={refreshingList ? 'spin-icon' : ''} />
            <span>{refreshingList ? 'Refreshing…' : 'Refresh DB'}</span>
          </button>

          {/* AI Paper Review On/Off Toggle */}
          <div style={{ backgroundColor: 'var(--bg-blush)', padding: '0.45rem 0.9rem', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 750, color: 'var(--burgundy)' }}>
              🤖 AI Paper Review:
            </span>
            <button
              type="button"
              onClick={handleToggleAiReview}
              style={{
                padding: '0.2rem 0.7rem',
                borderRadius: 'var(--radius-pill)',
                fontWeight: 800,
                fontSize: '0.72rem',
                border: aiReviewEnabled ? '2px solid var(--green-600)' : '2px solid var(--border-strong)',
                backgroundColor: aiReviewEnabled ? 'var(--green-600)' : 'var(--surface)',
                color: aiReviewEnabled ? '#FFFFFF' : 'var(--muted)',
                cursor: 'pointer'
              }}
            >
              {aiReviewEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* Review KPI Summary Strip */}
      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid var(--burgundy)' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase' }}>Total Manuscripts</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--burgundy)' }}>{totalCount}</div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid #D97706' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#B45309', textTransform: 'uppercase' }}>In Screening / Review</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: '#B45309' }}>{screeningCount}</div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid #16A34A' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#15803D', textTransform: 'uppercase' }}>Accepted</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: '#15803D' }}>{acceptedCount}</div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid #DC2626' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#B91C1C', textTransform: 'uppercase' }}>Rejected</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: '#B91C1C' }}>{rejectedCount}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card-academic" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search by ID, title, author..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="form-control-custom"
            style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
          />
        </div>

        <select
          value={filterTrack}
          onChange={e => setFilterTrack(e.target.value)}
          className="form-control-custom"
          style={{ width: 'auto', fontSize: '0.875rem' }}
        >
          <option value="all">All Tracks</option>
          <option value="T1">T1 Computer Science & AI</option>
          <option value="T2">T2 Civil Engineering</option>
          <option value="T3">T3 Electrical Engineering</option>
          <option value="T4">T4 Mechanical & Mfg</option>
          <option value="T5">T5 ECE</option>
          <option value="T6">T6 Applied Science</option>
          <option value="T7">T7 Management</option>
          <option value="T8">T8 Humanities & Library</option>
        </select>

        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="form-control-custom"
          style={{ width: 'auto', fontSize: '0.875rem' }}
        >
          <option value="all">All Review Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="under_screening">Under Screening</option>
          <option value="peer_review">In Peer Review</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            No submissions found matching criteria.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '780px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem 1.25rem' }}>Paper ID & Track</th>
                <th style={{ padding: '0.75rem 1rem' }}>Title & Keywords</th>
                <th style={{ padding: '0.75rem 1rem' }}>Primary Author</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(paper => {
                return (
                  <tr key={paper.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <span className="mono-track-pill">{paper.id}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                        Track {paper.trackId}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', maxWidth: '300px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', lineHeight: 1.3 }}>
                        {paper.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
                        {paper.keywords.join(', ')} • {paper.wordCount} words
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.8125rem' }}>
                      <div style={{ fontWeight: 600 }}>{paper.correspondingAuthor.name}</div>
                      <div style={{ color: 'var(--muted)' }}>{paper.correspondingAuthor.institution}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {getStatusBadge(paper.status)}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModalPaper(paper);
                          setNewStatus(paper.status);
                          setStatusNote(paper.statusNote || '');
                          setShowPdfPreview(true);
                        }}
                        className="btn-primary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                      >
                        <Edit3 size={13} />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Review Workflow Modal */}
      {activeModalPaper && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(11, 31, 58, 0.7)',
            backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem'
          }}
          onClick={() => setActiveModalPaper(null)}
        >
          <div
            className="card-academic"
            style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <span className="mono-track-pill">{activeModalPaper.id}</span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginTop: '0.35rem' }}>
                  {activeModalPaper.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalPaper(null)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.25rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: '1.25rem', fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>Attached Manuscript:</strong> {activeModalPaper.fileName || 'manuscript.pdf'} ({Math.round((activeModalPaper.fileSize || 500000) / 1024)} KB)
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview(!showPdfPreview)}
                    className="btn-secondary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                  >
                    <Eye size={14} />
                    <span>{showPdfPreview ? 'Hide Inline Preview' : 'Preview PDF Inline'}</span>
                  </button>
                  <a
                    href={pdfUrl || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!pdfUrl}
                    className="btn-secondary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none', opacity: pdfUrl ? 1 : 0.6 }}
                  >
                    <Eye size={14} />
                    <span>Open Full PDF (New Page)</span>
                  </a>
                  <a
                    href={pdfUrl || undefined}
                    download={`${activeModalPaper.id}-manuscript.pdf`}
                    aria-disabled={!pdfUrl}
                    className="btn-primary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none', opacity: pdfUrl ? 1 : 0.6 }}
                  >
                    <Download size={14} />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>

              {pdfError && !showPdfPreview && <div style={{ marginBottom: '0.75rem' }}>{pdfError}</div>}

              {/* Inline PDF Viewer / Preview Container */}
              {showPdfPreview && (
                <div style={{ marginBottom: '1rem', border: '2px solid var(--border)', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#1E293B', color: '#FFFFFF', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.35rem' }}>
                    <span>📄 Inline PDF Viewer — {activeModalPaper.id}</span>
                    <span style={{ color: '#34D399' }}>Secure Preview Active</span>
                  </div>
                  {pdfUrl ? (
                    <iframe
                      src={`${pdfUrl}#view=FitH`}
                      title={`Manuscript ${activeModalPaper.id}`}
                      style={{ width: '100%', height: '72vh', minHeight: '560px', border: 'none', borderRadius: '6px', backgroundColor: '#FFFFFF' }}
                    />
                  ) : (
                    <div style={{ backgroundColor: '#FFFFFF', color: '#0F172A', padding: '1.5rem', borderRadius: '6px' }}>
                      {pdfError || 'Loading manuscript...'}
                    </div>
                  )}
                </div>
              )}

              <strong>Abstract ({activeModalPaper.wordCount} words):</strong>
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem', borderRadius: 'var(--radius-md)', marginTop: '0.35rem' }}>
                {activeModalPaper.abstractText}
              </div>
            </div>

            {/* AI-assisted Reviewer Notes Section */}
            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>🤖 AI-assisted Reviewer Notes</span>
                </div>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => handleRunAiAnalysis(activeModalPaper)}
                  className="btn-primary"
                  style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem' }}
                >
                  {isAnalyzing ? 'Analyzing Paper...' : 'Analyze Paper with AI'}
                </button>
              </div>

              <div style={{ fontSize: '0.725rem', color: 'var(--muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                Indicative only. Generated by AI to assist reviewers. It is not a plagiarism or originality check and must not be used as the decision.
              </div>

              {aiErrorMsg && (
                <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-700)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.8125rem', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{aiErrorMsg}</span>
                  <button type="button" onClick={() => handleRunAiAnalysis(activeModalPaper)} className="btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}>Retry</button>
                </div>
              )}

              {aiReport ? (
                <div style={{ backgroundColor: 'var(--surface)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: '0.8125rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div><strong>Summary:</strong> {aiReport.summary}</div>
                  <div><strong>Track Fit:</strong> {aiReport.trackFit}</div>
                  <div><strong>Language Quality:</strong> {aiReport.languageQuality}</div>
                  {aiReport.strengths?.length > 0 && (
                    <div>
                      <strong>Strengths:</strong>
                      <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0 }}>
                        {aiReport.strengths.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                  {aiReport.weaknesses?.length > 0 && (
                    <div>
                      <strong>Weaknesses:</strong>
                      <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0 }}>
                        {aiReport.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                  )}
                  {aiReport.methodologyConcerns?.length > 0 && (
                    <div>
                      <strong>Methodology Concerns:</strong>
                      <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0 }}>
                        {aiReport.methodologyConcerns.map((m, i) => <li key={i}>{m}</li>)}
                      </ul>
                    </div>
                  )}
                  {aiReport.suggestedQuestions?.length > 0 && (
                    <div>
                      <strong>Suggested Reviewer Questions:</strong>
                      <ul style={{ margin: '0.25rem 0 0 1rem', padding: 0 }}>
                        {aiReport.suggestedQuestions.map((q, i) => <li key={i}>{q}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                  Click &quot;Analyze Paper with AI&quot; to generate automated peer review screening notes.
                </div>
              )}
            </div>

            {/* Workflow status selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
              <div>
                <label className="form-label">Update Review Decision</label>
                <select
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value as PaperStatus)}
                  className="form-control-custom"
                >
                  <option value="submitted">Submitted (In Queue)</option>
                  <option value="under_screening">Under Preliminary Screening</option>
                  <option value="peer_review">Assigned to Independent Peer Review</option>
                  <option value="accepted">Accepted for Presentation</option>
                  <option value="rejected">Rejected / Not Aligned</option>
                </select>
              </div>

              <div>
                <label className="form-label">Reviewer / Committee Note</label>
                <textarea
                  rows={3}
                  value={statusNote}
                  onChange={e => setStatusNote(e.target.value)}
                  placeholder="Provide feedback or justification for the status change..."
                  className="form-control-custom"
                  style={{ height: 'auto' }}
                />
              </div>

              {emailStatusMsg && (
                <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-800)', border: '1px solid var(--green-200)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', fontWeight: 600, textAlign: 'center' }}>
                  {emailStatusMsg}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveModalPaper(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingStatus}
                  onClick={handleUpdateStatus}
                  className="btn-primary"
                  style={{ opacity: savingStatus ? 0.7 : 1, cursor: savingStatus ? 'not-allowed' : 'pointer' }}
                >
                  {savingStatus ? 'Saving...' : 'Save Decision'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
