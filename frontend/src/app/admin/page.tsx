'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { BROCHURE_DATA } from '@/data/brochureData';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { AuthService } from '@/services/auth.service';
import { DelegateService } from '@/services/delegate.service';
import { api } from '@/services/apiClient';
import { PaperSubmission, DelegateRegistration, AuditLogEntry } from '@/types';
import { Layers, FileText, Users, Activity, ArrowRight, CheckCircle2, Clock, CreditCard, ShieldCheck, RefreshCw } from 'lucide-react';

export default function AdminDashboardOverviewPage() {
  const [papers, setPapers] = useState<PaperSubmission[]>([]);
  const [registrations, setRegistrations] = useState<DelegateRegistration[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [delegatesCount, setDelegatesCount] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    setRefreshing(true);
    setLoadError(null);
    setPapers(PaperService.getAll());
    setRegistrations(PaymentService.getAll());
    setAuditLogs(AuthService.getAuditLogs());
    setDelegatesCount(DelegateService.getAllAccounts().length);

    try {
      const results = await Promise.allSettled([
        api.get<{ success: boolean; registrations: any[] }>('/payments').then((res) => {
          if (Array.isArray(res?.registrations)) {
            setRegistrations(
              res.registrations.map((r) => ({
                id: r.id,
                delegateId: r.delegate_id,
                delegateName: r.delegate_name || r.user_name || 'Participant',
                delegateEmail: r.delegate_email || r.user_email || '',
                delegateMobile: r.delegate_mobile || '',
                delegateType: r.delegate_type || 'student',
                institution: r.institution || '',
                categoryCode: r.category_code,
                categoryLabel: r.category_name,
                slab: r.is_early_bird ? 'early' : 'regular',
                amountInr: Number(r.amount_paid) || Number(r.base_fee) || 0,
                paymentStatus: r.payment_status,
                paymentMethod: r.payment_mode,
                transactionId: r.bank_ref_no || r.phonepe_txn_id,
                receiptNumber: r.receipt_number,
                paidAt: r.paid_at,
                isCheckedIn: Boolean(r.is_checked_in),
                createdAt: r.created_at,
              })) as any
            );
          }
        }),
        api.get<{ success: boolean; delegates: any[] }>('/delegates').then((res) => {
          if (Array.isArray(res?.delegates)) {
            setDelegatesCount(res.delegates.length);
          }
        }),
        api.get<{ success: boolean; papers: any[] }>('/papers').then((res) => {
          if (Array.isArray(res?.papers)) {
            setPapers(
              res.papers.map((p) => ({
                id: p.id,
                trackId: p.track_id,
                title: p.title,
                status: String(p.status || 'submitted').toLowerCase(),
                correspondingAuthor: {
                  name: p.author_name || 'Author',
                  institution: p.author_institution || 'Institution not provided',
                },
              })) as any
            );
          }
        }),
      ]);
      const firstErr = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
      if (firstErr) {
        setLoadError(firstErr.reason?.message || 'Failed to load live dashboard metrics from database.');
      } else {
        setLastSyncedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const totalTracks = BROCHURE_DATA.tracks.length; // 8
  
  // Calculate verified / paid fee sum
  const verifiedRegistrations = Array.isArray(registrations) ? registrations.filter(r => r && (r.paymentStatus === 'paid' || r.paymentStatus === 'VERIFIED')) : [];
  const pendingRegistrations = Array.isArray(registrations) ? registrations.filter(r => r && (r.paymentStatus !== 'paid' && r.paymentStatus !== 'VERIFIED')) : [];
  const totalFeeReceived = verifiedRegistrations.reduce((sum, r) => sum + (Number(r?.amountInr) || 0), 0);
  
  const checkedInCount = Array.isArray(registrations) ? registrations.filter(r => r?.isCheckedIn).length : 0;
  const screeningPapersCount = Array.isArray(papers) ? papers.filter(p => p && (p.status === 'under_screening' || p.status === 'submitted' || p.status === 'peer_review')).length : 0;
  const acceptedPapersCount = Array.isArray(papers) ? papers.filter(p => p && p.status === 'accepted').length : 0;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
            Conference Executive Overview
          </h2>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
            Live PostgreSQL metrics for ETIMS 2027{lastSyncedAt ? ` • Last synced at ${lastSyncedAt}` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={loadDashboardData}
          disabled={refreshing}
          className="btn-secondary"
          style={{ padding: '0.45rem 1rem', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <RefreshCw size={14} className={refreshing ? 'spin-icon' : ''} />
          <span>{refreshing ? 'Refreshing Database…' : 'Refresh Database'}</span>
        </button>
      </div>
      {loadError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
          {loadError}
        </div>
      )}
      {/* 5-Card Executive KPI Row */}
      <div className="row g-3 mb-4">
        
        {/* Metric 1: Total Fee Received (INR) */}
        <div className="col-xl col-lg-4 col-md-6 col-12">
          <Link href="/admin/registrations" style={{ textDecoration: 'none' }}>
            <div className="card-academic" style={{ padding: '1.25rem 1.25rem 1rem 1.25rem', position: 'relative', overflow: 'hidden', height: '100%', transition: 'all 0.2s ease', cursor: 'pointer' }}>
              <div style={{ height: '3px', position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(90deg, #10b981, #059669)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#047857', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Total Fee Received
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={15} />
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                ₹ {totalFeeReceived.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>From {verifiedRegistrations.length} Verified</span>
                <span style={{ color: '#059669', fontWeight: 700 }}>₹{pendingRegistrations.reduce((s, r) => s + (Number(r.amountInr) || 0), 0).toLocaleString('en-IN')} Pending</span>
              </div>
            </div>
          </Link>
        </div>

        {/* Metric 2: Registered Delegates */}
        <div className="col-xl col-lg-4 col-md-6 col-12">
          <Link href="/admin/delegates" style={{ textDecoration: 'none' }}>
            <div className="card-academic" style={{ padding: '1.25rem 1.25rem 1rem 1.25rem', position: 'relative', overflow: 'hidden', height: '100%', transition: 'all 0.2s ease', cursor: 'pointer' }}>
              <div style={{ height: '3px', position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(90deg, #2563eb, #3b82f6)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Registered Participants
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={15} />
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {delegatesCount}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                {verifiedRegistrations.length} Paid Fees • {checkedInCount} Checked In
              </div>
            </div>
          </Link>
        </div>

        {/* Metric 3: Submitted Papers */}
        <div className="col-xl col-lg-4 col-md-6 col-12">
          <Link href="/admin/submissions" style={{ textDecoration: 'none' }}>
            <div className="card-academic" style={{ padding: '1.25rem 1.25rem 1rem 1.25rem', position: 'relative', overflow: 'hidden', height: '100%', transition: 'all 0.2s ease', cursor: 'pointer' }}>
              <div style={{ height: '3px', position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(90deg, #d97706, #f59e0b)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Submitted Papers
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={15} />
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {papers.length}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                {screeningPapersCount} In Screening • {acceptedPapersCount} Accepted
              </div>
            </div>
          </Link>
        </div>

        {/* Metric 4: Technical Tracks */}
        <div className="col-xl col-lg-4 col-md-6 col-12">
          <div className="card-academic" style={{ padding: '1.25rem 1.25rem 1rem 1.25rem', position: 'relative', overflow: 'hidden', height: '100%' }}>
            <div style={{ height: '3px', position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(90deg, #0284c7, #38bdf8)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Technical Tracks
              </span>
              <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Layers size={15} />
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
              {totalTracks}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
              T1 to T8 Verified Topics
            </div>
          </div>
        </div>

        {/* Metric 5: Audit Log Events */}
        <div className="col-xl col-lg-4 col-md-6 col-12">
          <Link href="/admin/audit-log" style={{ textDecoration: 'none' }}>
            <div className="card-academic" style={{ padding: '1.25rem 1.25rem 1rem 1.25rem', position: 'relative', overflow: 'hidden', height: '100%', transition: 'all 0.2s ease', cursor: 'pointer' }}>
              <div style={{ height: '3px', position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(90deg, #7c3aed, #a78bfa)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Audit Log Events
                </span>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: '#f3e8ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Activity size={15} />
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>
                {auditLogs.length}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                Recorded Staff Actions
              </div>
            </div>
          </Link>
        </div>

      </div>

      {/* Sleek Status Footer Strip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.65rem 1.25rem', marginBottom: '2rem', fontSize: '0.775rem', color: 'var(--muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
          <span>System active &amp; synchronized with enterprise database (PostgreSQL / Neon)</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--navy-900)' }}>
          Session ID: ETIMS-2027-SUPER-ADMIN
        </div>
      </div>

      {/* Upgraded Tables Section: Recent Submissions & Delegate Registrations & Fees */}
      <div className="row g-4">
        
        {/* Recent Submissions */}
        <div className="col-lg-6">
          <div className="card-academic" style={{ height: '100%', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={18} style={{ color: 'var(--blue-600)' }} />
                <span>Recent Submissions</span>
              </h3>
              <Link href="/admin/submissions" style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>Manage All</span> <ArrowRight size={14} />
              </Link>
            </div>

            {papers.length === 0 ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem', fontStyle: 'italic' }}>
                No submissions received yet in this session.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {papers.slice(0, 4).map(p => {
                  const statusColor = p.status === 'accepted' ? 'var(--green-600)' : p.status === 'rejected' ? 'var(--red-600)' : 'var(--blue-600)';
                  const statusBg = p.status === 'accepted' ? 'var(--green-50)' : p.status === 'rejected' ? 'var(--red-50)' : 'var(--blue-50)';
                  
                  return (
                    <div key={p.id} style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <code style={{ fontSize: '0.725rem', fontWeight: 800, backgroundColor: 'var(--surface)', padding: '0.1rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                            {p.id}
                          </code>
                          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                            Track {p.trackId || 'T1'}
                          </span>
                        </div>
                        <div style={{ fontWeight: 750, color: 'var(--navy-900)', fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.15rem' }}>
                          {p.correspondingAuthor.name} ({p.correspondingAuthor.institution})
                        </div>
                      </div>

                      <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: statusBg, color: statusColor, padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)', flexShrink: 0, textTransform: 'uppercase' }}>
                        {p.status.replace('_', ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Delegate Registrations & Fees */}
        <div className="col-lg-6">
          <div className="card-academic" style={{ height: '100%', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CreditCard size={18} style={{ color: '#059669' }} />
                 <span>Participant Registrations &amp; Fees</span>
              </h3>
              <Link href="/admin/registrations" style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>Reconcile All</span> <ArrowRight size={14} />
              </Link>
            </div>

            {registrations.length === 0 ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem', fontStyle: 'italic' }}>
                No delegate fee transactions recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {registrations.slice(0, 4).map(r => {
                  const isVerified = r.paymentStatus === 'paid' || r.paymentStatus === 'VERIFIED';
                  const badgeColor = isVerified ? '#047857' : '#d97706';
                  const badgeBg = isVerified ? '#ecfdf5' : '#fef3c7';

                  return (
                    <div key={r.id} style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <span style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.875rem' }}>
                            {r.delegateName}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>
                            ({r.institution || 'NSIT'})
                          </span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                          {r.categoryLabel || 'Delegate'} • <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--navy-900)', fontVariantNumeric: 'tabular-nums' }}>₹{r.amountInr}</strong>
                        </div>
                      </div>

                      <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: badgeBg, color: badgeColor, padding: '0.25rem 0.65rem', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)', flexShrink: '0', textTransform: 'uppercase' }}>
                        {r.paymentStatus}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
