'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import {
  User, CheckCircle2, FileText, Calendar, CreditCard,
  Clock, MapPin, ArrowRight, ShieldCheck, Download, Award
} from 'lucide-react';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { api } from '@/services/apiClient';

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

  // Digital ID avatar states
  const [avatarStyle, setAvatarStyle] = useState<'initials' | 'scholar' | 'tech' | 'crest'>('initials');
  const [avatarBgColor, setAvatarBgColor] = useState<'blue' | 'navy' | 'amber' | 'green'>('blue');

  const getInitials = (name?: string) => {
    if (!name) return 'AR';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const [downloadingDashReceipt, setDownloadingDashReceipt] = useState(false);
  const [dashReceiptError, setDashReceiptError] = useState<string | null>(null);

  const handleDownloadDashReceipt = async (regId: string, receiptNum?: string) => {
    setDownloadingDashReceipt(true);
    setDashReceiptError(null);
    try {
      const res = await api.getBlob(`/payments/receipt/${regId}`);
      const blob = new Blob([res], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${receiptNum || 'ETIMS2027-Receipt'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      if (err?.status === 401) {
        setDashReceiptError('Please log in again.');
      } else if (err?.status === 403) {
        setDashReceiptError('Forbidden.');
      } else if (err?.status === 409) {
        setDashReceiptError('Payment not verified yet.');
      } else if (err?.status === 404) {
        setDashReceiptError('Receipt not found.');
      } else {
        setDashReceiptError(err?.message || 'Failed to download PDF.');
      }
    } finally {
      setDownloadingDashReceipt(false);
    }
  };
  const nameStr = profile?.fullName || 'Aditya Raj';
  const categoryStr = profile?.delegateType || 'Student';
  const instStr = profile?.institution || 'Nsit';
  const participantCode = profile?.participantCode || session?.delegateId || 'ETIMS27-P-0001';
  const isVerified = userRegistration?.paymentStatus === 'VERIFIED';
  const hasPaper = userPapers.length > 0;
  const isPaid = userRegistration?.paymentStatus === 'VERIFIED';

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Dashboard Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div className="badge-pill" style={{ marginBottom: '0.35rem' }}>Participant Portal</div>
              <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', fontWeight: 800, margin: 0 }}>
                Welcome, {profile?.fullName || session?.email.split('@')[0]}
              </h1>
            </div>

            {/* Participant ID Chip with Copy Button */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-pill)',
                padding: '0.4rem 0.9rem',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>Participant ID:</span>
              <code style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-mono)' }}>
                {participantCode}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(participantCode);
                  alert('Participant ID copied to clipboard!');
                }}
                className="btn-secondary"
                style={{ padding: '0.15rem 0.5rem', fontSize: '0.7rem', fontWeight: 700 }}
              >
                Copy
              </button>
            </div>
          </div>
        </div>

        {/* Read-only Quick-Status Row (Registration, Payment, Paper, Pass) */}
        <div className="row g-3" style={{ marginBottom: '2.5rem' }}>
          {[
            {
              title: 'Registration',
              status: profile ? 'Done' : 'Pending',
              dot: profile ? 'bg-emerald-500' : 'bg-amber-500',
              text: profile ? 'Profile completed' : 'Profile pending'
            },
            {
              title: 'Payment',
              status: isPaid ? 'Done' : userRegistration ? 'Pending' : 'Not started',
              dot: isPaid ? 'bg-emerald-500' : userRegistration ? 'bg-amber-500' : 'bg-slate-300',
              text: isPaid ? 'Fee verified (₹' + userRegistration.amountInr + ')' : userRegistration ? 'Under verification' : 'Not paid yet'
            },
            {
              title: 'Paper',
              status: hasPaper ? (String(userPapers[0].status).toUpperCase() === 'ACCEPTED' ? 'Done' : 'Pending') : 'Not started',
              dot: hasPaper ? (String(userPapers[0].status).toUpperCase() === 'ACCEPTED' ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-slate-300',
              text: hasPaper ? `${userPapers.length} submitted (${userPapers[0].status})` : 'No manuscript submitted'
            },
            {
              title: 'Pass',
              status: isVerified ? 'Done' : 'Not started',
              dot: isVerified ? 'bg-emerald-500' : 'bg-slate-300',
              text: isVerified ? 'QR Pass unlocked' : 'Requires verified payment'
            },
          ].map((item, i) => (
            <div className="col-6 col-md-3" key={i}>
              <div
                className="card-academic"
                style={{
                  padding: '1.15rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  height: '100%',
                  backgroundColor: 'var(--surface)'
                }}
              >
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: item.status === 'Done' ? '#10B981' : item.status === 'Pending' ? '#F59E0B' : '#CBD5E1',
                    boxShadow: item.status === 'Done' ? '0 0 8px rgba(16, 185, 129, 0.4)' : 'none',
                    flexShrink: 0
                  }}
                />
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.925rem', fontWeight: 800, color: 'var(--navy-900)', marginTop: '0.1rem' }}>
                    {item.status}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.1rem' }}>
                    {item.text}
                  </div>
                </div>
              </div>
            </div>
          ))}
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
              {/* ETIMS 2027 Digital ID Card (Fixed burgundy-to-rose header band, theme-independent warm-white body) */}
              <div
                style={{
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  border: '1px solid var(--border)',
                  marginBottom: '1.5rem',
                  backgroundColor: '#FFFCF7',
                  boxShadow: 'var(--shadow-md)',
                  color: '#1E293B'
                }}
              >
                {/* Header Band */}
                <div
                  style={{
                    background: 'linear-gradient(135deg, #7A1CAC 0%, #D91656 100%)',
                    padding: '1.25rem 1rem',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.65rem', fontWeight: 800, opacity: 0.9, letterSpacing: '0.06em' }}>
                    <span>NSIT BIHTA, PATNA</span>
                    <span>ETIMS 2027</span>
                  </div>

                  {/* Avatar Circle */}
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '50%',
                      backgroundColor: avatarBgColor === 'navy' ? '#0B1F3A' : avatarBgColor === 'amber' ? '#FEF3C7' : avatarBgColor === 'green' ? '#DCFCE7' : '#FFFFFF',
                      color: avatarBgColor === 'navy' ? '#FFFFFF' : avatarBgColor === 'amber' ? '#D97706' : avatarBgColor === 'green' ? '#16A34A' : '#7A1CAC',
                      border: '3px solid rgba(255, 255, 255, 0.8)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 0.5rem auto',
                      fontWeight: 800,
                      fontSize: '1.25rem',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}
                  >
                    {avatarStyle === 'initials' && getInitials(nameStr)}
                    {avatarStyle === 'scholar' && '🎓'}
                    {avatarStyle === 'tech' && '⚡'}
                    {avatarStyle === 'crest' && '🏛️'}
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF', margin: '0 0 0.15rem 0', textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                    {nameStr}
                  </h3>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#FFEDD5', textTransform: 'capitalize' }}>
                    {categoryStr} • {instStr}
                  </div>
                </div>

                {/* ID Card Body */}
                <div style={{ padding: '1.25rem', backgroundColor: '#FFFCF7', color: '#1E293B', textAlign: 'left' }}>
                  {/* Verified Participant Badge Only When Verified */}
                  {isVerified && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#DCFCE7', color: '#166534', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-pill)', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.85rem' }}>
                      <CheckCircle2 size={12} />
                      <span>Verified Participant</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.78rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.35rem' }}>
                      <span style={{ color: '#64748B', fontWeight: 600 }}>Participant ID:</span>
                      <span style={{ color: '#0F172A', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{participantCode}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.35rem' }}>
                      <span style={{ color: '#64748B', fontWeight: 600 }}>Email:</span>
                      <span style={{ color: '#0F172A', fontWeight: 600, wordBreak: 'break-all', maxWidth: '60%', textAlign: 'right' }}>{session?.email}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.35rem' }}>
                      <span style={{ color: '#64748B', fontWeight: 600 }}>Mobile:</span>
                      <span style={{ color: '#0F172A', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>+91 {session?.mobile || '9876543210'}</span>
                    </div>
                  </div>

                  {/* Avatar Picker & Color Dots inside ID Card */}
                  <div style={{ marginTop: '1.15rem', paddingTop: '1rem', borderTop: '1px dashed #CBD5E1' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '0.4rem', textAlign: 'center' }}>
                      Customize Avatar Style & Color
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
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
                            border: avatarStyle === av.id ? '1px solid #7A1CAC' : '1px solid #CBD5E1',
                            backgroundColor: avatarStyle === av.id ? '#F3E8FF' : '#FFFFFF',
                            color: avatarStyle === av.id ? '#7A1CAC' : '#475569',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {av.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem' }}>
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
                            border: avatarBgColor === c.id ? '2px solid #0F172A' : '1px solid #CBD5E1',
                            cursor: 'pointer',
                            padding: 0
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Compact Payment Received Block */}
                  {userRegistration?.paymentStatus === 'VERIFIED' && (
                    <div style={{ backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', borderRadius: 'var(--radius-md)', padding: '0.65rem', marginTop: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>
                          ✓ Payment Received
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7A1CAC', fontFamily: 'var(--font-mono)' }}>
                          ₹{Number(userRegistration.amountInr || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#15803D', marginBottom: '0.4rem', fontFamily: 'var(--font-mono)' }}>
                        {userRegistration.receiptNumber}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadDashReceipt(userRegistration.id, userRegistration.receiptNumber)}
                        disabled={downloadingDashReceipt}
                        className="btn-primary"
                        style={{ width: '100%', fontSize: '0.72rem', padding: '0.3rem 0.5rem', backgroundColor: '#15803D', borderColor: '#15803D', cursor: downloadingDashReceipt ? 'not-allowed' : 'pointer' }}
                      >
                        <Download size={13} /> {downloadingDashReceipt ? 'Downloading...' : 'Download Receipt (PDF)'}
                      </button>
                      {dashReceiptError && (
                        <div style={{ fontSize: '0.68rem', color: '#DC2626', marginTop: '0.25rem', fontWeight: 600 }}>
                          {dashReceiptError}
                        </div>
                      )}
                    </div>
                  )}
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
                  <div style={{ marginTop: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <Link
                      href="/delegate/status"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>Open Status Timeline</span>
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      href="/papers/status"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--burgundy)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>Track Paper Status</span>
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
