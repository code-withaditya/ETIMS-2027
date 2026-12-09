'use client';

import React, { useState, useEffect } from 'react';
import { AdminGate } from '@/components/admin/AdminGate';
import { CertificateServiceExtended, AwardAssignment } from '@/services/certificateExtended.service';
import { CertificateCategoryConfig, CertificateService } from '@/services/certificate.service';
import { api } from '@/services/apiClient';
import { VolunteerService } from '@/services/volunteer.service';
import { Award, CheckCircle2, Lock, Unlock, Upload, QrCode, FileText, ShieldCheck, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function AdminCertificatesPage() {
  return (
    <AdminGate>
      <AdminCertificatesContent />
    </AdminGate>
  );
}

function AdminCertificatesContent() {
  const [categories, setCategories] = useState<CertificateCategoryConfig[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('Best Paper');
  const [awards, setAwards] = useState<AwardAssignment>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [remoteRegistrations, setRemoteRegistrations] = useState<any[]>([]);
  const [remoteVolunteers, setRemoteVolunteers] = useState<any[]>([]);

  const refreshData = () => {
    setCategories(CertificateServiceExtended.getCategories());
    setAwards(CertificateServiceExtended.getAwardAssignments());
  };

  useEffect(() => {
    refreshData();

    CertificateServiceExtended.fetchConfigRemote()
      .then(({ categories: cats, awards: aw }) => {
        if (cats?.length) setCategories(cats);
        if (aw) setAwards(aw);
      })
      .catch(() => {});

    api
      .get<{ success: boolean; registrations: any[] }>('/payments')
      .then((res) => {
        const mapped = (res.registrations || []).map((r) => ({
          id: r.id,
          delegateId: r.delegate_id,
          delegateName: r.delegate_name || 'Delegate',
          delegateEmail: r.delegate_email || '',
          institution: r.delegate_institution || 'NSIT Bihta',
          categoryLabel: r.category_name || '',
          paymentStatus: r.payment_status,
        }));
        setRemoteRegistrations(mapped);
      })
      .catch(() => {});

    VolunteerService.fetchPublicApproved()
      .then(({ volunteers }) => setRemoteVolunteers(volunteers || []))
      .catch(() => {});
  }, []);

  const handleToggleRelease = async (code: string, current: boolean) => {
    CertificateServiceExtended.setCategoryRelease(code, !current);
    const updated = CertificateServiceExtended.getCategories();
    setCategories(updated);
    await CertificateService.saveCategoriesRemote(updated).catch(() => {});
    setSuccessMsg(`Successfully updated release status for "${code}".`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleReleaseAll = async (release: boolean) => {
    CertificateServiceExtended.setAllRelease(release);
    const updated = CertificateServiceExtended.getCategories();
    setCategories(updated);
    await CertificateService.saveCategoriesRemote(updated).catch(() => {});
    setSuccessMsg(release ? 'All 5 certificate categories successfully RELEASED!' : 'All 5 certificate categories locked.');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleFileUpload = (code: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const dataUrl = uploadEvent.target?.result as string;
      if (dataUrl) {
        CertificateServiceExtended.uploadSampleTemplate(code, file.name, dataUrl);
        const updated = CertificateServiceExtended.getCategories();
        setCategories(updated);
        await CertificateService.saveCategoriesRemote(updated).catch(() => {});
        setSuccessMsg(`Master template uploaded successfully for "${code}" (${file.name}).`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAssignAward = async (awardKey: 'bestPaperId' | 'bestStudentPaperId' | 'bestPosterId', regId: string) => {
    const updated = { ...awards, [awardKey]: regId };
    setAwards(updated);
    await CertificateServiceExtended.saveAwardsRemote(updated).catch(() => {});
    setSuccessMsg(`Successfully assigned Participant ID "${regId}" to category.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const currentConfig = categories.find(c => c.code === selectedCat) || categories[0] || {
    code: 'Best Paper',
    title: 'Best Paper Certificate',
    description: 'Awarded for outstanding technical quality, methodology, and scientific rigor.',
    isReleased: false,
    updatedAt: new Date().toISOString()
  };
  const paidRemoteRegs = remoteRegistrations.filter(r => r.paymentStatus === 'VERIFIED' || r.paymentStatus === 'SUCCESS' || r.paymentStatus === 'paid');
  const allRegistrations = paidRemoteRegs.length > 0 ? paidRemoteRegs : CertificateServiceExtended.getEligibleParticipantsForAward('bestPaperId');
  const excludedSet = new Set([awards.bestPaperId, awards.bestStudentPaperId, awards.bestPosterId].filter(Boolean));
  const netParticipants = paidRemoteRegs.length > 0
    ? paidRemoteRegs.filter(r => !excludedSet.has(r.id) && !excludedSet.has(r.delegateId))
    : CertificateServiceExtended.getNetStandardParticipants();
  const approvedVolunteers = remoteVolunteers.length > 0 ? remoteVolunteers : CertificateServiceExtended.getApprovedVolunteers();

  const assignedBestPaperReg = allRegistrations.find(r => r.id === awards.bestPaperId);
  const assignedBestStudentReg = allRegistrations.find(r => r.id === awards.bestStudentPaperId);
  const assignedBestPosterReg = allRegistrations.find(r => r.id === awards.bestPosterId);

  const getRecipientDetails = () => {
    if (currentConfig.code === 'Best Paper') {
      return {
        name: assignedBestPaperReg?.delegateName || 'Dr. Priya Sharma',
        institution: assignedBestPaperReg?.institution || 'IIT Patna',
        refId: assignedBestPaperReg?.id || 'REG-ETIMS27-6883',
        citation: 'Awarded for outstanding technical quality, methodology, and scientific rigor in research.'
      };
    }
    if (currentConfig.code === 'Best Student Paper') {
      return {
        name: assignedBestStudentReg?.delegateName || 'Rohan Verma',
        institution: assignedBestStudentReg?.institution || 'NSIT Bihta',
        refId: assignedBestStudentReg?.id || 'REG-ETIMS27-1042',
        citation: 'Conferred to exceptional original research authored and presented by students.'
      };
    }
    if (currentConfig.code === 'Best Poster') {
      return {
        name: assignedBestPosterReg?.delegateName || 'Ananya Kumari',
        institution: assignedBestPosterReg?.institution || 'NIT Patna',
        refId: assignedBestPosterReg?.id || 'REG-ETIMS27-3091',
        citation: 'Awarded for clarity, visual communication, and depth of technical discussion.'
      };
    }
    if (currentConfig.code === 'Participant') {
      return {
        name: 'Aditya Raj',
        institution: 'NSIT Bihta',
        refId: 'REG-ETIMS27-6883',
        citation: 'Awarded for active participation and presentation in ETIMS 2027 technical sessions.'
      };
    }
    return {
      name: 'Mr. Nilanjan Manna',
      institution: 'Netaji Subhas Institute of Technology (NSIT), Bihta',
      refId: 'VOL-ETIMS27-042',
      citation: 'Awarded for dedicated conference operations and support service at NSIT Bihta.'
    };
  };

  const recipient = getRecipientDetails();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header & Master Controls */}
      <div className="card-academic" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <span className="badge-pill badge-purple">Super Admin Control</span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.25rem 0' }}>
            Certificates Management &amp; Anti-Fraud QR
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>
            Manage award allocations, automatic exclusion rules for Participant certificates, approved volunteer lists, and master templates.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => handleReleaseAll(true)}
            className="btn-primary"
            style={{ backgroundColor: 'var(--green-600)', borderColor: 'var(--green-600)', fontSize: '0.8125rem', padding: '0.5rem 1rem' }}
          >
            <Unlock size={15} />
            <span>Release All Categories</span>
          </button>
          <button
            type="button"
            onClick={() => handleReleaseAll(false)}
            className="btn-secondary"
            style={{ fontSize: '0.8125rem', padding: '0.5rem 1rem' }}
          >
            <Lock size={15} />
            <span>Lock All</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-800)', border: '1px solid var(--green-200)', padding: '1rem', borderRadius: 'var(--radius-md)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Category Selector Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {categories.map(cat => (
          <button
            key={cat.code}
            type="button"
            onClick={() => setSelectedCat(cat.code)}
            style={{
              padding: '0.65rem 1.15rem',
              borderRadius: 'var(--radius-pill)',
              fontWeight: 750,
              fontSize: '0.8125rem',
              border: selectedCat === cat.code ? '2px solid var(--blue-600)' : '1px solid var(--border)',
              backgroundColor: selectedCat === cat.code ? 'var(--blue-50)' : 'var(--surface)',
              color: selectedCat === cat.code ? 'var(--blue-800)' : 'var(--text)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              boxShadow: selectedCat === cat.code ? 'var(--shadow-sm)' : 'none'
            }}
          >
            <Award size={15} style={{ color: cat.isReleased ? 'var(--green-600)' : 'var(--muted)' }} />
            <span>{cat.code}</span>
            {cat.isReleased ? (
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981' }} title="Released" />
            ) : (
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#94A3B8' }} title="Locked" />
            )}
          </button>
        ))}
      </div>

      {/* Selected Category Management & Preview Card */}
      {currentConfig && (
        <div className="card-academic" style={{ padding: '2.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="mono-track-pill" style={{ marginBottom: '0.25rem', display: 'inline-block' }}>Category: {currentConfig.code}</span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.25rem 0' }}>
                {currentConfig.title}
              </h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: 0, maxWidth: '600px' }}>
                {currentConfig.description}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {currentConfig.isReleased ? (
                <span className="badge-pill badge-green" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>
                  🟢 RELEASED (Auto-Unlocked for Recipients)
                </span>
              ) : (
                <span className="badge-pill badge-amber" style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}>
                  🔒 LOCKED (Pending Super Admin Release)
                </span>
              )}

              <button
                type="button"
                onClick={() => handleToggleRelease(currentConfig.code, currentConfig.isReleased)}
                className={currentConfig.isReleased ? 'btn-secondary' : 'btn-primary'}
                style={{ fontSize: '0.8125rem', padding: '0.5rem 1rem' }}
              >
                {currentConfig.isReleased ? <Lock size={15} /> : <Unlock size={15} />}
                <span>{currentConfig.isReleased ? 'Lock Category' : 'Release Category Now'}</span>
              </button>
            </div>
          </div>

          {/* Award Specific Participant ID Selector */}
          {(currentConfig.code === 'Best Paper' || currentConfig.code === 'Best Student Paper' || currentConfig.code === 'Best Poster') && (
            <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🏆 Select Award Winner Participant ID</span>
              </h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1rem' }}>
                Choose the registered participant who will receive the <strong>{currentConfig.code}</strong> certificate. This ID is automatically excluded from receiving the standard Participant certificate.
              </p>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  value={
                    currentConfig.code === 'Best Paper' ? awards.bestPaperId || '' :
                    currentConfig.code === 'Best Student Paper' ? awards.bestStudentPaperId || '' :
                    awards.bestPosterId || ''
                  }
                  onChange={e => {
                    const key = currentConfig.code === 'Best Paper' ? 'bestPaperId' : currentConfig.code === 'Best Student Paper' ? 'bestStudentPaperId' : 'bestPosterId';
                    handleAssignAward(key, e.target.value);
                  }}
                  className="form-control-custom"
                  style={{ flex: 1, minWidth: '300px', fontSize: '0.875rem' }}
                >
                  <option value="">-- Select Registered Participant --</option>
                  {allRegistrations.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.id} • {r.delegateName} ({r.categoryLabel} — {r.institution})
                    </option>
                  ))}
                </select>

                <div style={{ fontSize: '0.8125rem', fontWeight: 750, color: 'var(--blue-700)' }}>
                  {currentConfig.code === 'Best Paper' && (assignedBestPaperReg ? `Assigned: ${assignedBestPaperReg.delegateName} (${assignedBestPaperReg.id})` : 'No winner selected')}
                  {currentConfig.code === 'Best Student Paper' && (assignedBestStudentReg ? `Assigned: ${assignedBestStudentReg.delegateName} (${assignedBestStudentReg.id})` : 'No winner selected')}
                  {currentConfig.code === 'Best Poster' && (assignedBestPosterReg ? `Assigned: ${assignedBestPosterReg.delegateName} (${assignedBestPosterReg.id})` : 'No winner selected')}
                </div>
              </div>
            </div>
          )}

          {/* Participant Certificate Exclusion Summary Box */}
          {currentConfig.code === 'Participant' && (
            <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--green-900)', margin: '0 0 0.25rem 0' }}>
                  Automatic Award Winner Exclusion Rule Active
                </h4>
                <p style={{ fontSize: '0.8125rem', color: 'var(--green-800)', margin: 0 }}>
                  Standard Participant certificates are generated for <strong>all paid participants excluding Best Paper, Best Student Paper, and Best Poster award recipients</strong>.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', backgroundColor: '#FFFFFF', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--green-200)', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--muted)', fontWeight: 700 }}>Total Paid</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)' }}>{allRegistrations.length}</div>
                </div>
                <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '1.5rem' }}>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--muted)', fontWeight: 700 }}>Net Eligible</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--green-700)' }}>{netParticipants.length}</div>
                </div>
              </div>
            </div>
          )}

          {/* Volunteer Certificate Summary Box */}
          {currentConfig.code === 'Volunteer Certificate' && (
            <div style={{ backgroundColor: 'var(--blue-50)', border: '1px solid var(--blue-200)', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--blue-900)', margin: '0 0 0.25rem 0' }}>
                  NSIT Student Volunteers Auto-Inclusion
                </h4>
                <p style={{ fontSize: '0.8125rem', color: 'var(--blue-800)', margin: 0 }}>
                  Volunteer certificates are unlocked automatically for all approved Student Volunteers upon category release.
                </p>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--blue-200)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.6875rem', color: 'var(--muted)', fontWeight: 700 }}>Approved Volunteers</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--blue-700)' }}>{approvedVolunteers.length}</div>
              </div>
            </div>
          )}

          {/* Master Template Upload & Info */}
          <div className="row g-4 align-items-center" style={{ marginBottom: '2rem' }}>
            <div className="col-lg-6">
              <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px dashed var(--border-strong)', borderRadius: '14px', padding: '1.75rem', textAlign: 'center' }}>
                <div className="icon-tile icon-tile-blue" style={{ margin: '0 auto 1rem auto' }}>
                  <Upload size={22} />
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                  Upload Master Certificate Template
                </h4>
                <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
                  Upload master background asset (.png, .jpg, .webp, or PDF). Applied automatically across all eligible recipients.
                </p>

                <label className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.8125rem', padding: '0.6rem 1.25rem' }}>
                  <Upload size={14} />
                  <span>Browse Master Asset</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    style={{ display: 'none' }}
                    onChange={e => handleFileUpload(currentConfig.code, e)}
                  />
                </label>

                {currentConfig.templateFileName && (
                  <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--green-700)', fontWeight: 700 }}>
                    ✓ Active Asset: {currentConfig.templateFileName}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.5rem', borderRadius: '14px', border: '1px solid var(--border)', fontSize: '0.875rem' }}>
                <h5 style={{ fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
                  📋 Generation &amp; Anti-Fraud Protocol
                </h5>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--muted)', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
                  <li><strong>No Coordinator Bottlenecks:</strong> Once released, all eligible participants/volunteers can download certificates instantly.</li>
                  <li><strong>Tamper-Evident QR Code:</strong> Every certificate includes a unique verification hash (`CERT-ETIMS27-...`) linked to the secure registry.</li>
                  <li><strong>Physical Mode Validity:</strong> Validated for ETIMS 2027 (23–24 July 2027 · NSIT Bihta, Patna).</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Live Sample Certificate Preview (Publication-Grade High Contrast Sheet) */}
          <div
            style={{
              backgroundColor: '#FAF8F3',
              color: '#0F1E3A',
              border: '6px double #0B1F3A',
              borderRadius: '16px',
              padding: '3rem',
              position: 'relative',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
              overflow: 'hidden'
            }}
          >
            {/* Corner Ornamental Accents */}
            <div style={{ position: 'absolute', top: '12px', left: '12px', width: '30px', height: '30px', borderTop: '2px solid #D4AF37', borderLeft: '2px solid #D4AF37' }} />
            <div style={{ position: 'absolute', top: '12px', right: '12px', width: '30px', height: '30px', borderTop: '2px solid #D4AF37', borderRight: '2px solid #D4AF37' }} />
            <div style={{ position: 'absolute', bottom: '12px', left: '12px', width: '30px', height: '30px', borderBottom: '2px solid #D4AF37', borderLeft: '2px solid #D4AF37' }} />
            <div style={{ position: 'absolute', bottom: '12px', right: '12px', width: '30px', height: '30px', borderBottom: '2px solid #D4AF37', borderRight: '2px solid #D4AF37' }} />

            {/* DEMO PREVIEW Watermark */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-30deg)', fontSize: '5rem', fontWeight: 900, color: 'rgba(212, 175, 55, 0.08)', pointerEvents: 'none', letterSpacing: '0.15em', zIndex: 1, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
              DEMO PREVIEW
            </div>

            <div style={{ position: 'relative', zIndex: 2 }}>
              
              {/* Header with Both Logos */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0B1F3A', paddingBottom: '1.25rem', marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '9999px', overflow: 'hidden', border: '2px solid #D4AF37', backgroundColor: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src="/college-logo.png" alt="NSIT Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                  </div>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 800, color: '#0B1F3A', margin: 0 }}>
                      NETAJI SUBHAS INSTITUTE OF TECHNOLOGY (NSIT), BIHTA, PATNA
                    </h4>
                    <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600 }}>
                      An Effective Source of Technology • Amhara, Bihta, Patna – 801106
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      ETIMS 2027
                    </div>
                    <div style={{ fontSize: '0.6875rem', color: '#475569' }}>
                      23–24 July 2027 • Physical Mode
                    </div>
                  </div>
                  <div style={{ width: '48px', height: '48px', borderRadius: '9999px', overflow: 'hidden', border: '2px solid #0B1F3A', backgroundColor: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src="/etims-logo.png" alt="ETIMS Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                  </div>
                </div>
              </div>

              {/* Title & Citation */}
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#B45309', marginBottom: '0.35rem' }}>
                  1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027)
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.85rem', fontWeight: 800, color: '#0B1F3A', marginBottom: '0.35rem' }}>
                  Certificate of {currentConfig.code}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#334155', maxWidth: '600px', margin: '0 auto', fontFamily: 'var(--font-serif)' }}>
                  {recipient.citation}
                </p>
              </div>

              {/* Recipient Block */}
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div style={{ fontSize: '0.8125rem', color: '#64748B', marginBottom: '0.25rem', fontStyle: 'italic' }}>
                  This is proudly presented to
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2.1rem', fontWeight: 800, color: '#0B1F3A', borderBottom: '2px solid #D4AF37', display: 'inline-block', paddingBottom: '0.2rem', marginBottom: '0.65rem' }}>
                  {recipient.name}
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.25rem' }}>
                  {recipient.institution}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                  Reference ID: {recipient.refId} • Status: {currentConfig.isReleased ? 'VERIFIED & ISSUED' : 'PENDING RELEASE'}
                </div>
              </div>

              {/* QR Code & Signatories Footer */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '1.5rem', alignItems: 'flex-end', borderTop: '2px solid #E2E8F0', paddingTop: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.15rem' }}>
                    Conference Validity:
                  </div>
                  <div style={{ fontSize: '0.775rem', fontWeight: 700, color: '#0B1F3A' }}>
                    23–24 July 2027 • NSIT Bihta, Patna
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#16A34A', fontWeight: 700, marginTop: '0.2rem' }}>
                    ✓ Anti-Fraud Registry Active
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', padding: '0.35rem', borderRadius: '6px', border: '1px solid #CBD5E1', textAlign: 'center' }}>
                  <QRCodeSVG
                    value={JSON.stringify({
                      registry: 'ETIMS 2027 Official Certificate Registry',
                      organisation: 'ETIMS 2027 organised by NSIT Bihta',
                      certificateId: `CERT-ETIMS27-${currentConfig.code.slice(0,3).toUpperCase()}-SAMPLE`,
                      category: currentConfig.code,
                      recipientName: recipient.name,
                      institution: recipient.institution,
                      registrationId: recipient.refId,
                      issueDate: '24 July 2027',
                      venue: 'NSIT Bihta, Patna',
                      verifyUrl: `/verify-certificate?id=CERT-ETIMS27-${currentConfig.code.slice(0,3).toUpperCase()}-SAMPLE`
                    })}
                    size={76}
                    level="H"
                  />
                </div>

                <div style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'cursive', fontSize: '1.1rem', color: '#0B1F3A', fontWeight: 800 }}>Dr. Jyotirmayee Dalei</div>
                    <div style={{ fontSize: '0.6875rem', color: '#475569', fontWeight: 700, borderTop: '1px solid #94A3B8', paddingTop: '2px' }}>Director, NSIT Bihta</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontFamily: 'cursive', fontSize: '1.1rem', color: '#0B1F3A', fontWeight: 800 }}>Dr. Atif Hussain</div>
                    <div style={{ fontSize: '0.6875rem', color: '#475569', fontWeight: 700, borderTop: '1px solid #94A3B8', paddingTop: '2px' }}>Convenor, ETIMS 2027</div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
