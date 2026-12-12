import React from 'react';
import Link from 'next/link';
import { FileCheck2, ArrowLeft } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function TermsPage() {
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
            <div className="icon-tile icon-tile-purple">
              <FileCheck2 size={20} />
            </div>
            <div>
              <div className="badge-pill" style={{ marginBottom: '0.25rem' }}>Conference Guidelines</div>
              <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--burgundy)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', margin: 0 }}>
                Terms &amp; Conditions
              </h1>
            </div>
          </div>

          <p style={{ color: 'var(--muted)', fontSize: '0.925rem', lineHeight: 1.65, marginBottom: '1.75rem' }}>
            Participation in the 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027) at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna is governed by the published conference rules below.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <section>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                1. Participant Accounts &amp; Registration
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                <li>Participants must provide accurate personal, institutional, and contact information during sign-up and profile completion, and keep their login credentials confidential.</li>
                <li>Registration fees follow the published category slabs (Early Bird / Regular) and require manual Finance Committee verification of submitted UTR/transaction references and screenshot proofs before the Official Receipt and QR Pass unlock.</li>
                <li>ETIMS 2027 is conducted in physical mode on 23–24 July 2027 (dates tentative) at NSIT Bihta, Patna. Attendees must present their QR Pass (digital or printed) and a valid institutional/photo ID at the registration desk.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                2. Paper Submission, Originality &amp; Peer Review
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                <li>Submissions must be original, unpublished research or review papers aligned with Tracks T1–T8, with an abstract of 250–300 words and manuscript uploaded in PDF or DOCX format (up to 10 MB).</li>
                <li>Manuscripts undergo preliminary screening for relevance, originality, and similarity, followed by independent peer review. Acceptance decisions are made exclusively by the conference review committee.</li>
                <li>At least one author of each accepted manuscript must complete registration and present the work in person at NSIT Bihta.</li>
                <li>The organizing committee is exploring publication arrangements with an established academic publisher; proceedings outlet, indexing status, and any publication charges will be announced only after formal confirmation. No publication or indexing guarantee is made.</li>
              </ul>
            </section>

            <section>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                3. Conduct &amp; Platform Use
              </h2>
              <p style={{ color: 'var(--text)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>
                Participants, authors, and volunteers are expected to uphold academic integrity and professional conduct throughout submissions, peer review, and on-campus conference sessions. Duplicate, fabricated, or fraudulent payment/certificate claims are rejected and logged for administrative review.
              </p>
            </section>

            <div className="cream-note-box" style={{ fontSize: '0.88rem', color: 'var(--text)' }}>
              Questions regarding these terms may be directed to <strong>{BROCHURE_DATA.contact.convenor}</strong> at{' '}
              <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{BROCHURE_DATA.contact.email}</a>{' '}
              or <span className="tabular-nums">{BROCHURE_DATA.contact.phone}</span>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
