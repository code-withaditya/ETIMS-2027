'use client';

import React, { useState, useEffect } from 'react';
import { PaymentService } from '@/services/payment.service';
import { DelegateRegistration } from '@/types';
import { Search, Download, CheckCircle2, Clock, XCircle, CreditCard, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';

export default function AdminRegistrationsPage() {
  const { session } = useAdminAuth();
  const [registrations, setRegistrations] = useState<DelegateRegistration[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeModalReg, setActiveModalReg] = useState<DelegateRegistration | null>(null);

  const refreshList = () => {
    setRegistrations(PaymentService.getAll());
  };

  useEffect(() => {
    refreshList();
  }, []);

  const filtered = registrations.filter(r => {
    const matchesStatus = statusFilter === 'all' || r.paymentStatus === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch = !search ||
      r.id.toLowerCase().includes(term) ||
      r.delegateName.toLowerCase().includes(term) ||
      r.delegateEmail.toLowerCase().includes(term) ||
      (r.transactionId && r.transactionId.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const handleApprove = (regId: string) => {
    const actor = session?.name || 'Staff Admin';
    PaymentService.adminVerifyPayment(regId, actor);
    refreshList();
    setActiveModalReg(null);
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Registrations & Payment Verification Lookup
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Search delegates by Pass Code, ID, Name, Email, or UTR/transaction reference. Verify payments to unlock passes.
          </span>
        </div>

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

      {/* Filter and Search */}
      <div className="card-academic" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search Pass Code, ID, Name, Email, UTR..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="form-control-custom"
            style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="form-control-custom"
          style={{ width: 'auto', fontSize: '0.875rem' }}
        >
          <option value="all">All Payment Statuses</option>
          <option value="VERIFIED">Verified (Pass Issued)</option>
          <option value="PENDING_VERIFICATION">Pending Verification</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            No payment or registration records found matching search.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '820px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem 1.25rem' }}>Pass Code & ID</th>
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
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(11, 31, 58, 0.7)',
            backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 2000,
            padding: '1rem'
          }}
          onClick={() => setActiveModalReg(null)}
        >
          <div
            className="card-academic"
            style={{ width: '100%', maxWidth: '520px', padding: '2rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <span className="mono-track-pill">{activeModalReg.id}</span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', marginTop: '0.35rem' }}>
                  Verify Payment: {activeModalReg.delegateName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalReg(null)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.25rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div><strong>Email:</strong> {activeModalReg.delegateEmail}</div>
              <div><strong>Mobile:</strong> {activeModalReg.delegateMobile}</div>
              <div><strong>Institution:</strong> {activeModalReg.institution}</div>
              <div><strong>Category:</strong> {activeModalReg.categoryLabel} ({activeModalReg.slab.toUpperCase()})</div>
              <div><strong>Amount Due:</strong> ₹{activeModalReg.amountInr.toLocaleString('en-IN')}</div>
              <div><strong>Transaction / UTR Reference:</strong> <code style={{ color: 'var(--blue-700)', fontWeight: 700 }}>{activeModalReg.transactionId || 'None'}</code></div>
              <div><strong>Payment Mode:</strong> {activeModalReg.paymentMethod?.toUpperCase() || 'Bank Transfer / UPI'}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setActiveModalReg(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApprove(activeModalReg.id)}
                className="btn-primary"
                style={{ backgroundColor: 'var(--green-600)', borderColor: 'var(--green-600)' }}
              >
                <ShieldCheck size={16} />
                <span>Approve & Unlock Delegate Pass</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
