import React from 'react';
import Link from 'next/link';
import { LifeBuoy, Mail, Phone, MapPin, LogIn, CreditCard, QrCode, FileText, ArrowRight, ArrowLeft } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function SupportPage() {
  const helpTopics = [
    {
      icon: LogIn,
      title: 'Login & Account Access',
      desc: 'Sign in with your registered email and password, or reset your password using OTP verification.',
      href: '/participant/login',
      cta: 'Go to Participant Login',
    },
    {
      icon: CreditCard,
      title: 'Registration Fee & Payment',
      desc: 'Pay via UPI/QR or bank transfer, upload your UTR and screenshot proof, and download your verified PDF receipt.',
      href: '/participant/fees',
      cta: 'Open Fee & Payment',
    },
    {
      icon: QrCode,
      title: 'Digital Pass & Certificates',
      desc: 'Download your Verified Participant Pass (PDF) after fee approval, or verify a certificate ID.',
      href: '/verify-certificate',
      cta: 'Verify Certificate',
    },
    {
      icon: FileText,
      title: 'Paper Upload & Tracking',
      desc: 'Submit original PDF or DOCX manuscripts (up to 10 MB, 250–300 word abstract) and track review stages.',
      href: '/participant/submit-paper',
      cta: 'Submit or Track Paper',
    },
  ];

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '960px' }}>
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

        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <LifeBuoy size={13} /> Participant Helpdesk
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', color: 'var(--burgundy)', fontSize: 'clamp(1.85rem, 3.5vw, 2.5rem)', marginBottom: '0.5rem' }}>
            ETIMS 2027 Support Center
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem', maxWidth: '640px', margin: '0 auto' }}>
            Quick guidance for participant login, fee verification, digital QR passes, and manuscript uploads.
          </p>
        </div>

        {/* Help Cards */}
        <div className="row g-3" style={{ marginBottom: '2rem' }}>
          {helpTopics.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="col-md-6">
                <div className="card-academic" style={{ height: '100%', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                  <div>
                    <div className="icon-tile icon-tile-blue" style={{ marginBottom: '0.85rem' }}>
                      <Icon size={18} />
                    </div>
                    <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                      {item.title}
                    </h2>
                    <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.55, margin: 0 }}>
                      {item.desc}
                    </p>
                  </div>
                  <Link
                    href={item.href}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--burgundy)', fontWeight: 700, fontSize: '0.825rem', textDecoration: 'none' }}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Secretariat Contact Card */}
        <div className="card-academic" style={{ padding: '2rem' }}>
          <div className="row g-4 align-items-center">
            <div className="col-md-8">
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
                Direct Secretariat Contact
              </h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1rem', lineHeight: 1.6 }}>
                Need help from the organizing team? Reach out to the Conference Convenor or submit an inquiry online.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.9rem', color: 'var(--navy-900)' }}>
                <div><strong>{BROCHURE_DATA.contact.convenor}</strong> · Conference Convenor, Department of Civil Engineering</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={15} style={{ color: 'var(--brand-rose)' }} />
                  <a href={`mailto:${BROCHURE_DATA.contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>{BROCHURE_DATA.contact.email}</a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={15} style={{ color: 'var(--accent-gold)' }} />
                  <a href={`tel:${BROCHURE_DATA.contact.phone.replace(/\s+/g, '')}`} className="tabular-nums" style={{ color: 'var(--text)', fontWeight: 600 }}>{BROCHURE_DATA.contact.phone}</a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MapPin size={15} style={{ color: 'var(--accent-gold)' }} />
                  <span>NSIT Campus, Amhara, Bihta, Patna – 801106, Bihar</span>
                </div>
              </div>
            </div>
            <div className="col-md-4" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link href="/contact" className="btn-primary" style={{ textDecoration: 'none', width: '100%', justifyContent: 'center' }}>
                <span>Send Support Inquiry</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
