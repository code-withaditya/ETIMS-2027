'use client';

import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import {
  User, CheckCircle2, FileText, Calendar, CreditCard,
  Clock, MapPin, ArrowRight, ShieldCheck, Download, Award, Sparkles, Lock, QrCode, UtensilsCrossed
} from 'lucide-react';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { CmsService } from '@/services/cms.service';
import { DEFAULT_REGISTRATION_FORM_CONFIG, mergeRegistrationFormConfig, RegistrationFormConfig } from '@/data/registrationFormData';
import { api } from '@/services/apiClient';
import { downloadBlobSafely } from '@/utils/downloadBlob';
import { generateAndDownloadPassPdf } from '@/utils/passPdf';
import { createQrPassPayload } from '@/utils/qrPayload';
import { compressPortraitPhoto } from '@/utils/imageCompress';
import { DelegateService } from '@/services/delegate.service';

export default function DelegateDashboardPage() {
  return (
    <DelegateGate>
      <DelegateDashboardContent />
    </DelegateGate>
  );
}

function DelegateDashboardContent() {
  const { session, profile, refreshProfile } = useDelegateAuth();
  const [remotePapers, setRemotePapers] = useState<any[] | null>(null);
  const [remoteReg, setRemoteReg] = useState<any | null>(null);
  const [downloadingPass, setDownloadingPass] = useState(false);
  const [regFormConfig, setRegFormConfig] = useState<RegistrationFormConfig>(DEFAULT_REGISTRATION_FORM_CONFIG);

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.registration_form_config) {
          setRegFormConfig(mergeRegistrationFormConfig(settings.registration_form_config));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!session?.delegateId) return;
    Promise.allSettled([
      api.get<{ success: boolean; papers: any[] }>('/papers/my').then((res) => {
        if (Array.isArray(res?.papers)) setRemotePapers(res.papers);
      }),
      api.get<{ success: boolean; registration: any }>('/payments/my').then((res) => {
        const r = res?.registration;
        if (r) {
          setRemoteReg({
            id: r.id,
            delegateId: r.delegate_id,
            delegateName: profile?.fullName || session.name || session.email,
            delegateEmail: session.email,
            delegateMobile: session.mobile || '',
            delegateType: profile?.delegateType || 'student',
            institution: profile?.institution || 'NSIT Bihta',
            categoryCode: r.category_code,
            categoryLabel: r.category_name || 'Participant',
            amountInr: Number(r.amount_paid) || Number(r.base_fee) || 0,
            paymentStatus: r.payment_status,
            receiptNumber: r.receipt_number,
            paidAt: r.paid_at,
            qrPayload: r.qr_payload,
            isCheckedIn: Boolean(r.is_checked_in),
          });
        }
      }),
    ]);
  }, [session?.delegateId, profile?.fullName, profile?.delegateType, profile?.institution, session?.email, session?.mobile, session?.name]);

  const userPapers = remotePapers ?? (session ? PaperService.getByDelegateId(session.delegateId) : []);
  const userRegistration = remoteReg ?? (session ? PaymentService.getByDelegateId(session.delegateId) : undefined);

  // Digital ID avatar states
  const [avatarStyle, setAvatarStyle] = useState<'initials' | 'scholar' | 'tech' | 'crest'>('initials');
  const [avatarBgColor, setAvatarBgColor] = useState<'blue' | 'navy' | 'amber' | 'green'>('blue');
  const [avatarMode, setAvatarMode] = useState<'auto' | 'stylized'>('auto');
  const [uploadingAvatarPhoto, setUploadingAvatarPhoto] = useState(false);
  const [avatarPhotoMsg, setAvatarPhotoMsg] = useState<string | null>(null);
  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleQuickPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !session) return;
    setUploadingAvatarPhoto(true);
    setAvatarPhotoMsg(null);
    try {
      const compressed = await compressPortraitPhoto(file, 360, 0.82);
      const nowIso = new Date().toISOString();
      const baseProfile = profile || {
        id: `PROF-${session.delegateId}`,
        delegateId: session.delegateId,
        fullName: session.name || session.email?.split('@')[0] || 'Participant',
        email: session.email,
        mobile: session.mobile || '',
        delegateType: 'student' as const,
        institution: 'NSIT Bihta',
        city: 'Patna',
        state: 'Bihar',
        country: 'India',
        roleAtConference: 'attendee' as const,
        tracksOfInterest: [],
        accommodationNeeded: false,
        mealPreference: 'Vegetarian',
        mealNeeded: true,
        consentPrivacy: true,
        consentUpdates: true,
        consentAccurate: true,
        createdAt: nowIso,
        updatedAt: nowIso,
        feeCategoryCode: 'UG_STUDENT',
      };
      await DelegateService.saveProfileRemote({
        ...baseProfile,
        photoUrl: compressed,
        updatedAt: nowIso,
      });
      await refreshProfile();
      setAvatarMode('auto');
      setAvatarPhotoMsg('Photo saved to ID card.');
    } catch (err: any) {
      setAvatarPhotoMsg(err?.message || 'Failed to update photo.');
    } finally {
      setUploadingAvatarPhoto(false);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'AR';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const [downloadingDashReceipt, setDownloadingDashReceipt] = useState(false);
  const [dashReceiptError, setDashReceiptError] = useState<string | null>(null);
  const dashReceiptLockRef = useRef(false);

  const handleDownloadDashReceipt = async (regId: string, receiptNum?: string) => {
    if (dashReceiptLockRef.current) return;
    dashReceiptLockRef.current = true;
    setDownloadingDashReceipt(true);
    setDashReceiptError(null);
    try {
      const res = await api.getBlob(`/payments/receipt/${regId}`);
      if (!res || res.byteLength === 0) throw new Error('Generated PDF was empty.');
      const blob = new Blob([res], { type: 'application/pdf' });







      downloadBlobSafely(blob, `${receiptNum || 'ETIMS2027-Receipt'}.pdf`);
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
      dashReceiptLockRef.current = false;
      setDownloadingDashReceipt(false);
    }
  };
  const nameStr = profile?.fullName || session?.name || session?.email?.split('@')[0] || 'Participant';
  const categoryStr = profile?.delegateType || 'Student';
  const instStr = profile?.institution || 'NSIT Bihta';
  const participantCode = profile?.participantCode || session?.delegateId || 'ETIMS27-P-0001';
  const regStatusUp = String(userRegistration?.paymentStatus || '').toUpperCase();
  const isVerified = regStatusUp === 'VERIFIED' || regStatusUp === 'PAID' || regStatusUp === 'SUCCESS';
  const isPendingVerification = regStatusUp === 'PENDING_VERIFICATION' || regStatusUp === 'PENDING';
  const hasPaper = userPapers.length > 0;
  const isPaid = isVerified;
  const isProfileDone = !!profile;
  const completedSteps = [isProfileDone, isPaid, hasPaper, isVerified].filter(Boolean).length;
  const progressPct = Math.round((completedSteps / 4) * 100);

  const nextAction = !isProfileDone
    ? {
        badge: 'Step 1 of 4 • Action Needed',
        title: 'Complete Your Participant Profile',
        desc: 'Add your institution, category, and contact details so your fee slab and pass are configured accurately.',
        cta: 'Complete Profile',
        href: '/participant/profile',
        accent: 'var(--burgundy)',
      }
    : !userRegistration
      ? {
          badge: 'Next Action • Unlock Pass',
          title: 'Complete Registration Fee Payment',
          desc: 'Pay your registration fee and upload your transaction screenshot to unlock your verified QR Conference Pass and Receipt.',
          cta: 'Pay Registration Fee',
          href: '/participant/fees',
          accent: '#BE185D',
        }
      : isPendingVerification
        ? {
            badge: 'Under Review • Finance Desk',
            title: 'Payment Verification in Progress',
            desc: 'Your payment proof has been received. Once verified by the Finance Committee, your QR Pass and Receipt will unlock automatically.',
            cta: 'Check Payment Status',
            href: '/participant/fees',
            accent: '#B45309',
          }
        : !hasPaper
          ? {
              badge: 'Pass Active • Optional Research Track',
              title: 'Submit Your Research Paper',
              desc: 'Your registration pass is verified! If you are presenting research, submit your full paper before the deadline.',
              cta: 'Submit a Paper',
              href: '/participant/submit-paper',
              accent: '#7A1F3D',
            }
          : {
              badge: 'All Set • Conference Ready',
              title: 'Everything is Ready for ETIMS 2027',
              desc: 'Your profile, verified QR pass, and manuscript submission are active. Track review updates or download your pass anytime.',
              cta: 'Track Paper & Status',
              href: '/participant/status',
              accent: '#15803D',
            };

  const handleDownloadPass = async () => {
    if (!userRegistration || !isVerified || downloadingPass) return;
    setDownloadingPass(true);
    try {
      await generateAndDownloadPassPdf({
        registrationId: userRegistration.id,
        participantName: nameStr,
        participantCode,
        email: session?.email,
        mobile: session?.mobile,
        categoryLabel: userRegistration.categoryLabel || categoryStr,
        institution: instStr,
        receiptNumber: userRegistration.receiptNumber,
        paidAt: userRegistration.paidAt,
        amountInr: userRegistration.amountInr,
        passTheme: 'navy',
        foodIncluded: profile?.mealNeeded !== false,
        mealPreference: profile?.mealPreference || 'Vegetarian',
        photoUrl: avatarMode === 'stylized' ? undefined : profile?.photoUrl,
      });
    } finally {
      setDownloadingPass(false);
    }
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Dashboard Hero Banner + Progress & Next Action */}
        <div
          className="card-academic"
          style={{
            padding: '1.75rem',
            marginBottom: '1.75rem',
            background: 'linear-gradient(135deg, var(--surface) 0%, var(--surface-alt) 100%)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <div className="badge-pill" style={{ marginBottom: '0.4rem' }}>Participant Portal • ETIMS 2027</div>
              <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.65rem, 3.2vw, 2.2rem)', fontWeight: 800, margin: 0 }}>
                Welcome, {nameStr}
              </h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                {categoryStr} • {instStr}
              </p>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-pill)',
                padding: '0.45rem 0.95rem',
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
                }}
                className="btn-secondary"
                style={{ padding: '0.15rem 0.55rem', fontSize: '0.7rem', fontWeight: 700 }}
              >
                Copy
              </button>
            </div>
          </div>

          {/* Progress Bar + Next Action Split */}
          <div className="row g-3 align-items-stretch">
            <div className="col-lg-5">
              <div style={{ height: '100%', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Conference Readiness
                    </span>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-mono)' }}>
                      {completedSteps}/4 Complete ({progressPct}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--surface-alt)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <div style={{ width: `${progressPct}%`, height: '100%', background: 'linear-gradient(90deg, #BE185D 0%, #B45309 100%)', transition: 'width 0.3s ease' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginTop: '0.85rem', fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 600 }}>
                  <span>{isProfileDone ? '✓ Profile' : '○ Profile'}</span>
                  <span>{isPaid ? '✓ Fee Paid' : isPendingVerification ? '◷ Verifying' : '○ Fee'}</span>
                  <span>{hasPaper ? '✓ Paper' : '○ Paper'}</span>
                  <span>{isVerified ? '✓ QR Pass' : '○ Pass'}</span>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div
                style={{
                  height: '100%',
                  backgroundColor: 'var(--surface)',
                  border: `1.5px solid ${nextAction.accent}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div style={{ flex: '1 1 260px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: nextAction.accent, marginBottom: '0.25rem' }}>
                    <Sparkles size={13} />
                    <span>{nextAction.badge}</span>
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.2rem' }}>
                    {nextAction.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                    {nextAction.desc}
                  </div>
                </div>
                <Link
                  href={nextAction.href}
                  className="btn-primary"
                  style={{ whiteSpace: 'nowrap', textDecoration: 'none', padding: '0.55rem 1.1rem', fontSize: '0.825rem' }}
                >
                  <span>{nextAction.cta}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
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

                  {/* Avatar / Optional Uploaded Photo Circle */}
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
                      overflow: 'hidden',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                    }}
                  >
                    {profile?.photoUrl && avatarMode !== 'stylized' ? (
                      <img src={profile.photoUrl} alt={nameStr} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                    ) : (
                      <>
                        {avatarStyle === 'initials' && getInitials(nameStr)}
                        {avatarStyle === 'scholar' && '🎓'}
                        {avatarStyle === 'tech' && '⚡'}
                        {avatarStyle === 'crest' && '🏛️'}
                      </>
                    )}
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

                  {/* Food / Meal Pass Visual Indicator Badge */}
                  <div
                    style={{
                      marginTop: '0.85rem',
                      padding: '0.5rem 0.7rem',
                      borderRadius: '10px',
                      border: `1.5px solid ${profile?.mealNeeded !== false ? '#10B981' : '#EF4444'}`,
                      backgroundColor: profile?.mealNeeded !== false ? '#ECFDF5' : '#FEF2F2',
                      color: profile?.mealNeeded !== false ? '#065F46' : '#991B1B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.45rem',
                      fontSize: '0.74rem',
                      fontWeight: 800,
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          backgroundColor: profile?.mealNeeded !== false ? '#10B981' : '#EF4444',
                          color: '#FFFFFF',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <UtensilsCrossed size={12} />
                      </span>
                      <span>
                        {profile?.mealNeeded !== false
                          ? `FOOD: YES (${profile?.mealPreference && profile.mealPreference !== 'no_meal' ? profile.mealPreference : 'Vegetarian'})`
                          : 'FOOD: NO (OPTED OUT)'}
                      </span>
                    </span>
                    <span
                      style={{
                        padding: '0.12rem 0.45rem',
                        borderRadius: '999px',
                        backgroundColor: profile?.mealNeeded !== false ? '#059669' : '#DC2626',
                        color: '#FFFFFF',
                        fontSize: '0.62rem',
                      }}
                    >
                      {profile?.mealNeeded !== false ? 'ALLOW' : 'NO MEAL'}
                    </span>
                  </div>

                  {/* Hostel Accommodation Allotment Status Banner */}
                  {(profile?.accommodationNeeded || profile?.accommodationStatus) && (
                    <div
                      style={{
                        marginTop: '0.65rem',
                        padding: '0.65rem 0.75rem',
                        borderRadius: '10px',
                        border: `1px solid ${
                          profile?.accommodationStatus === 'APPROVED'
                            ? '#86EFAC'
                            : profile?.accommodationStatus === 'NOT_ALLOTTED'
                            ? '#FECACA'
                            : '#FDE68A'
                        }`,
                        backgroundColor:
                          profile?.accommodationStatus === 'APPROVED'
                            ? '#F0FDF4'
                            : profile?.accommodationStatus === 'NOT_ALLOTTED'
                            ? '#FEF2F2'
                            : '#FFFBEB',
                        fontSize: '0.73rem',
                        color: '#1E293B',
                        lineHeight: 1.45,
                      }}
                    >
                      <div style={{ fontWeight: 800, color: profile?.accommodationStatus === 'APPROVED' ? '#166534' : profile?.accommodationStatus === 'NOT_ALLOTTED' ? '#991B1B' : '#92400E', marginBottom: '0.2rem' }}>
                        Hostel Accommodation:{' '}
                        {profile?.accommodationStatus === 'APPROVED'
                          ? 'ALLOTTED'
                          : profile?.accommodationStatus === 'NOT_ALLOTTED'
                          ? 'NOT ALLOTTED'
                          : 'PENDING ADMIN REVIEW'}
                      </div>
                      {profile?.accommodationStatus === 'APPROVED' && profile?.accommodationAllotment ? (
                        <div>
                          <div>
                            <strong>Ward / Hostel:</strong> {profile.accommodationAllotment.hostelBlock} •{' '}
                            <strong>Room:</strong> {profile.accommodationAllotment.roomNumber}
                          </div>
                          <div>
                            <strong>Dates:</strong> {profile.accommodationAllotment.fromDate} to {profile.accommodationAllotment.toDate}
                          </div>
                        </div>
                      ) : profile?.accommodationStatus === 'NOT_ALLOTTED' ? (
                        <div style={{ color: '#991B1B' }}>
                          {profile?.accommodationNote || 'You have not been allotted hostel accommodation for this event.'}
                        </div>
                      ) : (
                        <div style={{ color: '#92400E' }}>
                          Your hostel request is queued for allotment by the Admin desk.
                        </div>
                      )}
                    </div>
                  )}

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
                          onClick={() => {
                            setAvatarStyle(av.id as any);
                            setAvatarMode('stylized');
                          }}
                          style={{
                            padding: '0.15rem 0.4rem',
                            borderRadius: 'var(--radius-pill)',
                            border: ((avatarMode === 'stylized' || !profile?.photoUrl) && avatarStyle === av.id) ? '1px solid #7A1CAC' : '1px solid #CBD5E1',
                            backgroundColor: ((avatarMode === 'stylized' || !profile?.photoUrl) && avatarStyle === av.id) ? '#F3E8FF' : '#FFFFFF',
                            color: ((avatarMode === 'stylized' || !profile?.photoUrl) && avatarStyle === av.id) ? '#7A1CAC' : '#475569',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {av.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginBottom: '0.45rem' }}>
                      {[
                        { id: 'blue', color: '#2563EB' },
                        { id: 'navy', color: '#0B1F3A' },
                        { id: 'amber', color: '#D97706' },
                        { id: 'green', color: '#16A34A' }
                      ].map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setAvatarBgColor(c.id as any);
                            setAvatarMode('stylized');
                          }}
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

                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <input
                        ref={avatarFileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleQuickPhotoUpload}
                        style={{ display: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => avatarFileInputRef.current?.click()}
                        disabled={uploadingAvatarPhoto}
                        style={{
                          padding: '0.2rem 0.55rem',
                          borderRadius: 'var(--radius-pill)',
                          border: '1px solid #BE185D',
                          backgroundColor: '#FDF2F8',
                          color: '#BE185D',
                          fontSize: '0.66rem',
                          fontWeight: 700,
                          cursor: uploadingAvatarPhoto ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {uploadingAvatarPhoto ? 'Uploading...' : profile?.photoUrl ? 'Change Photo' : 'Upload Photo'}
                      </button>
                      {profile?.photoUrl && (
                        <button
                          type="button"
                          onClick={() => setAvatarMode(avatarMode === 'stylized' ? 'auto' : 'stylized')}
                          style={{
                            padding: '0.2rem 0.55rem',
                            borderRadius: 'var(--radius-pill)',
                            border: avatarMode !== 'stylized' ? '1px solid #16A34A' : '1px solid #CBD5E1',
                            backgroundColor: avatarMode !== 'stylized' ? '#DCFCE7' : '#FFFFFF',
                            color: avatarMode !== 'stylized' ? '#166534' : '#475569',
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {avatarMode === 'stylized' ? 'Use Uploaded Photo' : '✓ Photo Active'}
                        </button>
                      )}
                    </div>
                    {avatarPhotoMsg && (
                      <div style={{ fontSize: '0.65rem', fontWeight: 600, marginTop: '0.25rem', color: avatarPhotoMsg.includes('saved') ? '#166534' : '#DC2626', textAlign: 'center' }}>
                        {avatarPhotoMsg}
                      </div>
                    )}
                  </div>

                  {/* Compact Pass & Payment Block */}
                  {isVerified && userRegistration ? (
                    <div style={{ backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', borderRadius: 'var(--radius-md)', padding: '0.85rem', marginTop: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#166534', textTransform: 'uppercase' }}>
                          ✓ Verified QR Pass Active
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7A1F3D', fontFamily: 'var(--font-mono)' }}>
                          ₹{Number(userRegistration.amountInr || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.65rem', backgroundColor: '#FFFFFF', padding: '0.5rem', borderRadius: '8px', border: '1px solid #BBF7D0' }}>
                        <QRCodeSVG
                          value={createQrPassPayload(userRegistration.id, 'navy', 'v1')}
                          size={64}
                          level="M"
                          includeMargin={false}
                        />
                        <div style={{ fontSize: '0.72rem', color: '#1E293B', lineHeight: 1.4 }}>
                          <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{userRegistration.id}</div>
                          <div style={{ color: '#475569' }}>Receipt: {userRegistration.receiptNumber || 'Issued'}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <button
                          type="button"
                          onClick={handleDownloadPass}
                          disabled={downloadingPass}
                          className="btn-primary"
                          style={{ width: '100%', fontSize: '0.75rem', padding: '0.4rem 0.6rem', cursor: downloadingPass ? 'not-allowed' : 'pointer' }}
                        >
                          <QrCode size={13} /> {downloadingPass ? 'Preparing...' : 'Download Pass (PDF)'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadDashReceipt(userRegistration.id, userRegistration.receiptNumber)}
                          disabled={downloadingDashReceipt}
                          className="btn-secondary"
                          style={{ width: '100%', fontSize: '0.72rem', padding: '0.32rem 0.5rem', backgroundColor: '#FFFFFF', color: '#166534', borderColor: '#86EFAC', cursor: downloadingDashReceipt ? 'not-allowed' : 'pointer' }}
                        >
                          <Download size={13} /> {downloadingDashReceipt ? 'Preparing...' : 'Download Receipt (PDF)'}
                        </button>
                      </div>
                      {dashReceiptError && (
                        <div style={{ fontSize: '0.68rem', color: '#DC2626', marginTop: '0.25rem', fontWeight: 600 }}>
                          {dashReceiptError}
                        </div>
                      )}

                      {/* Optional Admin-Controlled Meal QR Pass */}
                      {regFormConfig.meal.mealQrEnabled && (
                        <div style={{ marginTop: '0.8rem', paddingTop: '0.75rem', borderTop: '1px dashed #86EFAC' }}>
                          {profile?.mealNeeded !== false ? (
                            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '0.65rem', border: '1px solid #99F6E4' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem', fontWeight: 800, color: '#0F766E', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                                <UtensilsCrossed size={12} /> {regFormConfig.meal.mealQrTitle}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                <QRCodeSVG
                                  value={`ETIMS27|MEAL|${participantCode || session?.delegateId}|${profile?.mealPreference || 'Vegetarian'}`}
                                  size={58}
                                  level="M"
                                  includeMargin={false}
                                />
                                <div style={{ fontSize: '0.72rem', color: '#1E293B', lineHeight: 1.4 }}>
                                  <div style={{ fontWeight: 700, color: '#0F766E' }}>
                                    Menu: {profile?.mealPreference || 'Vegetarian'}
                                  </div>
                                  <div style={{ fontSize: '0.68rem', color: '#475569' }}>
                                    Show at food counter during meal slots
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div style={{ fontSize: '0.72rem', color: '#475569', backgroundColor: '#F8FAFC', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                              <strong>Meal Preference:</strong> Opted Out (No Meal QR required)
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 'var(--radius-md)', padding: '0.75rem', marginTop: '1rem', fontSize: '0.75rem', color: '#92400E' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                        <Lock size={13} />
                        <span>{isPendingVerification ? 'Pass Pending Verification' : 'QR Pass Locked'}</span>
                      </div>
                      <div style={{ marginBottom: '0.5rem' }}>
                        {isPendingVerification
                          ? 'Your payment proof is being verified by the Finance Committee.'
                          : 'Complete your registration fee payment to unlock your QR Entry Pass.'}
                      </div>
                      <Link href="/participant/fees" style={{ fontWeight: 800, color: '#B45309', textDecoration: 'underline' }}>
                        {isPendingVerification ? 'View Verification Status →' : 'Go to Fee Payment →'}
                      </Link>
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
                      href="/tracks"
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
                      href="/participant/submit-paper"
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
                    {isPaid
                      ? 'Payment verified! View your official receipt and download your QR Participant Pass.'
                      : isPendingVerification
                        ? 'Payment proof uploaded and currently under Finance Committee review.'
                        : 'Pay your conference registration fee via UPI / bank transfer to unlock your QR check-in pass.'}
                  </p>
                  <div style={{ marginTop: '1.25rem' }}>
                    <Link
                      href="/participant/fees"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 700 }}
                    >
                      <span>{isPaid ? 'View Receipt & Pass' : isPendingVerification ? 'Check Verification' : 'Pay Registration Fee'}</span>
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
                      href="/participant/status"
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
                      href="/venue"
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
