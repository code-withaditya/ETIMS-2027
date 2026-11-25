'use client';

import React, { useState, useEffect } from 'react';
import { PaymentService } from '@/services/payment.service';
import { DelegateRegistration } from '@/types';
import { Search, Download, CheckCircle2, Clock, Filter, CreditCard } from 'lucide-react';

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<DelegateRegistration[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    setRegistrations(PaymentService.getAll());
  }, []);

  const filtered = registrations.filter(r => {
    const matchesStatus = statusFilter === 'all' || r.paymentStatus === statusFilter;
    const term = search.toLowerCase();
    const matchesSearch = !search ||
      r.id.toLowerCase().includes(term) ||
      r.delegateName.toLowerCase().includes(term) ||
      (r.transactionId && r.transactionId.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = ['RegistrationID', 'DelegateName', 'Email', 'Category', 'Slab', 'AmountINR', 'Status', 'Method', 'TxnID', 'PaidAt'];
    const rows = filtered.map(r => [
      r.id,
      `"${r.delegateName}"`,
      r.delegateEmail,
      `"${r.categoryLabel}"`,
      r.slab,
      r.amountInr,
      r.paymentStatus,
      r.paymentMethod || 'None',
      r.transactionId || 'None',
      r.paidAt || 'None'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `etims2027_payments_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Registrations & PhonePe Reconciliation
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Financial audit and transaction records for ETIMS 2027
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
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search by ID, delegate, transaction..."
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
          <option value="paid">Paid & Reconciled</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            No payment records found.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '780px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem 1.25rem' }}>Registration ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Delegate</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category & Slab</th>
                <th style={{ padding: '0.75rem 1rem' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem' }}>Transaction / Method</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <span className="mono-track-pill">{r.id}</span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{r.delegateName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{r.delegateEmail}</div>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.8125rem' }}>
                    <div>{r.categoryLabel}</div>
                    <span className="badge-pill" style={{ margin: '0.25rem 0 0 0', fontSize: '0.65rem' }}>
                      {r.slab.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--navy-900)' }}>
                    ₹{r.amountInr.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {r.transactionId ? (
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>{r.transactionId}</div>
                        <div>Method: {r.paymentMethod?.toUpperCase()}</div>
                      </div>
                    ) : (
                      <span>Uninitiated</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    {r.paymentStatus === 'paid' ? (
                      <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                        Paid & Verified
                      </span>
                    ) : (
                      <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.7rem' }}>
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
