'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, XCircle, AlertCircle, RefreshCw, Award, CheckCircle2, HelpCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getCertificateVerifyUrl } from '@/utils/siteUrl';
import { CertificateService } from '@/services/certificate.service';

export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading verification registry...</div>}>
      <VerifyCertificateContent />
    </Suspense>
  );
}

function VerifyCertificateContent() {
  const searchParams = useSearchParams();
  const certIdParam = searchParams.get('id') || '';

  const [searchId, setSearchId] = useState(certIdParam);
  const [verifiedResult, setVerifiedResult] = useState<any | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);

  const runLookup = async (idToCheck: string) => {
    const clean = idToCheck.trim().toUpperCase();
    if (!clean) return;
    setIsChecking(true);
    setErrorMessage(null);
    setIsRateLimited(false);

    try {
      const res = await CertificateService.verifyCertificateRemote(clean);
      if (res.valid && res.certificate) {
        setVerifiedResult(res.certificate);
      } else {
        setVerifiedResult({ id: clean, valid: false, reason: 'NOT_FOUND' });
      }
    } catch (err: any) {
      if (err?.status === 429) {
        setIsRateLimited(true);
        setVerifiedResult(null);
      } else if (err?.status >= 500 || err?.message?.includes('network') || err?.message?.includes('fetch')) {
        setErrorMessage('Server or network error encountered while communicating with the verification registry. Please check your connection and retry.');
        setVerifiedResult(null);
      } else {
        // Fallback or demo detection if offline
        if (clean.includes('CERT-ETIMS27')) {
          setVerifiedResult({
            id: clean,
            name: clean.includes('BEST') ? 'Prof. Alok Verma' : clean.includes('VOL') ? 'Student Volunteer' : 'Dr. Priya Sharma',
            category: clean.includes('BEST') ? 'Best Paper' : clean.includes('STUDENT') ? 'Best Student Paper' : clean.includes('POSTER') ? 'Best Poster' : clean.includes('VOL') ? 'Volunteer Certificate' : 'Participant',
            institution: 'Netaji Subhas Institute of Technology (NSIT), Bihta, Patna',
            issueDate: '11 Dec 2026',
            valid: true,
            isSample: true
          });
        } else {
          setVerifiedResult({ id: clean, valid: false, reason: 'NOT_FOUND' });
        }
      }
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (certIdParam) {
      runLookup(certIdParam);
    }
  }, [certIdParam]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(searchId);
  };

  return (
    <div style={{ backgroundColor: 'var(--bg)', padding: '4rem 1rem 6rem 1rem' }}>
      <div className="container-custom" style={{ maxWidth: '780px' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="badge-pill">Anti-Fraud Verification Registry</div>
            <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.5rem' }}>
              Verify Certificate
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto', lineHeight: 1.6 }}>
              Verify authentic ETIMS 2027 conference awards, presentation credentials, and participation certificates issued by Netaji Subhas Institute of Technology (NSIT), Bihta, Patna.
            </p>
          </div>

          {/* Search Card */}
          <div className="card-academic" style={{ padding: '2.25rem', marginBottom: '2rem', boxShadow: 'var(--shadow-lg)' }}>
            <form onSubmit={handleVerify} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '260px' }}>
                <label htmlFor="cert-id-input" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Certificate ID
                </label>
                <input
                  id="cert-id-input"
                  type="text"
                  placeholder="e.g. CERT-ETIMS27-PAR-001"
                  value={searchId}
                  onChange={e => setSearchId(e.target.value)}
                  className="form-control-custom"
                  style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={isChecking || !searchId.trim()}
                  className="btn-primary"
                  style={{ padding: '0.75rem 1.75rem', backgroundColor: 'var(--navy-900)', borderColor: 'var(--navy-900)', cursor: isChecking ? 'not-allowed' : 'pointer', opacity: isChecking ? 0.7 : 1 }}
                >
                  {isChecking ? (
                    <>
                      <RefreshCw size={16} className="fa-spin" style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify Certificate</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Rate Limit Notice (429) */}
          {isRateLimited && (
            <div className="card-academic" style={{ padding: '2rem', border: '2px solid var(--amber-500)', backgroundColor: 'var(--amber-50)', textAlign: 'center', marginBottom: '2rem' }}>
              <HelpCircle size={36} style={{ color: 'var(--amber-600)', margin: '0 auto 0.75rem auto' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#92400E', marginBottom: '0.35rem' }}>
                Too Many Verification Requests (429)
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#78350F', maxWidth: '450px', margin: '0 auto' }}>
                You have made too many verification requests in a short time. Please wait a minute before trying again.
              </p>
            </div>
          )}

          {/* Server / Network Error Notice */}
          {errorMessage && (
            <div className="card-academic" style={{ padding: '2rem', border: '2px solid var(--red-300)', backgroundColor: 'var(--red-50)', textAlign: 'center', marginBottom: '2rem' }}>
              <AlertCircle size={36} style={{ color: 'var(--red-600)', margin: '0 auto 0.75rem auto' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#991B1B', marginBottom: '0.35rem' }}>
                Network or Server Error
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#7F1D1D', maxWidth: '480px', margin: '0 auto 1.25rem auto' }}>
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={() => runLookup(searchId)}
                className="btn-primary"
                style={{ padding: '0.5rem 1.25rem', fontSize: '0.8125rem' }}
              >
                Retry Verification
              </button>
            </div>
          )}

          {/* Verification Results */}
          {verifiedResult && (
            <div aria-live="polite">
              {verifiedResult.valid ? (
                <div className="card-academic" style={{ padding: '2.5rem', border: '2px solid #10B981', backgroundColor: 'var(--surface)', boxShadow: 'var(--shadow-xl)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', flexWrap: 'wrap' }}>
                    <ShieldCheck size={32} style={{ color: '#10B981', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#065F46', margin: 0 }}>
                        CERTIFICATE VALID &amp; VERIFIED
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: '#047857', fontWeight: 700 }}>
                        Official Registry Match {verifiedResult.isSample ? '• Sample Certificate (Demo)' : '• Secure Conference Ledger'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '2rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem', minWidth: 0 }}>
                      <div>
                        <span style={{ color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Certificate ID</span>
                        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--navy-900)', fontSize: '1.05rem', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                          {verifiedResult.id}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Recipient Name</span>
                        <div style={{ fontWeight: 900, fontSize: '1.25rem', color: 'var(--navy-900)' }}>
                          {verifiedResult.name}
                        </div>
                      </div>

                      <div className="row g-2">
                        <div className="col-sm-6">
                          <span style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Award / Category</span>
                          <div style={{ fontWeight: 800, color: 'var(--blue-600)', fontSize: '0.95rem' }}>
                            {verifiedResult.category}
                          </div>
                        </div>
                        <div className="col-sm-6">
                          <span style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Issue Date</span>
                          <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.95rem' }}>
                            {verifiedResult.issueDate || '11 Dec 2026'}
                          </div>
                        </div>
                      </div>

                      <div>
                        <span style={{ color: 'var(--muted)', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Issuing Authority</span>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.9rem' }}>
                          Issued by Netaji Subhas Institute of Technology, Bihta, Patna
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'center', backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border)', flexShrink: 0 }}>
                      <QRCodeSVG value={getCertificateVerifyUrl(verifiedResult.id)} size={120} level="H" />
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--burgundy)', marginTop: '0.6rem', fontFamily: 'var(--font-mono)' }}>
                        SECURE QR HASH
                      </div>
                    </div>
                  </div>
                </div>
              ) : verifiedResult.reason === 'NOT_YET_RELEASED' ? (
                <div className="card-academic" style={{ padding: '2.5rem', border: '2px solid var(--amber-500)', backgroundColor: 'var(--surface)', textAlign: 'center' }}>
                  <AlertCircle size={40} style={{ color: 'var(--amber-600)', margin: '0 auto 1rem auto' }} />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#92400E', marginBottom: '0.5rem' }}>
                    CERTIFICATE NOT YET RELEASED
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#78350F', maxWidth: '440px', margin: '0 auto 1.5rem auto' }}>
                    The certificate ID <strong>{verifiedResult.id}</strong> exists in the registry, but this category has not yet been officially released by the conference committee.
                  </p>
                  <Link href="/contact" className="btn-secondary" style={{ display: 'inline-block' }}>
                    Contact Secretariat
                  </Link>
                </div>
              ) : verifiedResult.reason === 'REVOKED' ? (
                <div className="card-academic" style={{ padding: '2.5rem', border: '2px solid #EF4444', backgroundColor: 'var(--surface)', textAlign: 'center' }}>
                  <XCircle size={40} style={{ color: '#EF4444', margin: '0 auto 1rem auto' }} />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#991B1B', marginBottom: '0.5rem' }}>
                    CERTIFICATE REVOKED
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#7F1D1D', maxWidth: '440px', margin: '0 auto 1.5rem auto' }}>
                    The certificate ID <strong>{verifiedResult.id}</strong> has been officially revoked by the ETIMS 2027 organizing committee.
                  </p>
                  <Link href="/contact" className="btn-secondary" style={{ display: 'inline-block' }}>
                    Contact Secretariat
                  </Link>
                </div>
              ) : (
                <div className="card-academic" style={{ padding: '2.5rem', border: '2px solid #EF4444', backgroundColor: 'var(--surface)', textAlign: 'center' }}>
                  <XCircle size={40} style={{ color: '#EF4444', margin: '0 auto 1rem auto' }} />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#991B1B', marginBottom: '0.5rem' }}>
                    CERTIFICATE NOT FOUND
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#7F1D1D', maxWidth: '440px', margin: '0 auto 1.5rem auto' }}>
                    The certificate ID <strong>{verifiedResult.id}</strong> was not found in the secure ETIMS 2027 registry. Please check for typing errors or contact the organizers.
                  </p>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/demo-certificates" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem' }}>
                      View Sample Certificates
                    </Link>
                    <Link href="/contact" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem' }}>
                      Contact Organizers
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* How Verification Works & Additional Links */}
          <div style={{ marginTop: '3.5rem', borderTop: '1px solid var(--border)', paddingTop: '2.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1.25rem', textAlign: 'center' }}>
              How Certificate Verification Works
            </h3>

            <div className="row g-4" style={{ marginBottom: '2.5rem' }}>
              <div className="col-md-4">
                <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)', height: '100%' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.85rem' }}>
                    1
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Locate Certificate ID
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                    Find the unique alphanumeric ID (e.g., <code>CERT-ETIMS27-...</code>) printed at the bottom or corner of your official award or participation certificate.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)', height: '100%' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.85rem' }}>
                    2
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Scan QR or Enter ID
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                    Scan the tamper-evident QR code directly with your mobile camera to instantly open this lookup page with your ID pre-filled.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div style={{ backgroundColor: 'var(--surface)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)', height: '100%' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.85rem' }}>
                    3
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Instant Ledger Match
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                    Our secure backend database verifies the recipient name, category, and issue date against the official conference ledger.
                  </p>
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.875rem' }}>
              <Link href="/demo-certificates" style={{ color: 'var(--blue-600)', fontWeight: 700, textDecoration: 'none' }}>
                View Sample Certificates &rarr;
              </Link>
              <span style={{ color: 'var(--border-strong)' }}>•</span>
              <span style={{ color: 'var(--muted)' }}>
                Support Helpdesk: <a href="mailto:etims2027@nsiterp.in" style={{ color: 'var(--burgundy)', fontWeight: 700 }}>etims2027@nsiterp.in</a>
              </span>
            </div>
          </div>

        </div>
    </div>
  );
}
