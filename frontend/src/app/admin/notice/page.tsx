'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { NoticeService, LandingNotice } from '@/components/home/NoticeBanner';
import { BellRing, FileText, CheckCircle2, Upload, Trash2, Eye } from 'lucide-react';

export default function AdminNoticePage() {
  const { session } = useAdminAuth();

  const [isEnabled, setIsEnabled] = useState(true);
  const [contentType, setContentType] = useState<'text' | 'pdf'>('text');
  const [title, setTitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [pdfDataUrl, setPdfDataUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [caption, setCaption] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    const current = NoticeService.get();
    if (current) {
      setIsEnabled(current.isEnabled);
      setContentType(current.contentType);
      setTitle(current.title || '');
      setBodyText(current.bodyText || '');
      setPdfDataUrl(current.pdfDataUrl || '');
      setPdfFileName(current.pdfFileName || '');
      setCaption(current.caption || '');
    }
  }, []);

  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();

    if (contentType === 'pdf' && !pdfDataUrl) {
      alert('Please upload a valid PDF document attachment.');
      return;
    }

    const updated: LandingNotice = {
      isEnabled,
      contentType,
      title: title.trim(),
      bodyText: bodyText.trim(),
      pdfDataUrl: contentType === 'pdf' ? pdfDataUrl : undefined,
      pdfFileName: contentType === 'pdf' ? pdfFileName : undefined,
      caption: contentType === 'pdf' ? caption.trim() : undefined,
      updatedAt: new Date().toISOString()
    };

    NoticeService.save(updated);
    setSavedSuccess(true);

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Admin',
      'UPDATE_LANDING_NOTICE',
      `Updated landing page notice. Status: ${isEnabled ? 'ON' : 'OFF'}, Type: ${contentType}`
    );

    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleClearNotice = () => {
    if (confirm('Are you sure you want to clear and disable the landing page notice?')) {
      const empty: LandingNotice = {
        isEnabled: false,
        contentType: 'text',
        title: '',
        bodyText: '',
        updatedAt: new Date().toISOString()
      };
      NoticeService.save(empty);
      setIsEnabled(false);
      setTitle('');
      setBodyText('');
      setPdfDataUrl('');
      setPdfFileName('');
      setCaption('');
      setSavedSuccess(true);

      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Admin',
        'CLEAR_LANDING_NOTICE',
        'Cleared and disabled landing page notice.'
      );

      setTimeout(() => setSavedSuccess(false), 3000);
    }
  };

  return (
    <div style={{ maxWidth: '780px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge-pill badge-blue" style={{ marginBottom: '0.5rem' }}>CMS Banner Manager</span>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          Landing Page Notice Manager
        </h2>
        <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
          Create, toggle On/Off, and broadcast urgent text or PDF announcements directly to the public home page banner.
        </span>
      </div>

      {savedSuccess && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> Notice configuration saved and published successfully!
        </div>
      )}

      <div className="card-academic" style={{ padding: '2rem' }}>
        <form onSubmit={handleSaveNotice}>
          {/* On / Off Toggle */}
          <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.95rem' }}>
                Notice Banner Live Status
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                {isEnabled ? '🟢 Currently visible on the public landing page banner.' : '🔴 Currently turned off / hidden from visitors.'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEnabled(!isEnabled)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: 'var(--radius-pill)',
                fontWeight: 800,
                fontSize: '0.8125rem',
                border: isEnabled ? '2px solid var(--green-600)' : '2px solid var(--border-strong)',
                backgroundColor: isEnabled ? 'var(--green-600)' : 'var(--surface)',
                color: isEnabled ? '#FFFFFF' : 'var(--muted)',
                cursor: 'pointer'
              }}
            >
              {isEnabled ? 'NOTICE ON' : 'NOTICE OFF'}
            </button>
          </div>

          {/* Notice Content Mode Selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Notice Content Format</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => setContentType('text')}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 750,
                  fontSize: '0.875rem',
                  border: contentType === 'text' ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                  backgroundColor: contentType === 'text' ? 'var(--blue-50)' : 'var(--surface)',
                  color: contentType === 'text' ? 'var(--blue-800)' : 'var(--muted)',
                  cursor: 'pointer'
                }}
              >
                📝 Text Only Announcement
              </button>
              <button
                type="button"
                onClick={() => setContentType('pdf')}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 750,
                  fontSize: '0.875rem',
                  border: contentType === 'pdf' ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                  backgroundColor: contentType === 'pdf' ? 'var(--blue-50)' : 'var(--surface)',
                  color: contentType === 'pdf' ? 'var(--blue-800)' : 'var(--muted)',
                  cursor: 'pointer'
                }}
              >
                📄 PDF Document Attachment
              </button>
            </div>
          </div>

          {/* Common Title */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" htmlFor="notice-title">Notice Title / Heading (Optional)</label>
            <input
              id="notice-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. 📢 Official Conference Notification & Guidelines"
              className="form-control-custom"
            />
          </div>

          {/* Mode A: Text Only */}
          {contentType === 'text' && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="notice-body">Notice Body Text *</label>
              <textarea
                id="notice-body"
                rows={4}
                required
                value={bodyText}
                onChange={e => setBodyText(e.target.value)}
                placeholder="Enter urgent announcement or important delegate guidelines..."
                className="form-control-custom"
                style={{ resize: 'vertical' }}
              />
            </div>
          )}

          {/* Mode B: PDF Attachment */}
          {contentType === 'pdf' && (
            <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label" htmlFor="pdf-upload">Upload PDF Document (.pdf) *</label>
                <input
                  id="pdf-upload"
                  type="file"
                  accept="application/pdf"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.type !== 'application/pdf') {
                        alert('Please select a valid PDF document (.pdf).');
                        return;
                      }
                      setPdfFileName(file.name);
                      const reader = new FileReader();
                      reader.onload = (uploadEvt) => {
                        if (uploadEvt.target?.result) {
                          setPdfDataUrl(uploadEvt.target.result as string);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="form-control-custom"
                  style={{ padding: '0.4rem' }}
                />
                {pdfFileName && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--green-600)', fontWeight: 700, marginTop: '0.35rem' }}>
                    ✓ Attached PDF: {pdfFileName}
                  </div>
                )}
              </div>

              <div>
                <label className="form-label" htmlFor="notice-caption">Short Label / Caption Text (Optional)</label>
                <input
                  id="notice-caption"
                  type="text"
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  placeholder="e.g. Click below to download the official circular circular PDF."
                  className="form-control-custom"
                />
              </div>

              {pdfDataUrl && (
                <div>
                  <a
                    href={pdfDataUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--blue-600)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                  >
                    <Eye size={15} /> Preview Attached PDF Document ↗
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn-primary">
              Save & Publish Notice Banner
            </button>
            <button
              type="button"
              onClick={handleClearNotice}
              className="btn-secondary"
              style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', borderColor: '#FECACA' }}
            >
              Clear & Disable Notice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
