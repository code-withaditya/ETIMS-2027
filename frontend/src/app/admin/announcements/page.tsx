'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { api } from '@/services/apiClient';
import { Megaphone, Plus, Trash2, CheckCircle2, ArrowLeft } from 'lucide-react';

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  is_ticker: number;
  is_emergency: number;
}

export default function AdminAnnouncementsPage() {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Best Paper Award');
  const [showOnHomepage, setShowOnHomepage] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; announcements: AnnouncementItem[] }>('/announcements');
      if (Array.isArray(res?.announcements)) {
        setItems(res.announcements);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    setMessage(null);
    try {
      await api.post('/announcements', {
        title: title.trim(),
        content: content.trim(),
        category,
        isTicker: showOnHomepage,
        isEmergency: false,
      });
      setTitle('');
      setContent('');
      setShowOnHomepage(true);
      setMessage('Announcement published successfully.');
      await loadAnnouncements();
    } catch (err: any) {
      setMessage(err?.message || 'Failed to publish announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleHomepage = async (item: AnnouncementItem) => {
    const nextVal = item.is_ticker ? 0 : 1;
    setItems((prev) => prev.map((a) => (a.id === item.id ? { ...a, is_ticker: nextVal } : a)));
    try {
      await api.put(`/announcements/${item.id}`, { isTicker: Boolean(nextVal) });
    } catch {
      await loadAnnouncements();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      setItems((prev) => prev.filter((a) => a.id !== id));
    } catch {
      await loadAnnouncements();
    }
  };

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto', padding: '1.5rem 1rem 4rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div>
          <div className="badge-pill" style={{ marginBottom: '0.35rem' }}>Announcements Desk</div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--burgundy)', margin: 0 }}>
            Conference Announcements
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: '0.2rem 0 0 0' }}>
            Separate from Official Notices — ideal for Best Paper winners, keynote highlights, and special updates.
          </p>
        </div>
        <Link href="/admin/notice" className="btn-secondary" style={{ fontSize: '0.8125rem', textDecoration: 'none' }}>
          <ArrowLeft size={14} /> Manage Official Notices
        </Link>
      </div>

      {/* Create Form */}
      <form onSubmit={handleCreate} className="card-academic" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} style={{ color: 'var(--burgundy)' }} /> Publish New Announcement
        </h3>

        {message && (
          <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.65rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.825rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} /> {message}
          </div>
        )}

        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label" htmlFor="ann-title">Announcement Title *</label>
            <input
              id="ann-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Best Paper Award Winners Announced"
              className="form-control-custom"
            />
          </div>
          <div className="col-md-4">
            <label className="form-label" htmlFor="ann-cat">Category</label>
            <select
              id="ann-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-control-custom"
            >
              <option value="Best Paper Award">Best Paper Award</option>
              <option value="Keynote">Keynote</option>
              <option value="Schedule Update">Schedule Update</option>
              <option value="Important">Important</option>
              <option value="General">General</option>
            </select>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="ann-content">Full Details *</label>
            <textarea
              id="ann-content"
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full announcement details shown when visitors click the homepage preview..."
              className="form-control-custom"
              style={{ height: 'auto' }}
            />
          </div>
          <div className="col-12" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy-900)' }}>
              <input
                type="checkbox"
                checked={showOnHomepage}
                onChange={(e) => setShowOnHomepage(e.target.checked)}
                style={{ accentColor: 'var(--burgundy)', width: '16px', height: '16px' }}
              />
              Show on homepage preview bar
            </label>
            <button type="submit" disabled={saving} className="btn-primary">
              <Megaphone size={15} /> {saving ? 'Publishing...' : 'Publish Announcement'}
            </button>
          </div>
        </div>
      </form>

      {/* List */}
      <div className="card-academic" style={{ padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
          All Announcements ({items.length})
        </h3>
        {loading ? (
          <div style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>Loading announcements...</div>
        ) : items.length === 0 ? (
          <div style={{ fontSize: '0.875rem', color: 'var(--muted)', textAlign: 'center', padding: '1.5rem' }}>
            No announcements published yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <span className="badge-pill" style={{ margin: 0, fontSize: '0.68rem' }}>{item.category}</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color: item.is_ticker ? '#15803D' : 'var(--muted)' }}>
                      {item.is_ticker ? '• ON HOMEPAGE' : '• HIDDEN'}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{item.date}</span>
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.25rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.5 }}>{item.content}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(item.is_ticker)}
                      disabled={session?.role && !['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR'].includes(session.role)}
                      onChange={() => handleToggleHomepage(item)}
                      style={{ accentColor: 'var(--burgundy)', width: '15px', height: '15px' }}
                    />
                    Show on homepage
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.3rem 0.65rem',
                      backgroundColor: 'var(--red-50)',
                      color: 'var(--red-600)',
                      border: '1px solid #FECACA',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
