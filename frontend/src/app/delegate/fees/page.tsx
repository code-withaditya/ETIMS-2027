'use client';

import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { PaymentService } from '@/services/payment.service';
import { resolveFeeCategory, getFeeDetailsByCategoryCode } from '@/utils/feeCategory';
import { calculateFee } from '@/utils/feeCalc';
import { BROCHURE_DATA } from '@/data/brochureData';
import {
  CreditCard, QrCode, CheckCircle2, ShieldCheck, Printer,
  ArrowRight, Smartphone, Building, RefreshCw, AlertCircle
} from 'lucide-react';
import Link from 'next/link';

export default function DelegateFeesPage() {
  return (
    <DelegateGate>
      <DelegateFeesContent />
    </DelegateGate>
  );
}

function DelegateFeesContent() {
  const { session, profile } = useDelegateAuth();
  const [activeReg, setActiveReg] = useState(session ? PaymentService.getByDelegateId(session.delegateId) : undefined);

  const [showPhonePeModal, setShowPhonePeModal] = useState(false);
  const [modalTab, setModalTab] = useState<'qr' | 'vpa' | 'netbanking'>('qr');
  const [upiIdInput, setUpiIdInput] = useState('delegate@okhdfcbank');
  const [selectedBank, setSelectedBank] = useState('State Bank of India');
  const [isProcessing, setIsProcessing] = useState(false);

  // QR Code canvas reference
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  // Determine applicable fee category
  const feeResolution = resolveFeeCategory(
    profile?.delegateType || 'student',
    profile?.studentDetails?.programmeLevel,
    profile?.roleAtConference
  );

  const feeItem = getFeeDetailsByCategoryCode(feeResolution.categoryCode);
  const feeCalc = calculateFee(feeItem);

  // Render QR code when pass is paid
  useEffect(() => {
    if (activeReg?.paymentStatus === 'paid' && activeReg.qrPayload && qrCanvasRef.current) {
      QRCode.toCanvas(qrCanvasRef.current, activeReg.qrPayload, {
        width: 180,
        margin: 2,
        color: {
          dark: '#0B1F3A',
          light: '#FFFFFF'
        }
      });
    }
  }, [activeReg]);

  const handleStartPayment = () => {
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
    setShowPhonePeModal(true);
  };

  const handleExecuteMockPayment = (method: 'upi_qr' | 'upi_id' | 'netbanking') => {
    setIsProcessing(true);
    setTimeout(() => {
      const completed = PaymentService.completeMockPayment(activeReg!.id, method);
      setActiveReg(completed || undefined);
      setIsProcessing(false);
      setShowPhonePeModal(false);
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '820px' }}>
        
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Payment Gateway</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
            Registration Fee & PhonePe Checkout
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>
            Automated brochure fee resolution based on your verified delegate profile.
          </p>
        </div>

        {/* State A: Payment Already Paid -> Printable Receipt & QR Pass */}
        {activeReg && activeReg.paymentStatus === 'paid' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Success Banner */}
            <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <CheckCircle2 size={28} style={{ color: 'var(--green-600)' }} />
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--green-800)', margin: 0 }}>
                    Registration Confirmed & Paid
                  </h3>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--green-700)' }}>
                    Transaction: {activeReg.transactionId} • {activeReg.paidAt && new Date(activeReg.paidAt).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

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

            {/* Official QR Delegate Pass Card */}
            <div
              className="card-academic"
              style={{
                padding: '2.5rem',
                border: '2px solid var(--navy-900)',
                background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              {/* Card Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid var(--navy-900)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                    ETIMS 2027 <span style={{ color: 'var(--blue-600)' }}>DELEGATE PASS</span>
                  </span>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>
                    Netaji Subhas Institute of Technology, Bihta, Patna
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className="mono-track-pill" style={{ fontSize: '0.8125rem' }}>
                    {activeReg.id}
                  </span>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--amber-600)', fontWeight: 700, marginTop: '0.2rem' }}>
                    PHYSICAL MODE
                  </div>
                </div>
              </div>

              {/* Body: QR Code + Delegate Info */}
              <div className="row align-items-center gy-4">
                <div className="col-sm-5 text-center">
                  <div style={{ display: 'inline-block', padding: '0.75rem', backgroundColor: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                    <canvas ref={qrCanvasRef} style={{ display: 'block' }} />
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--muted)', marginTop: '0.5rem', fontFamily: 'var(--font-mono)' }}>
                    Present this QR at check-in desk
                  </div>
                </div>

                <div className="col-sm-7">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                    <div>
                      <span style={{ color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Delegate Name</span>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                        {activeReg.delegateName}
                      </div>
                    </div>

                    <div>
                      <span style={{ color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Category</span>
                      <div style={{ fontWeight: 700, color: 'var(--blue-600)' }}>
                        {activeReg.categoryLabel}
                      </div>
                    </div>

                    <div>
                      <span style={{ color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Institution</span>
                      <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                        {activeReg.institution}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                      <div>
                        <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Fee Paid:</span>
                        <div style={{ fontWeight: 800, color: 'var(--green-700)', fontFamily: 'var(--font-mono)' }}>
                          ₹{activeReg.amountInr.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Dates:</span>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                          23–24 July 2027
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pass Footer */}
              <div style={{ borderTop: '1px solid var(--border)', marginTop: '1.5rem', paddingTop: '1rem', fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Netaji Subhas Institute of Technology</span>
                <span>Includes Kit, Sessions, Meals & Certificate</span>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <Link href="/delegate" className="btn-secondary">
                <span>Return to Dashboard</span>
              </Link>
            </div>
          </div>
        ) : (
          /* State B: Payment Pending -> Fee Card & Mock PhonePe Checkout */
          <div className="row g-4">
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

                  <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)', padding: '1.25rem', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Total Amount Due
                    </span>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', fontWeight: 800, color: '#34D399', lineHeight: 1.1 }}>
                      {feeCalc.formattedAmount}
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleStartPayment}
                    className="btn-primary"
                    style={{ width: '100%', padding: '0.85rem', backgroundColor: '#5F259F', borderColor: '#5F259F' }} // PhonePe brand purple
                  >
                    <Smartphone size={18} />
                    <span>Pay with PhonePe Gateway</span>
                  </button>
                  <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.6875rem', color: '#94A3B8' }}>
                    Demo Simulation • Instant pass issuance upon callback
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mock PhonePe Modal */}
        {showPhonePeModal && (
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
                maxWidth: '460px',
                padding: '2rem',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)'
              }}
            >
              {/* Modal Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#5F259F', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                    Pe
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                      PhonePe Payment Gateway
                    </h4>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--amber-600)', fontWeight: 700 }}>
                      Demo Mode — Simulated Callback
                    </span>
                  </div>
                </div>

                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--navy-900)', fontSize: '1.15rem' }}>
                  {feeCalc.formattedAmount}
                </div>
              </div>

              {/* Tabs */}
              <div style={{ display: 'flex', backgroundColor: 'var(--surface-alt)', borderRadius: 'var(--radius-md)', padding: '0.25rem', marginBottom: '1.25rem' }}>
                <button
                  type="button"
                  onClick={() => setModalTab('qr')}
                  style={{
                    flex: 1,
                    padding: '0.45rem',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: modalTab === 'qr' ? 'var(--surface)' : 'transparent',
                    color: modalTab === 'qr' ? '#5F259F' : 'var(--muted)',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    cursor: 'pointer'
                  }}
                >
                  UPI QR
                </button>

                <button
                  type="button"
                  onClick={() => setModalTab('vpa')}
                  style={{
                    flex: 1,
                    padding: '0.45rem',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: modalTab === 'vpa' ? 'var(--surface)' : 'transparent',
                    color: modalTab === 'vpa' ? '#5F259F' : 'var(--muted)',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    cursor: 'pointer'
                  }}
                >
                  UPI ID (VPA)
                </button>

                <button
                  type="button"
                  onClick={() => setModalTab('netbanking')}
                  style={{
                    flex: 1,
                    padding: '0.45rem',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: modalTab === 'netbanking' ? 'var(--surface)' : 'transparent',
                    color: modalTab === 'netbanking' ? '#5F259F' : 'var(--muted)',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    cursor: 'pointer'
                  }}
                >
                  NetBanking
                </button>
              </div>

              {/* Tab 1: UPI QR */}
              {modalTab === 'qr' && (
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                  <div style={{ display: 'inline-block', padding: '1rem', backgroundColor: '#FFFFFF', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                    <QRCodeSVG
                      value={`upi://pay?pa=etims2027@phonepe&pn=ETIMS27%20NSIT%20Bihta&am=${feeCalc.amountInr}&cu=INR`}
                      size={180}
                      level="H"
                      includeMargin={true}
                    />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.75rem' }}>
                    Scan with PhonePe, GPay, Paytm, or BHIM UPI
                  </div>
                </div>
              )}

              {/* Tab 2: UPI ID */}
              {modalTab === 'vpa' && (
                <div style={{ padding: '1rem 0' }}>
                  <label className="form-label" htmlFor="vpa-input">Enter Virtual Payment Address (UPI ID)</label>
                  <input
                    id="vpa-input"
                    type="text"
                    value={upiIdInput}
                    onChange={e => setUpiIdInput(e.target.value)}
                    className="form-control-custom"
                    placeholder="username@okhdfcbank"
                  />
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                    A payment request notification will be simulated on your UPI app.
                  </div>
                </div>
              )}

              {/* Tab 3: NetBanking */}
              {modalTab === 'netbanking' && (
                <div style={{ padding: '1rem 0' }}>
                  <label className="form-label" htmlFor="bank-select">Select Bank</label>
                  <select
                    id="bank-select"
                    value={selectedBank}
                    onChange={e => setSelectedBank(e.target.value)}
                    className="form-control-custom"
                  >
                    <option value="State Bank of India">State Bank of India</option>
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="Punjab National Bank">Punjab National Bank</option>
                    <option value="Axis Bank">Axis Bank</option>
                  </select>
                </div>
              )}

              {/* Policy note: Never ask for card / CVV / PIN */}
              <div style={{ backgroundColor: 'var(--amber-50)', padding: '0.625rem 0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: '#92400E', marginBottom: '1.25rem' }}>
                *Security Notice: ETIMS 2027 demo never requests debit/credit card numbers, CVV, or UPI PIN.
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setShowPhonePeModal(false)}
                  className="btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleExecuteMockPayment(modalTab === 'qr' ? 'upi_qr' : modalTab === 'vpa' ? 'upi_id' : 'netbanking')}
                  className="btn-primary"
                  style={{ flex: 1.5, backgroundColor: '#5F259F', borderColor: '#5F259F' }}
                >
                  {isProcessing ? (
                    <span>Verifying Callback...</span>
                  ) : (
                    <span>Simulate Payment (₹{feeCalc.amountInr})</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
