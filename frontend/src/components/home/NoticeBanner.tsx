'use client';

import React, { useState, useEffect } from 'react';
import { BellRing, FileText, Download, X } from 'lucide-react';
import { CmsService } from '@/services/cms.service';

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
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (Array.isArray(settings?.notice_history) && settings.notice_history.length > 0) {
          setNotices(settings.notice_history.filter((item: any) => item?.showOnHomepage === true));
        } else if (settings?.landing_notice?.isEnabled && settings?.landing_notice?.showOnHomepage !== false) {
          setNotices([settings.landing_notice]);
        } else {
          setNotices([]);
        }
      })
      .catch(() => {
        const n = NoticeService.get();
        if (n && n.isEnabled && n.showOnHomepage === true) {
          setNotices([n]);
        } else {
          setNotices([]);
        }
      });
  }, []);

  const visibleNotices = notices.filter((notice) =>
    notice.contentType === 'text'
      ? notice.bodyText && notice.bodyText.trim().length > 0
      : notice.pdfDataUrl && notice.pdfDataUrl.length > 0
  );

  if (visibleNotices.length === 0 || dismissed) return null;

  return (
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
  );
};
