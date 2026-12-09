'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Shield, Calendar, Info } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { EtimsLogo } from '@/components/EtimsLogo';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--navy-900, #0B1F3A)',
        color: '#E2E8F0',
        paddingTop: '4rem',
        paddingBottom: '5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip'
      }}
    >
      <div className="container-custom" style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
        
        {/* Top 4-Column Footer Grid */}
        <div className="row gy-4 mb-4">
          
          {/* Column 1: Brand, Conference Summary & Institute Info */}
          <div className="col-lg-3 col-md-6">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', overflow: 'hidden', background: '#0B1F3A', border: '1.5px solid #F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <EtimsLogo variant="icon" width={38} height={38} />
              </div>
              <div>
                <div style={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 800, fontSize: '1.1rem', color: '#FFFFFF', letterSpacing: '-0.01em' }}>
                  ETIMS 2027
                </div>
                <div style={{ fontSize: '0.675rem', color: '#FCD34D', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.04em' }}>
                  NSIT BIHTA · PATNA
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '1rem', fontFamily: '"Newsreader", Georgia, serif' }}>
              1st National Conference on Emerging Technologies, Innovation & Multidisciplinary Studies.
            </p>

            <div style={{ fontSize: '0.8rem', color: '#CBD5E1', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <strong style={{ color: '#FFFFFF' }}>Netaji Subhas Institute of Technology</strong>
              <span>Amhara, Bihta, Patna · Est. 2007</span>
              <span style={{ color: '#FCD34D', fontSize: '0.75rem' }}>Affiliated with BEU, SBTE & AKU</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-lg-3 col-md-6">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              QUICK LINKS
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <li><Link href="/" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Home</Link></li>
              <li><Link href="/about" style={{ color: '#CBD5E1', textDecoration: 'none' }}>About</Link></li>
              <li><Link href="/tracks" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Tracks</Link></li>
              <li><Link href="/important-dates" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Schedule</Link></li>
              <li><Link href="/submission" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Submission</Link></li>
              <li><Link href="/committees" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Committees</Link></li>
              <li><Link href="/venue" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Venue</Link></li>
              <li><Link href="/contact" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Contact</Link></li>
              <li><Link href="/notices" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Notices</Link></li>
              <li><a href="/docs/ETIMS-2027-Project-Documentation.pdf" download style={{ color: '#CBD5E1', textDecoration: 'none' }}>Brochure</a></li>
              <li><Link href="/admin/login" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--amber-400)', textDecoration: 'none', fontWeight: 700 }}>Admin CMS</Link></li>
            </ul>
          </div>

          {/* Column 3: Research Tracks (T1–T8) */}
          <div className="col-lg-3 col-md-6">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              RESEARCH TRACKS
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <li><Link href="/tracks#T1" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T1: Computer Science & AI</Link></li>
              <li><Link href="/tracks#T2" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T2: Civil Engineering & Infra</Link></li>
              <li><Link href="/tracks#T3" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T3: Electrical Engineering</Link></li>
              <li><Link href="/tracks#T4" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T4: Mechanical & Manufacturing</Link></li>
              <li><Link href="/tracks#T5" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T5: Electronics & Communication</Link></li>
              <li><Link href="/tracks#T6" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T6: Applied Science</Link></li>
              <li><Link href="/tracks#T7" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T7: Management</Link></li>
              <li><Link href="/tracks#T8" style={{ color: '#CBD5E1', textDecoration: 'none' }}>T8: Humanities & Library Science</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact Secretariat & Admin Access */}
          <div className="col-lg-3 col-md-6">
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              CONTACT SECRETARIAT
            </h4>
            <div style={{ fontSize: '0.825rem', color: '#CBD5E1', display: 'flex', flexDirection: 'column', gap: '0.625rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#FFFFFF' }}>{BROCHURE_DATA.contact.convenor}</div>
                <div style={{ fontSize: '0.775rem', color: '#94A3B8' }}>Conference Convenor · Department of Civil Engineering</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Mail size={14} style={{ color: 'var(--amber-500)', flexShrink: 0 }} />
                <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  {BROCHURE_DATA.contact.email}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Phone size={14} style={{ color: 'var(--amber-500)', flexShrink: 0 }} />
                <a href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`} className="tabular-nums" style={{ color: '#CBD5E1', textDecoration: 'none' }}>
                  {BROCHURE_DATA.contact.phone}
                </a>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <MapPin size={14} style={{ color: 'var(--amber-500)', flexShrink: 0, marginTop: '0.2rem' }} />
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
                    padding: '0.45rem 0.8rem',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    color: 'var(--amber-400)',
                    border: '1px solid var(--amber-500)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textDecoration: 'none'
                  }}
                >
                  <Shield size={13} />
                  <span>Staff Admin CMS Portal</span>
                </Link>
              </div>
            </div>
          </div>

        </div>

        {/* Official Status & Policy Notice Box */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '1.25rem 1.5rem',
          marginBottom: '2rem',
          fontSize: '0.775rem',
          color: '#94A3B8',
          fontFamily: '"Newsreader", Georgia, serif',
          lineHeight: 1.6
        }}>
          <strong style={{ color: '#E2E8F0', fontFamily: '"Plus Jakarta Sans", sans-serif', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.05em' }}>
            Official Status & Policy Notice:
          </strong>{' '}
          Manuscripts will undergo preliminary screening for relevance, originality and similarity, followed by independent peer review. The organizing committee is exploring publication arrangements with an established academic publisher. Proceedings outlet, indexing status, manuscript requirements and any charges will be announced only after formal confirmation. (Publisher and indexing are not yet confirmed; no publication or indexing guarantee is made.)
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.775rem',
            color: '#64748B',
            fontFamily: '"Plus Jakarta Sans", sans-serif'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div style={{ color: '#94A3B8', fontWeight: 600 }}>
              © 2027 Netaji Subhas Institute of Technology (NSIT), Bihta, Patna.
            </div>
            <div>
              Built for ETIMS 2027 Conference Platform • Developed by Student Engineering Team
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontWeight: 600 }}>
            <Link href="/about" style={{ color: '#94A3B8', textDecoration: 'none' }}>Privacy Policy</Link>
            <Link href="/about" style={{ color: '#94A3B8', textDecoration: 'none' }}>Terms</Link>
            <Link href="/registration" style={{ color: '#94A3B8', textDecoration: 'none' }}>Refund Policy</Link>
            <Link href="/contact" style={{ color: '#94A3B8', textDecoration: 'none' }}>Support</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
