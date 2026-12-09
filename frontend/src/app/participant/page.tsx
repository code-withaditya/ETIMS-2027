'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import {
  User, CheckCircle2, FileText, Calendar, CreditCard,
  Clock, MapPin, ArrowRight, ShieldCheck, Download, Award
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { createQrPassPayload } from '@/utils/qrPayload';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';

export default function DelegateDashboardPage() {
  return (
    <DelegateGate>
      <DelegateDashboardContent />
    </DelegateGate>
  );
}

function DelegateDashboardContent() {
  const { session, profile } = useDelegateAuth();

  const userPapers = session ? PaperService.getByDelegateId(session.delegateId) : [];
  const userRegistration = session ? PaymentService.getByDelegateId(session.delegateId) : undefined;

  // Digital ID & Pass Design states (synced via localStorage)
  const [avatarStyle, setAvatarStyle] = useState<'initials' | 'scholar' | 'tech' | 'crest'>('initials');
  const [avatarBgColor, setAvatarBgColor] = useState<'blue' | 'navy' | 'amber' | 'green'>('blue');
  const [showPassModal, setShowPassModal] = useState(false);
  const [passTheme, setPassTheme] = useState<'navy' | 'crest' | 'minimal'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('etims_pass_theme') as any) || 'navy';
    }
    return 'navy';
  });

  const handleThemeChange = (newTheme: 'navy' | 'crest' | 'minimal') => {
    setPassTheme(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('etims_pass_theme', newTheme);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'AR';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const nameStr = profile?.fullName || 'Aditya Raj';
  const categoryStr = profile?.delegateType || 'Student';
  const instStr = profile?.institution || 'Nsit';
  const passId = userRegistration?.id || `REG-ETIMS27-6883`;
  const isPaid = userRegistration?.paymentStatus === 'VERIFIED' || userRegistration?.paymentStatus === 'paid';

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Dashboard Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="badge-pill">Delegate Portal</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)' }}>
            Welcome, {profile?.fullName || session?.email.split('@')[0]}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9375rem', margin: '0.25rem 0 0 0' }}>
            Participant Reference ID: <strong style={{ color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>{session?.delegateId}</strong>
          </p>
        </div>

        <div className="row g-4">
          {/* Left Column: Digital ID Card & Sticky Profile */}
          <div className="col-lg-4">
            <div
              className="card-academic"
              style={{
                position: 'sticky',
                top: '90px',
                padding: '2rem'
              }}
            >
              {/* ETIMS 2027 Digital ID Card (No Photo, Avatar Selector) */}
              <div style={{ textAlign: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--blue-600)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem' }}>
                  ETIMS 2027 Digital ID Card
                </div>

                <div
                  style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    backgroundColor: avatarBgColor === 'navy' ? '#0B1F3A' : avatarBgColor === 'amber' ? '#FEF3C7' : avatarBgColor === 'green' ? '#DCFCE7' : 'var(--blue-50)',
                    color: avatarBgColor === 'navy' ? '#FFFFFF' : avatarBgColor === 'amber' ? '#D97706' : avatarBgColor === 'green' ? '#16A34A' : 'var(--blue-600)',
                    border: '2px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.75rem auto',
                    fontWeight: 800,
                    fontSize: '1.35rem',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  {avatarStyle === 'initials' && getInitials(nameStr)}
                  {avatarStyle === 'scholar' && '🎓'}
                  {avatarStyle === 'tech' && '⚡'}
                  {avatarStyle === 'crest' && '🏛️'}
                </div>

                {/* Avatar Option Selector */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  {[
                    { id: 'initials', label: 'Initials' },
                    { id: 'scholar', label: 'Scholar' },
                    { id: 'tech', label: 'Tech' },
                    { id: 'crest', label: 'Crest' }
                  ].map(av => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarStyle(av.id as any)}
                      style={{
                        padding: '0.15rem 0.4rem',
                        borderRadius: 'var(--radius-pill)',
                        border: avatarStyle === av.id ? '1px solid var(--blue-600)' : '1px solid var(--border)',
                        backgroundColor: avatarStyle === av.id ? 'var(--blue-50)' : 'var(--surface)',
                        color: avatarStyle === av.id ? 'var(--blue-800)' : 'var(--muted)',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {av.label}
                    </button>
                  ))}
                </div>

                {/* Color Palette Selector */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem', marginBottom: '0.75rem' }}>
                  {[
                    { id: 'blue', color: '#2563EB' },
                    { id: 'navy', color: '#0B1F3A' },
                    { id: 'amber', color: '#D97706' },
                    { id: 'green', color: '#16A34A' }
                  ].map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAvatarBgColor(c.id as any)}
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        backgroundColor: c.color,
                        border: avatarBgColor === c.id ? '2px solid var(--navy-900)' : '1px solid var(--border)',
                        cursor: 'pointer',
                        padding: 0
                      }}
                    />
                  ))}
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.15rem' }}>
                  {nameStr}
                </h3>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--blue-600)', textTransform: 'capitalize' }}>
                  {categoryStr} • {instStr}
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.2rem 0.65rem', borderRadius: 'var(--radius-pill)', fontSize: '0.75rem', fontWeight: 700, marginTop: '0.5rem' }}>
                  <CheckCircle2 size={12} />
                  <span>Verified Delegate</span>
                </div>
              </div>

              {/* Pass Verification Card with Scannable QR Code */}
              <div 
                style={{ 
                  backgroundColor: passTheme === 'navy' ? '#F8FAFC' : passTheme === 'crest' ? '#F8FAFC' : '#FFFFFF', 
                  border: passTheme === 'navy' ? '1px solid var(--border)' : passTheme === 'crest' ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
                  borderRadius: '14px', 
                  padding: '1.25rem', 
                  marginBottom: '1.5rem', 
                  textAlign: 'center',
                  boxShadow: passTheme === 'crest' ? '0 4px 12px rgba(11,31,58,0.08)' : 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', textAlign: 'left' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--navy-900)' }}>Pass Verification</span>
                  <span className="badge-pill badge-green" style={{ fontSize: '0.65rem', margin: 0 }}>
                    {isPaid ? 'Paid • Pass Issued' : 'Pending Verification'}
                  </span>
                </div>

                  {/* Scannable QR Code */}
                <div style={{ display: 'inline-block', padding: '0.5rem', backgroundColor: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', boxShadow: 'var(--shadow-sm)' }}>
                  <QRCodeSVG
                    value={createQrPassPayload(passId, passTheme, 'v1')}
                    size={110}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--navy-900)', fontWeight: 700, marginBottom: '0.2rem' }}>
                  {nameStr} ({categoryStr})
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: '0.3rem', fontFamily: 'var(--font-mono)' }}>
                  Pass Code: {passId}
                </div>
                <div style={{ fontSize: '0.6875rem', color: 'var(--muted)', marginBottom: '0.85rem' }}>
                  23–24 July 2027 · NSIT Bihta
                </div>

                <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(passId);
                      alert(`Pass Code "${passId}" copied to clipboard!`);
                    }}
                    className="btn-primary"
                    style={{ flex: 1, fontSize: '0.75rem', padding: '0.4rem', backgroundColor: 'var(--navy-900)', borderColor: 'var(--navy-900)' }}
                  >
                    📋 Copy Pass Code
                  </button>
                  <Link
                    href="/participant/fees"
                    className="btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.4rem' }}
                    title="View Pass & Receipt"
                  >
                    🖨️ View Pass
                  </Link>
                </div>
              </div>

              {/* Profile Details List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.8125rem', paddingTop: '0.25rem', marginBottom: '1.5rem' }}>
                <div>
                  <span style={{ color: 'var(--muted)' }}>Registered Email:</span>
                  <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                    {session?.email}
                  </div>
                </div>

                <div>
                  <span style={{ color: 'var(--muted)' }}>Mobile:</span>
                  <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                    +91 {session?.mobile}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <Link
                  href="/participant/certificates"
                  className="btn-primary"
                  style={{ width: '100%', fontSize: '0.8125rem', padding: '0.5rem', backgroundColor: 'var(--green-700)', borderColor: 'var(--green-700)', textAlign: 'center', textDecoration: 'none' }}
                >
                  🏆 My Verified Certificates
                </Link>

                <Link
                  href="/participant/profile"
                  className="btn-secondary"
                  style={{ width: '100%', fontSize: '0.8125rem', padding: '0.5rem', textAlign: 'center', textDecoration: 'none' }}
                >
                  Edit Profile
                </Link>

                <Link
                  href="/participant/status"
                  className="btn-secondary"
                  style={{ width: '100%', fontSize: '0.8125rem', padding: '0.5rem', textAlign: 'center', textDecoration: 'none' }}
                >
                  View Overall Status
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Six Core Section Cards */}
          <div className="col-lg-8">
            <div className="row g-3">
              
              {/* 1. Call for Papers */}
              <div className="col-md-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div className="icon-tile icon-tile-blue" style={{ marginBottom: '1rem' }}>
                    <FileText size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Call for Papers
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0 }}>
                    Explore verified brochure themes across all 8 technical tracks (T1–T8).
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/call-for-papers"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>Explore Tracks</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* 2. Important Dates */}
              <div className="col-md-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div className="icon-tile icon-tile-amber" style={{ marginBottom: '1rem' }}>
                    <Calendar size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Important Dates
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0 }}>
                    Next deadline: Full paper submission on <strong>30 March 2027</strong>.
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/important-dates"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>Milestone Timeline</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* 3. Paper Submission */}
              <div className="col-md-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div className="icon-tile icon-tile-purple" style={{ marginBottom: '1rem' }}>
                    <Award size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Paper Submission
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0 }}>
                    {userPapers.length > 0
                      ? `You have submitted ${userPapers.length} manuscript(s). Latest: ${userPapers[0].id}`
                      : 'Submit original manuscripts (250–300 words abstract) with co-author credentials.'}
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/delegate/submit-paper"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>{userPapers.length > 0 ? 'Submit Another Paper' : 'Submit Paper Now'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* 4. Registration Fee & Payment */}
              <div className="col-md-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div className="icon-tile icon-tile-green" style={{ marginBottom: '1rem' }}>
                    <CreditCard size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Registration Fee & Payment
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0 }}>
                    {userRegistration?.paymentStatus === 'paid'
                      ? 'Payment completed! View receipt and download your official QR Delegate Pass.'
                      : 'Complete conference fee checkout via PhonePe mock gateway to receive QR check-in pass.'}
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/delegate/fees"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>{userRegistration?.paymentStatus === 'paid' ? 'View Receipt & Pass' : 'Pay Registration Fee'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* 5. My Status */}
              <div className="col-md-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div className="icon-tile icon-tile-blue" style={{ marginBottom: '1rem' }}>
                    <Clock size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    My Status
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0 }}>
                    Track your complete journey from account creation and paper review to payment and on-ground check-in.
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/delegate/status"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>Open Status Timeline</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* 6. Venue & Contact */}
              <div className="col-md-6">
                <div className="card-academic" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '1.75rem' }}>
                  <div className="icon-tile icon-tile-amber" style={{ marginBottom: '1rem' }}>
                    <MapPin size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Venue & Contact
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.5, flex: 1, margin: 0 }}>
                    Physical mode at NSIT Bihta, Patna. Travel coordinates and Convenor Dr. Atif Hussain&apos;s desk.
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/contact"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>Venue Information</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
