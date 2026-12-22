'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { api } from '@/services/apiClient';
import {
  Building2, CheckCircle2, XCircle, Clock, Search, RefreshCw,
  Mail, BedDouble, Calendar, AlertTriangle, Users, X
} from 'lucide-react';

interface AccommodationParticipant {
  id: string;
  delegateId: string;
  participantCode?: string;
  fullName: string;
  email: string;
  mobile: string;
  delegateType: string;
  institution: string;
  city?: string;
  state?: string;
  gender?: string;
  arrivalDate?: string;
  departureDate?: string;
  accommodationNeeded: boolean;
  accommodationStatus?: 'PENDING' | 'APPROVED' | 'NOT_ALLOTTED';
  accommodationAllotment?: {
    hostelBlock: string;
    roomNumber: string;
    fromDate: string;
    toDate: string;
    note?: string;
    approvedBy?: string;
    approvedAt?: string;
  };
  accommodationNote?: string;
  paymentStatus: string;
  amountPaid: number;
}

export default function AdminAccommodationPage() {
  const [participants, setParticipants] = useState<AccommodationParticipant[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'requests' | 'pending' | 'approved' | 'not_allotted' | 'all'>('requests');

  // Approve Modal State
  const [approveTarget, setApproveTarget] = useState<AccommodationParticipant | null>(null);
  const [hostelBlock, setHostelBlock] = useState('NSIT Boys Hostel - Ward A');
  const [roomNumber, setRoomNumber] = useState('');
  const [fromDate, setFromDate] = useState('2027-07-22');
  const [toDate, setToDate] = useState('2027-07-24');
  const [approveNote, setApproveNote] = useState('Please carry your institutional ID card & verified QR pass at check-in.');
  const [submitting, setSubmitting] = useState(false);

  // Reject / Not-Allotted Modal State
  const [rejectTarget, setRejectTarget] = useState<AccommodationParticipant | null>(null);
  const [rejectNote, setRejectNote] = useState('You have not been allotted hostel accommodation for this event due to limited room availability. Please arrange your own stay.');

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 6000);
  };

  const loadData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get<{ success: boolean; participants: AccommodationParticipant[] }>(
        '/delegates/accommodation'
      );
      setParticipants(Array.isArray(res?.participants) ? res.participants : []);
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load accommodation requests from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => {
    const requested = participants.filter((p) => p.accommodationNeeded || p.accommodationStatus);
    const pending = requested.filter((p) => !p.accommodationStatus || p.accommodationStatus === 'PENDING').length;
    const approved = requested.filter((p) => p.accommodationStatus === 'APPROVED').length;
    const notAllotted = requested.filter((p) => p.accommodationStatus === 'NOT_ALLOTTED').length;
    return {
      totalRequested: requested.length,
      pending,
      approved,
      notAllotted,
    };
  }, [participants]);

  const filteredList = useMemo(() => {
    let list = participants;
    if (filterMode === 'requests') {
      list = list.filter((p) => p.accommodationNeeded || p.accommodationStatus);
    } else if (filterMode === 'pending') {
      list = list.filter((p) => (p.accommodationNeeded || p.accommodationStatus) && (!p.accommodationStatus || p.accommodationStatus === 'PENDING'));
    } else if (filterMode === 'approved') {
      list = list.filter((p) => p.accommodationStatus === 'APPROVED');
    } else if (filterMode === 'not_allotted') {
      list = list.filter((p) => p.accommodationStatus === 'NOT_ALLOTTED');
    }

    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.fullName?.toLowerCase().includes(q) ||
        p.email?.toLowerCase().includes(q) ||
        p.institution?.toLowerCase().includes(q) ||
        (p.participantCode || '').toLowerCase().includes(q)
    );
  }, [participants, filterMode, search]);

  const openApproveModal = (p: AccommodationParticipant) => {
    setApproveTarget(p);
    setHostelBlock(
      p.accommodationAllotment?.hostelBlock ||
        (String(p.gender).toLowerCase() === 'female' ? 'NSIT Girls Hostel - Ward A' : 'NSIT Boys Hostel - Ward A')
    );
    setRoomNumber(p.accommodationAllotment?.roomNumber || '');
    setFromDate(p.accommodationAllotment?.fromDate || p.arrivalDate || '2027-07-22');
    setToDate(p.accommodationAllotment?.toDate || p.departureDate || '2027-07-24');
    setApproveNote(p.accommodationAllotment?.note || 'Please carry your institutional ID card & verified QR pass at check-in.');
  };

  const openRejectModal = (p: AccommodationParticipant) => {
    setRejectTarget(p);
    setRejectNote(
      p.accommodationNote ||
        'You have not been allotted hostel accommodation for this event due to limited room availability. Please arrange your own stay.'
    );
  };

  const handleApproveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveTarget || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post<{ success: boolean; message: string; mailResult?: { success: boolean; error?: string } }>(
        `/delegates/${approveTarget.delegateId || approveTarget.id}/accommodation`,
        {
          status: 'APPROVED',
          hostelBlock,
          roomNumber,
          fromDate,
          toDate,
          note: approveNote,
        }
      );
      const emailNote = res.mailResult?.success
        ? `Confirmation email with Room ${roomNumber} (${hostelBlock}) sent to ${approveTarget.email}.`
        : `Allotment saved, but email failed: ${res.mailResult?.error || 'SMTP error'}`;
      showToast(res.mailResult?.success ? 'success' : 'error', emailNote);
      setApproveTarget(null);
      await loadData();
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to approve hostel allotment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post<{ success: boolean; message: string; mailResult?: { success: boolean; error?: string } }>(
        `/delegates/${rejectTarget.delegateId || rejectTarget.id}/accommodation`,
        {
          status: 'NOT_ALLOTTED',
          note: rejectNote,
        }
      );
      const emailNote = res.mailResult?.success
        ? `Marked NOT ALLOTTED and notification email sent to ${rejectTarget.email}.`
        : `Status saved as NOT ALLOTTED, but email failed: ${res.mailResult?.error || 'SMTP error'}`;
      showToast(res.mailResult?.success ? 'success' : 'error', emailNote);
      setRejectTarget(null);
      await loadData();
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to update accommodation status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="badge-pill badge-amber" style={{ marginBottom: '0.4rem' }}>Hostel &amp; Stay Desk</span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Hostel Accommodation Allotment
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
            Review participant accommodation requests, allot Hostel / Ward, Room No. &amp; Dates (email sent automatically), or send Not Allotted notice.
          </p>
        </div>

        <button type="button" onClick={loadData} disabled={loading} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
          <RefreshCw size={14} />
          <span>{loading ? 'Refreshing…' : 'Refresh List'}</span>
        </button>
      </div>

      {loadError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-700)', border: '1px solid #FECACA', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
          {loadError}
        </div>
      )}

      {toast && (
        <div
          style={{
            backgroundColor: toast.kind === 'success' ? 'var(--green-50)' : 'var(--red-50)',
            color: toast.kind === 'success' ? 'var(--green-700)' : 'var(--red-700)',
            border: `1px solid ${toast.kind === 'success' ? '#A7F3D0' : '#FECACA'}`,
            padding: '0.9rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {toast.kind === 'success' ? <CheckCircle2 size={17} /> : <AlertTriangle size={17} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* KPI Row */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Requests', val: stats.totalRequested, color: 'var(--navy-900)', bg: 'var(--surface)' },
          { label: 'Pending Allotment', val: stats.pending, color: '#B45309', bg: '#FFFBEB' },
          { label: 'Approved & Allotted', val: stats.approved, color: '#15803D', bg: '#F0FDF4' },
          { label: 'Not Allotted', val: stats.notAllotted, color: '#B91C1C', bg: '#FEF2F2' },
        ].map((k) => (
          <div className="col-6 col-md-3" key={k.label}>
            <div className="card-academic" style={{ padding: '1rem 1.25rem', backgroundColor: k.bg }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>{k.label}</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: k.color, marginTop: '0.2rem' }}>{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card-academic" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search participant name, email, code, or institution..."
            className="form-control-custom"
            style={{ paddingLeft: '2.3rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {[
            { id: 'requests', label: `Requested (${stats.totalRequested})` },
            { id: 'pending', label: `Pending (${stats.pending})` },
            { id: 'approved', label: `Approved (${stats.approved})` },
            { id: 'not_allotted', label: `Not Allotted (${stats.notAllotted})` },
            { id: 'all', label: `All Participants (${participants.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id as any)}
              className={filterMode === tab.id ? 'btn-primary' : 'btn-secondary'}
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Participants List */}
      {loading ? (
        <div className="card-academic" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
          Loading participant accommodation records from PostgreSQL…
        </div>
      ) : filteredList.length === 0 ? (
        <div className="card-academic" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
          No participants match this filter. Switch to <strong>All Participants</strong> if someone hasn&apos;t requested hostel yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredList.map((p) => {
            const st = p.accommodationStatus || (p.accommodationNeeded ? 'PENDING' : undefined);
            return (
              <div key={p.id} className="card-academic" style={{ padding: '1.25rem 1.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--navy-900)' }}>{p.fullName}</span>
                      {p.participantCode && (
                        <code style={{ fontSize: '0.74rem', backgroundColor: 'var(--surface-alt)', padding: '0.12rem 0.45rem', borderRadius: '6px' }}>
                          {p.participantCode}
                        </code>
                      )}
                      {st === 'APPROVED' && (
                        <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                          APPROVED &amp; ALLOTTED
                        </span>
                      )}
                      {st === 'NOT_ALLOTTED' && (
                        <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem', backgroundColor: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA' }}>
                          NOT ALLOTTED
                        </span>
                      )}
                      {(!st || st === 'PENDING') && p.accommodationNeeded && (
                        <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.7rem' }}>
                          PENDING ALLOTMENT
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.55 }}>
                      <div>
                        <strong style={{ color: 'var(--text)' }}>{p.institution}</strong> •{' '}
                        <span style={{ textTransform: 'capitalize' }}>{p.delegateType}</span> • Gender:{' '}
                        <strong style={{ textTransform: 'capitalize' }}>{(p.gender || 'Not specified').replace('_', ' ')}</strong>
                      </div>
                      <div>
                        Email: <strong>{p.email}</strong> • Mobile: <strong>{p.mobile || '—'}</strong> • Fee Status:{' '}
                        <strong>{p.paymentStatus}</strong>
                      </div>
                      {(p.arrivalDate || p.departureDate) && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--blue-700)', fontWeight: 600 }}>
                          <Calendar size={13} /> Requested Stay: {p.arrivalDate || '2027-07-22'} to {p.departureDate || '2027-07-24'}
                        </div>
                      )}
                    </div>

                    {st === 'APPROVED' && p.accommodationAllotment && (
                      <div style={{ marginTop: '0.75rem', padding: '0.75rem 0.9rem', borderRadius: '10px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', fontSize: '0.82rem', color: '#166534' }}>
                        <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <BedDouble size={15} />
                          <span>
                            Allotted: {p.accommodationAllotment.hostelBlock} — Room {p.accommodationAllotment.roomNumber}
                          </span>
                        </div>
                        <div style={{ marginTop: '0.2rem' }}>
                          Stay Period: <strong>{p.accommodationAllotment.fromDate}</strong> to{' '}
                          <strong>{p.accommodationAllotment.toDate}</strong>
                          {p.accommodationAllotment.note ? ` • Note: ${p.accommodationAllotment.note}` : ''}
                        </div>
                      </div>
                    )}

                    {st === 'NOT_ALLOTTED' && (
                      <div style={{ marginTop: '0.75rem', padding: '0.65rem 0.85rem', borderRadius: '10px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', fontSize: '0.8rem', color: '#991B1B' }}>
                        <strong>Not Allotted Message:</strong> {p.accommodationNote || 'You have not been allotted hostel accommodation for this event.'}
                      </div>
                    )}
                  </div>

                  {/* Admin Buttons */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => openApproveModal(p)}
                      className="btn-primary"
                      style={{ fontSize: '0.8rem', padding: '0.45rem 0.95rem', backgroundColor: '#15803D', borderColor: '#15803D' }}
                    >
                      <CheckCircle2 size={14} />
                      <span>{st === 'APPROVED' ? 'Edit Room & Re-Email' : 'Approve & Allot Room'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openRejectModal(p)}
                      className="btn-secondary"
                      style={{ fontSize: '0.8rem', padding: '0.45rem 0.95rem', color: '#B91C1C', borderColor: '#FECACA' }}
                    >
                      <XCircle size={14} />
                      <span>Not Allotted</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Approve & Allot Modal */}
      {approveTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 999,
          }}
        >
          <div className="card-academic" style={{ maxWidth: '520px', width: '100%', padding: '1.75rem', backgroundColor: 'var(--surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Approve &amp; Allot Hostel Room
              </h3>
              <button type="button" onClick={() => setApproveTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '1rem' }}>
              Participant: <strong style={{ color: 'var(--navy-900)' }}>{approveTarget.fullName}</strong> ({approveTarget.email})
            </div>

            <form onSubmit={handleApproveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label className="form-label">Hostel / Ward Name *</label>
                <input
                  type="text"
                  required
                  value={hostelBlock}
                  onChange={(e) => setHostelBlock(e.target.value)}
                  placeholder="e.g. NSIT Boys Hostel - Ward A / Girls Hostel - Block B"
                  className="form-control-custom"
                />
              </div>

              <div>
                <label className="form-label">Room Number *</label>
                <input
                  type="text"
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. B-204"
                  className="form-control-custom"
                />
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label">Allotted From *</label>
                  <input
                    type="date"
                    required
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="form-control-custom"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label">Allotted To *</label>
                  <input
                    type="date"
                    required
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="form-control-custom"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Instructions / Note (Optional)</label>
                <textarea
                  rows={2}
                  value={approveNote}
                  onChange={(e) => setApproveNote(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setApproveTarget(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{ backgroundColor: '#15803D', borderColor: '#15803D' }}
                >
                  <Mail size={15} />
                  <span>{submitting ? 'Allotting & Emailing…' : 'Approve & Send Email'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Not Allotted Modal */}
      {rejectTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 999,
          }}
        >
          <div className="card-academic" style={{ maxWidth: '480px', width: '100%', padding: '1.75rem', backgroundColor: 'var(--surface)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#991B1B', margin: 0 }}>
                Mark Accommodation Not Allotted
              </h3>
              <button type="button" onClick={() => setRejectTarget(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '1rem' }}>
              Participant: <strong style={{ color: 'var(--navy-900)' }}>{rejectTarget.fullName}</strong> ({rejectTarget.email})
            </div>

            <form onSubmit={handleRejectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label className="form-label">Message Shown to Participant &amp; Emailed *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" onClick={() => setRejectTarget(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{ backgroundColor: '#B91C1C', borderColor: '#B91C1C' }}
                >
                  <Mail size={15} />
                  <span>{submitting ? 'Sending…' : 'Send Not-Allotted Notice'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
