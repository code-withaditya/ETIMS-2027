'use client';

import React, { useState, useEffect } from 'react';
import { BellRing, FileText, Download, X, Megaphone } from 'lucide-react';
import { CmsService } from '@/services/cms.service';
import { api } from '@/services/apiClient';

export interface LandingNotice {
  id?: string;
  isEnabled: boolean;
  showOnHomepage?: boolean;
  contentType: 'text' | 'pdf';
  title: string;
  bodyText: string;
  pdfDataUrl?: string;
  pdfFileName?: string;
  caption?: string;
  updatedAt: string;
}

interface HomeAnnouncement {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  is_ticker: number;
  is_emergency: number;
}

export const STORAGE_KEY_NOTICE = 'etims.landingNotice';

export const DEFAULT_NOTICE: LandingNotice = {
  isEnabled: true,
  contentType: 'text',
  title: 'Official Conference Notification & Guidelines',
  bodyText: 'All registered delegates and authors are requested to complete their full paper camera-ready submissions by 20 June 2027. Physical reporting at NSIT Bihta campus is mandatory for presentation sessions.',
  updatedAt: new Date().toISOString(),
};

export const NoticeService = {
  get(): LandingNotice {
    if (typeof window === 'undefined') return DEFAULT_NOTICE;
    const raw = localStorage.getItem(STORAGE_KEY_NOTICE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_NOTICE, JSON.stringify(DEFAULT_NOTICE));
      return DEFAULT_NOTICE;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_NOTICE;
    }
  },

  save(notice: LandingNotice): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(
      STORAGE_KEY_NOTICE,
      JSON.stringify({
        ...notice,
        updatedAt: new Date().toISOString(),
      })
    );
  },
};

export const PublicNoticeBanner: React.FC = () => {
  const [notices, setNotices] = useState<LandingNotice[]>([]);
  const [announcements, setAnnouncements] = useState<HomeAnnouncement[]>([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<HomeAnnouncement | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (Array.isArray(settings?.notice_history) && settings.notice_history.length > 0) {
          const hasExplicitFlags = settings.notice_history.some((item: any) => typeof item?.showOnHomepage === 'boolean');
          if (hasExplicitFlags) {
            setNotices(settings.notice_history.filter((item: any) => item?.showOnHomepage === true));
          } else if (settings?.landing_notice?.isEnabled) {
            setNotices([settings.landing_notice]);
          } else {
            setNotices([]);
          }
        } else if (settings?.landing_notice?.isEnabled) {
          setNotices([settings.landing_notice]);
        } else {
          setNotices([]);
        }
      })
      .catch(() => {
        const n = NoticeService.get();
        if (n && n.isEnabled && n.showOnHomepage !== false) {
          setNotices([n]);
        }
      });

    api
      .get<{ success: boolean; announcements: HomeAnnouncement[] }>('/announcements/ticker')
      .then((res) => {
        if (Array.isArray(res?.announcements)) {
          setAnnouncements(res.announcements);
        }
      })
      .catch(() => {});
  }, []);

  const visibleNotices = notices.filter((notice) =>
    notice.contentType === 'text'
      ? notice.bodyText && notice.bodyText.trim().length > 0
      : notice.pdfDataUrl && notice.pdfDataUrl.length > 0
  );

  if ((visibleNotices.length === 0 || dismissed) && announcements.length === 0) return null;

  return (
    <>
      {!dismissed && visibleNotices.length > 0 && (
        <div
          style={{
            backgroundColor: 'var(--bg-cream)',
            borderBottom: '1px solid var(--border-strong)',
            padding: '0.8rem 1rem',
            position: 'relative',
            zIndex: 40,
          }}
        >
          <div className="container-custom" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
              {visibleNotices.map((notice, idx) => (
                <div key={notice.id || idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '0.1rem',
                    }}
                  >
                    <BellRing size={15} />
                  </div>
                  <div>
                    {notice.title && (
                      <h4 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--burgundy)', margin: '0 0 0.15rem 0', fontFamily: 'var(--font-sans)' }}>
                        {notice.title}
                      </h4>
                    )}
                    {notice.contentType === 'text' ? (
                      <p style={{ fontSize: '0.86rem', color: 'var(--text)', margin: 0, lineHeight: 1.5, fontFamily: 'var(--font-sans)' }}>
                        {notice.bodyText}
                      </p>
                    ) : (
                      <div>
                        {notice.caption && (
                          <p style={{ fontSize: '0.86rem', color: 'var(--text)', margin: '0 0 0.35rem 0', fontWeight: 600 }}>
                            {notice.caption}
                          </p>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <a href={notice.pdfDataUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem' }}>
                            <FileText size={14} /> Open / View PDF Notice ({notice.pdfFileName || 'Document.pdf'})
                          </a>
                          <a href={notice.pdfDataUrl} download={notice.pdfFileName || 'ETIMS-Notice.pdf'} style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--info-blue)', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Download size={13} /> Download PDF
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss Notice"
              title="Dismiss Notice"
              style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--radius-sm)' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {announcements.length > 0 && (
        <div
          style={{
            backgroundColor: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
            padding: '0.65rem 1rem',
            position: 'relative',
            zIndex: 39,
          }}
        >
          <div className="container-custom" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#B45309', backgroundColor: '#FEF3C7', border: '1px solid #FDE68A', padding: '0.2rem 0.6rem', borderRadius: '999px' }}>
              <Megaphone size={13} />
              <span>Announcements</span>
            </span>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', flex: 1 }}>
              {announcements.map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => setSelectedAnnouncement(ann)}
                  style={{
                    background: 'var(--surface-alt)',
                    border: '1px solid var(--border)',
                    borderRadius: '999px',
                    padding: '0.25rem 0.75rem',
                    fontSize: '0.8rem',
                    color: 'var(--navy-900)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <span style={{ color: 'var(--burgundy)', fontWeight: 800 }}>{ann.title}</span>
                  <span style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>Read details →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedAnnouncement && (
        <div
          onClick={() => setSelectedAnnouncement(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', zIndex: 4000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-academic"
            style={{ maxWidth: '560px', width: '100%', padding: '2rem', backgroundColor: 'var(--surface)', position: 'relative' }}
          >
            <button
              type="button"
              onClick={() => setSelectedAnnouncement(null)}
              aria-label="Close announcement"
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
              <span className="badge-pill" style={{ margin: 0 }}>{selectedAnnouncement.category || 'Announcement'}</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                {selectedAnnouncement.date ? new Date(selectedAnnouncement.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
              </span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.75rem' }}>
              {selectedAnnouncement.title}
            </h3>
            <p style={{ fontSize: '0.92rem', color: 'var(--text)', lineHeight: 1.65, whiteSpace: 'pre-wrap', margin: 0 }}>
              {selectedAnnouncement.content}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
