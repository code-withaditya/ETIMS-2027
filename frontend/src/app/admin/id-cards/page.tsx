'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '@/services/apiClient';
import { CmsService } from '@/services/cms.service';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';
import { createQrPassPayload } from '@/utils/qrPayload';
import { compressPortraitPhoto, getInitials } from '@/utils/imageCompress';
import { downloadIdCardsPdf, UnifiedIdCardData } from '@/utils/idCardPdf';
import { DEFAULT_COMMITTEES_CONFIG, mergeCommitteesConfig } from '@/data/committeesData';
import { EtimsLogo } from '@/components/EtimsLogo';
import {
  BadgeCheck, Users, UserCheck, GraduationCap, Download, Printer,
  Search, Plus, Trash2, Edit3, Upload, X, CheckCircle2, RefreshCw, UtensilsCrossed
} from 'lucide-react';

interface ManualFacultyCard {
  id: string;
  name: string;
  roleTitle: string;
  designation: string;
  department: string;
  institution: string;
  cardCode: string;
  photoUrl?: string;
}

export default function AdminIdCardsPage() {
  const [activeTab, setActiveTab] = useState<'participants' | 'volunteers' | 'faculty'>('participants');
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'verified' | 'submitted' | 'all'>('verified');

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [pdfBusyId, setPdfBusyId] = useState<string | null>(null);

  const [registrations, setRegistrations] = useState<any[]>([]);
  const [delegates, setDelegates] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerApplication[]>([]);
  const [manualCards, setManualCards] = useState<ManualFacultyCard[]>([]);
  const [committeesConfig, setCommitteesConfig] = useState(DEFAULT_COMMITTEES_CONFIG);

  // Manual faculty / teacher form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fName, setFName] = useState('');
  const [fRoleTitle, setFRoleTitle] = useState('Faculty Member');
  const [fDesignation, setFDesignation] = useState('Assistant Professor');
  const [fDepartment, setFDepartment] = useState('');
  const [fInstitution, setFInstitution] = useState('Netaji Subhas Institute of Technology (NSIT), Bihta');
  const [fCardCode, setFCardCode] = useState('');
  const [fPhotoUrl, setFPhotoUrl] = useState('');
  const [savingManual, setSavingManual] = useState(false);

  const showToast = (kind: 'success' | 'error', text: string) => {
    setStatusToast({ kind, text });
    setTimeout(() => setStatusToast((prev) => (prev?.text === text ? null : prev)), 4500);
  };

  const loadAllData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [payRes, delRes, volList, pubRes] = await Promise.all([
        api.get<{ success: boolean; registrations: any[] }>('/payments'),
        api.get<{ success: boolean; delegates: any[] }>('/delegates'),
        VolunteerService.fetchAll(),
        CmsService.fetchPublicSettings(),
      ]);
      setRegistrations(Array.isArray(payRes?.registrations) ? payRes.registrations : []);
      setDelegates(Array.isArray(delRes?.delegates) ? delRes.delegates : []);
      setVolunteers(Array.isArray(volList) ? volList : []);

      const settings = pubRes?.settings || {};
      if (Array.isArray(settings.manual_id_cards)) {
        setManualCards(settings.manual_id_cards);
      }
      if (settings.committees_config) {
        setCommitteesConfig(mergeCommitteesConfig(settings.committees_config));
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load ID card data from PostgreSQL.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const qSearch = sp.get('search');
      const qFilter = sp.get('filter');
      if (qSearch) setSearch(qSearch);
      if (qFilter === 'all' || qFilter === 'submitted' || qFilter === 'verified') {
        setPaymentFilter(qFilter);
      }
    }
    loadAllData();
  }, []);

  // Build Participant ID Card records from registrations + delegate profiles
  const participantCards = useMemo<Array<UnifiedIdCardData & { paymentStatus: string }>>(() => {
    const delegateMap = new Map<string, any>();
    for (const d of delegates) {
      delegateMap.set(d.delegateId || d.id, d);
    }

    const cards: Array<UnifiedIdCardData & { paymentStatus: string }> = [];
    const seenDelegates = new Set<string>();

    for (const r of registrations) {
      const status = String(r.payment_status || '').toUpperCase();
      if (paymentFilter === 'verified' && !['VERIFIED', 'SUCCESS', 'PAID'].includes(status)) continue;
      if (paymentFilter === 'submitted' && !['VERIFIED', 'SUCCESS', 'PAID', 'PENDING_VERIFICATION'].includes(status)) continue;

      const d = delegateMap.get(r.delegate_id) || {};
      seenDelegates.add(r.delegate_id);

      const pCode = r.participant_code || d.participantCode || r.id;
      const pName = d.fullName || r.delegate_name || 'Participant';
      const pInst = d.institution || r.delegate_institution || 'NSIT Bihta';
      const pPhoto = r.photo_url || d.photoUrl || '';
      const isVerified = ['VERIFIED', 'SUCCESS', 'PAID'].includes(status);
      const foodIncluded = d.mealNeeded !== false;
      const mealPref = d.mealPreference && d.mealPreference !== 'no_meal' ? d.mealPreference : 'Vegetarian';

      cards.push({
        id: r.id,
        kind: 'participant',
        name: pName,
        badgeText: isVerified ? 'VERIFIED PARTICIPANT' : 'PAYMENT PENDING',
        subtitle: `${r.category_name || d.delegateType || 'Participant'}`,
        institution: pInst,
        codeLabel: 'Participant ID',
        codeValue: pCode,
        photoUrl: pPhoto,
        qrSourceId: isVerified ? r.id : undefined,
        foodIncluded,
        mealPreference: mealPref,
        paymentStatus: status,
        extraLines: [
          { label: 'Registration ID', value: r.id },
          { label: 'Category', value: r.category_code || 'PARTICIPANT' },
          { label: 'UTR / Ref', value: r.bank_ref_no || r.phonepe_txn_id || 'Submitted' },
          { label: 'Payment', value: isVerified ? `Verified (Rs. ${r.amount_paid || 0})` : 'Under Verification' },
        ],
      });
    }

    if (paymentFilter === 'all') {
      for (const d of delegates) {
        const dId = d.delegateId || d.id;
        if (seenDelegates.has(dId)) continue;
        cards.push({
          id: dId,
          kind: 'participant',
          name: d.fullName || 'Participant',
          badgeText: 'REGISTERED PARTICIPANT',
          subtitle: d.delegateType || 'Participant',
          institution: d.institution || 'NSIT Bihta',
          codeLabel: 'Participant ID',
          codeValue: d.participantCode || dId,
          photoUrl: d.photoUrl || '',
          foodIncluded: d.mealNeeded !== false,
          mealPreference: d.mealPreference && d.mealPreference !== 'no_meal' ? d.mealPreference : 'Vegetarian',
          paymentStatus: d.paymentStatus || 'UNPAID',
          extraLines: [
            { label: 'Type', value: String(d.delegateType || 'student').toUpperCase() },
            { label: 'City', value: d.city || 'Patna' },
            { label: 'Fee Category', value: d.feeCategoryCode || 'UG_STUDENT' },
            { label: 'Payment', value: d.paymentStatus || 'Unpaid' },
          ],
        });
      }
    }

    const q = search.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.codeValue.toLowerCase().includes(q) ||
        c.institution.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [registrations, delegates, paymentFilter, search]);

  // Approved Volunteer ID Card records
  const volunteerCards = useMemo<UnifiedIdCardData[]>(() => {
    const approved = volunteers.filter((v) => String(v.status).toLowerCase() === 'approved');
    const q = search.trim().toLowerCase();
    const list = q
      ? approved.filter(
          (v) =>
            v.fullName.toLowerCase().includes(q) ||
            v.rollNumber.toLowerCase().includes(q) ||
            v.branch.toLowerCase().includes(q) ||
            v.id.toLowerCase().includes(q)
        )
      : approved;

    return list.map((v) => ({
      id: v.id,
      kind: 'volunteer',
      name: v.fullName,
      badgeText: 'STUDENT CORPS',
      subtitle: `${v.course} — ${v.branch}`,
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      codeLabel: 'Volunteer ID',
      codeValue: v.id,
      photoUrl: v.photoUrl || '',
      extraLines: [
        { label: 'Roll Number', value: v.rollNumber },
        { label: 'Session', value: v.session || 'Active Corps' },
        { label: 'Duty Focus', value: (v.assignedPermissions || []).slice(0, 2).join(', ') || 'General Support' },
        { label: 'Status', value: 'APPROVED VOLUNTEER' },
      ],
    }));
  }, [volunteers, search]);

  // Faculty / Teacher Manual ID Cards
  const facultyCards = useMemo<UnifiedIdCardData[]>(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? manualCards.filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.roleTitle.toLowerCase().includes(q) ||
            f.department.toLowerCase().includes(q) ||
            f.institution.toLowerCase().includes(q)
        )
      : manualCards;

    return list.map((f) => ({
      id: f.id,
      kind: 'faculty',
      name: f.name,
      badgeText: (f.roleTitle || 'FACULTY').toUpperCase().slice(0, 18),
      subtitle: [f.designation, f.department].filter(Boolean).join(', ') || f.roleTitle,
      institution: f.institution || 'Netaji Subhas Institute of Technology (NSIT)',
      codeLabel: 'Faculty / Card ID',
      codeValue: f.cardCode || f.id,
      photoUrl: f.photoUrl || '',
      extraLines: [
        { label: 'Role', value: f.roleTitle || 'Faculty Member' },
        { label: 'Designation', value: f.designation || 'Faculty' },
        { label: 'Department', value: f.department || 'ETIMS 2027 Committee' },
        { label: 'Access', value: 'ALL CONFERENCE ZONES' },
      ],
    }));
  }, [manualCards, search]);

  const activeCards: UnifiedIdCardData[] =
    activeTab === 'participants'
      ? participantCards
      : activeTab === 'volunteers'
      ? volunteerCards
      : facultyCards;

  const persistManualCards = async (nextList: ManualFacultyCard[]) => {
    setSavingManual(true);
    try {
      await CmsService.saveSetting('manual_id_cards', nextList);
      setManualCards(nextList);
      showToast('success', 'Faculty / Teacher ID cards saved to PostgreSQL database.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to save faculty ID cards.');
    } finally {
      setSavingManual(false);
    }
  };

  const handleSaveManualCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim()) return;
    const item: ManualFacultyCard = {
      id: editingId || `FAC-${Date.now().toString(36).toUpperCase()}`,
      name: fName.trim(),
      roleTitle: fRoleTitle.trim() || 'Faculty Member',
      designation: fDesignation.trim() || 'Professor',
      department: fDepartment.trim(),
      institution: fInstitution.trim() || 'Netaji Subhas Institute of Technology (NSIT), Bihta',
      cardCode: fCardCode.trim() || `ETIMS27-FAC-${String(manualCards.length + 1).padStart(3, '0')}`,
      photoUrl: fPhotoUrl,
    };

    const nextList = editingId
      ? manualCards.map((c) => (c.id === editingId ? item : c))
      : [item, ...manualCards];

    await persistManualCards(nextList);
    setEditingId(null);
    setFName('');
    setFDepartment('');
    setFCardCode('');
    setFPhotoUrl('');
  };

  const handleImportFromCommittees = async () => {
    const existingNames = new Set(manualCards.map((m) => m.name.toLowerCase()));
    const combined = [
      ...committeesConfig.structure,
      ...committeesConfig.coConvenors,
      ...committeesConfig.advisory,
    ];
    const additions: ManualFacultyCard[] = [];
    let seq = manualCards.length + 1;
    for (const member of combined) {
      if (existingNames.has(member.name.toLowerCase())) continue;
      additions.push({
        id: `FAC-${member.id || seq}-${Date.now().toString(36).slice(-3)}`,
        name: member.name,
        roleTitle: member.role || 'Faculty Member',
        designation: member.designation || 'Committee Member',
        department: 'Organising / Advisory Committee',
        institution: member.institution,
        cardCode: `ETIMS27-FAC-${String(seq++).padStart(3, '0')}`,
        photoUrl: member.image || '',
      });
    }
    if (additions.length === 0) {
      showToast('success', 'All committee & faculty members are already present in the Faculty ID list.');
      return;
    }
    await persistManualCards([...manualCards, ...additions]);
  };

  const handleDownloadPdf = async (cards: UnifiedIdCardData[], filename: string, key: string) => {
    if (pdfBusyId) return;
    setPdfBusyId(key);
    try {
      await downloadIdCardsPdf(cards, filename);
      showToast('success', `Generated PDF with ${cards.length} ID card(s).`);
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to generate ID card PDF.');
    } finally {
      setPdfBusyId(null);
    }
  };

  return (
    <div style={{ maxWidth: '1240px' }}>
      {/* Print Stylesheet */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #id-cards-print-area,
          #id-cards-print-area * {
            visibility: visible !important;
          }
          #id-cards-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 14px !important;
          }
          .no-print {
            display: none !important;
          }
          .id-card-printable {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="badge-pill badge-purple" style={{ marginBottom: '0.4rem' }}>Official Identity Issuance</span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Participant, Volunteer &amp; Faculty ID Card Generator
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
            Generate official conference ID cards automatically for paid Participants &amp; approved Volunteers, or manually for Faculty &amp; Teachers.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={loadAllData} disabled={loading} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
            <RefreshCw size={14} />
            <span>{loading ? 'Syncing…' : 'Refresh DB'}</span>
          </button>
          <button
            type="button"
            disabled={activeCards.length === 0}
            onClick={() => window.print()}
            className="btn-secondary"
            style={{ fontSize: '0.8125rem' }}
          >
            <Printer size={14} />
            <span>Print All ({activeCards.length})</span>
          </button>
          <button
            type="button"
            disabled={activeCards.length === 0 || Boolean(pdfBusyId)}
            onClick={() => handleDownloadPdf(activeCards, `ETIMS2027_${activeTab}_ID_Cards.pdf`, 'bulk')}
            className="btn-primary"
            style={{ fontSize: '0.8125rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
          >
            <Download size={14} />
            <span>{pdfBusyId === 'bulk' ? 'Generating PDF…' : `Download All PDF (${activeCards.length})`}</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div className="no-print" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
          {loadError}
        </div>
      )}

      {statusToast && (
        <div
          className="no-print"
          style={{
            backgroundColor: statusToast.kind === 'success' ? 'var(--green-50)' : 'var(--red-50)',
            color: statusToast.kind === 'success' ? 'var(--green-700)' : 'var(--red-600)',
            border: `1px solid ${statusToast.kind === 'success' ? '#A7F3D0' : '#FECACA'}`,
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{statusToast.text}</span>
        </div>
      )}

      {/* Mode Tabs */}
      <div className="no-print" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('participants')}
          className={activeTab === 'participants' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <Users size={16} />
          <span>1. Participant ID Cards ({participantCards.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('volunteers')}
          className={activeTab === 'volunteers' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <UserCheck size={16} />
          <span>2. Approved Volunteer ID Cards ({volunteerCards.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('faculty')}
          className={activeTab === 'faculty' ? 'btn-primary' : 'btn-secondary'}
          style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <GraduationCap size={16} />
          <span>3. Faculty / Teachers Manual ID Cards ({facultyCards.length})</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="no-print card-academic" style={{ padding: '1.15rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID code, institution, or department..."
            className="form-control-custom"
            style={{ paddingLeft: '2.4rem' }}
          />
        </div>

        {activeTab === 'participants' && (
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as any)}
            className="form-control-custom"
            style={{ width: 'auto', minWidth: '240px' }}
          >
            <option value="verified">Payment Verified Only (Default)</option>
            <option value="submitted">All Payment Submitted (Verified + Pending)</option>
            <option value="all">All Registered Participants</option>
          </select>
        )}
      </div>

      {/* Faculty / Teacher Manual Builder Form */}
      {activeTab === 'faculty' && (
        <div className="no-print card-academic" style={{ padding: '1.5rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                {editingId ? 'Edit Faculty / Teacher ID Card' : 'Create Faculty / Teacher ID Card'}
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--muted)', margin: '0.2rem 0 0 0' }}>
                Add individual teachers, guests, or import all Patrons, Co-Convenors &amp; Advisors from Committees. Photo is optional (initials avatar shown when omitted).
              </p>
            </div>
            <button type="button" onClick={handleImportFromCommittees} disabled={savingManual} className="btn-secondary" style={{ fontSize: '0.8rem' }}>
              <Plus size={14} />
              <span>Import All Teachers &amp; Advisors from Committees</span>
            </button>
          </div>

          <form onSubmit={handleSaveManualCard} className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Full Name *</label>
              <input type="text" required value={fName} onChange={(e) => setFName(e.target.value)} placeholder="e.g. Dr. Atif Hussain" className="form-control-custom" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Card Role Badge *</label>
              <input type="text" required value={fRoleTitle} onChange={(e) => setFRoleTitle(e.target.value)} placeholder="Faculty / Patron / Advisory / VIP" className="form-control-custom" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Designation *</label>
              <input type="text" required value={fDesignation} onChange={(e) => setFDesignation(e.target.value)} placeholder="e.g. Assistant Professor" className="form-control-custom" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Department</label>
              <input type="text" value={fDepartment} onChange={(e) => setFDepartment(e.target.value)} placeholder="e.g. Dept. of Civil Engineering" className="form-control-custom" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Institution</label>
              <input type="text" value={fInstitution} onChange={(e) => setFInstitution(e.target.value)} className="form-control-custom" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Custom Card ID (Optional)</label>
              <input type="text" value={fCardCode} onChange={(e) => setFCardCode(e.target.value)} placeholder="Auto-generated if empty" className="form-control-custom" />
            </div>
            <div className="col-12" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <label className="btn-secondary" style={{ cursor: 'pointer', fontSize: '0.8rem', margin: 0 }}>
                <Upload size={14} />
                <span>{fPhotoUrl ? 'Change Optional Photo' : 'Upload Optional Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const compressed = await compressPortraitPhoto(file);
                      setFPhotoUrl(compressed);
                    } catch (err: any) {
                      showToast('error', err?.message || 'Failed to load photo.');
                    }
                  }}
                />
              </label>
              {fPhotoUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={fPhotoUrl} alt="Preview" style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-bright)' }} />
                  <button type="button" onClick={() => setFPhotoUrl('')} className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>
                    <X size={13} /> Clear Photo
                  </button>
                </div>
              )}
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFName('');
                      setFDepartment('');
                      setFCardCode('');
                      setFPhotoUrl('');
                    }}
                    className="btn-secondary"
                  >
                    Cancel Edit
                  </button>
                )}
                <button type="submit" disabled={savingManual} className="btn-primary" style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>
                  <BadgeCheck size={15} />
                  <span>{savingManual ? 'Saving…' : editingId ? 'Update Faculty Card' : 'Generate & Save Faculty Card'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ID Cards Preview Grid */}
      {loading ? (
        <div className="card-academic" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
          Loading official ID cards from PostgreSQL...
        </div>
      ) : activeCards.length === 0 ? (
        <div className="card-academic" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
          {activeTab === 'participants'
            ? 'No participant ID cards match the current payment filter/search. Switch the filter to "All Payment Submitted" or "All Registered Participants" to preview pending records.'
            : activeTab === 'volunteers'
            ? 'No approved student volunteers found yet.'
            : 'No manual faculty / teacher ID cards added yet. Use the form above or click "Import All Teachers & Advisors from Committees".'}
        </div>
      ) : (
        <div
          id="id-cards-print-area"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {activeCards.map((card) => {
            const bandGradient =
              card.kind === 'faculty'
                ? 'linear-gradient(135deg, #0F172A 0%, #7A1F3D 100%)'
                : 'linear-gradient(135deg, #7A1F3D 0%, #BE185D 100%)';

            return (
              <div
                key={card.id}
                className="id-card-printable"
                style={{
                  backgroundColor: '#FFFCF7',
                  border: '2px solid #7A1F3D',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  boxShadow: '0 8px 24px rgba(122, 31, 61, 0.14)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {/* Header Band */}
                <div style={{ background: bandGradient, color: '#FFFFFF', padding: '1rem 1.15rem', borderBottom: '2px solid #D97706' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#FFFFFF', border: '1.5px solid #FCD34D', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                        <EtimsLogo variant="icon" width={26} height={26} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.1 }}>ETIMS 2027</div>
                        <div style={{ fontSize: '0.62rem', color: '#FDE68A', fontWeight: 700, letterSpacing: '0.05em' }}>NSIT BIHTA, PATNA</div>
                      </div>
                    </div>
                    <span style={{ backgroundColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.35)', padding: '0.2rem 0.6rem', borderRadius: '50px', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.04em' }}>
                      {card.badgeText}
                    </span>
                  </div>

                  {/* Portrait + Identity Row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                    <div style={{ width: '72px', height: '72px', borderRadius: '14px', overflow: 'hidden', border: '2px solid #FCD34D', backgroundColor: '#FCE7F3', color: '#7A1F3D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.3rem', flexShrink: 0 }}>
                      {card.photoUrl ? (
                        <img src={card.photoUrl} alt={card.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                      ) : (
                        <span>{getInitials(card.name)}</span>
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '1.08rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.25 }}>{card.name}</div>
                      <div style={{ fontSize: '0.76rem', color: '#FDE68A', fontWeight: 700, marginTop: '0.15rem' }}>{card.subtitle}</div>
                      <div style={{ fontSize: '0.7rem', color: '#FCE7F3', marginTop: '0.15rem', lineHeight: 1.3 }}>{card.institution}</div>
                    </div>
                  </div>
                </div>

                {/* Body Details + Optional QR */}
                <div style={{ padding: '1rem 1.15rem', color: '#0F172A', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ flex: 1, backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.65rem 0.75rem', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <span style={{ color: '#64748B', fontWeight: 600 }}>{card.codeLabel}:</span>
                        <span style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{card.codeValue}</span>
                      </div>
                      {card.extraLines.map((line) => (
                        <div key={line.label} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                          <span style={{ color: '#64748B', fontWeight: 600 }}>{line.label}:</span>
                          <span style={{ fontWeight: 600, textAlign: 'right' }}>{line.value}</span>
                        </div>
                      ))}
                    </div>

                    {card.qrSourceId && (
                      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '10px', padding: '0.45rem', textAlign: 'center', flexShrink: 0 }}>
                        <QRCodeSVG value={createQrPassPayload(card.qrSourceId, 'navy', 'v1')} size={76} level="M" />
                        <div style={{ fontSize: '0.55rem', fontWeight: 800, color: '#475569', marginTop: '0.2rem' }}>GATE PASS</div>
                      </div>
                    )}
                  </div>

                  {/* Food / Meal Pass Visual Indicator (works independently of QR) */}
                  {card.foodIncluded !== undefined && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        padding: '0.45rem 0.7rem',
                        borderRadius: '10px',
                        border: `1.5px solid ${card.foodIncluded ? '#10B981' : '#EF4444'}`,
                        backgroundColor: card.foodIncluded ? '#ECFDF5' : '#FEF2F2',
                        color: card.foodIncluded ? '#065F46' : '#991B1B',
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
                            backgroundColor: card.foodIncluded ? '#10B981' : '#EF4444',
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
                          {card.foodIncluded
                            ? `FOOD PASS: YES (${card.mealPreference || 'Vegetarian'})`
                            : 'FOOD PASS: NO (OPTED OUT)'}
                        </span>
                      </span>
                      <span
                        style={{
                          padding: '0.12rem 0.45rem',
                          borderRadius: '999px',
                          backgroundColor: card.foodIncluded ? '#059669' : '#DC2626',
                          color: '#FFFFFF',
                          fontSize: '0.62rem',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {card.foodIncluded ? 'ALLOW' : 'NO MEAL'}
                      </span>
                    </div>
                  )}

                  {/* Card Footer */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #CBD5E1', paddingTop: '0.5rem', fontSize: '0.68rem', fontWeight: 700, color: '#7A1F3D' }}>
                    <span>23–24 July 2027 • NSIT Bihta</span>
                    <span style={{ color: '#16A34A' }}>✓ OFFICIAL ID</span>
                  </div>

                  {/* Card Actions (no-print) */}
                  <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.25rem' }}>
                    <button
                      type="button"
                      disabled={Boolean(pdfBusyId)}
                      onClick={() => handleDownloadPdf([card], `ETIMS2027_ID_${card.codeValue.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`, card.id)}
                      className="btn-primary"
                      style={{ flex: 1, padding: '0.4rem 0.75rem', fontSize: '0.75rem', backgroundColor: 'var(--navy-900)', borderColor: 'var(--navy-900)' }}
                    >
                      <Download size={13} />
                      <span>{pdfBusyId === card.id ? 'Preparing…' : 'Download PDF'}</span>
                    </button>

                    {card.kind === 'faculty' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const orig = manualCards.find((m) => m.id === card.id);
                            if (!orig) return;
                            setEditingId(orig.id);
                            setFName(orig.name);
                            setFRoleTitle(orig.roleTitle);
                            setFDesignation(orig.designation);
                            setFDepartment(orig.department);
                            setFInstitution(orig.institution);
                            setFCardCode(orig.cardCode);
                            setFPhotoUrl(orig.photoUrl || '');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="btn-secondary"
                          style={{ padding: '0.4rem 0.65rem', fontSize: '0.75rem' }}
                          title="Edit card"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!confirm(`Remove manual ID card for ${card.name}?`)) return;
                            persistManualCards(manualCards.filter((m) => m.id !== card.id));
                          }}
                          className="btn-secondary"
                          style={{ padding: '0.4rem 0.65rem', fontSize: '0.75rem', color: 'var(--red-600)' }}
                          title="Delete card"
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
