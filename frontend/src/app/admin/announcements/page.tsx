'use client';

import React, { useState, useEffect } from 'react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import { AuthService } from '@/services/auth.service';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { Announcement } from '@/types';
import { Bell, Plus, Edit2, Trash2, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';

export default function AdminAnnouncementsPage() {
  const { session } = useAdminAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [content, setContent] = useState('');
  const [isTicker, setIsTicker] = useState(true);
  const [isEmergency, setIsEmergency] = useState(false);

  const loadAnnouncements = () => {
    const list = StorageService.get<Announcement[]>(STORE_KEYS.ANNOUNCEMENTS, BROCHURE_DATA.announcementsDefault);
    setAnnouncements(list);
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const list = [...announcements];

    if (editingId) {
      const idx = list.findIndex(a => a.id === editingId);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          title: title.trim(),
          category,
          content: content.trim(),
          isTicker,
          isEmergency
        };
        AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Staff', 'ANNOUNCEMENT_UPDATED', `Updated notice: ${title.trim()}`, editingId);
      }
    } else {
      const newAnn: Announcement = {
        id: `ann-${Date.now()}`,
        title: title.trim(),
        category,
        date: new Date().toISOString().split('T')[0],
        content: content.trim(),
        isTicker,
        isEmergency
      };
      list.unshift(newAnn);
      AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Staff', 'ANNOUNCEMENT_CREATED', `Published new notice: ${title.trim()}`, newAnn.id);
    }

    StorageService.set(STORE_KEYS.ANNOUNCEMENTS, list);
    setAnnouncements(list);
    resetForm();
  };

  const handleEdit = (ann: Announcement) => {
    setEditingId(ann.id);
    setTitle(ann.title);
    setCategory(ann.category);
    setContent(ann.content);
    setIsTicker(ann.isTicker);
    setIsEmergency(ann.isEmergency);
    setIsEditing(true);
  };

  const handleDelete = (id: string, annTitle: string) => {
    if (confirm(`Are you sure you want to remove announcement: "${annTitle}"?`)) {
      const updated = announcements.filter(a => a.id !== id);
      StorageService.set(STORE_KEYS.ANNOUNCEMENTS, updated);
      setAnnouncements(updated);
      AuthService.logAudit(session?.role || 'SUPER_ADMIN', session?.name || 'Staff', 'ANNOUNCEMENT_DELETED', `Deleted notice: ${annTitle}`, id);
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setTitle('');
    setCategory('General');
    setContent('');
    setIsTicker(true);
    setIsEmergency(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Announcements & Public Ticker Manager
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Changes immediately update the public top notice ticker and announcement boards
          </span>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="btn-primary"
            style={{ padding: '0.45rem 1.25rem', fontSize: '0.8125rem' }}
          >
            <Plus size={16} />
            <span>Create Announcement</span>
          </button>
        )}
      </div>

      {/* Editing Form */}
      {isEditing && (
        <div className="card-academic mb-4" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1.25rem' }}>
            {editingId ? 'Edit Announcement' : 'Publish New Conference Announcement'}
          </h3>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label">Notice Headline <span style={{ color: 'var(--red-600)' }}>*</span></label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Call for Papers opens January 2027 (Tentative)"
                  className="form-control-custom"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">Notice Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="form-control-custom"
                >
                  <option value="Milestone">Milestone</option>
                  <option value="Venue">Venue</option>
                  <option value="Submissions">Submissions</option>
                  <option value="Registration">Registration</option>
                  <option value="Schedule">Schedule</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Full Announcement Body <span style={{ color: 'var(--red-600)' }}>*</span></label>
                <textarea
                  rows={3}
                  required
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Detailed notification details for public view..."
                  className="form-control-custom"
                  style={{ height: 'auto' }}
                />
              </div>

              <div className="col-md-6">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                  <input
                    type="checkbox"
                    checked={isTicker}
                    onChange={e => setIsTicker(e.target.checked)}
                    style={{ accentColor: 'var(--blue-600)' }}
                  />
                  <span style={{ fontWeight: 600 }}>Show in Top Marquee Notice Ticker</span>
                </label>
              </div>

              <div className="col-md-6">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                  <input
                    type="checkbox"
                    checked={isEmergency}
                    onChange={e => setIsEmergency(e.target.checked)}
                    style={{ accentColor: 'var(--red-600)' }}
                  />
                  <span style={{ fontWeight: 600, color: 'var(--red-600)' }}>Mark as Important / Urgent Banner</span>
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn-primary"
              >
                {editingId ? 'Update Notice' : 'Publish Notice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {announcements.map(ann => (
          <div
            key={ann.id}
            className="card-academic"
            style={{
              padding: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '1rem',
              borderLeft: ann.isEmergency ? '4px solid var(--red-600)' : '4px solid var(--blue-600)'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <span className="badge-pill" style={{ margin: 0, fontSize: '0.6875rem' }}>
                  {ann.category}
                </span>
                {ann.isTicker && (
                  <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.65rem' }}>
                    Ticker Active
                  </span>
                )}
                {ann.isEmergency && (
                  <span className="badge-pill" style={{ margin: 0, fontSize: '0.65rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>
                    Urgent
                  </span>
                )}
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>• {ann.date}</span>
              </div>

              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.25rem 0' }}>
                {ann.title}
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0 }}>
                {ann.content}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => handleEdit(ann)}
                className="btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
              >
                <Edit2 size={13} />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => handleDelete(ann.id, ann.title)}
                className="btn-secondary"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', color: 'var(--red-600)' }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
