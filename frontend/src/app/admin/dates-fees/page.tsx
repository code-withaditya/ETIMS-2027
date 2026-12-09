'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Save, RefreshCw, CheckCircle2, Plus, Trash2, AlertCircle, CreditCard } from 'lucide-react';
import { BROCHURE_DATA, Milestone, FeeStructure } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { CmsService } from '@/services/cms.service';

export default function AdminDatesFeesEditorPage() {
  const { session } = useAdminAuth();

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [feeStructure, setFeeStructure] = useState<FeeStructure[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadedMilestones = StorageService.get<Milestone[]>(STORE_KEYS.MILESTONES, BROCHURE_DATA.milestones);
    const loadedFees = StorageService.get<FeeStructure[]>(STORE_KEYS.FEE_STRUCTURE, BROCHURE_DATA.feeStructure);
    setMilestones(loadedMilestones);
    setFeeStructure(loadedFees);

    Promise.all([CmsService.fetchMilestones(), CmsService.fetchFees()])
      .then(([remoteMilestones, remoteFees]) => {
        if (remoteMilestones.length > 0) setMilestones(remoteMilestones);
        if (remoteFees.length > 0) setFeeStructure(remoteFees);
      })
      .catch(() => {});
  }, []);

  const handleMilestoneChange = (index: number, field: keyof Milestone, val: any) => {
    const updated = [...milestones];
    updated[index] = { ...updated[index], [field]: val };
    setMilestones(updated);
  };

  const handleFeeChange = (index: number, field: keyof FeeStructure, val: any) => {
    const updated = [...feeStructure];
    updated[index] = { ...updated[index], [field]: val };
    setFeeStructure(updated);
  };

  const handleAddMilestone = () => {
    const newM: Milestone = {
      id: `m-${Date.now()}`,
      title: 'New Conference Milestone',
      date: '15 July 2027',
      dateFormatted: '15 July 2027',
      isoDate: new Date().toISOString(),
      type: 'PROVISIONAL',
      description: 'Official conference schedule and timeline item.'
    };

    const updated = [...milestones, newM];
    setMilestones(updated);
    setSuccessMsg('New milestone row added below. Edit details and click "Save All Changes & Publish".');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleDeleteMilestone = (id: string) => {
    if (confirm('Are you sure you want to delete this milestone?')) {
      const updated = milestones.filter(m => m.id !== id);
      setMilestones(updated);
      setSuccessMsg('Milestone removed successfully.');
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  const handleResetDefaults = async () => {
    if (confirm('Are you sure you want to reset all milestones and fee slabs to original brochure defaults?')) {
      try {
        const [resetM, resetF] = await Promise.all([
          CmsService.resetMilestones(),
          CmsService.resetFees(),
        ]);
        setMilestones(resetM);
        setFeeStructure(resetF);
        setSuccessMsg('Reset to original brochure defaults successfully!');
        setTimeout(() => setSuccessMsg(null), 3000);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to reset brochure defaults on server.');
      }
    }
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    try {
      const [savedM, savedF] = await Promise.all([
        CmsService.saveMilestonesBulk(milestones),
        CmsService.saveFeesBulk(feeStructure),
      ]);
      setMilestones(savedM);
      setFeeStructure(savedF);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to publish dates & fees to server.');
      return;
    }

    StorageService.set(STORE_KEYS.MILESTONES, milestones);
    StorageService.set(STORE_KEYS.FEE_STRUCTURE, feeStructure);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Admin',
      'UPDATE_DATES_FEES',
      `Updated ${milestones.length} conference milestones and ${feeStructure.length} fee tiers.`
    );

    setSuccessMsg('All dates, milestones, and fee slabs saved and synchronized to PostgreSQL!');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="badge-pill badge-amber" style={{ marginBottom: '0.5rem' }}>CMS Configuration</span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Important Dates & Fee Slabs Editor
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
            Synchronize official conference timeline milestones and participant registration fee tiers across the public portal.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleAddMilestone}
            style={{
              background: 'var(--blue-600)',
              color: '#FFFFFF',
              border: 'none',
              padding: '0.55rem 1.1rem',
              borderRadius: 'var(--radius-pill)',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              boxShadow: '0 2px 8px rgba(37,99,235,0.3)'
            }}
          >
            <Plus size={15} />
            <span>+ Add Important Date</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            style={{
              background: 'var(--surface-alt)',
              color: 'var(--navy-900)',
              border: '1px solid var(--border)',
              padding: '0.55rem 1.1rem',
              borderRadius: 'var(--radius-pill)',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif'
            }}
          >
            <RefreshCw size={15} />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #FECACA' }}>
          <AlertCircle size={18} /> {errorMsg}
        </div>
      )}

      <form onSubmit={handleSaveAll} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* 1. Conference Timeline Milestones Editor */}
        <div className="card-academic" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="icon-tile icon-tile-amber">
                <Calendar size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Conference Timeline Milestones ({milestones.length})
                </h3>
                <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                  Updates immediately sync with the homepage countdown and schedule page (/important-dates)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddMilestone}
              style={{
                background: 'var(--surface-alt)',
                color: 'var(--blue-600)',
                border: '1px solid var(--border)',
                padding: '0.45rem 0.9rem',
                borderRadius: 'var(--radius-pill)',
                fontWeight: 700,
                fontSize: '0.775rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Plus size={14} />
              <span>+ Add Important Date</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {milestones.map((m, idx) => (
              <div key={m.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 260px' }}>
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Milestone Title</label>
                    <input
                      type="text"
                      value={m.title}
                      onChange={e => handleMilestoneChange(idx, 'title', e.target.value)}
                      className="form-control-custom"
                      style={{ fontWeight: 700, fontSize: '0.9rem' }}
                    />
                  </div>

                  <div style={{ width: '200px', flexShrink: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Display Date / Label</label>
                    <input
                      type="text"
                      value={m.dateFormatted}
                      onChange={e => {
                        handleMilestoneChange(idx, 'dateFormatted', e.target.value);
                        handleMilestoneChange(idx, 'date', e.target.value);
                      }}
                      className="form-control-custom"
                      style={{ fontSize: '0.9rem' }}
                    />
                  </div>

                  <div style={{ width: '160px', flexShrink: 0 }}>
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Status Pill</label>
                    <select
                      value={m.type || 'PROVISIONAL'}
                      onChange={e => handleMilestoneChange(idx, 'type', e.target.value)}
                      className="form-control-custom"
                      style={{ fontSize: '0.85rem' }}
                    >
                      <option value="PROVISIONAL">PROVISIONAL</option>
                      <option value="TENTATIVE">TENTATIVE</option>
                      <option value="KEY DEADLINE">KEY DEADLINE</option>
                      <option value="MAIN DURATION TARGET">MAIN DURATION TARGET</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                    </select>
                  </div>

                  <div style={{ paddingTop: '1.25rem' }}>
                    <button
                      type="button"
                      onClick={() => handleDeleteMilestone(m.id)}
                      title="Delete Milestone"
                      style={{ background: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: '8px', padding: '0.5rem', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Description / Subtitle</label>
                  <input
                    type="text"
                    value={m.description}
                    onChange={e => handleMilestoneChange(idx, 'description', e.target.value)}
                    className="form-control-custom"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>

              </div>
            ))}
          </div>

        </div>

        {/* 2. Participant Fee Slabs (INR) Editor */}
        <div className="card-academic" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="icon-tile icon-tile-green">
              <CreditCard size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Participant Fee Slabs (INR) ({feeStructure.length})
              </h3>
              <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                Updates immediately sync with the registration fees page (/fees) and fee calculator
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {feeStructure.map((fee, idx) => (
              <div key={fee.code} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 280px' }}>
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Category Name ({fee.code})</label>
                    <input
                      type="text"
                      value={fee.category}
                      onChange={e => handleFeeChange(idx, 'category', e.target.value)}
                      className="form-control-custom"
                      style={{ fontWeight: 700, fontSize: '0.9rem' }}
                    />
                  </div>

                  <div style={{ width: '160px' }}>
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Early Bird (INR ₹)</label>
                    <input
                      type="number"
                      value={fee.earlyInr}
                      onChange={e => handleFeeChange(idx, 'earlyInr', Number(e.target.value))}
                      className="form-control-custom"
                      style={{ fontWeight: 800, color: '#16A34A', fontSize: '0.95rem' }}
                    />
                  </div>

                  <div style={{ width: '160px' }}>
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Regular (INR ₹)</label>
                    <input
                      type="number"
                      value={fee.regularInr}
                      onChange={e => handleFeeChange(idx, 'regularInr', Number(e.target.value))}
                      className="form-control-custom"
                      style={{ fontWeight: 800, fontSize: '0.95rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>Description / Eligibility Note</label>
                  <input
                    type="text"
                    value={fee.description}
                    onChange={e => handleFeeChange(idx, 'description', e.target.value)}
                    className="form-control-custom"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>

              </div>
            ))}
          </div>

        </div>

        {/* Global Save Button */}
        <div style={{ textAlign: 'right', paddingBottom: '2rem' }}>
          <button
            type="submit"
            className="btn-primary"
            style={{ padding: '0.85rem 2.5rem', fontSize: '1rem' }}
          >
            <Save size={18} />
            <span>Save All Changes & Publish</span>
          </button>
        </div>

      </form>
    </div>
  );
}
