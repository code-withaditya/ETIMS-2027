'use client';

import React, { useState, useEffect } from 'react';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { PaperSubmission, PaperStatus } from '@/types';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { Search, Filter, AlertTriangle, CheckCircle2, XCircle, Clock, Eye, Edit3, Download } from 'lucide-react';

export default function AdminSubmissionsPage() {
  const { session } = useAdminAuth();
  const [papers, setPapers] = useState<PaperSubmission[]>([]);
  const [filterTrack, setFilterTrack] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [activeModalPaper, setActiveModalPaper] = useState<PaperSubmission | null>(null);
  const [newStatus, setNewStatus] = useState<PaperStatus>('under_screening');
  const [statusNote, setStatusNote] = useState('');

  const refreshPapers = () => {
    setPapers(PaperService.getAll());
  };

  useEffect(() => {
    refreshPapers();
  }, []);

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

  const handleUpdateStatus = () => {
    if (!activeModalPaper) return;
    PaperService.updateStatus(activeModalPaper.id, newStatus, statusNote, session?.name);
    refreshPapers();
    setActiveModalPaper(null);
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Manuscripts Screening & Review Table
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Total Submissions: {filtered.length} matching filters
          </span>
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
                <th style={{ padding: '0.75rem 1rem' }}>Flags</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(paper => {
                const unregFlag = isAcceptedWithoutPaidRegistration(paper);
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
                    <td style={{ padding: '1rem' }}>
                      {unregFlag ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--amber-700)', backgroundColor: 'var(--amber-50)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem', fontWeight: 700 }}>
                          <AlertTriangle size={12} />
                          No Paid Presenter
                        </span>
                      ) : (
                        <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModalPaper(paper);
                          setNewStatus(paper.status);
                          setStatusNote(paper.statusNote || '');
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong>Attached Manuscript File:</strong>
                <a
                  href={`#download-${activeModalPaper.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    // Generate downloadable mock manuscript blob
                    const blob = new Blob([`[ETIMS 2027 Manuscript File]\nPaper ID: ${activeModalPaper.id}\nTitle: ${activeModalPaper.title}\nAuthor: ${activeModalPaper.correspondingAuthor.name}\nAbstract:\n${activeModalPaper.abstractText}`], { type: 'application/pdf' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${activeModalPaper.id}-manuscript.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="btn-primary"
                  style={{ padding: '0.35rem 0.85rem', fontSize: '0.775rem', textDecoration: 'none' }}
                >
                  <Download size={14} />
                  <span>Download Manuscript ({activeModalPaper.fileName || 'manuscript.pdf'})</span>
                </a>
              </div>

              <strong>Abstract ({activeModalPaper.wordCount} words):</strong>
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem', borderRadius: 'var(--radius-md)', marginTop: '0.35rem' }}>
                {activeModalPaper.abstractText}
              </div>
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
                  onClick={handleUpdateStatus}
                  className="btn-primary"
                >
                  Save Decision
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
