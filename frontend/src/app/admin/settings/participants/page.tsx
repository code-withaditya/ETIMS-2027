'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { api } from '@/services/apiClient';
import {
  ArrowLeft, Search, RefreshCw, Trash2, ShieldAlert,
  CheckCircle2, AlertCircle, Users, FileText, CreditCard, X, Lock
} from 'lucide-react';

interface ParticipantRow {
  id: string;
  participantCode?: string;
  fullName: string;
  email: string;
  mobile: string;
  delegateType: string;
  institution: string;
  paymentStatus: string;
  receiptNumber?: string;
  paperCount: number;
  createdAt?: string;
}

export default function AdminSettingsParticipantsCleanupPage() {
  const { session } = useAdminAuth();
  const isSuperAdmin = session?.role === 'SUPER_ADMIN';

  const [participants, setParticipants] = useState<ParticipantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // High-security confirmation modal state
  const [targetDelete, setTargetDelete] = useState<ParticipantRow | null>(null);
  const [typedConfirm, setTypedConfirm] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadParticipants = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.get<{ success: boolean; delegates: any[] }>('/delegates');
      const rows: ParticipantRow[] = (res?.delegates || []).map((d) => ({
        id: d.id,
        participantCode: d.participantCode || '',
        fullName: d.fullName || d.name || 'Unnamed Participant',
        email: d.email || '',
        mobile: d.mobile || '',
        delegateType: d.delegateType || 'student',
        institution: d.institution || 'Not provided',
        paymentStatus: String(d.paymentStatus || 'UNPAID').toUpperCase(),
        receiptNumber: d.receiptNumber || '',
        paperCount: Number(d.paperCount) || 0,
        createdAt: d.createdAt,
      }));
      setParticipants(rows);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load registered participants from PostgreSQL.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadParticipants();
  }, [loadParticipants]);

  const filtered = participants.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.mobile.toLowerCase().includes(q) ||
      (p.participantCode || '').toLowerCase().includes(q) ||
      p.institution.toLowerCase().includes(q)
    );
  });

  const expectedConfirmPhrase = targetDelete ? `DELETE ${targetDelete.email}` : '';
  const phraseMatches = Boolean(
    targetDelete &&
      typedConfirm.trim().toUpperCase() === expectedConfirmPhrase.toUpperCase()
  );

  const openDeleteModal = (row: ParticipantRow) => {
    setTargetDelete(row);
    setTypedConfirm('');
    setDeleteError(null);
  };

  const handleConfirmDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDelete || !phraseMatches || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.delete(`/delegates/${targetDelete.id}`, {
        body: JSON.stringify({ confirmPhrase: typedConfirm.trim() }),
      });
      setSuccessMsg(`Permanently deleted "${targetDelete.fullName}" (${targetDelete.email}) and associated records from PostgreSQL.`);
      setTargetDelete(null);
      setTypedConfirm('');
      await loadParticipants();
    } catch (err: any) {
      setDeleteError(err?.message || 'Deletion failed.');
    } finally {
      setDeleting(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="card-academic" style={{ maxWidth: '640px', padding: '2rem', border: '1px solid #FECACA' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem', color: '#DC2626' }}>
          <Lock size={22} />
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Super Admin Authorization Required</h2>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
          Permanent participant deletion from PostgreSQL is restricted strictly to the Primary Super Admin account.
        </p>
        <Link href="/admin/settings" className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={15} /> Back to System Settings
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <Link
            href="/admin/settings"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--burgundy)',
              textDecoration: 'none',
              marginBottom: '0.45rem',
            }}
          >
            <ArrowLeft size={14} /> Back to System Settings
          </Link>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
            Participant Directory &amp; High-Security Deletion
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--muted)', margin: '0.2rem 0 0 0' }}>
            Inspect every registered participant in PostgreSQL. Removing an account requires re-typing a strict confirmation challenge to prevent accidental data loss.
          </p>
        </div>

        <button
          type="button"
          onClick={loadParticipants}
          disabled={loading}
          className="btn-secondary"
          style={{ padding: '0.45rem 0.95rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
          <span>{loading ? 'Refreshing…' : 'Refresh DB'}</span>
        </button>
      </div>

      {errorMsg && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={17} /> {errorMsg}
        </div>
      )}

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', border: '1px solid #86EFAC', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={17} /> {successMsg}
        </div>
      )}

      {/* Search & Count Strip */}
      <div className="card-academic mb-4" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search by participant name, email, ID code, mobile, or institution..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control-custom"
            style={{ paddingLeft: '2.4rem', fontSize: '0.875rem' }}
          />
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: 'var(--burgundy)', backgroundColor: 'var(--bg-blush)', padding: '0.45rem 0.9rem', borderRadius: '999px', border: '1px solid var(--border)' }}>
          <Users size={15} />
          <span>{filtered.length} Participant{filtered.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
            Loading live participant directory from PostgreSQL…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
            No matching participants found.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '820px', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.85rem 1.2rem' }}>Participant &amp; Code</th>
                <th style={{ padding: '0.85rem 1rem' }}>Contact Details</th>
                <th style={{ padding: '0.85rem 1rem' }}>Institution &amp; Type</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1.2rem', textAlign: 'right' }}>High-Security Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const isPaid = p.paymentStatus === 'VERIFIED' || p.paymentStatus === 'PAID' || p.paymentStatus === 'SUCCESS';
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.95rem 1.2rem' }}>
                      <div style={{ fontWeight: 750, color: 'var(--navy-900)' }}>{p.fullName}</div>
                      <div style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--burgundy)' }}>
                        {p.participantCode || p.id}
                      </div>
                    </td>
                    <td style={{ padding: '0.95rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>{p.email}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{p.mobile || 'No mobile'}</div>
                    </td>
                    <td style={{ padding: '0.95rem 1rem' }}>
                      <div style={{ fontWeight: 600 }}>{p.institution}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--muted)', textTransform: 'capitalize' }}>{p.delegateType}</div>
                    </td>
                    <td style={{ padding: '0.95rem 1rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', alignItems: 'flex-start' }}>
                        <span className={`badge-pill ${isPaid ? 'badge-green' : 'badge-amber'}`} style={{ margin: 0, fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <CreditCard size={11} />
                          {isPaid ? 'VERIFIED' : p.paymentStatus}
                        </span>
                        <span className="badge-pill badge-blue" style={{ margin: 0, fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <FileText size={11} />
                          {p.paperCount} Paper{p.paperCount === 1 ? '' : 's'}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '0.95rem 1.2rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => openDeleteModal(p)}
                        style={{
                          padding: '0.4rem 0.85rem',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          backgroundColor: 'var(--red-50)',
                          color: 'var(--red-600)',
                          border: '1px solid #FECACA',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <Trash2 size={13} />
                        <span>Delete Record</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* High-Security Re-Type Confirmation Modal */}
      {targetDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div className="card-academic" style={{ maxWidth: '520px', width: '100%', padding: '1.75rem', border: '2px solid #EF4444' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#DC2626' }}>
                <ShieldAlert size={24} />
                <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.15rem' }}>Confirm Permanent Deletion</h3>
              </div>
              <button
                type="button"
                onClick={() => setTargetDelete(null)}
                style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.9rem 1rem', marginBottom: '1rem', fontSize: '0.84rem' }}>
              <div style={{ fontWeight: 800, color: 'var(--burgundy)' }}>{targetDelete.fullName}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text)' }}>{targetDelete.email}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
                Code: <strong>{targetDelete.participantCode || targetDelete.id}</strong> • Payment: <strong>{targetDelete.paymentStatus}</strong> • Papers: <strong>{targetDelete.paperCount}</strong>
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: '#B91C1C', fontWeight: 600, lineHeight: 1.5, marginBottom: '1rem' }}>
              This permanently removes this participant’s account, profile, registration payment records, submitted manuscripts, and check-in history from PostgreSQL. This action cannot be undone.
            </p>

            {deleteError && (
              <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.65rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.85rem' }}>
                {deleteError}
              </div>
            )}

            <form onSubmit={handleConfirmDelete}>
              <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                To prevent accidental deletion, re-type the exact verification phrase below:
              </label>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  backgroundColor: '#FEF2F2',
                  color: '#991B1B',
                  border: '1px dashed #F87171',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  marginBottom: '0.6rem',
                  userSelect: 'none',
                }}
              >
                {expectedConfirmPhrase}
              </div>
              <input
                type="text"
                required
                autoFocus
                onPaste={(e) => e.preventDefault()}
                value={typedConfirm}
                onChange={(e) => setTypedConfirm(e.target.value)}
                placeholder={`Type: ${expectedConfirmPhrase}`}
                className="form-control-custom"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', marginBottom: '1.15rem' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" onClick={() => setTargetDelete(null)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!phraseMatches || deleting}
                  style={{
                    padding: '0.6rem 1.2rem',
                    borderRadius: '10px',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    backgroundColor: phraseMatches ? '#DC2626' : '#CBD5E1',
                    color: '#FFFFFF',
                    cursor: phraseMatches && !deleting ? 'pointer' : 'not-allowed',
                  }}
                >
                  {deleting ? 'Deleting from DB…' : 'Permanently Delete Participant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
