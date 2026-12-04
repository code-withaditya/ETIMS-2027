'use client';

import React, { useState, useEffect } from 'react';
import { BROCHURE_DATA, Milestone, FeeStructure } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import { AuthService } from '@/services/auth.service';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { api } from '@/services/apiClient';
import { Calendar, CreditCard, Save, RefreshCw, CheckCircle2, Plus, Trash2, AlertCircle } from 'lucide-react';

export default function AdminDatesFeesEditorPage() {
  const { session } = useAdminAuth();
  const isSuperAdmin = session?.role === 'SUPER_ADMIN';

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [feeStructure, setFeeStructure] = useState<FeeStructure[]>([]);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New milestone form state (Super Admin only)
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDateFormatted, setNewDateFormatted] = useState('');
  const [newType, setNewType] = useState<'PROVISIONAL' | 'TENTATIVE'>('PROVISIONAL');
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const isReachable = await api.isBackendReachable();
      if (isReachable) {
        const mRes: any = await api.get('/milestones');
        const fRes: any = await api.get('/fees');
        if (mRes.success && mRes.milestones) {
          const mappedMilestones = mRes.milestones.map((m: any) => ({
            id: m.id,
            title: m.title,
            date: m.date,
            dateFormatted: m.date_formatted,
            isoDate: m.iso_date,
            type: m.type,
            description: m.description,
            isConference: m.is_conference === 1,
            sortOrder: m.sort_order
          }));
          setMilestones(mappedMilestones);
          StorageService.set(STORE_KEYS.MILESTONES, mappedMilestones);
        }
        if (fRes.success && fRes.feeStructure) {
          const mappedFees = fRes.feeStructure.map((f: any) => ({
            category: f.category,
            code: f.code,
            earlyInr: f.early_inr,
            regularInr: f.regular_inr,
            description: f.description,
            sortOrder: f.sort_order
          }));
          setFeeStructure(mappedFees);
          StorageService.set(STORE_KEYS.FEE_STRUCTURE, mappedFees);
        }
        return;
      }
    } catch (e) {
      // fallback to local storage
    }

    setMilestones(StorageService.get<Milestone[]>(STORE_KEYS.MILESTONES, BROCHURE_DATA.milestones));
    setFeeStructure(StorageService.get<FeeStructure[]>(STORE_KEYS.FEE_STRUCTURE, BROCHURE_DATA.feeStructure));
  };

  const handleMilestoneChange = (idx: number, field: keyof Milestone, val: any) => {
    const updated = [...milestones];
    updated[idx] = { ...updated[idx], [field]: val };
    setMilestones(updated);
  };

  const handleFeeChange = (idx: number, field: keyof FeeStructure, val: any) => {
    const updated = [...feeStructure];
    updated[idx] = { ...updated[idx], [field]: val };
    setFeeStructure(updated);
  };

  const handleSaveAll = async () => {
    setErrorMsg(null);
    StorageService.set(STORE_KEYS.MILESTONES, milestones);
    StorageService.set(STORE_KEYS.FEE_STRUCTURE, feeStructure);

    try {
      const isReachable = await api.isBackendReachable();
      if (isReachable) {
        // Sync individual milestones and fees to backend
        for (const m of milestones) {
          await api.put(`/milestones/${m.id}`, {
            title: m.title,
            date: m.dateFormatted,
            dateFormatted: m.dateFormatted,
            isoDate: m.isoDate,
            type: m.type,
            description: m.description
          });
        }
        for (const f of feeStructure) {
          await api.put(`/fees/${f.code}`, {
            category: f.category,
            earlyInr: f.earlyInr,
            regularInr: f.regularInr,
            description: f.description
          });
        }
      }
    } catch (err: any) {
      console.error('[API Sync Warning]', err);
    }

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Staff',
      'DATES_FEES_UPDATED',
      'Updated conference milestones and delegate fee structure.'
    );

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      setErrorMsg('Only Super Admin can add important dates.');
      return;
    }
    setErrorMsg(null);

    const newItem: Milestone = {
      id: `m_${Date.now()}`,
      title: newTitle.trim(),
      date: newDateFormatted.trim(),
      dateFormatted: newDateFormatted.trim(),
      isoDate: new Date().toISOString(),
      type: newType,
      description: newDescription.trim(),
      isConference: false
    };

    try {
      const isReachable = await api.isBackendReachable();
      if (isReachable) {
        const res: any = await api.post('/milestones', {
          title: newItem.title,
          dateFormatted: newItem.dateFormatted,
          type: newItem.type,
          description: newItem.description
        });
        if (res.success && res.milestones) {
          loadData();
        }
      } else {
        const updated = [...milestones, newItem];
        setMilestones(updated);
        StorageService.set(STORE_KEYS.MILESTONES, updated);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to add milestone on backend.');
      return;
    }

    setNewTitle('');
    setNewDateFormatted('');
    setNewDescription('');
    setShowAddModal(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDeleteMilestone = async (id: string, title: string) => {
    if (!isSuperAdmin) {
      setErrorMsg('Only Super Admin can delete important dates.');
      return;
    }

    if (!confirm(`Are you sure you want to delete the milestone "${title}"?`)) return;
    setErrorMsg(null);

    try {
      const isReachable = await api.isBackendReachable();
      if (isReachable) {
        const res: any = await api.delete(`/milestones/${id}`);
        if (res.success && res.milestones) {
          loadData();
        }
      } else {
        const updated = milestones.filter(m => m.id !== id);
        setMilestones(updated);
        StorageService.set(STORE_KEYS.MILESTONES, updated);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete milestone.');
    }
  };

  const handleResetDefaults = async () => {
    if (!isSuperAdmin) {
      setErrorMsg('Only Super Admin can reset configuration defaults.');
      return;
    }

    if (confirm('Reset milestones and fee slabs to original brochure defaults?')) {
      try {
        const isReachable = await api.isBackendReachable();
        if (isReachable) {
          await api.post('/milestones/reset', {});
          await api.post('/fees/reset', {});
          loadData();
        } else {
          setMilestones(BROCHURE_DATA.milestones);
          setFeeStructure(BROCHURE_DATA.feeStructure);
          StorageService.set(STORE_KEYS.MILESTONES, BROCHURE_DATA.milestones);
          StorageService.set(STORE_KEYS.FEE_STRUCTURE, BROCHURE_DATA.feeStructure);
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Reset failed.');
      }

      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Staff',
        'DATES_FEES_RESET',
        'Reset milestones and fee structure to brochure defaults.'
      );
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Important Dates & Fee Slabs Editor
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Updates propagate immediately to public milestone timelines, registration tables, and calculators
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
              style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem', backgroundColor: 'var(--blue-600)' }}
            >
              <Plus size={15} />
              <span>Add Important Date</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleResetDefaults}
            className="btn-secondary"
            style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
          >
            <RefreshCw size={14} />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            className="btn-primary"
            style={{ padding: '0.45rem 1.25rem', fontSize: '0.8125rem' }}
          >
            <Save size={15} />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', color: 'var(--red-600)', fontSize: '0.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {savedSuccess && (
        <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', color: 'var(--green-700)', fontSize: '0.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          <span>All milestones and fee schedules saved successfully! Public pages updated.</span>
        </div>
      )}

      {/* Add Milestone Modal / Drawer for Super Admin */}
      {showAddModal && isSuperAdmin && (
        <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
            Add New Conference Milestone / Important Date
          </h3>
          <form onSubmit={handleAddMilestone} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Milestone Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Camera-Ready Deadline"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="form-control-custom"
              />
            </div>
            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Display Date *</label>
              <input
                type="text"
                required
                placeholder="e.g. 10 July 2027"
                value={newDateFormatted}
                onChange={e => setNewDateFormatted(e.target.value)}
                className="form-control-custom"
              />
            </div>
            <div>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Status Pill</label>
              <select
                value={newType}
                onChange={e => setNewType(e.target.value as any)}
                className="form-control-custom"
              >
                <option value="PROVISIONAL">PROVISIONAL</option>
                <option value="TENTATIVE">TENTATIVE</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Description / Details</label>
              <input
                type="text"
                placeholder="Brief description of the milestone"
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                className="form-control-custom"
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', gridColumn: '1 / -1', marginTop: '0.5rem' }}>
              <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.8125rem' }}>
                Save & Add Milestone
              </button>
              <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Section 1: Milestones Editor */}
      <div className="card-academic mb-5" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={20} style={{ color: 'var(--blue-600)' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Conference Timeline Milestones
            </h3>
          </div>
          {!isSuperAdmin && (
            <span style={{ fontSize: '0.75rem', color: 'var(--amber-600)', fontWeight: 600 }}>
              Note: Adding or deleting dates requires Super Admin privileges.
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {milestones.map((m, idx) => (
            <div
              key={m.id}
              style={{
                backgroundColor: 'var(--surface-alt)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap',
                alignItems: 'center'
              }}
            >
              <div style={{ width: '220px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Milestone Title</label>
                <input
                  type="text"
                  value={m.title}
                  onChange={e => handleMilestoneChange(idx, 'title', e.target.value)}
                  className="form-control-custom"
                  style={{ fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ width: '160px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Display Date</label>
                <input
                  type="text"
                  value={m.dateFormatted}
                  onChange={e => handleMilestoneChange(idx, 'dateFormatted', e.target.value)}
                  className="form-control-custom"
                  style={{ fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ width: '130px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Status Pill</label>
                <select
                  value={m.type}
                  onChange={e => handleMilestoneChange(idx, 'type', e.target.value)}
                  className="form-control-custom"
                  style={{ fontSize: '0.875rem' }}
                >
                  <option value="PROVISIONAL">PROVISIONAL</option>
                  <option value="TENTATIVE">TENTATIVE</option>
                </select>
              </div>

              <div style={{ flex: 1, minWidth: '220px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Description</label>
                <input
                  type="text"
                  value={m.description}
                  onChange={e => handleMilestoneChange(idx, 'description', e.target.value)}
                  className="form-control-custom"
                  style={{ fontSize: '0.875rem' }}
                />
              </div>

              {isSuperAdmin && (
                <div style={{ display: 'flex', alignItems: 'end', paddingTop: '1.2rem' }}>
                  <button
                    type="button"
                    onClick={() => handleDeleteMilestone(m.id, m.title)}
                    title="Delete Milestone"
                    style={{
                      background: 'var(--red-50)',
                      border: '1px solid #FECACA',
                      color: 'var(--red-600)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.5rem 0.75rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Fee Slabs Editor */}
      <div className="card-academic" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <CreditCard size={20} style={{ color: 'var(--green-600)' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Delegate Fee Slabs (INR)
          </h3>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '650px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                <th style={{ padding: '0.75rem 1rem' }}>Early Bird (INR)</th>
                <th style={{ padding: '0.75rem 1rem' }}>Regular (INR)</th>
                <th style={{ padding: '0.75rem 1rem' }}>Description</th>
              </tr>
            </thead>
            <tbody>
              {feeStructure.map((fee, idx) => (
                <tr key={fee.code} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                    {fee.category}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', width: '140px' }}>
                    <input
                      type="number"
                      value={fee.earlyInr}
                      onChange={e => handleFeeChange(idx, 'earlyInr', parseInt(e.target.value) || 0)}
                      className="form-control-custom"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </td>
                  <td style={{ padding: '0.75rem 1rem', width: '140px' }}>
                    <input
                      type="number"
                      value={fee.regularInr}
                      onChange={e => handleFeeChange(idx, 'regularInr', parseInt(e.target.value) || 0)}
                      className="form-control-custom"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <input
                      type="text"
                      value={fee.description}
                      onChange={e => handleFeeChange(idx, 'description', e.target.value)}
                      className="form-control-custom"
                      style={{ fontSize: '0.8125rem' }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
