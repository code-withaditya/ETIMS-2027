'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CmsService } from '@/services/cms.service';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function FeesPage() {
  const [feeSlabs, setFeeSlabs] = useState(
    BROCHURE_DATA.feeStructure.map((f) => ({
      category: f.category,
      early: `₹ ${f.earlyInr.toLocaleString('en-IN')}`,
      regular: `₹ ${f.regularInr.toLocaleString('en-IN')}`,
      desc: f.description,
    }))
  );

  useEffect(() => {
    CmsService.fetchFees()
      .then((remote) => {
        if (remote && remote.length > 0) {
          setFeeSlabs(
            remote.map((f) => ({
              category: f.category,
              early: `₹ ${Number(f.earlyInr).toLocaleString('en-IN')}`,
              regular: `₹ ${Number(f.regularInr).toLocaleString('en-IN')}`,
              desc: f.description,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        <div
          className="live-card"
          style={{
            borderRadius: '24px',
            padding: '3rem 2.5rem',
            marginBottom: '3rem',
            textAlign: 'center',
            borderTop: '3px solid var(--brand-rose)',
          }}
        >
          <div className="badge-pill" style={{ marginBottom: '0.85rem' }}>
            REGISTRATION &amp; FEE TIERS
          </div>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem' }}>
            Registration Fee Tiers &amp; Participation Details
          </h1>

          <div className="diamond-divider" aria-hidden="true"><span>◆ ◆ ◆</span></div>

          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.15rem', color: 'var(--muted)', maxWidth: '820px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Early Bird Deadline: 20 June 2027 · Final Registration Deadline: 10 July 2027
          </p>
        </div>

        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: '20px',
            overflow: 'hidden',
            marginBottom: '2.5rem',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', color: 'var(--text)' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(90deg, #7A1F3D 0%, #9D174D 100%)', color: '#FFFFFF', borderBottom: '2px solid #FBBF24', fontFamily: 'var(--font-sans)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '1.1rem 1.5rem' }}>Category</th>
                  <th style={{ padding: '1.1rem 1.5rem' }}>Early (On/Before 20 June)</th>
                  <th style={{ padding: '1.1rem 1.5rem' }}>Regular (21 June – 10 July)</th>
                </tr>
              </thead>
              <tbody style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem' }}>
                {feeSlabs.map((slab, idx) => (
                  <tr key={idx} style={{ borderBottom: idx < feeSlabs.length - 1 ? '1px solid var(--border)' : 'none', backgroundColor: idx % 2 === 1 ? 'var(--bg-tint-soft)' : 'transparent' }}>
                    <td style={{ padding: '1.2rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.15rem' }}>{slab.category}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>{slab.desc}</div>
                    </td>
                    <td className="tabular-nums" style={{ padding: '1.2rem 1.5rem', fontWeight: 800, color: 'var(--brand-rose)', fontSize: '1.08rem', fontFamily: 'var(--font-mono)' }}>
                      {slab.early}
                    </td>
                    <td className="tabular-nums" style={{ padding: '1.2rem 1.5rem', fontWeight: 700, color: 'var(--text)', fontSize: '1.08rem', fontFamily: 'var(--font-mono)' }}>
                      {slab.regular}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cream-note-box live-card" style={{ padding: '2.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.75rem' }}>
          <div style={{ flex: '1 1 450px', fontFamily: 'var(--font-body)', fontSize: '1.02rem', lineHeight: 1.65, color: 'var(--text)' }}>
            <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--burgundy)', marginBottom: '0.65rem' }}>
              Registration Inclusions &amp; Remittance
            </h3>
            <p style={{ marginBottom: '0.65rem', color: 'var(--muted)' }}>
              Registration fees cover conference participation, delegate kit and materials, refreshments/meals during physical sessions, and applicable participation/presentation certificates.
            </p>
            <p style={{ fontSize: '0.94rem', color: 'var(--accent-gold)', margin: 0, fontWeight: 600 }}>
              Note: Publication charges (if applicable) will be notified separately following publisher confirmation. Official institute remittance details (UPI/NEFT) are available in the delegate registration portal.
            </p>
          </div>

          <Link href="/participant/signup" className="btn-primary" style={{ padding: '0.9rem 2.1rem' }}>
            <span>Register Now</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
