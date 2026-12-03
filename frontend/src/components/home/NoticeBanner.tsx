'use client';

import React, { useState, useEffect } from 'react';
import { BellRing, FileText, Download, ExternalLink, X } from 'lucide-react';

export interface LandingNotice {
  isEnabled: boolean;
  contentType: 'text' | 'pdf';
  title: string;
  bodyText: string;
  pdfDataUrl?: string; // base64 or blob URL
  pdfFileName?: string;
  caption?: string;
  updatedAt: string;
}

export const STORAGE_KEY_NOTICE = 'etims.landingNotice';

export const DEFAULT_NOTICE: LandingNotice = {
  isEnabled: true,
  contentType: 'text',
  title: '📢 Official Conference Notification & Guidelines',
  bodyText: 'All registered delegates and authors are requested to complete their full paper camera-ready submissions by 31 May 2027. Physical reporting at NSIT Bihta campus is mandatory for presentation sessions.',
  updatedAt: new Date().toISOString()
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
    localStorage.setItem(STORAGE_KEY_NOTICE, JSON.stringify({
      ...notice,
      updatedAt: new Date().toISOString()
    }));
  }
};

export const PublicNoticeBanner: React.FC = () => {
  const [notice, setNotice] = useState<LandingNotice | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const n = NoticeService.get();
    if (n && n.isEnabled) {
      setNotice(n);
    }
  }, []);

  if (!notice || !notice.isEnabled || dismissed) return null;

  const hasContent = notice.contentType === 'text' ? (notice.bodyText && notice.bodyText.trim().length > 0) : (notice.pdfDataUrl && notice.pdfDataUrl.length > 0);

  if (!hasContent) return null;

  return (
    <div
      style={{
        backgroundColor: '#EFF6FF',
        borderBottom: '1px solid #BFDBFE',
        padding: '0.85rem 1rem',
        position: 'relative',
        zIndex: 50
      }}
    >
      <div className="container-custom" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1, minWidth: '280px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.1rem' }}>
            <BellRing size={16} />
          </div>
          <div>
            {notice.title && (
              <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.15rem 0' }}>
                {notice.title}
              </h4>
            )}

            {notice.contentType === 'text' ? (
              <p style={{ fontSize: '0.875rem', color: '#1E3A8A', margin: 0, lineHeight: 1.5 }}>
                {notice.bodyText}
              </p>
            ) : (
              <div>
                {notice.caption && (
                  <p style={{ fontSize: '0.875rem', color: '#1E3A8A', margin: '0 0 0.35rem 0', fontWeight: 600 }}>
                    {notice.caption}
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <a
                    href={notice.pdfDataUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', backgroundColor: 'var(--blue-600)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                  >
                    <FileText size={14} /> Open / View PDF Notice ({notice.pdfFileName || 'Document.pdf'})
                  </a>
                  <a
                    href={notice.pdfDataUrl}
                    download={notice.pdfFileName || 'ETIMS-Notice.pdf'}
                    style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--blue-700)', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <Download size={13} /> Download PDF
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          title="Dismiss Notice"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--muted)',
            cursor: 'pointer',
            padding: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-sm)'
          }}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};
