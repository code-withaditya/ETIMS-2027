import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Mail, Phone, MapPin, ArrowLeft } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function PrivacyPolicyPage() {
  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '880px' }}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="icon-tile icon-tile-blue">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="badge-pill" style={{ marginBottom: '0.25rem' }}>Official Policy</div>
              <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--burgundy)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', margin: 0 }}>
                Privacy Policy
              </h1>
            </div>
          </div>

          <p style={{ color: 'var(--muted)', fontSize: '0.925rem', lineHeight: 1.65, marginBottom: '1.75rem' }}>
            This Privacy Policy explains what information the ETIMS 2027 Conference Platform (Netaji Subhas Institute of Technology, Bihta, Patna) collects through its registration, paper submission, payment verification, volunteer, and inquiry forms, and how that information is used.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <section>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                1. Information We Collect
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                <li><strong>Participant Account &amp; Profile:</strong> Full name, email address, mobile number, hashed password, participant category/role, institution, department, designation, city, state, country, pincode, ID card/year of study (where applicable), and dietary preference.</li>
                <li><strong>Manuscript &amp; Author Submissions:</strong> Track selection, paper title, abstract, keywords, uploaded manuscript file (PDF or DOCX), and co-author names, emails, institutions, and in-person presentation flags.</li>
                <li><strong>Registration Fee &amp; Check-In Records:</strong> Selected fee category, payment mode, UTR/transaction reference number, uploaded payment screenshot proof, generated receipt number, QR pass payload, and on-site check-in timestamps.</li>
                <li><strong>Student Volunteer Applications:</strong> Full name, email, mobile number, roll number, course, branch, session, section, photo (if provided), and hashed volunteer portal credentials.</li>
                <li><strong>Inquiries &amp; Browser Storage:</strong> Name, email, subject, and message submitted via contact/support forms, plus browser <code>localStorage</code> entries strictly for your active login token, theme preference (light/dark), and draft auto-save.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                2. How Your Information Is Used
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                <li>Authenticating participant/admin accounts, sending OTP verification codes, and resetting forgotten passwords.</li>
                <li>Managing manuscript screening, peer review, committee decisions, and status notifications.</li>
                <li>Verifying registration fee payments, issuing official PDF receipts, unlocking QR entry passes, and recording conference check-ins.</li>
                <li>Issuing and verifying digital conference certificates (public certificate verification on <code>/verify-certificate/</code> displays only name, certificate category, issuing institution, issue date, ID, and validity status — never phone numbers or email addresses).</li>
                <li>Coordinating approved NSIT student volunteers and responding to participant/visitor inquiries.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                3. Security &amp; Access Controls
              </h2>
              <p style={{ color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>
                Account and volunteer passwords are stored as cryptographic hashes (bcrypt) and are never displayed in plain text. Uploaded manuscripts are stored in private cloud storage and can be downloaded only by the submitting participant or authorized conference administrators.
              </p>
            </section>

            <section className="cream-note-box">
              <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
                4. Privacy &amp; Data Contact
              </h2>
              <p style={{ color: 'var(--text)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '0.75rem' }}>
                For questions or corrections regarding your conference data, contact the Conference Secretariat:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.875rem', color: 'var(--navy-900)' }}>
                <div><strong>{BROCHURE_DATA.contact.convenor}</strong> (Conference Convenor)</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Mail size={14} style={{ color: 'var(--brand-rose)' }} />
                  <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{BROCHURE_DATA.contact.email}</a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Phone size={14} style={{ color: 'var(--accent-gold)' }} />
                  <span>{BROCHURE_DATA.contact.phone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MapPin size={14} style={{ color: 'var(--accent-gold)' }} />
                  <span>Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna – 801106</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
