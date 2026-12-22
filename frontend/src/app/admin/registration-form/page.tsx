'use client';

import React, { useState, useEffect } from 'react';
import { CmsService } from '@/services/cms.service';
import {
  DEFAULT_REGISTRATION_FORM_CONFIG,
  FormFieldConfig,
  FormFieldType,
  FormSectionKey,
  mergeRegistrationFormConfig,
  RegistrationFormConfig,
} from '@/data/registrationFormData';
import {
  Save, RotateCcw, Plus, Trash2, CheckCircle2, Utensils, Home,
  QrCode, Sliders, FileText
} from 'lucide-react';

export default function AdminRegistrationFormPage() {
  const [config, setConfig] = useState<RegistrationFormConfig>(DEFAULT_REGISTRATION_FORM_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'texts' | 'fields' | 'hostel_meal'>('hostel_meal');

  // New custom field builder
  const [newSection, setNewSection] = useState<FormSectionKey>('personal');
  const [newLabel, setNewLabel] = useState('');
  const [newPlaceholder, setNewPlaceholder] = useState('');
  const [newType, setNewType] = useState<FormFieldType>('text');
  const [newOptions, setNewOptions] = useState('');
  const [newRequired, setNewRequired] = useState(false);

  // Food menu item adder
  const [newMenuOption, setNewMenuOption] = useState('');
  const [newMealSlot, setNewMealSlot] = useState('');

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 4500);
  };

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.registration_form_config) {
          setConfig(mergeRegistrationFormConfig(settings.registration_form_config));
        }
      })
      .catch((err: any) => showToast('error', err?.message || 'Failed to load form config from DB.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await CmsService.saveSetting('registration_form_config', config);
      showToast('success', 'Registration Form, Hostel & Meal QR settings saved to PostgreSQL!');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save configuration.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Reset registration form labels, options, and Meal/Hostel config to defaults?')) return;
    setConfig(DEFAULT_REGISTRATION_FORM_CONFIG);
    setSaving(true);
    try {
      await CmsService.saveSetting('registration_form_config', DEFAULT_REGISTRATION_FORM_CONFIG);
      showToast('success', 'Reset to default configuration.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to reset configuration.');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (id: string, patch: Partial<FormFieldConfig>) => {
    setConfig((prev) => ({
      ...prev,
      fields: prev.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const handleAddCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const id = `custom_${newSection}_${Date.now().toString(36)}`;
    const parsedOptions =
      newType === 'select'
        ? newOptions.split(',').map((s) => s.trim()).filter(Boolean)
        : undefined;

    const field: FormFieldConfig = {
      id,
      section: newSection,
      label: newLabel.trim(),
      placeholder: newPlaceholder.trim(),
      type: newType,
      visible: true,
      required: newRequired,
      options: parsedOptions,
      isCustom: true,
    };
    setConfig((prev) => ({ ...prev, fields: [...prev.fields, field] }));
    setNewLabel('');
    setNewPlaceholder('');
    setNewOptions('');
    setNewRequired(false);
    showToast('success', `Added field "${field.label}". Click "Save All Changes to DB" to publish.`);
  };

  return (
    <div style={{ maxWidth: '1120px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="badge-pill badge-purple" style={{ marginBottom: '0.4rem' }}>Dynamic Registration CMS</span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Participant Registration Form, Hostel &amp; Meal QR Control
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
            Edit any sentence, category description, field optional/required rules, Hostel availability, Food Menu Yes/No options, and turn the Meal QR Scanner ON or OFF.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={handleReset} disabled={saving} className="btn-secondary" style={{ fontSize: '0.82rem' }}>
            <RotateCcw size={14} />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="btn-primary"
            style={{ fontSize: '0.85rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
          >
            <Save size={15} />
            <span>{saving ? 'Saving…' : 'Save All Changes to DB'}</span>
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

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button type="button" onClick={() => setActiveTab('hostel_meal')} className={activeTab === 'hostel_meal' ? 'btn-primary' : 'btn-secondary'} style={{ fontSize: '0.82rem' }}>
          <Utensils size={14} /> <span>1. Hostel Accommodation, Food Menu &amp; Meal QR</span>
        </button>
        <button type="button" onClick={() => setActiveTab('fields')} className={activeTab === 'fields' ? 'btn-primary' : 'btn-secondary'} style={{ fontSize: '0.82rem' }}>
          <Sliders size={14} /> <span>2. Form Fields (Optional / Required / Add New)</span>
        </button>
        <button type="button" onClick={() => setActiveTab('texts')} className={activeTab === 'texts' ? 'btn-primary' : 'btn-secondary'} style={{ fontSize: '0.82rem' }}>
          <FileText size={14} /> <span>3. Categories, Headings &amp; Sentences</span>
        </button>
      </div>

      {/* TAB 1: Hostel + Food Menu + Meal QR */}
      {activeTab === 'hostel_meal' && (
        <div className="row g-4">
          {/* Hostel Accommodation Control */}
          <div className="col-lg-6">
            <div className="card-academic" style={{ padding: '1.5rem', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <Home size={20} style={{ color: 'var(--blue-600)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Hostel Accommodation Control
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem', borderRadius: '10px', backgroundColor: config.hostel.available ? 'var(--green-50)' : 'var(--red-50)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={config.hostel.available}
                    onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, available: e.target.checked } }))}
                  />
                  <span>
                    {config.hostel.available
                      ? 'Hostel Accommodation is AVAILABLE (participants can request subject to availability)'
                      : 'Hostel Accommodation is NOT AVAILABLE (participants arrange own stay)'}
                  </span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={config.hostel.visible}
                    onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, visible: e.target.checked } }))}
                  />
                  <span>Show Hostel Accommodation field on Registration page</span>
                </label>

                <div>
                  <label className="form-label">Question Label</label>
                  <input type="text" value={config.hostel.label} onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, label: e.target.value } }))} className="form-control-custom" />
                </div>

                <div>
                  <label className="form-label">Short Note When Available (concise line)</label>
                  <input type="text" value={config.hostel.shortNoteAvailable} onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, shortNoteAvailable: e.target.value } }))} className="form-control-custom" />
                </div>

                <div>
                  <label className="form-label">Short Note When Not Available (concise line)</label>
                  <input type="text" value={config.hostel.shortNoteUnavailable} onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, shortNoteUnavailable: e.target.value } }))} className="form-control-custom" />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label">Yes Option Text</label>
                    <input type="text" value={config.hostel.yesLabel} onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, yesLabel: e.target.value } }))} className="form-control-custom" />
                  </div>
                  <div className="col-6">
                    <label className="form-label">No Option Text</label>
                    <input type="text" value={config.hostel.noLabel} onChange={(e) => setConfig((prev) => ({ ...prev, hostel: { ...prev.hostel, noLabel: e.target.value } }))} className="form-control-custom" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Meal Preference (Yes/No + Food Menu + Meal QR Toggle) */}
          <div className="col-lg-6">
            <div className="card-academic" style={{ padding: '1.5rem', height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
                <Utensils size={20} style={{ color: 'var(--burgundy)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Meal Preference (Yes/No) &amp; Meal QR Scanner
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Master Meal QR Switch decided by teachers */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.85rem', borderRadius: '10px', backgroundColor: config.meal.mealQrEnabled ? 'var(--green-50)' : 'var(--amber-50)', border: '1px solid var(--border)', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={config.meal.mealQrEnabled}
                    onChange={(e) => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, mealQrEnabled: e.target.checked } }))}
                  />
                  <QrCode size={18} />
                  <span>
                    {config.meal.mealQrEnabled
                      ? 'Meal QR System is ON — Meal QR generated on Participant Portal & scannable by Admin/Volunteers'
                      : 'Meal QR System is OFF — Meal Yes/No & Food Menu still collected, QR pass disabled until teachers enable'}
                  </span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={config.meal.askMealNeeded}
                    onChange={(e) => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, askMealNeeded: e.target.checked } }))}
                  />
                  <span>Always ask Yes/No ("Do you require conference meals?") to prevent food wastage</span>
                </label>

                <div>
                  <label className="form-label">Meal Yes/No Question</label>
                  <input type="text" value={config.meal.mealNeededLabel} onChange={(e) => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, mealNeededLabel: e.target.value } }))} className="form-control-custom" />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label">Yes Option</label>
                    <input type="text" value={config.meal.yesLabel} onChange={(e) => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, yesLabel: e.target.value } }))} className="form-control-custom" />
                  </div>
                  <div className="col-6">
                    <label className="form-label">No Option</label>
                    <input type="text" value={config.meal.noLabel} onChange={(e) => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, noLabel: e.target.value } }))} className="form-control-custom" />
                  </div>
                </div>

                <div>
                  <label className="form-label">Food Menu / Conference Menu Note</label>
                  <input type="text" value={config.meal.foodMenuNote} onChange={(e) => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, foodMenuNote: e.target.value } }))} className="form-control-custom" />
                </div>

                {/* Menu Options */}
                <div>
                  <label className="form-label">Food Menu Options</label>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    {config.meal.menuOptions.map((opt, idx) => (
                      <span key={idx} className="badge-pill badge-blue" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', margin: 0 }}>
                        {opt}
                        <button
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, menuOptions: prev.meal.menuOptions.filter((_, i) => i !== idx) } }))}
                          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 800, padding: 0 }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="text" value={newMenuOption} onChange={(e) => setNewMenuOption(e.target.value)} placeholder="Add food option (e.g. Vegan)..." className="form-control-custom" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newMenuOption.trim()) return;
                        setConfig((prev) => ({ ...prev, meal: { ...prev.meal, menuOptions: [...prev.meal.menuOptions, newMenuOption.trim()] } }));
                        setNewMenuOption('');
                      }}
                      className="btn-secondary"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Meal QR Slots */}
                <div>
                  <label className="form-label">Meal QR Scan Slots (when Meal QR is ON)</label>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    {config.meal.mealSlots.map((slot, idx) => (
                      <span key={idx} className="badge-pill badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', margin: 0 }}>
                        {slot}
                        <button
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, meal: { ...prev.meal, mealSlots: prev.meal.mealSlots.filter((_, i) => i !== idx) } }))}
                          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontWeight: 800, padding: 0 }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <input type="text" value={newMealSlot} onChange={(e) => setNewMealSlot(e.target.value)} placeholder="Add slot (e.g. Gala Dinner)..." className="form-control-custom" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newMealSlot.trim()) return;
                        setConfig((prev) => ({ ...prev, meal: { ...prev.meal, mealSlots: [...prev.meal.mealSlots, newMealSlot.trim()] } }));
                        setNewMealSlot('');
                      }}
                      className="btn-secondary"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Form Fields (Make anything optional/required/hidden + edit options + add custom fields) */}
      {activeTab === 'fields' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Add New Field Card */}
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
              Add New Option / Custom Field to Registration Form
            </h3>
            <form onSubmit={handleAddCustomField} className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Section / Category</label>
                <select value={newSection} onChange={(e) => setNewSection(e.target.value as FormSectionKey)} className="form-control-custom">
                  <option value="personal">1. Personal &amp; Contact</option>
                  <option value="institution">2. Institutional Affiliation</option>
                  <option value="student">3a. Student Category</option>
                  <option value="teacher">3b. Teacher / Faculty Category</option>
                  <option value="industry">3c. Industry / Other Category</option>
                  <option value="logistics">4. Logistics &amp; Preferences</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Field Label *</label>
                <input type="text" required value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="e.g. T-Shirt Size / ORCID ID" className="form-control-custom" />
              </div>
              <div className="col-md-2">
                <label className="form-label">Input Type</label>
                <select value={newType} onChange={(e) => setNewType(e.target.value as FormFieldType)} className="form-control-custom">
                  <option value="text">Text Box</option>
                  <option value="select">Dropdown Options</option>
                  <option value="textarea">Long Text</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label">{newType === 'select' ? 'Dropdown Options (comma-separated)' : 'Placeholder Text'}</label>
                {newType === 'select' ? (
                  <input type="text" value={newOptions} onChange={(e) => setNewOptions(e.target.value)} placeholder="e.g. S, M, L, XL" className="form-control-custom" />
                ) : (
                  <input type="text" value={newPlaceholder} onChange={(e) => setNewPlaceholder(e.target.value)} placeholder="Optional hint..." className="form-control-custom" />
                )}
              </div>
              <div className="col-12" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 600 }}>
                  <input type="checkbox" checked={newRequired} onChange={(e) => setNewRequired(e.target.checked)} />
                  <span>Mark this field Required (leave unchecked for Optional)</span>
                </label>
                <button type="submit" className="btn-primary" style={{ fontSize: '0.82rem' }}>
                  <Plus size={15} /> <span>Add Field</span>
                </button>
              </div>
            </form>
          </div>

          {/* Existing Fields List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {config.fields.map((field) => (
              <div key={field.id} className="card-academic" style={{ padding: '1rem 1.25rem' }}>
                <div className="row g-2 align-items-center">
                  <div className="col-md-2">
                    <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.68rem', textTransform: 'uppercase' }}>{field.section}</span>
                  </div>
                  <div className="col-md-4">
                    <input type="text" value={field.label} onChange={(e) => updateField(field.id, { label: e.target.value })} className="form-control-custom" placeholder="Field Label" />
                  </div>
                  <div className="col-md-3">
                    {field.type === 'select' ? (
                      <input
                        type="text"
                        value={(field.options || []).join(', ')}
                        onChange={(e) => updateField(field.id, { options: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })}
                        className="form-control-custom"
                        placeholder="Comma-separated options"
                      />
                    ) : (
                      <input
                        type="text"
                        value={field.placeholder}
                        onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                        className="form-control-custom"
                        placeholder="Placeholder"
                      />
                    )}
                  </div>
                  <div className="col-md-3" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}>
                      <input type="checkbox" checked={field.visible} onChange={(e) => updateField(field.id, { visible: e.target.checked })} />
                      <span>Show</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', fontWeight: 700, color: field.required ? 'var(--red-600)' : 'var(--green-700)', cursor: 'pointer' }}>
                      <input type="checkbox" checked={field.required} onChange={(e) => updateField(field.id, { required: e.target.checked })} />
                      <span>{field.required ? 'Required' : 'Optional'}</span>
                    </label>
                    {field.isCustom && (
                      <button
                        type="button"
                        onClick={() => setConfig((prev) => ({ ...prev, fields: prev.fields.filter((f) => f.id !== field.id) }))}
                        className="btn-secondary"
                        style={{ padding: '0.3rem', color: 'var(--red-600)' }}
                        title="Remove custom field"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Categories & Page Sentences */}
      {activeTab === 'texts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
              Three Participant Categories (Editable Titles &amp; Descriptions)
            </h3>
            <div className="row g-3">
              {config.categories.map((cat, idx) => (
                <div key={cat.id} className="col-md-4">
                  <div style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem', backgroundColor: 'var(--surface-alt)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ textTransform: 'uppercase', fontSize: '0.75rem', color: 'var(--burgundy)' }}>{cat.id}</strong>
                      <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <input
                          type="checkbox"
                          checked={cat.enabled}
                          onChange={(e) => {
                            const next = [...config.categories];
                            next[idx] = { ...cat, enabled: e.target.checked };
                            setConfig((prev) => ({ ...prev, categories: next }));
                          }}
                        />
                        Enabled
                      </label>
                    </div>
                    <input
                      type="text"
                      value={cat.label}
                      onChange={(e) => {
                        const next = [...config.categories];
                        next[idx] = { ...cat, label: e.target.value };
                        setConfig((prev) => ({ ...prev, categories: next }));
                      }}
                      className="form-control-custom"
                    />
                    <textarea
                      rows={2}
                      value={cat.description}
                      onChange={(e) => {
                        const next = [...config.categories];
                        next[idx] = { ...cat, description: e.target.value };
                        setConfig((prev) => ({ ...prev, categories: next }));
                      }}
                      className="form-control-custom"
                    />
                    <input
                      type="text"
                      value={cat.sectionHeading}
                      onChange={(e) => {
                        const next = [...config.categories];
                        next[idx] = { ...cat, sectionHeading: e.target.value };
                        setConfig((prev) => ({ ...prev, categories: next }));
                      }}
                      className="form-control-custom"
                      placeholder="Section 3 heading"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
              Page Headings, Sentences &amp; Consent Text
            </h3>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Step 1 Heading</label>
                <input type="text" value={config.step1Title} onChange={(e) => setConfig((p) => ({ ...p, step1Title: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-md-6">
                <label className="form-label">Step 1 Subtitle</label>
                <input type="text" value={config.step1Subtitle} onChange={(e) => setConfig((p) => ({ ...p, step1Subtitle: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-md-6">
                <label className="form-label">Step 2 Profile Form Heading</label>
                <input type="text" value={config.step2Title} onChange={(e) => setConfig((p) => ({ ...p, step2Title: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-md-6">
                <label className="form-label">Step 3 Review Heading</label>
                <input type="text" value={config.step3Title} onChange={(e) => setConfig((p) => ({ ...p, step3Title: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Section 1 Heading</label>
                <input type="text" value={config.personalSectionTitle} onChange={(e) => setConfig((p) => ({ ...p, personalSectionTitle: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Section 2 Heading</label>
                <input type="text" value={config.institutionSectionTitle} onChange={(e) => setConfig((p) => ({ ...p, institutionSectionTitle: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Section 4 Logistics Heading</label>
                <input type="text" value={config.logisticsSectionTitle} onChange={(e) => setConfig((p) => ({ ...p, logisticsSectionTitle: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-12">
                <label className="form-label">Privacy Consent Sentence</label>
                <textarea rows={2} value={config.consentPrivacyText} onChange={(e) => setConfig((p) => ({ ...p, consentPrivacyText: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-12">
                <label className="form-label">Milestone Updates Consent Sentence</label>
                <textarea rows={2} value={config.consentUpdatesText} onChange={(e) => setConfig((p) => ({ ...p, consentUpdatesText: e.target.value }))} className="form-control-custom" />
              </div>
              <div className="col-12">
                <label className="form-label">Accuracy Declaration Sentence</label>
                <textarea rows={2} value={config.consentAccurateText} onChange={(e) => setConfig((p) => ({ ...p, consentAccurateText: e.target.value }))} className="form-control-custom" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
