'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Shield, Download } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { EtimsLogo } from '@/components/EtimsLogo';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--surface)',
        color: 'var(--text)',
        paddingTop: '3.75rem',
        paddingBottom: '4.5rem',
        borderTop: '3px solid var(--brand-indigo)',
        boxShadow: '0 -8px 30px rgba(30, 58, 138, 0.06)',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
      }}
    >
      <div className="container-custom" style={{ width: '100%', maxWidth: '1240px', minWidth: 0 }}>
        {/* Top 4-Column Footer Grid */}
        <div className="row gy-4 mb-4">
          {/* Column 1: Brand & Institute Info */}
          <div className="col-lg-3 col-md-6">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'var(--surface-alt)',
                  border: '2px solid var(--gold-bright)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <EtimsLogo variant="icon" width={40} height={40} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 800,
                    fontSize: '1.15rem',
                    color: 'var(--burgundy)',
                    letterSpacing: '-0.01em',
                  }}
                >
                  ETIMS 2027
                </div>
                <div
                  style={{
                    fontSize: '0.68rem',
                    color: 'var(--accent-gold)',
                    fontWeight: 800,
                    fontFamily: 'var(--font-sans)',
                    letterSpacing: '0.06em',
                  }}
                >
                  NSIT BIHTA · PATNA
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '1rem', fontFamily: 'var(--font-body)' }}>
              1st National Conference on Emerging Technologies, Innovation &amp; Multidisciplinary Studies.
            </p>

            <div style={{ fontSize: '0.8rem', color: 'var(--text)', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontFamily: 'var(--font-sans)' }}>
              <strong style={{ color: 'var(--burgundy)' }}>Netaji Subhas Institute of Technology</strong>
              <span style={{ color: 'var(--muted)' }}>Amhara, Bihta, Patna · Est. 2007</span>
              <span style={{ color: 'var(--accent-gold)', fontSize: '0.75rem', fontWeight: 700 }}>
                Affiliated with BEU, SBTE &amp; AKU
              </span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-lg-3 col-md-6">
            <h4
              className="section-bar"
              style={{
                fontSize: '0.875rem',
                fontWeight: 800,
                color: 'var(--burgundy)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '1.25rem',
                fontFamily: 'var(--font-sans)',
              }}
            >
              QUICK LINKS
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', fontFamily: 'var(--font-sans)' }}>
              <li><Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Home</Link></li>
              <li><Link href="/about" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>About</Link></li>
              <li><Link href="/tracks" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Tracks</Link></li>
              <li><Link href="/important-dates" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Schedule</Link></li>
              <li><Link href="/submission" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Submission</Link></li>
              <li><Link href="/committees" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Committees</Link></li>
              <li><Link href="/venue" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Venue</Link></li>
              <li><Link href="/contact" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Contact</Link></li>
              <li><Link href="/notices" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>Notices</Link></li>
              <li>
                <a
                  href="/brochure/ETIMS-2027-Brochure.pdf"
                  download="ETIMS-2027-Brochure.pdf"
                  style={{ color: 'var(--brand-rose)', textDecoration: 'none', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                >
                  <Download size={13} /> Official Brochure (PDF)
                </a>
              </li>
              <li>
                <Link href="/admin/login" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontWeight: 700 }}>
                  Admin CMS
                </Link>
              </li>
              <li style={{ marginTop: '0.25rem' }}>
                <Link
                  href="/volunteers/register"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.85rem',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--surface-alt)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--burgundy)',
                    textDecoration: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  Volunteer Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Research Tracks (T1–T8) */}
          <div className="col-lg-3 col-md-6">
            <h4
              className="section-bar"
              style={{
                fontSize: '0.875rem',
                fontWeight: 800,
                color: 'var(--burgundy)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '1.25rem',
                fontFamily: 'var(--font-sans)',
              }}
            >
              RESEARCH TRACKS
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.82rem', fontFamily: 'var(--font-sans)' }}>
              <li><Link href="/tracks#T1" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T1: Computer Science &amp; AI</Link></li>
              <li><Link href="/tracks#T2" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T2: Civil Engineering &amp; Infra</Link></li>
              <li><Link href="/tracks#T3" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T3: Electrical Engineering</Link></li>
              <li><Link href="/tracks#T4" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T4: Mechanical &amp; Manufacturing</Link></li>
              <li><Link href="/tracks#T5" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T5: Electronics &amp; Communication</Link></li>
              <li><Link href="/tracks#T6" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T6: Applied Science</Link></li>
              <li><Link href="/tracks#T7" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T7: Management</Link></li>
              <li><Link href="/tracks#T8" style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>T8: Humanities &amp; Library Science</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact Secretariat & Admin Access */}
          <div className="col-lg-3 col-md-6">
            <h4
              className="section-bar"
              style={{
                fontSize: '0.875rem',
                fontWeight: 800,
                color: 'var(--burgundy)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '1.25rem',
                fontFamily: 'var(--font-sans)',
              }}
            >
              CONTACT SECRETARIAT
            </h4>
            <div style={{ fontSize: '0.825rem', color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontFamily: 'var(--font-sans)' }}>
              <div>
                <div style={{ fontWeight: 800, color: 'var(--burgundy)' }}>{BROCHURE_DATA.contact.convenor}</div>
                <div style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>Conference Convenor · Department of Civil Engineering</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Mail size={14} style={{ color: 'var(--brand-rose)', flexShrink: 0 }} />
                <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>
                  {BROCHURE_DATA.contact.email}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Phone size={14} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                <a href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`} className="tabular-nums" style={{ color: 'var(--text)', textDecoration: 'none', fontWeight: 600 }}>
                  {BROCHURE_DATA.contact.phone}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <MapPin size={14} style={{ color: 'var(--accent-gold)', flexShrink: 0, marginTop: '0.2rem' }} />
                <span>NSIT Campus, Bihta, Patna, Bihar</span>
              </div>

              <div style={{ marginTop: '0.75rem' }}>
                <Link
                  href="/admin/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.48rem 0.9rem',
                    backgroundColor: 'var(--amber-50)',
                    color: 'var(--accent-gold)',
                    border: '1px solid rgba(180, 83, 9, 0.35)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <Shield size={13} />
                  <span>Staff Admin CMS Portal</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Official Status & Policy Notice Box (Soft Cream Box per Brochure) */}
        <div className="cream-note-box" style={{ marginBottom: '2rem', fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--burgundy)', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.06em' }}>
            Official Status &amp; Policy Notice:
          </strong>{' '}
          Manuscripts will undergo preliminary screening for relevance, originality and similarity, followed by independent peer review. The organizing committee is exploring publication arrangements with an established academic publisher. Proceedings outlet, indexing status, manuscript requirements and any charges will be announced only after formal confirmation. (Publisher and indexing are not yet confirmed; no publication or indexing guarantee is made.)
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.78rem',
            color: 'var(--muted)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div style={{ color: 'var(--burgundy)', fontWeight: 700 }}>
              © 2027 Netaji Subhas Institute of Technology (NSIT), Bihta, Patna.
            </div>
            <div>
              Built for ETIMS 2027 Conference Platform · Developed by Student Engineering Team
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontWeight: 600 }}>
            <Link href="/privacy-policy" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Privacy Policy</Link>
            <Link href="/terms" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Terms</Link>
            <Link href="/refund-policy" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Refund Policy</Link>
            <Link href="/support" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
