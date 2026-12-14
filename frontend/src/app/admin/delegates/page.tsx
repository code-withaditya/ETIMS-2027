'use client';

import React, { useState, useEffect } from 'react';
import { DelegateService } from '@/services/delegate.service';
import { PaymentService } from '@/services/payment.service';
import { api } from '@/services/apiClient';
import { DelegateProfile, DelegateType } from '@/types';
import { Search, Download, Filter, Eye, User, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminDelegatesPage() {
  const [profiles, setProfiles] = useState<DelegateProfile[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<DelegateProfile | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setProfiles(DelegateService.getAllProfiles());
    api
      .get<{ success: boolean; delegates: DelegateProfile[] }>('/delegates')
      .then((res) => {
        if (Array.isArray(res?.delegates) && res.delegates.length > 0) {
          setProfiles(res.delegates);
        }
      })
      .catch((err: any) => {
        setLoadError(err?.message || 'Failed to load participant profiles from database.');
      });
  }, []);

  const filtered = profiles.filter(p => {
    const matchesType = filterType === 'all' || p.delegateType === filterType;
    const term = search.toLowerCase();
    const pCode = (p as any).participantCode || '';
    const matchesSearch = !search ||
      p.fullName.toLowerCase().includes(term) ||
      p.email.toLowerCase().includes(term) ||
      p.institution.toLowerCase().includes(term) ||
      pCode.toLowerCase().includes(term);
    return matchesType && matchesSearch;
  });

  const exportCsv = () => {
    if (filtered.length === 0) {
      alert('No records to export.');
      return;
    }
    const headers = ['ParticipantCode', 'DelegateID', 'FullName', 'Type', 'Email', 'Mobile', 'Institution', 'City', 'State', 'FeeCategory', 'ReceiptNo', 'PaymentStatus'];
    const rows = filtered.map(p => [
      (p as any).participantCode || '-',
      p.delegateId,
      `"${p.fullName}"`,
      p.delegateType,
      p.email,
      p.mobile,
      `"${p.institution}"`,
      p.city,
      p.state,
      p.feeCategoryCode,
      (p as any).receiptNumber || '-',
      (p as any).paymentStatus || 'UNPAID'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `etims2027_delegates_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Registered Participant Profiles
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Total Participants: {filtered.length} matching filters
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={exportCsv}
            className="btn-secondary"
            style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      {loadError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
          {loadError}
        </div>
      )}
      <div className="card-academic" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search by name, email, or institution..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="form-control-custom"
            style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Filter size={16} style={{ color: 'var(--muted)' }} />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="form-control-custom"
            style={{ fontSize: '0.875rem', width: 'auto' }}
          >
            <option value="all">All Participant Types</option>
            <option value="student">Student</option>
            <option value="teacher">Teacher / Faculty</option>
            <option value="industry">Industry / Other</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            No participant profiles match the query.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                 <th style={{ padding: '0.75rem 1.25rem' }}>Delegate</th>
                 <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                 <th style={{ padding: '0.75rem 1rem' }}>Institution</th>
                 <th style={{ padding: '0.75rem 1rem' }}>Receipt No.</th>
                 <th style={{ padding: '0.75rem 1rem' }}>Contact</th>
                 <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                 <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const reg = PaymentService.getByDelegateId(p.delegateId);
                const pStatus = String((p as any).paymentStatus || reg?.paymentStatus || '').toUpperCase();
                const isPaid = pStatus === 'VERIFIED' || pStatus === 'SUCCESS' || pStatus === 'PAID' || pStatus === 'paid';
                const recNo = (p as any).receiptNumber || reg?.receiptNumber || '-';
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                    <td style={{ padding: '1rem 1.25rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{p.fullName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--burgundy)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                        {(p as any).participantCode || '-'}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }} title="Internal Key">
                        {p.delegateId}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', textTransform: 'capitalize' }}>
                      <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem' }}>
                        {p.delegateType}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.institution}
                    </td>
                    <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                      {recNo}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.8125rem' }}>
                      <div>{p.email}</div>
                      <div style={{ color: 'var(--muted)' }}>{p.mobile?.startsWith('+91') ? p.mobile : `+91 ${p.mobile}`}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {isPaid ? (
                        <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                          Paid (Pass Issued)
                        </span>
                      ) : (
                        <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.7rem' }}>
                          Payment Pending
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedProfile(p)}
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                      >
                        <Eye size={13} />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Inspect Modal */}
      {selectedProfile && (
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
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="card-academic"
            style={{ width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  {selectedProfile.fullName}
                </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.85rem' }}>
                  <strong style={{ color: 'var(--muted)' }}>Participant ID:</strong>{' '}
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--burgundy)' }}>
                    {(selectedProfile as any).participantCode || '-'}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem' }}>
                  <strong style={{ color: 'var(--muted)' }}>Internal Key (del_...):</strong>{' '}
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{selectedProfile.delegateId}</span>
                </div>
              </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: '1.25rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.875rem' }}>
              <div><strong>Category:</strong> {selectedProfile.delegateType} ({selectedProfile.feeCategoryCode})</div>
              <div><strong>Role:</strong> {selectedProfile.roleAtConference}</div>
              <div><strong>Institution:</strong> {selectedProfile.institution}</div>
              <div><strong>Address:</strong> {selectedProfile.city}, {selectedProfile.state}, {selectedProfile.country}</div>
              <div><strong>Contact:</strong> {selectedProfile.email} • +91 {selectedProfile.mobile}</div>
              <div><strong>Logistics:</strong> Meal: {selectedProfile.mealPreference} • Accommodation: {selectedProfile.accommodationNeeded ? 'Requested' : 'No'}</div>
              <div><strong>Tracks of Interest:</strong> {selectedProfile.tracksOfInterest.join(', ')}</div>
            </div>

            <div style={{ textAlign: 'right', marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                className="btn-primary"
                style={{ fontSize: '0.8125rem', padding: '0.45rem 1.25rem' }}
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
