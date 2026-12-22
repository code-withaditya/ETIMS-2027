'use client';

import React, { useState, useEffect } from 'react';
import { CmsService } from '@/services/cms.service';
import { compressPortraitPhoto, getInitials } from '@/utils/imageCompress';
import {
  CommitteesConfig,
  DEFAULT_COMMITTEES_CONFIG,
  EditableCommitteeMember,
  mergeCommitteesConfig,
} from '@/data/committeesData';
import {
  Users, Plus, Trash2, Upload, Save, RotateCcw, CheckCircle2,
  ArrowUp, ArrowDown, X
} from 'lucide-react';

type SectionKey = 'structure' | 'coConvenors' | 'advisory' | 'volunteerMembers';

const SECTION_META: Array<{ key: SectionKey; label: string; desc: string; defaultRole: string }> = [
  {
    key: 'structure',
    label: 'Organising Structure (Patrons & Convenor)',
    desc: 'Appears on both the Homepage (Section 05) and /committees.',
    defaultRole: 'PATRON',
  },
  {
    key: 'coConvenors',
    label: 'Co-Convenors / Faculty Members',
    desc: 'Displayed as the 5-card faculty row on /committees.',
    defaultRole: 'Faculty Member',
  },
  {
    key: 'advisory',
    label: 'Advisory Committee',
    desc: 'Appears on both the Homepage and /committees. Upload optional photos for Advisory members here.',
    defaultRole: 'ADVISORY BOARD',
  },
  {
    key: 'volunteerMembers',
    label: 'Student Volunteers & Coordinators',
    desc: 'Add any Teacher Coordinator or Student Volunteer name & optional photo to showcase on /committees.',
    defaultRole: 'Student Volunteer / Coordinator',
  },
];

