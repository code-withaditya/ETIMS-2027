'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { NoticeService, LandingNotice, STORAGE_KEY_NOTICE } from '@/components/home/NoticeBanner';
import { CmsService } from '@/services/cms.service';
import { BellRing, FileText, CheckCircle2, Upload, Trash2, Eye } from 'lucide-react';

export interface HistoricNotice extends LandingNotice {
  id: string;
}

const HISTORY_KEY = 'etims.noticeHistory';

export default function AdminNoticePage() {
  const { session } = useAdminAuth();

  const [isEnabled, setIsEnabled] = useState(true);
  const [title, setTitle] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [pdfDataUrl, setPdfDataUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [history, setHistory] = useState<HistoricNotice[]>([]);

  useEffect(() => {
    const current = NoticeService.get();
    if (current) {
      setIsEnabled(current.isEnabled);
      setTitle(current.title || '');
      setBodyText(current.bodyText || '');
      setPdfDataUrl(current.pdfDataUrl || '');
      setPdfFileName(current.pdfFileName || '');
    }

    if (typeof window !== 'undefined') {
      try {
        const histRaw = localStorage.getItem(HISTORY_KEY);
        if (histRaw) {
          setHistory(JSON.parse(histRaw));
        } else {
          // Initialize with current if any
          if (current && (current.bodyText || current.pdfDataUrl)) {
            const initial: HistoricNotice[] = [{ ...current, id: 'NOT-01' }];
            localStorage.setItem(HISTORY_KEY, JSON.stringify(initial));
            setHistory(initial);
          }
        }
      } catch {
        // ignore
      }
    }

    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.landing_notice) {
          const ln = settings.landing_notice;
          setIsEnabled(Boolean(ln.isEnabled));
          setTitle(ln.title || '');
          setBodyText(ln.bodyText || '');
          setPdfDataUrl(ln.pdfDataUrl || '');
          setPdfFileName(ln.pdfFileName || '');
        }
        if (Array.isArray(settings?.notice_history)) {
          setHistory(settings.notice_history);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bodyText.trim() && !pdfDataUrl) {
      alert('Please provide either notice text or attach a PDF document.');
      return;
    }

    const updated: LandingNotice = {
      isEnabled,
      contentType: pdfDataUrl ? 'pdf' : 'text',
      title: title.trim(),
      bodyText: bodyText.trim(),
      pdfDataUrl: pdfDataUrl || undefined,
      pdfFileName: pdfFileName || undefined,
      updatedAt: new Date().toISOString()
    };

    NoticeService.save(updated);

    const newHistItem: HistoricNotice = {
      ...updated,
      showOnHomepage: isEnabled,
      id: `NOT-${Math.floor(1000 + Math.random() * 9000)}`
    };
    const nextHist = [newHistItem, ...history.filter(h => h.bodyText !== updated.bodyText)];
    setHistory(nextHist);
    if (typeof window !== 'undefined') {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHist));
    }

    try {
      await Promise.all([
        CmsService.saveSetting('landing_notice', updated),
        CmsService.saveSetting('notice_history', nextHist),
      ]);
    } catch (err: any) {
      alert(err?.message || 'Failed to publish notice to server.');
      return;
    }

    setSavedSuccess(true);

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Admin',
      'UPDATE_LANDING_NOTICE',
      `Published unified notice. Status: ${isEnabled ? 'ON' : 'OFF'}, Title: ${title || 'Untitled'}`
    );

    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDeleteHistoric = async (id: string) => {
    if (confirm('Are you sure you want to delete this notice from the archive list?')) {
      const nextHist = history.filter(h => h.id !== id);
      setHistory(nextHist);
      if (typeof window !== 'undefined') {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHist));
      }
      await CmsService.saveSetting('notice_history', nextHist).catch(() => {});
      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Admin',
        'DELETE_LANDING_NOTICE',
        `Deleted archived notice ID: ${id}`
      );
    }
  };

  const handleClearNotice = async () => {
    if (confirm('Are you sure you want to clear and disable the current notice?')) {
      const empty: LandingNotice = {
        isEnabled: false,
        contentType: 'text',
        title: '',
        bodyText: '',
        updatedAt: new Date().toISOString()
      };
      NoticeService.save(empty);
      await CmsService.saveSetting('landing_notice', empty).catch(() => {});
      setIsEnabled(false);
      setTitle('');
      setBodyText('');
      setPdfDataUrl('');
      setPdfFileName('');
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
    <div style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge-pill badge-blue" style={{ marginBottom: '0.5rem' }}>CMS Notice Manager</span>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          Landing Page Notice Manager
        </h2>
        <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          Publish unified announcements with optional text and PDF file attachments.
        </span>
      </div>

      {savedSuccess && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> Notice saved and published successfully!
        </div>
      )}

      {/* Notice Composer Card */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <form onSubmit={handleSaveNotice}>
          
          {/* On / Off Toggle */}
          <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.95rem' }}>
                Notice Banner Live Status
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                {isEnabled ? '🟢 Currently visible on the public notices board and announcements page.' : '🔴 Currently turned off / hidden from visitors.'}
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

          {/* Optional Title */}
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

          {/* Unified Body Text (Optional) */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" htmlFor="notice-body">Notice Body Text (Optional if attaching PDF)</label>
            <textarea
              id="notice-body"
              rows={4}
              value={bodyText}
              onChange={e => setBodyText(e.target.value)}
              placeholder="Enter urgent announcement or important delegate guidelines..."
              className="form-control-custom"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Optional PDF File Attachment */}
          <div style={{ marginBottom: '1.75rem', backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <label className="form-label" htmlFor="pdf-upload" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Optional PDF Document Attachment (Not Compulsory)
            </label>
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
              style={{ fontSize: '0.85rem' }}
            />
            {pdfFileName && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <span style={{ fontSize: '0.775rem', color: 'var(--green-600)', fontWeight: 700 }}>
                  ✓ Attached File: {pdfFileName}
                </span>
                <button
                  type="button"
                  onClick={() => { setPdfDataUrl(''); setPdfFileName(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--red-600)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Remove File
                </button>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn-primary">
              Save & Publish Notice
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

      {/* Saved / Old Notices List (Delete Option Only, No Edit) */}
      <div className="card-academic" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)' }}>
            <BellRing size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Published Notices Archive ({history.length})
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Previously published announcements and circulars (Delete option only)
            </span>
          </div>
        </div>

        {history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
            No archived notices found.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {history.map(item => (
              <div key={item.id} style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: item.showOnHomepage ? 'var(--green-50)' : 'var(--surface)', color: item.showOnHomepage ? 'var(--green-700)' : 'var(--muted)', padding: '0.1rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                      {item.showOnHomepage ? 'ON HOMEPAGE' : 'HIDDEN'}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      {new Date(item.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1rem', fontWeight: 750, color: 'var(--navy-900)', margin: '0 0 0.35rem 0' }}>
                    {item.title || 'Untitled Notice'}
                  </h4>

                  <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.bodyText || (item.pdfFileName ? `[PDF Attachment: ${item.pdfFileName}]` : '')}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--navy-900)',
                      cursor: session?.role === 'SUPER_ADMIN' ? 'pointer' : 'not-allowed',
                      opacity: session?.role === 'SUPER_ADMIN' ? 1 : 0.6,
                      whiteSpace: 'nowrap',
                    }}
                    title={session?.role === 'SUPER_ADMIN' ? 'Toggle visibility on homepage' : 'Only Super Admin can change homepage visibility'}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(item.showOnHomepage)}
                      disabled={session?.role !== 'SUPER_ADMIN'}
                      onChange={async () => {
                        const updatedList = history.map((h) =>
                          h.id === item.id ? { ...h, showOnHomepage: !Boolean(h.showOnHomepage), isEnabled: !Boolean(h.showOnHomepage) } : h
                        );
                        setHistory(updatedList);
                        if (typeof window !== 'undefined') {
                          localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedList));
                        }
                        await CmsService.saveSetting('notice_history', updatedList).catch(() => {});
                        const firstActive = updatedList.find((h) => h.showOnHomepage === true);
                        await CmsService.saveSetting('landing_notice', {
                          ...(firstActive || { isEnabled: false, contentType: 'text', title: '', bodyText: '', updatedAt: new Date().toISOString() }),
                          isEnabled: Boolean(firstActive),
                          showOnHomepage: Boolean(firstActive),
                        }).catch(() => {});
                      }}
                      style={{ accentColor: 'var(--burgundy)', width: '15px', height: '15px' }}
                    />
                    <span>Show on homepage</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDeleteHistoric(item.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.35rem 0.75rem',
                      backgroundColor: 'var(--red-50)',
                      color: 'var(--red-600)',
                      border: '1px solid #FECACA',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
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
