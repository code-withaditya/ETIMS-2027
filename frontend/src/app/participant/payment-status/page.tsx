'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { api } from '@/services/apiClient';
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, CreditCard, Mail, FileText } from 'lucide-react';

export default function PaymentStatusPage() {
  return (
    <DelegateGate>
      <PaymentStatusContent />
    </DelegateGate>
  );
}

function PaymentStatusContent() {
  const { session } = useDelegateAuth();
  const [loading, setLoading] = useState(true);
  const [reg, setReg] = useState<any | null>(null);

  useEffect(() => {
    if (!session?.delegateId) return;
    api
      .get<{ success: boolean; registration: any }>('/payments/my')
      .then((res) => {
        setReg(res?.registration || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session?.delegateId]);

  const status = String(reg?.payment_status || 'PENDING_VERIFICATION').toUpperCase();
  const isVerified = status === 'VERIFIED' || status === 'PAID' || status === 'SUCCESS';
  const isRejected = status === 'REJECTED';

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '760px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <Link
            href="/participant"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.9rem', fontSize: '0.8125rem', textDecoration: 'none' }}
          >
            <ArrowLeft size={15} />
            <span>Return to Dashboard</span>
          </Link>
        </div>

        <div className="card-academic" style={{ padding: '2.25rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--muted)' }}>
              Loading payment verification status...
            </div>
          ) : !reg ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <CreditCard size={36} style={{ color: 'var(--burgundy)', margin: '0 auto 0.75rem auto' }} />
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                No Payment Record Found
              </h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                You have not submitted a registration fee payment yet.
              </p>
              <Link href="/participant/fees" className="btn-primary" style={{ textDecoration: 'none' }}>
                Go to Fee Payment
              </Link>
            </div>
          ) : (
            <>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    margin: '0 auto 1rem auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isVerified ? 'var(--green-50)' : isRejected ? 'var(--red-50)' : 'var(--amber-50)',
                    color: isVerified ? 'var(--green-600)' : isRejected ? 'var(--red-600)' : 'var(--amber-600)',
                  }}
                >
                  {isVerified ? <CheckCircle2 size={32} /> : isRejected ? <AlertCircle size={32} /> : <Clock size={32} />}
                </div>

                <div className="badge-pill" style={{ marginBottom: '0.5rem' }}>
                  {isVerified ? 'Payment Verified' : isRejected ? 'Verification Rejected' : 'Pending Verification'}
                </div>

                <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(1.6rem, 3vw, 2.1rem)', color: 'var(--burgundy)', marginBottom: '0.4rem' }}>
                  {isVerified
                    ? 'Registration Payment Confirmed'
                    : isRejected
                      ? 'Payment Proof Needs Resubmission'
                      : 'Payment Proof Submitted'}
                </h1>

                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', maxWidth: '520px', margin: '0 auto' }}>
                  {isVerified
                    ? 'Your registration fee has been verified by the Finance Committee. Your Official Receipt PDF and Verified QR Pass are now unlocked.'
                    : isRejected
                      ? 'Your submitted payment proof could not be verified. Please review the remark below and resubmit on the Fees page.'
                      : 'Your UTR reference and payment screenshot have been recorded and are awaiting Finance Committee verification.'}
                </p>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  marginBottom: '1.5rem',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  fontSize: '0.875rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Registration / Pass ID</div>
                  <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--navy-900)' }}>{reg.id}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>UTR / Reference</div>
                  <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--navy-900)' }}>{reg.bank_ref_no || reg.phonepe_txn_id || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Amount</div>
                  <div style={{ fontWeight: 800, color: 'var(--burgundy)' }}>₹{Number(reg.amount_paid || reg.base_fee || 0).toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Payment Mode</div>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{String(reg.payment_mode || 'UPI / Bank').toUpperCase()}</div>
                </div>
                {reg.receipt_number && (
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Receipt Number</div>
                    <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#15803D' }}>{reg.receipt_number}</div>
                  </div>
                )}
              </div>

              {reg.verification_note && (
                <div style={{ backgroundColor: 'var(--blue-50)', border: '1px solid var(--blue-100)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                  <strong>Committee Note:</strong> {reg.verification_note}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isVerified ? '#DCFCE7' : 'var(--surface-alt)',
                  border: `1px solid ${isVerified ? '#86EFAC' : 'var(--border)'}`,
                  fontSize: '0.84rem',
                  color: isVerified ? '#166534' : 'var(--muted)',
                  marginBottom: '1.75rem',
                }}
              >
                <Mail size={17} style={{ flexShrink: 0 }} />
                <span>
                  {isVerified
                    ? `Verification confirmation & PDF receipt email triggered to ${session?.email}.`
                    : `Once verified by Admin, a confirmation email with your PDF receipt will be sent automatically to ${session?.email}.`}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link href="/participant/fees" className="btn-primary" style={{ textDecoration: 'none' }}>
                  <FileText size={16} />
                  <span>{isVerified ? 'View Pass & Download Receipt' : 'Back to Fee & Payment'}</span>
                </Link>
                <Link href="/participant" className="btn-secondary" style={{ textDecoration: 'none' }}>
                  <span>Return to Dashboard</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
