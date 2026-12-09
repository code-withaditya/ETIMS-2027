'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BellRing, FileText, Download, ExternalLink, Calendar } from 'lucide-react';
import { NoticeService, LandingNotice } from '@/components/home/NoticeBanner';
import { CmsService } from '@/services/cms.service';

export default function NoticesPage() {
  const [notice, setNotice] = useState<LandingNotice | null>(null);

  useEffect(() => {
    const n = NoticeService.get();
    if (n) {
      setNotice(n);
    }
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.landing_notice) {
          setNotice(settings.landing_notice);
        }
      })
      .catch(() => {});
  }, []);

  const hasContent = notice && notice.isEnabled && (
    notice.contentType === 'text' 
      ? (notice.bodyText && notice.bodyText.trim().length > 0) 
      : (notice.pdfDataUrl && notice.pdfDataUrl.length > 0)
  );

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '900px' }}>
        
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt)', 
            color: 'var(--burgundy)', 
            border: '1px solid var(--border)', 
            padding: '0.25rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.8rem', 
            fontWeight: 700, 
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            OFFICIAL CONFERENCE BOARD
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Notices & Announcements
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '800px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Official updates, guidelines, and downloadable circulars issued by the ETIMS 2027 Secretariat at NSIT Bihta, Patna.
          </p>
        </div>

        {/* Notice Card connected to Admin Notice Manager */}
        {hasContent ? (
          <div style={{ 
            background: 'var(--surface)', 
            border: '1.5px solid var(--brand-rose)', 
            borderRadius: '24px', 
            padding: '2.5rem', 
            boxShadow: '0 8px 30px var(--info-blue-soft)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Top Badge Strip */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(37, 99, 235, 0.1)', color: 'var(--info-blue)', padding: '0.3rem 1rem', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                <BellRing size={14} />
                <span>ACTIVE NOTICE · OFFICIAL CIRCULAR</span>
              </div>

              {notice?.updatedAt && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.775rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  <Calendar size={13} />
                  <span>Published: {new Date(notice.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              )}
            </div>

            {notice?.title && (
              <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '1rem', lineHeight: 1.3 }}>
                {notice.title}
              </h2>
            )}

            {notice?.contentType === 'text' ? (
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--text)', lineHeight: 1.75, marginBottom: '2rem' }}>
                {notice.bodyText}
              </p>
            ) : (
              <div style={{ marginBottom: '2rem' }}>
                {notice?.caption && (
                  <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted)', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                    {notice.caption}
                  </p>
                )}

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {notice?.pdfDataUrl && (
                    <a
                      href={notice.pdfDataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        background: 'var(--brand-rose)',
                        color: '#FFFFFF',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '50px',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontFamily: '"Plus Jakarta Sans", sans-serif',
                        boxShadow: '0 4px 15px rgba(190, 24, 93, 0.25)'
                      }}
                    >
                      <FileText size={16} />
                      <span>View Notice PDF ({notice.pdfFileName || 'Document.pdf'})</span>
                      <ExternalLink size={14} />
                    </a>
                  )}

                  {notice?.pdfDataUrl && (
                    <a
                      href={notice.pdfDataUrl}
                      download={notice.pdfFileName || 'ETIMS-Notice.pdf'}
                      style={{
                        background: 'var(--surface-alt)',
                        color: 'var(--burgundy)',
                        border: '1px solid var(--border)',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '50px',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontFamily: '"Plus Jakarta Sans", sans-serif'
                      }}
                    >
                      <Download size={16} />
                      <span>Download Notice PDF</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <div>
                Notice Ref: <strong>NSIT/DO/NOT/128/26</strong>
              </div>
              <div>
                Issued by: <strong>Convenor Secretariat, ETIMS 2027</strong>
              </div>
            </div>

          </div>
        ) : (
          <div style={{ 
            background: 'var(--surface)', 
            border: '1px solid var(--border)', 
            borderRadius: '24px', 
            padding: '4rem 2rem', 
            textAlign: 'center', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)' 
          }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--surface-alt)', color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
              <BellRing size={28} />
            </div>
            <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
              No active notices at the moment
            </h3>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted)', maxWidth: '450px', margin: '0 auto', lineHeight: 1.5 }}>
              Please check back soon for official updates and circulars from the ETIMS 2027 Secretariat.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
