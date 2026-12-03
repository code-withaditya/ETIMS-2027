'use client';

import React, { useState, useEffect } from 'react';
import { BROCHURE_DATA, Milestone, FeeStructure } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import { AuthService } from '@/services/auth.service';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { Calendar, CreditCard, Save, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function AdminDatesFeesEditorPage() {
  const { session } = useAdminAuth();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [feeStructure, setFeeStructure] = useState<FeeStructure[]>([]);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setMilestones(StorageService.get<Milestone[]>(STORE_KEYS.MILESTONES, BROCHURE_DATA.milestones));
    setFeeStructure(StorageService.get<FeeStructure[]>(STORE_KEYS.FEE_STRUCTURE, BROCHURE_DATA.feeStructure));
  }, []);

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

  const handleSaveAll = () => {
    StorageService.set(STORE_KEYS.MILESTONES, milestones);
    StorageService.set(STORE_KEYS.FEE_STRUCTURE, feeStructure);

    AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
      session?.name || 'Staff',
      'DATES_FEES_UPDATED',
      'Updated conference milestones and delegate fee structure.'
    );

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetDefaults = () => {
    if (confirm('Reset milestones and fee slabs to original brochure defaults?')) {
      setMilestones(BROCHURE_DATA.milestones);
      setFeeStructure(BROCHURE_DATA.feeStructure);
      StorageService.set(STORE_KEYS.MILESTONES, BROCHURE_DATA.milestones);
      StorageService.set(STORE_KEYS.FEE_STRUCTURE, BROCHURE_DATA.feeStructure);
      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Staff',
        'DATES_FEES_RESET',
        'Reset milestones and fee structure to brochure defaults.'
      );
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

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="btn-secondary"
            style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
          >
            <RefreshCw size={14} />
            <span>Reset to Brochure Defaults</span>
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

      {savedSuccess && (
        <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', color: 'var(--green-700)', fontSize: '0.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          <span>All milestones and fee schedules saved successfully! Public pages updated.</span>
        </div>
      )}

      {/* Section 1: Milestones Editor */}
      <div className="card-academic mb-5" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <Calendar size={20} style={{ color: 'var(--blue-600)' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Conference Timeline Milestones
          </h3>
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
