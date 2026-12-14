'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { AiKnowledgeService, CustomKnowledgeEntry, AiService } from '@/services/ai.service';
import { Bot, Plus, Trash2, Edit2, ShieldCheck, Search, CheckCircle2, ChevronDown, ChevronUp, Lock, Unlock, Upload, FileText } from 'lucide-react';

export default function AdminAiKnowledgePage() {
  const { session } = useAdminAuth();
  const [entries, setEntries] = useState<CustomKnowledgeEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [aiEnabled, setAiEnabled] = useState(true);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CustomKnowledgeEntry['category']>('FAQs');
  const [content, setContent] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setEntries(AiKnowledgeService.getCustomEntries());
    setAiEnabled(AiService.isAiEnabled());
  }, []);

  const handleToggleAiGlobal = (enabled: boolean) => {
    AiService.setAiEnabled(enabled);
    setAiEnabled(enabled);
    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Super Admin',
      'UPDATE_AI_ASSISTANT_STATUS',
      `AI Assistant Master Status: ${enabled ? 'ON' : 'OFF'}`
    );
  };

  const handleAddFileRecord = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const fileText = uploadEvent.target?.result as string;
      if (fileText) {
        const recordTitle = title.trim() || `Document: ${file.name}`;
        AiKnowledgeService.addEntry({
          title: recordTitle,
          category,
          content: fileText.substring(0, 8000),
          isActive,
          updatedBy: session?.name || 'Staff Admin'
        }, session?.name || 'Staff Admin');

        setTitle('');
        setContent('');
        setIsActive(true);
        setEntries(AiKnowledgeService.getCustomEntries());
        setSuccessMsg(`Successfully uploaded "${file.name}" and added to Stored Knowledge Records!`);
        setTimeout(() => setSuccessMsg(null), 4000);
        AuthService.logAudit(
          session?.role || 'SUPER_ADMIN',
          session?.name || 'Admin',
          'UPLOAD_AI_DOCUMENT',
          `Uploaded file for RAG indexing: ${file.name}`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const actor = session?.name || 'Staff Admin';

    if (editingId) {
      AiKnowledgeService.updateEntry(editingId, {
        title: title.trim(),
        category,
        content: content.trim(),
        isActive
      }, session?.name || 'Staff Admin');
      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Admin',
        'UPDATE_AI_KNOWLEDGE',
        `Updated knowledge record: ${title.trim()}`
      );
      setEditingId(null);
    } else {
      AiKnowledgeService.addEntry({
        title: title.trim(),
        category,
        content: content.trim(),
        isActive,
        updatedBy: session?.name || 'Staff Admin'
      }, session?.name || 'Staff Admin');
      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Admin',
        'ADD_AI_KNOWLEDGE',
        `Added custom knowledge record: ${title.trim()}`
      );
    }

    setTitle('');
    setContent('');
    setIsActive(true);
    setEntries(AiKnowledgeService.getCustomEntries());
    setSuccessMsg('Knowledge record saved successfully!');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleEdit = (entry: CustomKnowledgeEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setCategory(entry.category);
    setContent(entry.content);
    setIsActive(entry.isActive);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggle = (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (!entry) return;
    const actor = session?.name || 'Staff Admin';
    AiKnowledgeService.updateEntry(id, { isActive: !entry.isActive }, actor);
    setEntries(AiKnowledgeService.getCustomEntries());
    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      actor,
      'TOGGLE_AI_KNOWLEDGE',
      `Toggled knowledge record status (${!entry.isActive ? 'Active' : 'Disabled'}): ${entry.title}`
    );
  };

  const handleDelete = (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (confirm(`Are you sure you want to delete knowledge record "${entry?.title || id}"?`)) {
      const actor = session?.name || 'Staff Admin';
      AiKnowledgeService.removeEntry(id);
      setEntries(AiKnowledgeService.getCustomEntries());
      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        actor,
        'DELETE_AI_KNOWLEDGE',
        `Deleted knowledge record: ${entry?.title || id}`
      );
    }
  };

  const filteredEntries = entries.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '980px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge-pill badge-purple" style={{ marginBottom: '0.5rem' }}>AI Training & Records</span>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          AI Knowledge Base & Assistant Manager
        </h2>
        <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
          Inspect, edit, toggle, and remove all stored brochure chunks and custom knowledge records powering the chatbot.
        </span>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* AI Assistant Master Toggle Card */}
      <div className="card-academic mb-4" style={{ padding: '1.75rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="icon-tile" style={{ backgroundColor: aiEnabled ? 'var(--green-50)' : 'var(--red-50)', color: aiEnabled ? 'var(--green-600)' : 'var(--red-600)' }}>
              {aiEnabled ? <Unlock size={20} /> : <Lock size={20} />}
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                AI Assistant Live Status: {aiEnabled ? 'ON (Active across site)' : 'OFF (Hidden across site)'}
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                Master toggle to show or hide the floating ETIMS 2027 AI Assistant widget on all public pages
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => handleToggleAiGlobal(true)}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 750,
                fontSize: '0.8125rem',
                border: aiEnabled ? '2px solid var(--green-600)' : '1px solid var(--border)',
                backgroundColor: aiEnabled ? 'var(--green-50)' : 'var(--surface)',
                color: aiEnabled ? 'var(--green-800)' : 'var(--muted)',
                cursor: 'pointer'
              }}
            >
              🟢 AI ON
            </button>
            <button
              type="button"
              onClick={() => handleToggleAiGlobal(false)}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 750,
                fontSize: '0.8125rem',
                border: !aiEnabled ? '2px solid var(--red-600)' : '1px solid var(--border)',
                backgroundColor: !aiEnabled ? 'var(--red-50)' : 'var(--surface)',
                color: !aiEnabled ? 'var(--red-800)' : 'var(--muted)',
                cursor: 'pointer'
              }}
            >
              🔴 AI OFF
            </button>
          </div>
        </div>
      </div>

      {/* Upload PDF / Files Card */}
      <div className="card-academic mb-4" style={{ padding: '1.75rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="icon-tile" style={{ backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)' }}>
              <Upload size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Upload ETIMS 2027 PDF / Files for RAG Indexing
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                Upload PDF, TXT, MD, CSV, or JSON documents to augment the Gemini AI Knowledge Base instantly
              </span>
            </div>
          </div>

          <div>
            <label className="btn-primary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', fontSize: '0.8125rem' }}>
              <FileText size={16} /> Choose Document (.pdf, .txt, .md)
              <input
                type="file"
                accept=".pdf,.txt,.md,.csv,.json"
                onChange={handleAddFileRecord}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Add / Edit Form */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            {editingId ? 'Edit Knowledge Record' : 'Add New Knowledge Record or Upload Document'}
          </h3>

          {!editingId && (
            <label className="btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', padding: '0.45rem 1rem' }}>
              <Upload size={15} /> Upload File / Document (.pdf, .txt, .md)
              <input
                type="file"
                accept=".pdf,.txt,.md,.csv,.json"
                onChange={handleAddFileRecord}
                style={{ display: 'none' }}
              />
            </label>
          )}
        </div>

        <form onSubmit={handleSaveEntry}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label className="form-label" htmlFor="knowledge-title">Record Title / Heading *</label>
              <input
                id="knowledge-title"
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Special Guidelines for International Authors"
                className="form-control-custom"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="knowledge-category">Category / Topic *</label>
              <select
                id="knowledge-category"
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="form-control-custom"
              >
                <option value="Dates">Dates & Deadlines</option>
                <option value="Fees">Fees & Payments</option>
                <option value="Venue">Venue & Travel</option>
                <option value="Tracks">Technical Tracks</option>
                <option value="Rules">Rules & Guidelines</option>
                <option value="FAQs">FAQs</option>
                <option value="Custom Notes">Custom Notes</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" htmlFor="knowledge-content">Full Multi-Line Content / Details *</label>
            <textarea
              id="knowledge-content"
              rows={4}
              required
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Provide thorough details, bullet points, and context..."
              className="form-control-custom"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={e => setIsActive(e.target.checked)}
              />
              Active & Enabled for Chatbot Retrieval
            </label>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setContent('');
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              )}
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Knowledge Record' : 'Save Knowledge Record'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Stored Knowledge Records Table / List */}
      <div className="card-academic" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              All Stored Knowledge Records ({filteredEntries.length})
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Inspect, edit, toggle status, or remove any record below
            </span>
          </div>

          <div style={{ position: 'relative', width: '260px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search records..."
              className="form-control-custom"
              style={{ paddingLeft: '2.25rem', fontSize: '0.8125rem' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredEntries.map(ent => {
            const isExpanded = expandedId === ent.id;
            const isBrochure = ent.source === 'Brochure';

            return (
              <div key={ent.id} style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span className="badge-pill badge-blue" style={{ margin: 0, fontSize: '0.7rem' }}>{ent.category}</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.1rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: ent.source === 'Brochure' ? 'var(--purple-50)' : 'var(--blue-50)', color: ent.source === 'Brochure' ? 'var(--purple-600)' : 'var(--blue-700)' }}>
                        {ent.source}
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.1rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: ent.isActive ? 'var(--green-50)' : 'var(--surface)', color: ent.isActive ? 'var(--green-700)' : 'var(--muted)' }}>
                        {ent.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.35rem 0' }}>
                      {ent.title}
                    </h4>

                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      Updated by <strong>{ent.updatedBy || 'System'}</strong> on {new Date(ent.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : ent.id)}
                      className="btn-secondary"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggle(ent.id)}
                      className="btn-secondary"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                    >
                      {ent.isActive ? 'Disable' : 'Enable'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(ent)}
                      className="btn-secondary"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                    >
                      <Edit2 size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(ent.id)}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', backgroundColor: 'var(--surface)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
                      Full Content / Details
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text)', margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                      {ent.content}
                    </p>
                  </div>
                )}
              </div>
            );
          })}

          {filteredEntries.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
              No knowledge records found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
