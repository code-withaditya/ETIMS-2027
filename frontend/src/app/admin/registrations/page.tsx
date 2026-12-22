'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PaymentService } from '@/services/payment.service';
import { DelegateRegistration } from '@/types';
import { Search, Download, CheckCircle2, Clock, XCircle, CreditCard, ShieldCheck, RefreshCw } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { api } from '@/services/apiClient';

export default function AdminRegistrationsPage() {
  const { session } = useAdminAuth();
  const [registrations, setRegistrations] = useState<DelegateRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'status' | 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc' | 'name'>('date_desc');
  const [activeModalReg, setActiveModalReg] = useState<DelegateRegistration | null>(null);

  // Bulk Reconciliation states
  const [reconAudits, setReconAudits] = useState<any[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [reconPreview, setReconPreview] = useState<{ fileName: string; fileContent: string; matchedRegIds: string[]; totalRows: number } | null>(null);
  const [reconSuccessMsg, setReconSuccessMsg] = useState<string | null>(null);
  const loadRef = useRef<boolean>(false);

  const refreshList = async () => {
    if (loadRef.current) return; // prevent overlapping loads
    loadRef.current = true;
    setLoading(true);
    const localRegs = PaymentService.getAll();
    setLoadError(null);
    setReconAudits(PaymentService.getReconAudits());
    try {
      const res = await api.get<{ success: boolean; registrations: any[] }>('/payments');
      const dbRegs: DelegateRegistration[] = (res.registrations || []).map((r) => ({
        id: r.id,
        delegateId: r.delegate_id,
        delegateName: r.delegate_name || 'Delegate',
        delegateEmail: r.delegate_email || '',
        delegateMobile: r.delegate_mobile || '',
        delegateType: 'student',
        institution: r.delegate_institution || 'NSIT Bihta',
        categoryCode: r.category_code,
        categoryLabel: r.category_name,
        slab: r.is_early_bird ? 'early' : 'regular',
        amountInr: Number(r.amount_paid) || Number(r.base_fee) || 0,
        paymentStatus: r.payment_status as any,
        paymentMethod: (r.payment_mode || 'bank_transfer') as any,
        transactionId: r.bank_ref_no || r.phonepe_txn_id || '',
        screenshotUrl: r.payment_screenshot || undefined,
        verificationNote: r.verification_note || undefined,
        verifiedBy: r.verified_by || undefined,
        receiptNumber: r.receipt_number || undefined,
        qrPayload: r.qr_payload || undefined,
        paidAt: r.paid_at || undefined,
        isCheckedIn: Boolean(r.is_checked_in),
        checkedInAt: r.checkin_timestamp || undefined,
        createdAt: r.created_at,
      }));
      const seen = new Set(dbRegs.map((d) => d.id));
      setRegistrations([...dbRegs, ...localRegs.filter((lr) => !seen.has(lr.id))]);
    } catch {
      setLoadError('Failed to load registrations from database.');
      setRegistrations(localRegs);
    } finally {
      setLoading(false);
      loadRef.current = false;
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const qSearch = sp.get('search') || sp.get('regId');
      if (qSearch) {
        setSearch(qSearch);
        setStatusFilter('all');
      }
    }
    refreshList();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || loading || registrations.length === 0) return;
    const sp = new URLSearchParams(window.location.search);
    const shouldOpen = sp.get('open') === '1';
    const qReg = sp.get('regId') || sp.get('search');
    if (shouldOpen && qReg && !activeModalReg) {
      const qLower = qReg.toLowerCase();
      const hit = registrations.find(
        (r) =>
          r.id.toLowerCase() === qLower ||
          r.delegateEmail.toLowerCase() === qLower ||
          (r.transactionId && r.transactionId.toLowerCase() === qLower)
      );
      if (hit) setActiveModalReg(hit);
    }
  }, [loading, registrations, activeModalReg]);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const csvText = uploadEvent.target?.result as string;
      if (csvText) {
        const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
        const utrTokens = new Set<string>();

        lines.forEach(line => {
          const cols = line.split(/,|\t/).map(c => c.replace(/^"|"$/g, '').trim());
          cols.forEach(col => {
            if (col.length >= 6 && /^[a-zA-Z0-9\-_]+$/.test(col)) {
              utrTokens.add(col.toLowerCase());
            }
          });
        });

        const allRegs = PaymentService.getAll();
        const matchedIds: string[] = [];

        allRegs.forEach(reg => {
          if (reg.transactionId) {
            const cleanTxn = reg.transactionId.replace(/^UTR-|^TXN-/, '').toLowerCase();
            if (utrTokens.has(cleanTxn) || utrTokens.has(reg.transactionId.toLowerCase())) {
              matchedIds.push(reg.id);
            }
          }
        });

        setReconPreview({
          fileName: file.name,
          fileContent: csvText,
          matchedRegIds: matchedIds,
          totalRows: lines.length
        });
      }
    };
    reader.readAsText(file);
  };

  const handleApplyBulkRecon = () => {
    if (!reconPreview) return;
    const actor = session?.name || 'Super Admin';

    for (const regId of reconPreview.matchedRegIds) {
      const reg = PaymentService.getById(regId);
      if (reg && reg.paymentStatus !== 'VERIFIED') {
        const verified = PaymentService.adminVerifyPayment(regId, actor);
        if (verified?.delegateEmail) {
          api.post('/admin/email/send', {
            type: 'payment_approved',
            to: verified.delegateEmail,
            data: {
              name: verified.delegateName,
              delegateId: verified.delegateId,
              registrationId: verified.id,
              receiptNumber: verified.receiptNumber,
              transactionId: verified.transactionId || 'Verified',
              amount: verified.amountInr,
              paymentMethod: verified.paymentMethod || 'Bank Transfer / UTR',
              paymentDate: new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' }),
            }
          }).catch(() => {});
        }
      }
    }

    PaymentService.saveReconAudit({
      fileName: reconPreview.fileName,
      fileContent: reconPreview.fileContent,
      verifiedAt: new Date().toISOString(),
      matchedCount: reconPreview.matchedRegIds.length,
      totalRows: reconPreview.totalRows,
      adminName: actor
    });

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      actor,
      'BULK_PAYMENT_RECONCILIATION',
      `Reconciled bank CSV "${reconPreview.fileName}": ${reconPreview.matchedRegIds.length} payments verified.`
    );

    setReconSuccessMsg(`Bulk reconciliation complete! Verified ${reconPreview.matchedRegIds.length} matching payments.`);
    setReconPreview(null);
    refreshList();
    setTimeout(() => setReconSuccessMsg(null), 5000);
  };

  const filtered = registrations.filter(r => {
    const matchesStatus = statusFilter === 'all' || r.paymentStatus === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch = !search ||
      r.id.toLowerCase().includes(term) ||
      r.delegateName.toLowerCase().includes(term) ||
      r.delegateEmail.toLowerCase().includes(term) ||
      (r.transactionId && r.transactionId.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'date_desc') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'date_asc') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === 'amount_desc') return b.amountInr - a.amountInr;
    if (sortBy === 'amount_asc') return a.amountInr - b.amountInr;
    if (sortBy === 'name') return a.delegateName.localeCompare(b.delegateName);
    if (sortBy === 'status') {
      const aPend = a.paymentStatus !== 'VERIFIED' ? 0 : 1;
      const bPend = b.paymentStatus !== 'VERIFIED' ? 0 : 1;
      return aPend - bPend;
    }
    return 0;
  });

  const [verificationNoteInput, setVerificationNoteInput] = useState('');

  const handleApprove = async (regId: string) => {
    const actor = session?.name || 'Staff Admin';
    const note = verificationNoteInput;
    const verified = PaymentService.adminVerifyPayment(regId, actor, note);

    try {
      let emailSent = false;
      try {
        const res = await api.post<{ success: boolean; emailSent?: boolean }>('/payments/verify', {
          registrationId: regId,
          paymentMode: verified?.paymentMethod,
          note: note || undefined,
        });
        emailSent = Boolean(res?.emailSent);
      } catch (err: any) {
        if (verified?.delegateEmail) {
          const fallbackRes = await api.post<{ success: boolean }>('/admin/email/send', {
            type: 'payment_approved',
            to: verified.delegateEmail,
            data: {
              name: verified.delegateName,
              delegateId: verified.delegateId,
              registrationId: verified.id,
              receiptNumber: verified.receiptNumber,
              transactionId: verified.transactionId || 'Verified',
              amount: verified.amountInr,
              paymentMethod: verified.paymentMethod || 'UPI / Bank Transfer',
              paymentDate: new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' }),
              note: note || undefined,
            },
          });
          emailSent = Boolean(fallbackRes?.success);
        } else {
          throw err;
        }
      }
      setReconSuccessMsg(
        emailSent
          ? `Payment approved for ${regId}! Approval & pass email sent to ${verified?.delegateEmail}.`
          : `Payment approved for ${regId}. (Email logged with delivery status in /admin/email).`
      );
    } catch (err: any) {
      setReconSuccessMsg(
        `Payment approved for ${regId}, but approval email failed: ${err?.message || 'Check /admin/email logs.'}`
      );
    }

    refreshList();
    setActiveModalReg(null);
    setVerificationNoteInput('');
    setTimeout(() => setReconSuccessMsg(null), 6000);
  };

  const handleMarkNotVerified = async (regId: string) => {
    const actor = session?.name || 'Staff Admin';
    PaymentService.adminMarkNotVerified(regId, actor, verificationNoteInput);
    await api.post('/payments/reject', { registrationId: regId, reason: verificationNoteInput }).catch(() => {});
    await refreshList();
    setActiveModalReg(null);
    setVerificationNoteInput('');
  };

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = ['RegistrationID', 'DelegateName', 'Email', 'Category', 'Slab', 'AmountINR', 'PaymentStatus', 'PassStatus', 'Method', 'TxnID', 'PaidAt'];
    const rows = filtered.map(r => [
      r.id,
      `"${r.delegateName}"`,
      r.delegateEmail,
      `"${r.categoryLabel}"`,
      r.slab,
      r.amountInr,
      r.paymentStatus,
      r.paymentStatus === 'VERIFIED' ? 'ISSUED' : 'LOCKED',
      r.paymentMethod || 'None',
      r.transactionId || 'None',
      r.paidAt || 'None'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `etims2027_reconciliation_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const verifiedCount = registrations.filter((r) => {
    const st = String(r.paymentStatus || '').toUpperCase();
    return st === 'PAID' || st === 'VERIFIED';
  }).length;
  const pendingCount = registrations.filter((r) => {
    const st = String(r.paymentStatus || '').toUpperCase();
    return st === 'PENDING_VERIFICATION' || st === 'PENDING';
  }).length;
  const verifiedRevenue = registrations
    .filter((r) => {
      const st = String(r.paymentStatus || '').toUpperCase();
      return st === 'PAID' || st === 'VERIFIED';
    })
    .reduce((sum, r) => sum + (Number(r.amountInr) || 0), 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        {loadError && (
          <div style={{ width: '100%', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 600 }}>
            {loadError}
          </div>
        )}
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
            Registrations &amp; Payment Verification Desk
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Search participants by Pass Code, ID, Name, Email, or UTR/transaction reference. Verify payments to unlock passes and issue receipts.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={refreshList}
            disabled={loading}
            className="btn-secondary"
            style={{ padding: '0.45rem 0.95rem', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
            <span>{loading ? 'Refreshing…' : 'Refresh DB'}</span>
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="btn-secondary"
            style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
          >
            <Download size={15} />
            <span>Export Reconciliation CSV</span>
          </button>
        </div>
      </div>

      {/* Registration & Payment KPI Summary Strip */}
      <div className="row g-3 mb-4">
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid var(--burgundy)' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase' }}>Total Records</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--burgundy)' }}>{registrations.length}</div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid #16A34A' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#15803D', textTransform: 'uppercase' }}>Verified Revenue</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: '#15803D' }}>₹ {verifiedRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid #D97706' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#B45309', textTransform: 'uppercase' }}>Pending Verification</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: '#B45309' }}>{pendingCount}</div>
          </div>
        </div>
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1rem 1.2rem', borderTop: '3px solid var(--info-blue)' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--info-blue)', textTransform: 'uppercase' }}>Verified Passes</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--info-blue)' }}>{verifiedCount}</div>
          </div>
        </div>
      </div>

      {reconSuccessMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {reconSuccessMsg}
        </div>
      )}

      {/* Bulk Payment Reconciliation & Sorting Control Bar */}
      <div className="card-academic mb-4" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Bulk Bank Statement Reconciliation & UTR Matching
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Upload bank statement CSV to reconcile and verify UTRs in bulk, storing audit records for future review
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="btn-secondary"
              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
            >
              📜 View Reconciliation History ({reconAudits.length})
            </button>

            <label className="btn-primary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', padding: '0.5rem 1.25rem' }}>
              <Download size={15} /> Upload Bank CSV Statement
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        {/* Sorting controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900)' }}>Sort Payments By:</span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="form-control-custom"
            style={{ width: 'auto', fontSize: '0.8125rem', padding: '0.35rem 0.75rem' }}
          >
            <option value="status">Payment Status (Pending First)</option>
            <option value="date_desc">Registration Date (Newest First)</option>
            <option value="date_asc">Registration Date (Oldest First)</option>
            <option value="amount_desc">Amount (High to Low)</option>
            <option value="amount_asc">Amount (Low to High)</option>
            <option value="name">Delegate Name (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto', width: '100%' }}>
        {loading ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
              <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--navy-900)' }} />
              <span>Loading registrations…</span>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <button
                type="button"
                onClick={refreshList}
                className="btn-secondary"
                style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
                disabled={loadRef.current}
              >
                <RefreshCw size={16} /> <span>Refresh</span>
              </button>
            </div>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            No payment or registration records found matching search.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '950px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem 1.25rem', whiteSpace: 'nowrap', minWidth: '180px' }}>Pass Code & ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Receipt No.</th>
                <th style={{ padding: '0.75rem 1rem' }}>Delegate</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category & Slab</th>
                <th style={{ padding: '0.75rem 1rem' }}>Amount & UTR</th>
                <th style={{ padding: '0.75rem 1rem' }}>Pass Status</th>
                <th style={{ padding: '0.75rem 1rem' }}>Payment Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const isVerified = r.paymentStatus === 'VERIFIED' || r.paymentStatus === 'paid';
                return (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <span className="mono-track-pill">{r.id}</span>
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                        {new Date(r.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: isVerified ? 'var(--burgundy)' : 'var(--muted)' }}>
                        {r.receiptNumber || '-'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{r.delegateName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{r.delegateEmail} • {r.delegateMobile}</div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.8125rem' }}>
                      <div>{r.categoryLabel}</div>
                      <span className="badge-pill" style={{ margin: '0.25rem 0 0 0', fontSize: '0.65rem' }}>
                        {r.slab.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--navy-900)' }}>₹{r.amountInr.toLocaleString('en-IN')}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{r.transactionId || 'No UTR'}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {isVerified ? (
                        <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                          ISSUED
                        </span>
                      ) : (
                        <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem', backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}>
                          LOCKED
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {isVerified ? (
                        <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                          VERIFIED
                        </span>
                      ) : (
                        <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.7rem' }}>
                          PENDING VERIFICATION
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setActiveModalReg(r)}
                        className="btn-primary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Admin Payment Verification Modal */}
      {activeModalReg && (
        <div
          className="modal-overlay"
          onClick={() => setActiveModalReg(null)}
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
            overflow: 'hidden',
          }}
        >
          <div
            className="modal-container"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: 'min(980px, 94vw)',
              maxHeight: 'calc(100dvh - 2rem)',
              backgroundColor: 'var(--surface)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              color: 'var(--text)',
              fontFamily: 'var(--font-sans)',
            }}
          >
              {/* Header - always visible */}
              <div
                style={{
                  padding: '1rem 1.5rem',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexShrink: 0,
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--burgundy)', margin: 0, overflowWrap: 'anywhere' }}>
                    Verify Payment: {activeModalReg.delegateName}
                  </h3>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.15rem 0.5rem',
                      background: 'linear-gradient(135deg, var(--brand-indigo) 0%, var(--burgundy) 100%)',
                      color: '#FFFFFF',
                      borderRadius: '999px',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      fontFamily: 'var(--font-sans)',
                      marginTop: '0.25rem',
                    }}
                  >
                    Verification Pending
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalReg(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--muted)',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    padding: 0,
                    flexShrink: 0,
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Body - two columns on desktop, stacked on mobile via flex order */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexWrap: 'wrap',
                  overflowY: 'auto',
                  padding: '1rem 1.5rem',
                  gap: '1rem',
                  alignItems: 'flex-start',
                }}
              >
                {/* Left column - details grid, 2-column or 3-column with min-width: 0 and overflow-wrap */}
                <div
                  style={{
                    flex: '1 1 360px',
                    minWidth: '0',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '0.85rem',
                  }}
                >
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Email
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', overflowWrap: 'anywhere', wordBreak: 'break-all' }}>
                      {activeModalReg.delegateEmail}
                    </div>
                  </div>
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Mobile
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', overflowWrap: 'anywhere' }}>
                      {activeModalReg.delegateMobile}
                    </div>
                  </div>
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Institution
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', overflowWrap: 'anywhere' }}>
                      {activeModalReg.institution}
                    </div>
                  </div>
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Category
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', overflowWrap: 'anywhere' }}>
                      {activeModalReg.categoryLabel} ({activeModalReg.slab.toUpperCase()})
                    </div>
                  </div>
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Amount Due
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--burgundy)', fontWeight: 700, fontFamily: 'var(--font-sans)' }}>
                      ₹{activeModalReg.amountInr.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Transaction / UTR Reference
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', overflowWrap: 'anywhere' }}>
                      <code style={{ color: 'var(--blue-700)', fontWeight: 700, overflowWrap: 'anywhere' }}>{activeModalReg.transactionId || 'None'}</code>
                    </div>
                  </div>
                  <div style={{ minWidth: '0', overflowWrap: 'anywhere' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                      Payment Mode
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', overflowWrap: 'anywhere' }}>
                      {activeModalReg.paymentMethod?.toUpperCase() || 'Bank Transfer / UPI'}
                    </div>
                  </div>
                  {activeModalReg.verificationNote && (
                    <div style={{ minWidth: '0', overflowWrap: 'anywhere', gridColumn: '1 / -1', backgroundColor: 'var(--surface-alt)', padding: '0.6rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                        Previous Verification Note
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text)', overflowWrap: 'anywhere' }}>
                        {activeModalReg.verificationNote}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right column - screenshot */}
                <div
                  style={{
                    flex: '0 0 240px',
                    minWidth: '200px',
                    maxHeight: '260px',
                  }}
                >
                  <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.2rem' }}>
                    Payment Proof Screenshot
                  </div>
                  {activeModalReg.screenshotUrl && (
                    <div
                      style={{
                        width: '100%',
                        maxHeight: '220px',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--surface-alt)',
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={activeModalReg.screenshotUrl}
                        alt="Payment Proof"
                        style={{
                          width: '100%',
                          height: '210px',
                          objectFit: 'contain',
                          background: 'var(--surface-alt)',
                        }}
                        onClick={() => window.open(activeModalReg.screenshotUrl, '_blank')}
                      />
                    </div>
                  )}
                  {!activeModalReg.screenshotUrl && (
                    <div
                      style={{
                        width: '100%',
                        height: '180px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--muted)',
                        fontSize: '0.85rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px dashed var(--border)',
                        backgroundColor: 'var(--surface-alt)',
                      }}
                    >
                      No screenshot
                    </div>
                  )}
                </div>
              </div>

              {/* Verification Note / Remark * textarea and quick chips */}
              <div
                style={{
                  padding: '0 1.5rem 0.75rem',
                  borderTop: '1px solid var(--border)',
                  width: '100%',
                  flexShrink: 0,
                }}
              >
                <label className="form-label" style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: '0.5rem 0 0.3rem 0', display: 'block' }}>
                  Verification Note / Remark *
                </label>
                <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                  {[
                    "UTR matched in bank statement",
                    "Verified via bank statement reconciliation",
                    "UTR not found in statement",
                    "Blur screenshot / re-upload required",
                    "Amount mismatch"
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setVerificationNoteInput(chip)}
                      style={{
                        background: 'var(--surface-alt)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-pill)',
                        padding: '0.15rem 0.5rem',
                        fontSize: '0.65rem',
                        fontWeight: 600,
                        color: 'var(--navy-900)',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  id="admin-ver-note"
                  rows={2}
                  value={verificationNoteInput}
                  onChange={e => setVerificationNoteInput(e.target.value)}
                  placeholder="Enter remarks for verification or rejection..."
                  className="form-control-custom"
                  style={{
                    width: '100%',
                    fontSize: '0.85rem',
                    resize: 'vertical',
                    minHeight: '50px',
                    maxHeight: '100px',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.5rem',
                    backgroundColor: 'var(--surface)',
                    color: 'var(--text)',
                  }}
                />
              </div>

              {/* Footer - always visible, never cut */}
              <div
                style={{
                  padding: '0.75rem 1.5rem 1rem',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  flexShrink: 0,
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={() => handleMarkNotVerified(activeModalReg.id)}
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.78rem',
                    backgroundColor: 'var(--red-50)',
                    color: 'var(--red-600)',
                    border: '1px solid #FECACA',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  Mark Not Verified
                </button>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setActiveModalReg(null)}
                    className="btn-secondary"
                    style={{
                      padding: '0.5rem 1rem',
                      fontSize: '0.78rem',
                      backgroundColor: 'var(--surface-alt)',
                      color: 'var(--navy-900)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprove(activeModalReg.id)}
                    className="btn-primary"
                    style={{
                      padding: '0.5rem 1rem',
                      fontSize: '0.78rem',
                      backgroundColor: 'var(--green-600)',
                      borderColor: 'var(--green-600)',
                      color: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <ShieldCheck size={16} /> Verify & Unlock Pass
                  </button>
                </div>
              </div>
          </div>
        </div>
      )}

      {/* Bulk Reconciliation Preview Modal */}
      {reconPreview && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(11, 31, 58, 0.75)',
            backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2500,
            padding: '1rem'
          }}
          onClick={() => setReconPreview(null)}
        >
          <div
            className="card-academic"
            style={{ width: '100%', maxWidth: '580px', padding: '2rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <span className="badge-pill badge-blue" style={{ marginBottom: '0.25rem' }}>CSV Reconciliation Preview</span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  File: {reconPreview.fileName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReconPreview(null)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.25rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              <div><strong>Total CSV Rows / Tokens Parsed:</strong> {reconPreview.totalRows}</div>
              <div><strong>Matching Payments Found:</strong> <strong style={{ color: 'var(--green-700)', fontSize: '1.05rem' }}>{reconPreview.matchedRegIds.length}</strong></div>
              <div><strong>Unmatched / Pending Rows:</strong> {Math.max(0, reconPreview.totalRows - reconPreview.matchedRegIds.length)}</div>
            </div>

            <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Clicking apply will verify all matching payment records, issue their delegate passes, log audit entries, and save this bank statement CSV into reconciliation history.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setReconPreview(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyBulkRecon}
                className="btn-primary"
                style={{ backgroundColor: 'var(--green-600)', borderColor: 'var(--green-600)' }}
              >
                <ShieldCheck size={16} />
                <span>Apply Bulk Verification ({reconPreview.matchedRegIds.length} Payments)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reconciliation History Modal */}
      {showHistoryModal && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(11, 31, 58, 0.75)',
            backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2500,
            padding: '1rem'
          }}
          onClick={() => setShowHistoryModal(false)}
        >
          <div
            className="card-academic"
            style={{ width: '100%', maxWidth: '700px', padding: '2rem', maxHeight: '85vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Bank Statement Reconciliation History ({reconAudits.length})
                </h3>
                <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                  Stored audit records of past uploaded CSV files and verified counts
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.25rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {reconAudits.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--muted)', fontSize: '0.875rem' }}>
                No past reconciliation audits stored yet. Upload a bank statement CSV to begin.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {reconAudits.map(audit => (
                  <div key={audit.id} style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <div>
                        <span className="mono-track-pill">{audit.id}</span>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.35rem 0 0.2rem 0' }}>
                          📄 {audit.fileName}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                          Verified by <strong>{audit.adminName}</strong> on {new Date(audit.verifiedAt).toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span className="badge-pill badge-green" style={{ fontSize: '0.75rem' }}>
                          Matched: {audit.matchedCount} / {audit.totalRows} rows
                        </span>
                        <div style={{ marginTop: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const blob = new Blob([audit.fileContent], { type: 'text/csv' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = audit.fileName;
                              a.click();
                            }}
                            className="btn-secondary"
                            style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                          >
                            Download Stored CSV
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
