import React from 'react';
import Link from 'next/link';
import { Receipt, Mail, Phone, ArrowLeft, Info } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function RefundPolicyPage() {
  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '820px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            href="/"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.9rem', fontSize: '0.8125rem', textDecoration: 'none' }}
          >
            <ArrowLeft size={15} />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="card-academic" style={{ padding: '2.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div className="icon-tile icon-tile-amber">
              <Receipt size={20} />
            </div>
            <div>
              <div className="badge-pill" style={{ marginBottom: '0.25rem' }}>Conference Fee Notice</div>
              <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--burgundy)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', margin: 0 }}>
                Refund Policy
              </h1>
            </div>
          </div>

          <div
            style={{
              backgroundColor: 'var(--amber-50)',
              border: '1px solid rgba(180, 83, 9, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              marginBottom: '1.75rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
            }}
          >
            <Info size={20} style={{ color: 'var(--accent-gold)', flexShrink: 0, marginTop: '0.15rem' }} />
            <div style={{ fontSize: '0.95rem', color: 'var(--text)', lineHeight: 1.65 }}>
              <strong>Policy Status:</strong> The official cancellation and refund policy for ETIMS 2027 has <strong>not been announced yet</strong>. Any updates will be published on the website by the Organizing Committee once finalized.
            </div>
          </div>

          <div className="cream-note-box">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
              Conference Secretariat Contact
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: 1.6, marginBottom: '0.85rem' }}>
              If you have a question about a registration fee payment, duplicate transfer, or verification status, please contact the Conference Secretariat directly:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>
              <div><strong>{BROCHURE_DATA.contact.convenor}</strong> · Conference Convenor, NSIT Bihta</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Mail size={14} style={{ color: 'var(--brand-rose)' }} />
                <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{BROCHURE_DATA.contact.email}</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Phone size={14} style={{ color: 'var(--accent-gold)' }} />
                <a href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`} className="tabular-nums" style={{ color: 'var(--text)', fontWeight: 600 }}>{BROCHURE_DATA.contact.phone}</a>
              </div>
            </div>
            <Link href="/contact" className="btn-primary" style={{ textDecoration: 'none', fontSize: '0.825rem', padding: '0.5rem 1.1rem' }}>
              Open Contact &amp; Inquiry Form
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