export default function AdminCommitteesPage() {
  const [config, setConfig] = useState<CommitteesConfig>(DEFAULT_COMMITTEES_CONFIG);
  const [activeSection, setActiveSection] = useState<SectionKey>('advisory');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Add new member state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('ADVISORY BOARD');
  const [newDesignation, setNewDesignation] = useState('');
  const [newInstitution, setNewInstitution] = useState('Netaji Subhas Institute of Technology (NSIT)');
  const [newImage, setNewImage] = useState('');

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 4500);
  };

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.committees_config) {
          setConfig(mergeCommitteesConfig(settings.committees_config));
        }
      })
      .catch((err: any) => showToast('error', err?.message || 'Failed to load committees from database.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const meta = SECTION_META.find((s) => s.key === activeSection);
    if (meta) setNewRole(meta.defaultRole);
  }, [activeSection]);

  const members = config[activeSection] || [];

  const updateMemberField = (idx: number, field: keyof EditableCommitteeMember, value: string) => {
    setConfig((prev) => {
      const updated = [...prev[activeSection]];
      const next = { ...updated[idx], [field]: value };
      if (field === 'name') {
        next.initials = getInitials(value);
      }
      updated[idx] = next;
      return { ...prev, [activeSection]: updated };
    });
  };

  const moveMember = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= members.length) return;
    setConfig((prev) => {
      const updated = [...prev[activeSection]];
      [updated[idx], updated[target]] = [updated[target], updated[idx]];
      return { ...prev, [activeSection]: updated };
    });
  };

  const removeMember = (idx: number) => {
    if (!confirm(`Remove "${members[idx]?.name}" from this committee section?`)) return;
    setConfig((prev) => ({
      ...prev,
      [activeSection]: prev[activeSection].filter((_, i) => i !== idx),
    }));
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: EditableCommitteeMember = {
      id: `${activeSection}-${Date.now().toString(36)}`,
      role: newRole.trim() || 'Committee Member',
      name: newName.trim(),
      designation: newDesignation.trim(),
      institution: newInstitution.trim() || 'NSIT Bihta',
      initials: getInitials(newName),
      image: newImage,
    };
    setConfig((prev) => ({
      ...prev,
      [activeSection]: [...prev[activeSection], item],
    }));
    setNewName('');
    setNewDesignation('');
    setNewImage('');
    showToast('success', `Added ${item.name} to list. Click "Save All Changes to Database" to publish.`);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await CmsService.saveSetting('committees_config', config);
      showToast('success', 'Committees & Advisory photos saved to PostgreSQL! Live on Home & /committees.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save committees.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm('Reset all committee sections back to original brochure defaults?')) return;
    setConfig(DEFAULT_COMMITTEES_CONFIG);
    setSaving(true);
    try {
      await CmsService.saveSetting('committees_config', DEFAULT_COMMITTEES_CONFIG);
      showToast('success', 'Committees reset to brochure defaults.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to reset committees.');
    } finally {
      setSaving(false);
    }
  };

  const currentMeta = SECTION_META.find((s) => s.key === activeSection)!;

  return (
    <div style={{ maxWidth: '1120px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="badge-pill badge-purple" style={{ marginBottom: '0.4rem' }}>Homepage &amp; /committees CMS</span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Committees, Advisory Board &amp; Photos Editor
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
            Upload Advisory Committee photos, edit faculty/teacher details, or add volunteer coordinators. Photos are optional (initials avatar shown if left blank).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={handleResetDefaults} disabled={saving} className="btn-secondary" style={{ fontSize: '0.82rem' }}>
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving || loading}
            className="btn-primary"
            style={{ fontSize: '0.85rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
          >
            <Save size={15} />
            <span>{saving ? 'Saving to DB…' : 'Save All Changes to Database'}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          style={{
            backgroundColor: toast.kind === 'success' ? 'var(--green-50)' : 'var(--red-50)',
            color: toast.kind === 'success' ? 'var(--green-700)' : 'var(--red-600)',
            border: `1px solid ${toast.kind === 'success' ? '#A7F3D0' : '#FECACA'}`,
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{toast.text}</span>
        </div>
      )}

      {/* Section Tabs */}
      <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {SECTION_META.map((sec) => (
          <button
            key={sec.key}
            type="button"
            onClick={() => setActiveSection(sec.key)}
            className={activeSection === sec.key ? 'btn-primary' : 'btn-secondary'}
            style={{ fontSize: '0.8rem' }}
          >
            <Users size={14} />
            <span>{sec.label} ({(config[sec.key] || []).length})</span>
          </button>
        ))}
      </div>

      <div className="card-academic" style={{ padding: '1.25rem', marginBottom: '1.5rem', backgroundColor: 'var(--surface-alt)' }}>
        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900)' }}>{currentMeta.label}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{currentMeta.desc}</div>
      </div>

      {/* Add Member Form */}
      <div className="card-academic" style={{ padding: '1.5rem', marginBottom: '1.75rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
          Add New Teacher / Advisor / Volunteer to {currentMeta.label}
        </h3>
        <form onSubmit={handleAddMember} className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Name *</label>
            <input type="text" required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Dr. Ramesh Kumar" className="form-control-custom" />
          </div>
          <div className="col-md-3">
            <label className="form-label">Role / Badge</label>
            <input type="text" value={newRole} onChange={(e) => setNewRole(e.target.value)} className="form-control-custom" />
          </div>
          <div className="col-md-3">
            <label className="form-label">Designation / Branch</label>
            <input type="text" value={newDesignation} onChange={(e) => setNewDesignation(e.target.value)} placeholder="e.g. Associate Professor, CSE" className="form-control-custom" />
          </div>
          <div className="col-md-3">
            <label className="form-label">Institution</label>
            <input type="text" value={newInstitution} onChange={(e) => setNewInstitution(e.target.value)} className="form-control-custom" />
          </div>
          <div className="col-12" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <label className="btn-secondary" style={{ cursor: 'pointer', fontSize: '0.8rem', margin: 0 }}>
              <Upload size={14} />
              <span>{newImage ? 'Change Photo (Optional)' : 'Upload Photo (Optional)'}</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const dataUrl = await compressPortraitPhoto(file);
                    setNewImage(dataUrl);
                  } catch (err: any) {
                    showToast('error', err?.message || 'Could not process image.');
                  }
                }}
              />
            </label>
            {newImage && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <img src={newImage} alt="Preview" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-bright)' }} />
                <button type="button" onClick={() => setNewImage('')} className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }}>
                  <X size={12} /> Remove
                </button>
              </div>
            )}
            <button type="submit" className="btn-primary" style={{ marginLeft: 'auto', fontSize: '0.82rem' }}>
              <Plus size={15} />
              <span>Add Member to List</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Members Editable List */}
      {loading ? (
        <div className="card-academic" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--muted)' }}>
          Loading committee members...
        </div>
      ) : members.length === 0 ? (
        <div className="card-academic" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--muted)' }}>
          No members in this section yet. Use the form above to add members.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {members.map((m, idx) => (
            <div key={m.id || idx} className="card-academic" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {/* Photo or Initials */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ width: '74px', height: '74px', borderRadius: '50%', overflow: 'hidden', border: '2.5px solid var(--gold-bright)', backgroundColor: 'var(--brand-rose-soft)', color: 'var(--burgundy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem' }}>
                    {m.image ? (
                      <img src={m.image} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                    ) : (
                      <span>{m.initials || getInitials(m.name)}</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <label className="btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', cursor: 'pointer', margin: 0 }}>
                      <Upload size={11} />
                      <span>Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const dataUrl = await compressPortraitPhoto(file);
                            updateMemberField(idx, 'image', dataUrl);
                          } catch (err: any) {
                            showToast('error', err?.message || 'Could not process image.');
                          }
                        }}
                      />
                    </label>
                    {m.image && (
                      <button
                        type="button"
                        onClick={() => updateMemberField(idx, 'image', '')}
                        className="btn-secondary"
                        style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }}
                        title="Remove photo (use initials)"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Editable Fields */}
                <div className="row g-2" style={{ flex: 1, minWidth: '250px' }}>
                  <div className="col-md-3">
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Name</label>
                    <input type="text" value={m.name} onChange={(e) => updateMemberField(idx, 'name', e.target.value)} className="form-control-custom" />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Role / Badge</label>
                    <input type="text" value={m.role} onChange={(e) => updateMemberField(idx, 'role', e.target.value)} className="form-control-custom" />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Designation</label>
                    <input type="text" value={m.designation} onChange={(e) => updateMemberField(idx, 'designation', e.target.value)} className="form-control-custom" />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label" style={{ fontSize: '0.7rem' }}>Institution</label>
                    <input type="text" value={m.institution} onChange={(e) => updateMemberField(idx, 'institution', e.target.value)} className="form-control-custom" />
                  </div>
                </div>

                {/* Reorder & Delete */}
                <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                  <button type="button" onClick={() => moveMember(idx, -1)} disabled={idx === 0} className="btn-secondary" style={{ padding: '0.4rem' }} title="Move up">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" onClick={() => moveMember(idx, 1)} disabled={idx === members.length - 1} className="btn-secondary" style={{ padding: '0.4rem' }} title="Move down">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" onClick={() => removeMember(idx)} className="btn-secondary" style={{ padding: '0.4rem', color: 'var(--red-600)' }} title="Remove member">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
