'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/services/apiClient';
import { DelegateProfile } from '@/types';
import { getInitials } from '@/utils/imageCompress';
import {
  Search, Download, Filter, Eye, CheckCircle2, AlertCircle,
  FileText, CreditCard, BadgeCheck, UtensilsCrossed, Building2,
  RefreshCw, ArrowUpRight, Users, Clock, X
} from 'lucide-react';

interface PaperSummary {
  id: string;
  title: string;
  trackId: string;
  trackName?: string;
  status: string;
  screeningNotes?: string;
  fileName?: string;
  createdAt?: string;
}

interface RichDelegateRow extends DelegateProfile {
  profileComplete?: boolean;
  registrationId?: string | null;
  paymentStatus?: string;
  passIssued?: boolean;
  transactionId?: string;
  amountPaid?: number;
  receiptNumber?: string;
  isCheckedIn?: boolean;
  paperCount?: number;
  papers?: PaperSummary[];
}

function getPaperBadgeStyle(status?: string): { bg: string; color: string; border: string; label: string } {
  const up = String(status || 'SUBMITTED').toUpperCase();
  if (up === 'ACCEPTED') return { bg: '#ECFDF5', color: '#065F46', border: '#A7F3D0', label: 'Accepted' };
  if (up === 'REJECTED') return { bg: '#FEF2F2', color: '#991B1B', border: '#FECACA', label: 'Rejected' };
  if (up === 'PEER_REVIEW') return { bg: '#F3E8FF', color: '#6B21A8', border: '#DDD6FE', label: 'Peer Review' };
  if (up === 'UNDER_REVIEW' || up === 'UNDER_SCREENING') {
    return { bg: '#FFFBEB', color: '#92400E', border: '#FDE68A', label: 'Under Review' };
  }
  if (up === 'REVISE') return { bg: '#FFF7ED', color: '#9A3412', border: '#FED7AA', label: 'Revision' };
  return { bg: '#EFF6FF', color: '#1E40AF', border: '#BFDBFE', label: 'Submitted' };
}

