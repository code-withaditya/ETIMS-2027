'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { downloadBlobSafely } from '@/utils/downloadBlob';
import { generateAndDownloadPassPdf } from '@/utils/passPdf';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { PaymentService } from '@/services/payment.service';
import { api } from '@/services/apiClient';
import { CmsService } from '@/services/cms.service';
import { resolveFeeCategory, getFeeDetailsByCategoryCode } from '@/utils/feeCategory';
import { createQrPassPayload } from '@/utils/qrPayload';
import { calculateFee } from '@/utils/feeCalc';
import { BROCHURE_DATA } from '@/data/brochureData';
import {
  CreditCard, QrCode, CheckCircle2, ShieldCheck, Printer,
  ArrowRight, Smartphone, Building, RefreshCw, AlertCircle, Clock, Download
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DelegateFeesPage() {
  return (
    <DelegateGate>
      <DelegateFeesContent />
    </DelegateGate>
  );
}

function DelegateFeesContent() {
  const router = useRouter();
  const { session, profile } = useDelegateAuth();
  const [activeReg, setActiveReg] = useState(session ? PaymentService.getByDelegateId(session.delegateId) : undefined);

  // Read shared theme state
  const [passTheme, setPassTheme] = useState<'navy' | 'crest' | 'minimal'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('etims_pass_theme') as any) || 'navy';
    }
    return 'navy';
  });

  const [downloadingReceipt, setDownloadingReceipt] = useState(false);
  const [downloadingPass, setDownloadingPass] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [passDownloadError, setPassDownloadError] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSubmitError, setPaymentSubmitError] = useState<string | null>(null);
  const receiptLockRef = useRef(false);
  const passLockRef = useRef(false);

  const handleDownloadReceipt = async () => {
    if (!activeReg || receiptLockRef.current) return;
    receiptLockRef.current = true;
    setDownloadingReceipt(true);
    setDownloadError(null);
    try {
      const res = await api.getBlob(`/payments/receipt/${activeReg.id}`);
      if (!res || res.byteLength === 0) {
        throw new Error('Generated PDF was empty. Please try again.');
      }
      const blob = new Blob([res], { type: 'application/pdf' });
      downloadBlobSafely(blob, `${activeReg.receiptNumber || 'ETIMS2027-Receipt'}.pdf`);
    } catch (err: any) {
      if (err?.status === 401) {
        setDownloadError('Please log in again.');
      } else if (err?.status === 403) {
        setDownloadError('Forbidden: You do not have permission to view this receipt.');
      } else if (err?.status === 409) {
        setDownloadError('Payment not verified yet.');
      } else if (err?.status === 404) {
        setDownloadError('Receipt not found.');
      } else {
        setDownloadError(err?.message || 'Failed to download receipt PDF.');
      }
    } finally {
      receiptLockRef.current = false;
      setDownloadingReceipt(false);
    }
  };

  const handleDownloadPass = async () => {
    if (!activeReg || passLockRef.current) return;
    passLockRef.current = true;
    setDownloadingPass(true);
    setPassDownloadError(null);
    try {
      await generateAndDownloadPassPdf({
        registrationId: activeReg.id,
        participantName: profile?.fullName || activeReg.delegateName || session?.name || 'Participant',
        participantCode: profile?.participantCode || activeReg.id,
        email: activeReg.delegateEmail || session?.email,
        mobile: activeReg.delegateMobile || session?.mobile,
        categoryLabel: activeReg.categoryLabel,
        institution: profile?.institution || activeReg.institution || 'NSIT Bihta',
        receiptNumber: activeReg.receiptNumber,
        paidAt: activeReg.paidAt,
        amountInr: activeReg.amountInr,
        passTheme,
        foodIncluded: profile?.mealNeeded !== false,
        mealPreference: profile?.mealPreference || 'Vegetarian',
        photoUrl: profile?.photoUrl,
      });
    } catch (err: any) {
      setPassDownloadError(err?.message || 'Failed to generate Pass PDF.');
    } finally {
      passLockRef.current = false;
      setDownloadingPass(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    const syncTheme = () => {
      const stored = localStorage.getItem('etims_pass_theme') as any;
      if (stored) {
        setPassTheme((prev) => (prev === stored ? prev : stored));
      }
    };
    window.addEventListener('storage', syncTheme);
    window.addEventListener('focus', syncTheme);
    return () => {
      window.removeEventListener('storage', syncTheme);
      window.removeEventListener('focus', syncTheme);
    };
  }, []);
  const [bankDetails, setBankDetails] = useState({
    name: 'State Bank of India (NSIT Bihta Conference A/C)',
    acc: '39820100012345',
    ifsc: 'SBIN0015123',
    upi: 'nsit.etims2027@sbi'
  });
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [utrNumber, setUtrNumber] = useState('');
  const [selectedPayMethod, setSelectedPayMethod] = useState<'qr' | 'bank' | 'upi' | 'rtgs' | 'neft'>('qr');
  const [utrVerified, setUtrVerified] = useState(false);
  const [utrError, setUtrError] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const submitRef = useRef<boolean>(false);

  // Generate a fresh idempotency key per payment attempt; keep until success.
  const resetIdempotencyKey = () => {
    const key = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `etims-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setIdempotencyKey(key);
    submitRef.current = false;
  };

  const qrPassPayload = useMemo(() => {
    if (activeReg?.paymentStatus !== 'VERIFIED' || !activeReg?.id) return '';
    return createQrPassPayload(activeReg.id, passTheme, 'v1');
  }, [activeReg?.paymentStatus, activeReg?.id, passTheme]);

  const [isLoadingReg, setIsLoadingReg] = useState(true);
  const [regFetchError, setRegFetchError] = useState<string | null>(null);

  const fetchRegistrationStatus = async () => {
    if (!session?.delegateId) {
      setIsLoadingReg(false);
      return;
    }
    setRegFetchError(null);
    try {
      const res = await api.get<{ success: boolean; registration: any }>('/payments/my');
      const r = res?.registration;
      if (r) {
        setActiveReg({
          id: r.id,
          delegateId: r.delegate_id,
          delegateName: profile?.fullName || session.email,
          delegateEmail: session.email,
          delegateMobile: session.mobile || '',
          delegateType: profile?.delegateType || 'student',
          institution: profile?.institution || 'NSIT Bihta',
          categoryCode: r.category_code,
          categoryLabel: r.category_name,
          slab: r.is_early_bird ? 'early' : 'regular',
          amountInr: Number(r.amount_paid) || Number(r.base_fee) || 0,
          paymentStatus: r.payment_status,
          paymentMethod: r.payment_mode || 'bank_transfer',
          transactionId: r.bank_ref_no || r.phonepe_txn_id,
          receiptNumber: r.receipt_number,
          verificationNote: r.verification_note || '',
          qrPayload: r.qr_payload,
          paidAt: r.paid_at,
          isCheckedIn: Boolean(r.is_checked_in),
          createdAt: r.created_at,
        } as any);
      } else {
        setActiveReg(undefined);
      }
    } catch (err: any) {
      setRegFetchError(err?.message || 'Failed to verify payment status.');
    } finally {
      setIsLoadingReg(false);
    }
  };

  useEffect(() => {
    const bName = localStorage.getItem('etims_bank_name');
    const bAcc = localStorage.getItem('etims_bank_acc');
    const bIfsc = localStorage.getItem('etims_bank_ifsc');
    const bUpi = localStorage.getItem('etims_bank_upi');
    const bQr = localStorage.getItem('etims_bank_qr');
    if (bName || bAcc || bIfsc || bUpi) {
      setBankDetails({
        name: bName || bankDetails.name,
        acc: bAcc || bankDetails.acc,
        ifsc: bIfsc || bankDetails.ifsc,
        upi: bUpi || bankDetails.upi
      });
    }
    if (bQr) setQrCodeUrl(bQr);

    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        const b = settings?.bank_upi_settings;
        if (b) {
          setBankDetails({
            name: b.bankName || 'State Bank of India (NSIT Bihta Conference A/C)',
            acc: b.bankAccNo || '39820100012345',
            ifsc: b.bankIfsc || 'SBIN0015123',
            upi: b.upiId || 'nsit.etims2027@sbi',
          });
          if (b.qrCodeUrl) setQrCodeUrl(b.qrCodeUrl);
        }
      });
    CmsService.fetchFees();

    fetchRegistrationStatus();

    // Auto-poll status every 15s to update without manual refresh
    const pollInterval = setInterval(fetchRegistrationStatus, 15000);
    return () => clearInterval(pollInterval);
  }, [session?.delegateId]);

  // Determine applicable fee category
  const feeResolution = resolveFeeCategory(
    profile?.delegateType || 'student',
    profile?.studentDetails?.programmeLevel,
    profile?.roleAtConference
  );

  const feeItem = getFeeDetailsByCategoryCode(feeResolution.categoryCode);
  const feeCalc = calculateFee(feeItem);

  // QR pass renders directly via memoized QRCodeSVG for instant display without canvas redraw lag

  const handleStartPayment = () => {
    if (activeReg?.paymentStatus === 'PENDING_VERIFICATION' || activeReg?.paymentStatus === 'VERIFIED') {
      return;
    }
    resetIdempotencyKey();
    if (!activeReg) {
      const initiated = PaymentService.initiateRegistration(
        session!.delegateId,
        profile?.fullName || 'Delegate',
        session!.email,
        session!.mobile,
        profile?.delegateType || 'student',
        profile?.institution || 'NSIT Bihta',
        feeCalc.categoryCode,
        feeCalc.categoryLabel,
        feeCalc.slab,
        feeCalc.amountInr
      );
      setActiveReg(initiated);
    }
    setShowPaymentModal(true);
  };

  const handleVerifyUtr = () => {
    setUtrError('');
    const clean = utrNumber.trim();
    if (!clean) {
      setUtrError('Please enter a UTR or Transaction Reference Number.');
      setUtrVerified(false);
      return;
    }
    const len = clean.length;
    // Rule 5: 12 digits for UPI/IMPS, 16 characters for NEFT, 22 for RTGS (or 6-30 alphanumeric)
    if (!(len === 12 || len === 16 || len === 22 || (len >= 6 && len <= 30))) {
      setUtrError('Invalid UTR length. Must be 12 digits (UPI/IMPS), 16 chars (NEFT), or 22 chars (RTGS).');
      setUtrVerified(false);
      return;
    }
    if (!/^[a-zA-Z0-9\-_/]+$/.test(clean)) {
      setUtrError('UTR contains invalid symbols. Use alphanumeric and slashes only.');
      setUtrVerified(false);
      return;
    }
    setUtrVerified(true);
  };

  const handlePrintReceiptOnly = () => {
    // Add print-receipt-only class or attribute temporarily
    document.body.classList.add('print-receipt-only-mode');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('print-receipt-only-mode');
    }, 500);
  };

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '820px' }}>
        <div style={{ marginBottom: '1.25rem' }}>
          <Link
            href="/participant"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.9rem', fontSize: '0.8125rem', textDecoration: 'none' }}
          >
            <ArrowRight size={15} style={{ transform: 'rotate(180deg)' }} />
            <span>Return to Dashboard</span>
          </Link>
        </div>

        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Direct Bank Transfer & QR Pass</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
            Registration Fee & QR Verification
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>
            Scan the official NSIT QR code, transfer registration fees, and upload your payment proof screenshot for verification.
          </p>
        </div>

        {/* Loading / Error / Verified / Pending / Unpaid States */}
        {isLoadingReg ? (
          <div className="card-academic" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <RefreshCw size={36} className="fa-spin" style={{ color: 'var(--burgundy)', margin: '0 auto 1rem auto', animation: 'spin 1s linear infinite' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
              Loading Payment & Registration Status...
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: 0 }}>
              Please wait while we retrieve your verified conference pass and fee status.
            </p>
          </div>
        ) : regFetchError ? (
          <div className="card-academic" style={{ padding: '3rem 2rem', textAlign: 'center', border: '2px solid var(--red-300)', backgroundColor: 'var(--red-50)' }}>
            <AlertCircle size={36} style={{ color: 'var(--red-600)', margin: '0 auto 1rem auto' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#991B1B', marginBottom: '0.35rem' }}>
              Failed to Load Payment Status
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#7F1D1D', maxWidth: '450px', margin: '0 auto 1.25rem auto' }}>
              {regFetchError}
            </p>
            <button
              type="button"
              onClick={fetchRegistrationStatus}
              className="btn-primary"
              style={{ padding: '0.5rem 1.5rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
            >
              Retry Connection
            </button>
          </div>
        ) : activeReg && activeReg.paymentStatus === 'VERIFIED' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Success Banner */}
            <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <CheckCircle2 size={28} style={{ color: 'var(--green-600)' }} />
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--green-800)', margin: 0 }}>
                    Payment Verified & Participant Pass Issued
                  </h3>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--green-700)' }}>
                    Receipt: {activeReg.receiptNumber} • Verified on {activeReg.paidAt ? new Date(activeReg.paidAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + ' IST' : 'N/A'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleDownloadPass}
                  disabled={downloadingPass}
                  className="btn-primary"
                  style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem', cursor: downloadingPass ? 'not-allowed' : 'pointer', opacity: downloadingPass ? 0.75 : 1 }}
                >
                  <Download size={15} />
                  <span>{downloadingPass ? 'Preparing...' : 'Download Pass (PDF)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="btn-secondary"
                  style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
                >
                  <Printer size={15} />
                  <span>Print Pass & Receipt</span>
                </button>
              </div>
            </div>
            {passDownloadError && (
              <div style={{ fontSize: '0.8125rem', color: 'var(--red-600)', marginBottom: '1rem', fontWeight: 600 }}>
                {passDownloadError}
              </div>
            )}

            {/* Official QR Delegate Pass Card */}
            <div
              id="printable-delegate-pass"
              className="printable-pass-card"
              style={{
                '--pass-bg': '#FFFDF9',
                '--pass-surface': '#FFFFFF',
                '--pass-ink': '#1F1A1C',
                '--pass-muted': '#6B5B62',
                '--pass-accent': '#B45309',
                '--pass-burgundy': '#7A1F3D',
                '--pass-rose': '#BE185D',
                '--pass-border': 'rgba(190, 24, 93, 0.2)',
                backgroundColor: 'var(--pass-bg)',
                color: 'var(--pass-ink)',
                borderRadius: '16px',
                border: '2px solid var(--pass-rose)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                overflow: 'hidden',
                position: 'relative'
              } as React.CSSProperties}
            >
              {/* Decorative Gold Top Accent Bar */}
              <div style={{ height: '6px', background: 'linear-gradient(90deg, #5C132B 0%, #BE185D 50%, #B45309 100%)' }} />

              {/* Card Header (Burgundy-to-Rose Gradient Band) */}
              <div style={{
                background: 'linear-gradient(135deg, #5C132B 0%, #7A1F3D 50%, #BE185D 100%)',
                color: '#FFFFFF',
                padding: '1.75rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                borderBottom: '3px solid #B45309'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', padding: '4px', flexShrink: 0 }}>
                    <img src="/college-logo.png" alt="NSIT Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 900, letterSpacing: '0.04em', fontFamily: 'var(--font-heading)', color: '#FFFFFF' }}>
                      ETIMS 2027 — VERIFIED PARTICIPANT PASS
                    </div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.9, fontWeight: 500, color: '#FCE7F0' }}>
                      1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
                  <span style={{ backgroundColor: 'rgba(255, 255, 255, 0.18)', color: '#FFFFFF', padding: '0.3rem 0.75rem', borderRadius: '20px', fontSize: '0.8125rem', fontFamily: 'var(--font-mono)', fontWeight: 700, border: '1px solid rgba(255,255,255,0.3)' }}>
                    {activeReg.id}
                  </span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: '#B45309', color: '#FFFFFF', fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.55rem', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <span>Physical Mode</span> • <span>23–24 July 2027</span>
                  </div>
                </div>
              </div>

              {/* Body: QR Code + Delegate Info */}
              <div style={{ padding: '2rem' }}>
                <div className="row align-items-center gy-4 gx-4">
                  
                  {/* Left Column: QR Code */}
                  <div className="col-lg-4 text-center">
                    <div style={{
                      display: 'inline-block',
                      padding: '1rem',
                      backgroundColor: 'var(--pass-surface)',
                      border: '2px solid #B45309',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(180, 83, 9, 0.15)'
                    }}>
                    {qrPassPayload && (
                      <QRCodeSVG
                        value={qrPassPayload}
                        size={180}
                        level="H"
                        includeMargin={true}
                        fgColor={passTheme === 'navy' ? '#0B1F3A' : passTheme === 'crest' ? '#1E293B' : '#0F172A'}
                        bgColor="#FFFFFF"
                        style={{ display: 'block', margin: '0 auto' }}
                      />
                    )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6B5B62', marginTop: '0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 700, letterSpacing: '0.05em' }}>
                      PASS CODE: {activeReg.id}
                    </div>
                  </div>

                  {/* Right Column: Delegate Details */}
                  <div className="col-lg-8">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      
                      {/* Name & Portrait Photo */}
                      <div style={{ borderBottom: '1px solid rgba(190, 24, 93, 0.15)', paddingBottom: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.2rem' }}>Participant Full Name</span>
                          <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#1F1A1C', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                            {activeReg.delegateName}
                          </div>
                        </div>
                        <div
                          style={{
                            width: '62px',
                            height: '62px',
                            borderRadius: '14px',
                            overflow: 'hidden',
                            border: '2px solid #B45309',
                            backgroundColor: '#FCE7F3',
                            color: '#7A1F3D',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '1.2rem',
                            flexShrink: 0,
                          }}
                        >
                          {profile?.photoUrl ? (
                            <img src={profile.photoUrl} alt={activeReg.delegateName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <span>
                              {(activeReg.delegateName || 'P')
                                .split(' ')
                                .map((n: string) => n[0])
                                .join('')
                                .slice(0, 2)
                                .toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Contact Info */}
                      <div className="row g-2">
                        <div className="col-sm-6">
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.15rem' }}>Email Address</span>
                          <div style={{ fontWeight: 600, color: '#1F1A1C', fontSize: '0.875rem', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                            {activeReg.delegateEmail}
                          </div>
                        </div>
                        <div className="col-sm-6">
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.15rem' }}>Mobile Number</span>
                          <div style={{ fontWeight: 600, color: '#1F1A1C', fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                            {activeReg.delegateMobile}
                          </div>
                        </div>
                      </div>

                      {/* Category & Institution */}
                      <div className="row g-2">
                        <div className="col-sm-6">
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.15rem' }}>Registration Category</span>
                          <div style={{ fontWeight: 700, color: '#7A1F3D', fontSize: '0.875rem' }}>
                            {activeReg.categoryLabel}
                          </div>
                        </div>
                        <div className="col-sm-6">
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.15rem' }}>Institution / Affiliation</span>
                          <div style={{ fontWeight: 700, color: '#1F1A1C', fontSize: '0.875rem', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                            {activeReg.institution}
                          </div>
                        </div>
                      </div>

                      {/* Venue & Status Badges */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid rgba(190, 24, 93, 0.15)', paddingTop: '1rem', marginTop: '0.25rem' }}>
                        <div>
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.15rem' }}>Conference Venue</span>
                          <div style={{ fontWeight: 700, color: '#1F1A1C', fontSize: '0.8125rem' }}>
                            Netaji Subhas Institute of Technology, Bihta, Patna – 801106
                          </div>
                        </div>

                        <div>
                          <span style={{ color: '#6B5B62', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, display: 'block', marginBottom: '0.15rem' }}>Credential Status</span>
                          <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            backgroundColor: '#DCFCE7',
                            color: '#166534',
                            border: '1px solid #86EFAC',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            letterSpacing: '0.03em'
                          }}>
                            <CheckCircle2 size={13} /> ISSUED & VERIFIED
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

              {/* Pass Footer Strip (Soft Blush) */}
              <div style={{
                backgroundColor: '#FCE7F0',
                borderTop: '1px solid rgba(190, 24, 93, 0.2)',
                padding: '0.85rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                fontSize: '0.75rem',
                color: '#5C132B',
                fontWeight: 700
              }}>
                <span>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</span>
                <span style={{ color: '#BE185D' }}>Includes Kit, Sessions, Meals & Certificate</span>
              </div>
            </div>

            {/* Payment Receipt Card (Below Pass Card) */}
            <div
              id="printable-payment-receipt"
              className="card-academic printable-receipt-card"
              style={{
                padding: '2rem',
                border: '1px solid var(--green-200)',
                backgroundColor: 'var(--surface)',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-pill)', fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                    <CheckCircle2 size={12} /> Payment Received & Verified
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    Official Payment Receipt — {activeReg.receiptNumber || 'INV-ETIMS-2027'}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                    Netaji Subhas Institute of Technology, Bihta, Patna 801106
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleDownloadReceipt}
                    disabled={downloadingReceipt}
                    className="btn-primary"
                    style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem', backgroundColor: 'var(--green-700)', borderColor: 'var(--green-700)', cursor: downloadingReceipt ? 'not-allowed' : 'pointer', opacity: downloadingReceipt ? 0.7 : 1 }}
                  >
                    <Download size={15} />
                    <span>{downloadingReceipt ? 'Preparing...' : 'Download Receipt (PDF)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintReceiptOnly}
                    className="btn-secondary"
                    style={{ padding: '0.45rem 1rem', fontSize: '0.8125rem' }}
                  >
                    <Printer size={15} />
                    <span>Print Receipt</span>
                  </button>
                </div>
              </div>
              {downloadError && (
                <div style={{ fontSize: '0.8125rem', color: 'var(--red-600)', marginBottom: '1rem', fontWeight: 600 }}>
                  {downloadError}
                </div>
              )}


              <div className="row g-3" style={{ fontSize: '0.875rem' }}>
                <div className="col-sm-6">
                  <div style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>Receipt Number</div>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>{activeReg.receiptNumber || 'N/A'}</div>
                </div>
                <div className="col-sm-6">
                  <div style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>Amount Paid</div>
                  <div style={{ fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-mono)' }}>₹{(activeReg.amountInr || 0).toLocaleString('en-IN')}</div>
                </div>
                <div className="col-sm-6">
                  <div style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>Transaction / UTR Reference</div>
                  <div style={{ fontWeight: 600, color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>{activeReg.transactionId || 'Verified'}</div>
                </div>
                <div className="col-sm-6">
                  <div style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: 700 }}>Verified On</div>
                  <div style={{ fontWeight: 600, color: 'var(--text)' }}>
                    {activeReg.paidAt ? new Date(activeReg.paidAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) + ' IST' : 'N/A'}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <Link href="/participant" className="btn-secondary">
                <span>Return to Dashboard</span>
              </Link>
            </div>
          </div>
        ) : activeReg && activeReg.paymentStatus === 'PENDING_VERIFICATION' ? (
          /* State B: Payment Under Verification / Pending Receipt */
          <div className="card-academic" style={{ padding: '3rem 2rem', textAlign: 'center', backgroundColor: 'var(--amber-50)', borderColor: 'var(--amber-200)' }}>
            <div className="icon-tile" style={{ backgroundColor: '#FEF3C7', color: '#D97706', margin: '0 auto 1.5rem auto', width: '64px', height: '64px', borderRadius: '50%' }}>
              <Clock size={32} />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#92400E', marginBottom: '0.75rem' }}>
              Payment Under Admin Verification
            </h2>
            <p style={{ fontSize: '0.9375rem', color: '#78350F', maxWidth: '600px', margin: '0 auto 1.5rem auto', lineHeight: 1.6 }}>
              Your payment has been recorded. The admin will verify it. Your pass and receipt will be generated after verification.
            </p>
            <p style={{ fontSize: '0.85rem', color: '#78350F', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
              Transaction Reference: <strong>{activeReg.transactionId}</strong>
            </p>
            <div style={{ backgroundColor: 'var(--surface)', padding: '1.25rem', borderRadius: 'var(--radius-md)', maxWidth: '400px', margin: '0 auto 1.5rem auto', textAlign: 'left', fontSize: '0.875rem' }}>
              <div><strong>Registration ID:</strong> {activeReg.id}</div>
              <div><strong>Amount:</strong> ₹{activeReg.amountInr}</div>
              <div><strong>Payment Mode:</strong> {activeReg.paymentMethod?.toUpperCase()}</div>
              <div><strong>Status:</strong> Pending Approval</div>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
              Once approved, your official Participant Pass and QR code will be generated and unlocked here automatically.
            </p>
            <Link href="/participant" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Return to Dashboard
            </Link>
          </div>
        ) : (
          /* State B: Payment Pending / Rejected -> Fee Card & Payment Checkout */
          <div className="row g-4">
            {activeReg && activeReg.paymentStatus === 'REJECTED' && (
              <div className="col-12">
                <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-700)', border: '1px solid #FECACA', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
                  <strong>Previous Payment Rejected:</strong>{' '}
                  {(activeReg as any).verificationNote || 'Your previous payment proof could not be verified. Please verify your UTR and resubmit.'}
                </div>
              </div>
            )}
            <div className="col-lg-6">
              <div className="card-academic" style={{ height: '100%', padding: '2.25rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1.25rem' }}>
                  Auto-Resolved Fee Category
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>Delegate Profile Type:</span>
                    <div style={{ fontWeight: 700, color: 'var(--navy-900)', textTransform: 'capitalize' }}>
                      {profile?.delegateType} ({profile?.studentDetails?.programmeLevel?.toUpperCase() || profile?.roleAtConference})
                    </div>
                  </div>

                  <div>
                    <span style={{ color: 'var(--muted)' }}>Brochure Fee Category:</span>
                    <div style={{ fontWeight: 800, color: 'var(--blue-600)', fontSize: '1.05rem' }}>
                      {feeCalc.categoryLabel}
                    </div>
                  </div>

                  {feeResolution.note && (
                    <div style={{ backgroundColor: 'var(--amber-50)', color: '#92400E', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}>
                      *{feeResolution.note}
                    </div>
                  )}

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                    <span style={{ color: 'var(--muted)' }}>Category Description:</span>
                    <p style={{ color: 'var(--text)', fontSize: '0.8125rem', margin: '0.25rem 0 0 0', lineHeight: 1.5 }}>
                      {feeItem.description}
                    </p>
                  </div>
                </div>

                <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem' }}>
                  <strong>Note:</strong> Fee covers physical attendance, official kit, meals/refreshments for both days, and the verified certificate.
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div
                className="card-dark"
                style={{
                  height: '100%',
                  padding: '2.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--amber-500)', display: 'block', marginBottom: '0.25rem' }}>
                    ORDER BREAKDOWN
                  </span>
                  <h3 style={{ fontSize: '1.35rem', color: '#FFFFFF', marginBottom: '1.25rem' }}>
                    Conference Registration
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: '#94A3B8' }}>Registration Window:</span>
                      <span style={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {feeCalc.slab === 'early' ? 'Early Bird Concession' : 'Regular Rate'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: '#94A3B8' }}>Base Fee:</span>
                      <span style={{ fontWeight: 700, color: '#FFFFFF' }}>{feeCalc.formattedAmount}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: '#94A3B8' }}>Convenience / Processing:</span>
                      <span style={{ fontWeight: 700, color: '#34D399' }}>₹0 (Sponsored)</span>
                    </div>
                  </div>

                  <div style={{
                    background: 'linear-gradient(135deg, var(--burgundy) 0%, var(--rose) 100%)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem 1rem',
                    textAlign: 'center',
                    marginBottom: '1.5rem'
                  }}>
                    <span style={{ fontSize: '0.65rem', color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                      TOTAL AMOUNT DUE
                    </span>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2, display: 'inline-block' }}>
                      {feeCalc.formattedAmount}
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleStartPayment}
                    className="btn-primary"
                    style={{ width: '100%', padding: '0.85rem', backgroundColor: '#0B1F3A', borderColor: '#0B1F3A' }}
                  >
                    <Building size={18} />
                    <span>Direct Bank Transfer & Verification</span>
                  </button>
                  <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.6875rem', color: '#94A3B8' }}>
                    NEFT / RTGS / IMPS / Direct UPI QR with Payment Screenshot Verification
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Direct Bank Transfer & Screenshot Verification Modal */}
        {showPaymentModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(11, 31, 58, 0.75)',
              backdropFilter: 'blur(4px)',
              zIndex: 3000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem'
            }}
          >
            <div
              style={{
                backgroundColor: 'var(--surface)',
                borderRadius: 'var(--radius-xl)',
                width: '100%',
                maxWidth: '520px',
                padding: '2rem',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'var(--navy-900)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                    🏦
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                      Direct Bank Transfer & QR Verification
                    </h4>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--blue-600)', fontWeight: 700 }}>
                      Scan QR code or transfer funds, then upload payment proof
                    </span>
                  </div>
                </div>

                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--navy-900)', fontSize: '1.15rem' }}>
                  {feeCalc.formattedAmount}
                </div>
              </div>

              {/* Payment Method Selector ("How You Pay") */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                  Select Payment Method ("How You Pay") *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.35rem' }}>
                  {[
                    { id: 'qr', label: 'QR Code' },
                    { id: 'bank', label: 'Bank Transfer' },
                    { id: 'upi', label: 'UPI Transfer' },
                    { id: 'rtgs', label: 'RTGS' },
                    { id: 'neft', label: 'NEFT' }
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedPayMethod(m.id as any)}
                      style={{
                        padding: '0.4rem 0.2rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.72rem',
                        fontWeight: 750,
                        border: selectedPayMethod === m.id ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                        backgroundColor: selectedPayMethod === m.id ? 'var(--blue-50)' : 'var(--surface)',
                        color: selectedPayMethod === m.id ? 'var(--blue-800)' : 'var(--muted)',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Context helper based on method */}
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.775rem', color: 'var(--navy-900)' }}>
                {selectedPayMethod === 'qr' || selectedPayMethod === 'upi' ? (
                  <span>📱 <strong>UPI / QR Mode:</strong> Scan QR code or pay to UPI ID <code style={{ color: 'var(--blue-700)', fontWeight: 700 }}>{bankDetails.upi}</code></span>
                ) : (
                  <span>🏦 <strong>Bank / NEFT / RTGS Mode:</strong> Transfer to Acc No <code style={{ color: 'var(--blue-700)', fontWeight: 700 }}>{bankDetails.acc}</code>, IFSC <code style={{ color: 'var(--blue-700)', fontWeight: 700 }}>{bankDetails.ifsc}</code></span>
                )}
              </div>

              {/* QR Code display */}
              {(selectedPayMethod === 'qr' || selectedPayMethod === 'upi') && (
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'inline-block', padding: '0.75rem', backgroundColor: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                    {qrCodeUrl ? (
                      <img src={qrCodeUrl} alt="Conference QR Code" style={{ width: '140px', height: '140px', objectFit: 'contain' }} />
                    ) : (
                      <QRCodeSVG
                        value={`upi://pay?pa=${bankDetails.upi}&pn=ETIMS27%20NSIT%20Bihta&am=${feeCalc.amountInr}&cu=INR`}
                        size={140}
                        level="H"
                        includeMargin={true}
                      />
                    )}
                  </div>
                </div>
              )}

              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                <div><strong>Bank Name:</strong> {bankDetails.name}</div>
                <div><strong>Account No:</strong> <code style={{ fontWeight: 700, color: 'var(--blue-600)' }}>{bankDetails.acc}</code></div>
                <div><strong>IFSC Code:</strong> <code style={{ fontWeight: 700, color: 'var(--blue-600)' }}>{bankDetails.ifsc}</code></div>
                <div><strong>UPI ID:</strong> <code style={{ fontWeight: 700, color: 'var(--blue-600)' }}>{bankDetails.upi}</code></div>
              </div>

              {/* UTR Input & Verification Step */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" htmlFor="utr-input">UTR / Transaction Reference Number *</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    id="utr-input"
                    type="text"
                    required
                    placeholder="e.g. UPI/239482019485 or UTR12345678"
                    value={utrNumber}
                    onChange={e => {
                      setUtrNumber(e.target.value);
                      setUtrVerified(false);
                      setUtrError('');
                    }}
                    className="form-control-custom"
                    style={{ flex: 1, fontFamily: 'var(--font-mono)' }}
                  />
                  <button
                    type="button"
                    onClick={handleVerifyUtr}
                    className="btn-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 750 }}
                  >
                    Verify UTR
                  </button>
                </div>

                {utrError && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.3rem' }}>{utrError}</div>}
                {utrVerified && <div style={{ color: 'var(--green-700)', fontSize: '0.75rem', marginTop: '0.3rem', fontWeight: 700 }}>✅ Format accepted. Admin will verify with the bank.</div>}
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="screenshot-input">Payment Screenshot Proof (.png, .jpg) *</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  {screenshotUrl && (
                    <div style={{ width: '50px', height: '50px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <img src={screenshotUrl} alt="Screenshot Proof" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}
                  <input
                    id="screenshot-input"
                    type="file"
                    accept="image/*"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = ev => {
                          if (ev.target?.result) setScreenshotUrl(ev.target.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="form-control-custom"
                    style={{ padding: '0.35rem', fontSize: '0.8rem', flex: 1 }}
                  />
                </div>
              </div>

              {paymentSubmitError && (
                <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem' }}>
                  {paymentSubmitError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setShowPaymentModal(false)}
                  className="btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isProcessing || submitRef.current || !utrVerified || !screenshotUrl}
                  onClick={async () => {
                    if (submitRef.current) return; // ignore immediate double-click
                    if (!utrVerified) {
                      alert('Please click "Verify UTR" and ensure your reference number is validated before submitting.');
                      return;
                    }
                    if (!screenshotUrl) {
                      alert('Please upload your payment screenshot proof before submitting.');
                      return;
                    }
                    if (!idempotencyKey) {
                      alert('Payment request key missing. Please reopen the payment modal and try again.');
                      return;
                    }
                    submitRef.current = true;
                    setIsProcessing(true);
                    setPaymentSubmitError(null);
                    try {
                      const payRes = await api
                        .post<{ success: boolean; registrationId?: string; message?: string }>('/payments/initiate', {
                          categoryCode: feeCalc.categoryCode,
                          paymentMode: selectedPayMethod.toUpperCase(),
                          transactionId: utrNumber.trim(),
                          screenshotUrl,
                        }, {
                          headers: {
                            'Idempotency-Key': idempotencyKey,
                            ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
                          },
                        })
                        .catch((err) => {
                          resetIdempotencyKey();
                          throw err;
                        });

                      const regId = payRes?.registrationId || activeReg?.id || `REG-${Date.now()}`;
                      setActiveReg({
                        ...(activeReg || ({} as any)),
                        id: regId,
                        delegateId: session?.delegateId || '',
                        delegateName: profile?.fullName || session?.email || '',
                        delegateEmail: session?.email || '',
                        delegateMobile: session?.mobile || '',
                        categoryCode: feeCalc.categoryCode,
                        categoryLabel: feeCalc.categoryLabel,
                        amountInr: feeCalc.amountInr,
                        paymentStatus: 'PENDING_VERIFICATION',
                        paymentMethod: selectedPayMethod.toUpperCase(),
                        transactionId: utrNumber.trim(),
                      } as any);
                      setShowPaymentModal(false);
                      setPaymentSubmitError(null);
                    } catch (err: any) {
                      setPaymentSubmitError(err?.message || 'Failed to submit payment proof. Please try again.');
                    } finally {
                      submitRef.current = false;
                      setIsProcessing(false);
                    }
                  }}
                  className="btn-primary"
                  style={{ flex: 1.5, backgroundColor: 'var(--navy-900)', borderColor: 'var(--navy-900)' }}
                >
                  {isProcessing || submitRef.current ? 'Submitting…' : 'Submit Payment Proof'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