export default function AdminDelegatesPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<RichDelegateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<RichDelegateRow | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadProfiles = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get<{ success: boolean; delegates: RichDelegateRow[] }>('/delegates');
      setProfiles(Array.isArray(res?.delegates) ? res.delegates : []);
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load participant profiles from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const stats = useMemo(() => {
    let passIssued = 0;
    let pendingPayment = 0;
    let unpaid = 0;
    let withPapers = 0;
    let withoutPapers = 0;
    for (const p of profiles) {
      const ps = String(p.paymentStatus || 'UNPAID').toUpperCase();
      if (['VERIFIED', 'SUCCESS', 'PAID'].includes(ps)) passIssued++;
      else if (ps === 'PENDING_VERIFICATION' || ps === 'PENDING') pendingPayment++;
      else unpaid++;

      if ((p.paperCount || 0) > 0) withPapers++;
      else withoutPapers++;
    }
    return { total: profiles.length, passIssued, pendingPayment, unpaid, withPapers, withoutPapers };
  }, [profiles]);

  const filtered = useMemo(() => {
    return profiles.filter((p) => {
      const matchesType = filterType === 'all' || p.delegateType === filterType;
      const ps = String(p.paymentStatus || 'UNPAID').toUpperCase();
      const isPass = ['VERIFIED', 'SUCCESS', 'PAID'].includes(ps);
      const isPend = ps === 'PENDING_VERIFICATION' || ps === 'PENDING';
      const pCount = p.paperCount || 0;
      const hasAccepted = (p.papers || []).some((pp) => String(pp.status).toUpperCase() === 'ACCEPTED');

      let matchesStatus = true;
      if (statusFilter === 'pass_issued') matchesStatus = isPass;
      else if (statusFilter === 'payment_pending') matchesStatus = isPend;
      else if (statusFilter === 'unpaid') matchesStatus = !isPass && !isPend;
      else if (statusFilter === 'paper_submitted') matchesStatus = pCount > 0;
      else if (statusFilter === 'no_paper') matchesStatus = pCount === 0;
      else if (statusFilter === 'paper_accepted') matchesStatus = hasAccepted;

      const term = search.trim().toLowerCase();
      const paperMatch = (p.papers || []).some(
        (pp) => pp.id.toLowerCase().includes(term) || pp.title.toLowerCase().includes(term)
      );
      const matchesSearch =
        !term ||
        p.fullName?.toLowerCase().includes(term) ||
        p.email?.toLowerCase().includes(term) ||
        p.institution?.toLowerCase().includes(term) ||
        (p.participantCode || '').toLowerCase().includes(term) ||
        (p.transactionId || '').toLowerCase().includes(term) ||
        paperMatch;

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [profiles, filterType, statusFilter, search]);

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      'ParticipantCode',
      'FullName',
      'Category',
      'Email',
      'Mobile',
      'Institution',
      'PaymentStatus',
      'PassIssued',
      'AmountINR',
      'UTR_Ref',
      'ReceiptNo',
      'PapersCount',
      'PaperStatuses',
      'FoodPass',
      'HostelStatus',
    ];
    const rows = filtered.map((p) => {
      const ps = String(p.paymentStatus || 'UNPAID').toUpperCase();
      const isPass = ['VERIFIED', 'SUCCESS', 'PAID'].includes(ps);
      const paperStr = (p.papers || []).map((pp) => `${pp.id}:${pp.status}`).join(' | ') || 'None';
      return [
        p.participantCode || '-',
        `"${(p.fullName || '').replace(/"/g, '""')}"`,
        p.delegateType,
        p.email,
        p.mobile,
        `"${(p.institution || '').replace(/"/g, '""')}"`,
        ps,
        isPass ? 'YES' : 'NO',
        p.amountPaid || 0,
        p.transactionId || '-',
        p.receiptNumber || '-',
        p.paperCount || 0,
        `"${paperStr}"`,
        p.mealNeeded !== false ? `YES (${p.mealPreference || 'Veg'})` : 'NO',
        p.accommodationStatus || (p.accommodationNeeded ? 'PENDING' : 'NO'),
      ];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `etims2027_participants_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge-pill badge-purple" style={{ marginBottom: '0.35rem' }}>Unified Participant Tracker</span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Registered Participant Profiles
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)', margin: '0.25rem 0 0 0' }}>
            All participant status in one place — Payment verification, Pass issuance, Paper submissions &amp; review statuses, ID cards, Food &amp; Hostel. Click any Paper or Payment pill to verify directly.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={loadProfiles} disabled={loading} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
            <RefreshCw size={14} />
            <span>{loading ? 'Refreshing…' : 'Refresh DB'}</span>
          </button>
          <button type="button" onClick={exportCsv} disabled={filtered.length === 0} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="row g-3 mb-4">
        {[
          { key: 'all', label: 'All Participants', val: stats.total, color: 'var(--navy-900)', bg: 'var(--surface)' },
          { key: 'pass_issued', label: 'Pass Issued (Verified)', val: stats.passIssued, color: '#15803D', bg: '#F0FDF4' },
          { key: 'payment_pending', label: 'Payment Submitted (Verify)', val: stats.pendingPayment, color: '#B45309', bg: '#FFFBEB' },
          { key: 'unpaid', label: 'Not Paid', val: stats.unpaid, color: '#64748B', bg: 'var(--surface-alt)' },
          { key: 'paper_submitted', label: 'Paper Submitted', val: stats.withPapers, color: '#7A1F3D', bg: '#FDF2F8' },
          { key: 'no_paper', label: 'No Paper Yet', val: stats.withoutPapers, color: '#475569', bg: 'var(--surface-alt)' },
        ].map((k) => {
          const active = statusFilter === k.key;
          return (
            <div className="col-6 col-md-4 col-xl-2" key={k.key}>
              <button
                type="button"
                onClick={() => setStatusFilter(k.key)}
                className="card-academic"
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.9rem 1rem',
                  backgroundColor: k.bg,
                  border: active ? `2px solid ${k.color}` : '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
                  {k.label}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: k.color, marginTop: '0.15rem' }}>
                  {k.val}
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {loadError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
          {loadError}
        </div>
      )}

      {/* Search & Filters */}
      <div className="card-academic" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '0.9rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search name, email, Participant ID, institution, Paper ID, or UTR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control-custom"
            style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Filter size={15} style={{ color: 'var(--muted)' }} />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="form-control-custom"
            style={{ fontSize: '0.825rem', width: 'auto' }}
          >
            <option value="all">All Categories</option>
            <option value="student">Student</option>
            <option value="teacher">Teacher / Faculty</option>
            <option value="industry">Industry / Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-control-custom"
            style={{ fontSize: '0.825rem', width: 'auto' }}
          >
            <option value="all">All Combined Statuses</option>
            <option value="pass_issued">Pass Issued (Paid &amp; Verified)</option>
            <option value="payment_pending">Payment Submitted (Needs Verify)</option>
            <option value="unpaid">Not Paid / Rejected</option>
            <option value="paper_submitted">Paper Submitted (&ge; 1)</option>
            <option value="no_paper">No Paper Submitted</option>
            <option value="paper_accepted">Paper Accepted</option>
          </select>
        </div>
      </div>

      {/* Participant Cards Grid / List */}
      {loading ? (
        <div className="card-academic" style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)' }}>
          Loading participant profiles, payments, and paper statuses from PostgreSQL…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-academic" style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
          No participant profiles match the selected filters.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((p) => {
            const pStatus = String(p.paymentStatus || 'UNPAID').toUpperCase();
            const isVerified = ['VERIFIED', 'SUCCESS', 'PAID'].includes(pStatus);
            const isPendingVerify = pStatus === 'PENDING_VERIFICATION' || pStatus === 'PENDING';
            const isRejected = pStatus === 'REJECTED';
            const papersList = p.papers || [];
            const paymentTargetUrl = `/admin/registrations?search=${encodeURIComponent(p.registrationId || p.email)}${isPendingVerify || isRejected ? '&open=1' : ''}`;

            return (
              <div
                key={p.id}
                className="card-academic"
                style={{
                  padding: '1.25rem 1.4rem',
                  borderLeft: `4px solid ${isVerified ? '#16A34A' : isPendingVerify ? '#D97706' : isRejected ? '#DC2626' : '#CBD5E1'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  {/* Left: Photo + Identity */}
                  <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start', flex: '1 1 290px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        border: '2px solid var(--gold-bright)',
                        backgroundColor: 'var(--brand-rose-soft)',
                        color: 'var(--burgundy)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1.05rem',
                        flexShrink: 0,
                      }}
                    >
                      {p.photoUrl ? (
                        <img src={p.photoUrl} alt={p.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span>{getInitials(p.fullName)}</span>
                      )}
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '1.06rem', fontWeight: 800, color: 'var(--navy-900)' }}>{p.fullName}</span>
                        <span className="badge-pill" style={{ margin: 0, fontSize: '0.68rem', textTransform: 'capitalize' }}>
                          {p.delegateType}
                        </span>
                        {p.profileComplete ? (
                          <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.66rem' }}>Profile Complete</span>
                        ) : (
                          <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.66rem' }}>Profile Incomplete</span>
                        )}
                      </div>

                      <div style={{ fontSize: '0.78rem', color: 'var(--burgundy)', fontWeight: 700, fontFamily: 'var(--font-mono)', marginTop: '0.15rem' }}>
                        {p.participantCode || p.delegateId}
                      </div>

                      <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.2rem', lineHeight: 1.45 }}>
                        <strong style={{ color: 'var(--text)' }}>{p.institution}</strong>
                        <br />
                        {p.email} • {p.mobile ? (p.mobile.startsWith('+91') ? p.mobile : `+91 ${p.mobile}`) : 'No Mobile'}
                      </div>

                      {/* Mini Food + Hostel Tags */}
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '0.15rem 0.5rem',
                            borderRadius: '999px',
                            backgroundColor: p.mealNeeded !== false ? '#ECFDF5' : '#FEF2F2',
                            color: p.mealNeeded !== false ? '#065F46' : '#991B1B',
                            border: `1px solid ${p.mealNeeded !== false ? '#A7F3D0' : '#FECACA'}`,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          <UtensilsCrossed size={11} />
                          Food: {p.mealNeeded !== false ? `YES (${p.mealPreference || 'Veg'})` : 'NO'}
                        </span>

                        {(p.accommodationNeeded || p.accommodationStatus) && (
                          <Link
                            href="/admin/accommodation"
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              padding: '0.15rem 0.5rem',
                              borderRadius: '999px',
                              backgroundColor:
                                p.accommodationStatus === 'APPROVED'
                                  ? '#F0FDF4'
                                  : p.accommodationStatus === 'NOT_ALLOTTED'
                                  ? '#FEF2F2'
                                  : '#FFFBEB',
                              color:
                                p.accommodationStatus === 'APPROVED'
                                  ? '#166534'
                                  : p.accommodationStatus === 'NOT_ALLOTTED'
                                  ? '#991B1B'
                                  : '#92400E',
                              border: '1px solid rgba(0,0,0,0.08)',
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                            }}
                          >
                            <Building2 size={11} />
                            Hostel: {p.accommodationStatus === 'APPROVED' ? `Room ${p.accommodationAllotment?.roomNumber}` : p.accommodationStatus === 'NOT_ALLOTTED' ? 'Not Allotted' : 'Pending'}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Payment & Pass + Paper Submission Interactive Status */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', flex: '1 1 360px' }}>
                    {/* Payment & Pass Box */}
                    <div
                      style={{
                        flex: '1 1 175px',
                        backgroundColor: 'var(--surface-alt)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        padding: '0.7rem 0.85rem',
                      }}
                    >
                      <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.35rem', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Payment &amp; Pass</span>
                        <span>{isVerified ? 'Pass Issued' : 'Not Issued'}</span>
                      </div>

                      {isVerified ? (
                        <button
                          type="button"
                          onClick={() => router.push(paymentTargetUrl)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '0.45rem 0.6rem',
                            borderRadius: '8px',
                            border: '1px solid #86EFAC',
                            backgroundColor: '#DCFCE7',
                            color: '#166534',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.35rem',
                          }}
                          title="Open in Registrations & Payments"
                        >
                          <span>✓ Pass Issued (₹{p.amountPaid || 0})</span>
                          <ArrowUpRight size={13} />
                        </button>
                      ) : isPendingVerify ? (
                        <button
                          type="button"
                          onClick={() => router.push(paymentTargetUrl)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '0.45rem 0.6rem',
                            borderRadius: '8px',
                            border: '1.5px solid #F59E0B',
                            backgroundColor: '#FEF3C7',
                            color: '#92400E',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.35rem',
                          }}
                          title="Click to check UTR & Verify Payment in Registrations"
                        >
                          <span>⏳ Paid — Verify Now</span>
                          <ArrowUpRight size={13} />
                        </button>
                      ) : isRejected ? (
                        <button
                          type="button"
                          onClick={() => router.push(paymentTargetUrl)}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '0.45rem 0.6rem',
                            borderRadius: '8px',
                            border: '1px solid #FECACA',
                            backgroundColor: '#FEF2F2',
                            color: '#991B1B',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>✗ Payment Rejected</span>
                          <ArrowUpRight size={13} />
                        </button>
                      ) : (
                        <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748B', padding: '0.35rem 0' }}>
                          Not Paid (Pass Locked)
                        </div>
                      )}

                      <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: '0.35rem', fontFamily: 'var(--font-mono)' }}>
                        {p.receiptNumber ? `Receipt: ${p.receiptNumber}` : p.transactionId ? `UTR: ${p.transactionId}` : 'No fee proof yet'}
                      </div>
                    </div>

                    {/* Paper Submissions Box */}
                    <div
                      style={{
                        flex: '1 1 200px',
                        backgroundColor: 'var(--surface-alt)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        padding: '0.7rem 0.85rem',
                      }}
                    >
                      <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.35rem', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Research Papers</span>
                        <strong style={{ color: papersList.length > 0 ? 'var(--burgundy)' : 'var(--muted)' }}>
                          {papersList.length} Submitted
                        </strong>
                      </div>

                      {papersList.length === 0 ? (
                        <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#64748B', padding: '0.35rem 0' }}>
                          No Paper Submitted
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          {papersList.map((pp) => {
                            const st = getPaperBadgeStyle(pp.status);
                            return (
                              <button
                                key={pp.id}
                                type="button"
                                onClick={() => router.push(`/admin/submissions?paperId=${encodeURIComponent(pp.id)}`)}
                                style={{
                                  width: '100%',
                                  textAlign: 'left',
                                  padding: '0.4rem 0.55rem',
                                  borderRadius: '8px',
                                  border: `1px solid ${st.border}`,
                                  backgroundColor: st.bg,
                                  color: st.color,
                                  fontSize: '0.72rem',
                                  fontWeight: 800,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.35rem',
                                }}
                                title={`Click to open & verify ${pp.id} in Submissions Review`}
                              >
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {pp.id} • {st.label}
                                </span>
                                <ArrowUpRight size={13} style={{ flexShrink: 0 }} />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Quick Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', justifyContent: 'center' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedProfile(p)}
                      className="btn-secondary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.76rem', justifyContent: 'center' }}
                    >
                      <Eye size={13} />
                      <span>Full Profile</span>
                    </button>
                    <Link
                      href={`/admin/id-cards?search=${encodeURIComponent(p.participantCode || p.fullName)}&filter=all`}
                      className="btn-secondary"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.76rem', justifyContent: 'center', textDecoration: 'none' }}
                    >
                      <BadgeCheck size={13} />
                      <span>ID Card</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inspect Modal */}
      {selectedProfile && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 31, 58, 0.7)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem',
          }}
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="card-academic"
            style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--gold-bright)', backgroundColor: 'var(--brand-rose-soft)', color: 'var(--burgundy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                  {selectedProfile.photoUrl ? (
                    <img src={selectedProfile.photoUrl} alt={selectedProfile.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span>{getInitials(selectedProfile.fullName)}</span>
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    {selectedProfile.fullName}
                  </h3>
                  <div style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--burgundy)' }}>
                    {selectedProfile.participantCode || selectedProfile.delegateId}
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedProfile(null)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div className="row gy-3 mb-4" style={{ fontSize: '0.86rem' }}>
              <div className="col-sm-6"><strong>Email:</strong> {selectedProfile.email}</div>
              <div className="col-sm-6"><strong>Mobile:</strong> {selectedProfile.mobile || '—'}</div>
              <div className="col-sm-6"><strong>Category:</strong> <span style={{ textTransform: 'capitalize' }}>{selectedProfile.delegateType}</span></div>
              <div className="col-sm-6"><strong>Institution:</strong> {selectedProfile.institution}</div>
              <div className="col-sm-6"><strong>Location:</strong> {[selectedProfile.city, selectedProfile.state, selectedProfile.country].filter(Boolean).join(', ') || '—'}</div>
              <div className="col-sm-6"><strong>Food Pass:</strong> {selectedProfile.mealNeeded !== false ? `YES (${selectedProfile.mealPreference || 'Vegetarian'})` : 'NO (Opted Out)'}</div>
              <div className="col-sm-6"><strong>Payment Status:</strong> {selectedProfile.paymentStatus || 'UNPAID'}</div>
              <div className="col-sm-6"><strong>Pass Issued:</strong> {selectedProfile.passIssued ? 'Yes (Unlocked)' : 'No'}</div>
            </div>

            {/* Papers List inside modal with 1-click jump */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.6rem' }}>
                Submitted Papers ({selectedProfile.paperCount || 0})
              </div>
              {(selectedProfile.papers || []).length === 0 ? (
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>No manuscripts submitted by this participant.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {(selectedProfile.papers || []).map((pp) => {
                    const st = getPaperBadgeStyle(pp.status);
                    return (
                      <div key={pp.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--surface-alt)', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{pp.id} — {pp.title}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>Track {pp.trackId} • Status: {st.label}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/submissions?paperId=${encodeURIComponent(pp.id)}`)}
                          className="btn-primary"
                          style={{ padding: '0.35rem 0.7rem', fontSize: '0.74rem', flexShrink: 0 }}
                        >
                          Verify Paper →
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
              {selectedProfile.registrationId && (
                <button
                  type="button"
                  onClick={() => router.push(`/admin/registrations?search=${encodeURIComponent(selectedProfile.registrationId!)}&open=1`)}
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem' }}
                >
                  <CreditCard size={14} /> Open Payment Proof
                </button>
              )}
              <button
                type="button"
                onClick={() => router.push(`/admin/id-cards?search=${encodeURIComponent(selectedProfile.participantCode || selectedProfile.fullName)}&filter=all`)}
                className="btn-primary"
                style={{ fontSize: '0.82rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
              >
                <BadgeCheck size={14} /> Open ID Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
