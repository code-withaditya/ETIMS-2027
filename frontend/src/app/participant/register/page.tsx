'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { DelegateService } from '@/services/delegate.service';
import { DelegateProfile, DelegateType, ConferenceRole, StudentLevel, OrgType, MealPreference } from '@/types';
import { BROCHURE_DATA } from '@/data/brochureData';
import { resolveFeeCategory } from '@/utils/feeCategory';
import { compressPortraitPhoto } from '@/utils/imageCompress';
import { CheckCircle2, User, GraduationCap, Briefcase, Building, ArrowRight, ArrowLeft, Save, AlertCircle, Upload, X } from 'lucide-react';

export default function DelegateRegisterPage() {
  const [regOpen, setRegOpen] = useState(true);
  const [maxLimit, setMaxLimit] = useState(500);

  useEffect(() => {
    const storedOpen = localStorage.getItem('etims_reg_open');
    if (storedOpen !== null) setRegOpen(storedOpen === 'true');
    const storedLimit = localStorage.getItem('etims_reg_limit');
    if (storedLimit !== null) setMaxLimit(parseInt(storedLimit, 10) || 500);
  }, []);

  if (!regOpen) {
    return (
      <DelegateGate>
        <div style={{ padding: '6rem 1rem', textAlign: 'center', backgroundColor: 'var(--bg)' }}>
          <div className="container-custom" style={{ maxWidth: '600px' }}>
            <div className="card-academic" style={{ padding: '3rem 2rem' }}>
              <div className="icon-tile" style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', margin: '0 auto 1.5rem auto', width: '64px', height: '64px', borderRadius: '50%' }}>
                <AlertCircle size={32} />
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1rem' }}>
                Registration Currently Closed
              </h2>
               <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '2rem' }}>
                 The Admin has temporarily suspended or closed new delegate registrations. Please check back later or contact the conference secretariat at <strong>support@nsiterp.in</strong> for inquiries.
               </p>
               <a href="/participant/status" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
                Return to Delegate Dashboard
              </a>
            </div>
          </div>
        </div>
      </DelegateGate>
    );
  }

  return (
    <DelegateGate>
      <DelegateRegisterWizard />
    </DelegateGate>
  );
}

function DelegateRegisterWizard() {
  const router = useRouter();
  const { session, profile, setProfileState, refreshProfile } = useDelegateAuth();

  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1); // 1: Type, 2: Details, 3: Consent & Review, 4: Success
  const [delegateType, setDelegateType] = useState<DelegateType>('student');

  // Form State
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(session?.email || '');
  const [mobile, setMobile] = useState(session?.mobile || '');
  const [institution, setInstitution] = useState(profile?.institution || '');
  const [city, setCity] = useState(profile?.city || '');
  const [stateName, setStateName] = useState(profile?.state || 'Bihar');
  const [country, setCountry] = useState(profile?.country || 'India');
  const [photoUrl, setPhotoUrl] = useState(profile?.photoUrl || '');
  const [photoError, setPhotoError] = useState('');
  const [roleAtConference, setRoleAtConference] = useState<ConferenceRole>('presenting');
  const [selectedTracks, setSelectedTracks] = useState<string[]>(['T1']);

  const [accommodationNeeded, setAccommodationNeeded] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'prefer_not_say'>('prefer_not_say');
  const [arrivalDate, setArrivalDate] = useState('2027-07-22');
  const [departureDate, setDepartureDate] = useState('2027-07-24');
  const [mealPreference, setMealPreference] = useState<MealPreference>('veg');
  const [accessibilityNeeds, setAccessibilityNeeds] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  // Student specific
  const [studentLevel, setStudentLevel] = useState<StudentLevel>('ug');
  const [programmeBranch, setProgrammeBranch] = useState('');
  const [yearSemester, setYearSemester] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [guideName, setGuideName] = useState('');

  // Teacher specific
  const [teacherDesignation, setTeacherDesignation] = useState('');
  const [teacherDepartment, setTeacherDepartment] = useState('');
  const [highestQualification, setHighestQualification] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [experienceExpertise, setExperienceExpertise] = useState('');

  // Industry specific
  const [orgType, setOrgType] = useState<OrgType>('industry');
  const [industryDesignation, setIndustryDesignation] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');

  // Consents
  const [consentPrivacy, setConsentPrivacy] = useState(true);
  const [consentUpdates, setConsentUpdates] = useState(true);
  const [consentAccurate, setConsentAccurate] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-save draft
  useEffect(() => {
    if (session?.delegateId) {
      const draft = {
        fullName, institution, city, stateName, country, roleAtConference,
        selectedTracks, accommodationNeeded, mealPreference, studentLevel, programmeBranch
      };
      localStorage.setItem(`etims.profile_draft_${session.delegateId}`, JSON.stringify(draft));
    }
  }, [session, fullName, institution, city, stateName, country, roleAtConference, selectedTracks, accommodationNeeded, mealPreference, studentLevel, programmeBranch]);

  const toggleTrack = (trackId: string) => {
    if (selectedTracks.includes(trackId)) {
      if (selectedTracks.length > 1) {
        setSelectedTracks(selectedTracks.filter(t => t !== trackId));
      }
    } else {
      setSelectedTracks([...selectedTracks, trackId]);
    }
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Full Name is required for certificate generation.';
    if (!institution.trim()) errs.institution = 'Institution / Organisation is required.';
    if (!city.trim()) errs.city = 'City is required.';
    if (delegateType === 'student' && !rollNumber.trim()) {
      errs.rollNumber = 'Student Roll / Enrolment Number is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitProfile = async () => {
    if (!consentPrivacy || !consentAccurate) {
      alert('Please agree to data privacy and confirm details are accurate.');
      return;
    }

    const feeResolution = resolveFeeCategory(
      delegateType,
      delegateType === 'student' ? studentLevel : undefined,
      roleAtConference
    );

    const newProfile: DelegateProfile = {
      id: `PROF-${Date.now()}`,
      delegateId: session!.delegateId,
      delegateType,
      fullName: fullName.trim(),
      email: session!.email,
      mobile: session!.mobile,
      institution: institution.trim(),
      city: city.trim(),
      state: stateName,
      country,
      roleAtConference,
      tracksOfInterest: selectedTracks,
      accommodationNeeded,
      gender: accommodationNeeded ? gender : undefined,
      arrivalDate: accommodationNeeded ? arrivalDate : undefined,
      departureDate: accommodationNeeded ? departureDate : undefined,
      mealPreference,
      accessibilityNeeds: accessibilityNeeds.trim() || undefined,
      emergencyContact: emergencyContact.trim() || undefined,
      studentDetails: delegateType === 'student' ? {
        programmeLevel: studentLevel,
        programmeBranch,
        yearSemester,
        rollNumber,
        guideName: (studentLevel === 'pg' || studentLevel === 'phd') ? guideName : undefined
      } : undefined,
      teacherDetails: delegateType === 'teacher' ? {
        designation: teacherDesignation,
        department: teacherDepartment,
        highestQualification,
        employeeId: employeeId.trim() || undefined,
        experienceExpertise: experienceExpertise.trim() || undefined
      } : undefined,
      industryDetails: delegateType === 'industry' ? {
        organisationType: orgType,
        designation: industryDesignation,
        yearsOfExperience: yearsOfExperience.trim() || undefined
      } : undefined,
      consentPrivacy,
      consentUpdates,
      consentAccurate,
      feeCategoryCode: feeResolution.categoryCode,
      photoUrl: photoUrl || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      const saved = await DelegateService.saveProfileRemote(newProfile);
      setProfileState(saved);
      DelegateService.saveProfile(saved);
      await refreshProfile();
      setWizardStep(4);
    } catch (err: any) {
      alert(err.message || 'Failed to save profile to server. Please try again.');
    }
  };

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '820px' }}>
        
        {/* Progress Stepper */}
        {wizardStep < 4 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
              {[
                { num: 1, label: 'Delegate Type' },
                { num: 2, label: 'Profile Details' },
                { num: 3, label: 'Review & Submit' }
              ].map(st => {
                const isActive = wizardStep === st.num;
                const isPassed = wizardStep > st.num;
                return (
                  <div key={st.num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', zIndex: 2 }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: isActive ? 'var(--blue-600)' : isPassed ? 'var(--green-600)' : 'var(--surface)',
                        color: isActive || isPassed ? '#FFFFFF' : 'var(--muted)',
                        border: isActive || isPassed ? 'none' : '2px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.875rem'
                      }}
                    >
                      {isPassed ? <CheckCircle2 size={18} /> : st.num}
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: isActive ? 700 : 500, color: isActive ? 'var(--navy-900)' : 'var(--muted)' }}>
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 1: Delegate Type Cards */}
        {wizardStep === 1 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                Select Your Delegate Category
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                Your category determines specific profile requirements and applicable brochure fee slabs.
              </p>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div
                  onClick={() => setDelegateType('student')}
                  style={{
                    border: delegateType === 'student' ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                    backgroundColor: delegateType === 'student' ? 'var(--blue-50)' : 'var(--surface)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.75rem 1.25rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div className="icon-tile icon-tile-blue" style={{ margin: '0 auto 1rem auto' }}>
                    <GraduationCap size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Student
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>
                    Diploma, UG, PG scholars, and Ph.D. research candidates.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div
                  onClick={() => setDelegateType('teacher')}
                  style={{
                    border: delegateType === 'teacher' ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                    backgroundColor: delegateType === 'teacher' ? 'var(--blue-50)' : 'var(--surface)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.75rem 1.25rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div className="icon-tile icon-tile-green" style={{ margin: '0 auto 1rem auto' }}>
                    <User size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Teacher / Faculty
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>
                    Faculty members and academicians from colleges or universities.
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div
                  onClick={() => setDelegateType('industry')}
                  style={{
                    border: delegateType === 'industry' ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                    backgroundColor: delegateType === 'industry' ? 'var(--blue-50)' : 'var(--surface)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.75rem 1.25rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div className="icon-tile icon-tile-purple" style={{ margin: '0 auto 1rem auto' }}>
                    <Briefcase size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    Industry / Other
                  </h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>
                    Corporate executives, PSU representatives, and R&D practitioners.
                  </p>
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="btn-primary"
                style={{ padding: '0.65rem 1.75rem' }}
              >
                <span>Continue to Profile Details</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Common & Category-Specific Fields */}
        {wizardStep === 2 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Delegate Profile Form
                </h2>
                <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                  Category: <strong style={{ color: 'var(--blue-600)', textTransform: 'capitalize' }}>{delegateType}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWizardStep(1)}
                style={{ background: 'none', border: 'none', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Change Category
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                if (validateStep2()) setWizardStep(3);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
            >
              {/* Section 1: Personal & Contact */}
              <div>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
                  1. Personal & Contact (Pre-Verified)
                </h4>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="full-name">
                      Full Name (as to appear on certificate) <span style={{ color: 'var(--red-600)' }}>*</span>
                    </label>
                    <input
                      id="full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="Enter full name as on certificate"
                      className="form-control-custom"
                    />
                    {errors.fullName && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.fullName}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Role at Conference <span style={{ color: 'var(--red-600)' }}>*</span>
                    </label>
                    <select
                      value={roleAtConference}
                      onChange={e => setRoleAtConference(e.target.value as ConferenceRole)}
                      className="form-control-custom"
                    >
                      <option value="presenting">Presenting Author (Oral / Poster)</option>
                      <option value="co_author">Non-Presenting Co-Author</option>
                      <option value="attendee">Attendee Only</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Verified Email (Locked)</label>
                    <input
                      type="email"
                      disabled
                      value={session?.email || ''}
                      className="form-control-custom"
                      style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Verified Mobile (Locked)</label>
                    <input
                      type="text"
                      disabled
                      value={`+91 ${session?.mobile || ''}`}
                      className="form-control-custom"
                      style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                    />
                  </div>
                  {/* Optional Participant Portrait Photo */}
                  <div className="col-12">
                    <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      {photoUrl ? (
                        <img src={photoUrl} alt="Participant Preview" style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-bright)' }} />
                      ) : (
                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--brand-rose-soft)', color: 'var(--burgundy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                          <User size={22} />
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900)' }}>
                          Participant Photo for ID Card <span style={{ color: 'var(--muted)', fontWeight: 600 }}>(Optional)</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                          Not compulsory. If skipped, your Digital ID Card will display your initials/avatar automatically.
                        </div>
                        {photoError && <div style={{ fontSize: '0.75rem', color: 'var(--red-600)', marginTop: '0.2rem' }}>{photoError}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <label className="btn-secondary" style={{ cursor: 'pointer', fontSize: '0.78rem', margin: 0 }}>
                          <Upload size={14} />
                          <span>{photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setPhotoError('');
                              try {
                                const compressed = await compressPortraitPhoto(file);
                                setPhotoUrl(compressed);
                              } catch (err: any) {
                                setPhotoError(err?.message || 'Failed to read photo.');
                              }
                            }}
                          />
                        </label>
                        {photoUrl && (
                          <button type="button" onClick={() => setPhotoUrl('')} className="btn-secondary" style={{ fontSize: '0.78rem' }}>
                            <X size={14} /> Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Institution & Location */}
              <div>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
                  2. Institutional Affiliation
                </h4>

                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label" htmlFor="inst-name">
                      Institution / College / Organisation <span style={{ color: 'var(--red-600)' }}>*</span>
                    </label>
                    <input
                      id="inst-name"
                      type="text"
                      required
                      value={institution}
                      onChange={e => setInstitution(e.target.value)}
                      placeholder="e.g. Netaji Subhas Institute of Technology, Bihta"
                      className="form-control-custom"
                    />
                    {errors.institution && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.institution}</div>}
                  </div>

                  <div className="col-md-4">
                    <label className="form-label" htmlFor="city-name">City <span style={{ color: 'var(--red-600)' }}>*</span></label>
                    <input
                      id="city-name"
                      type="text"
                      required
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder="e.g. Patna"
                      className="form-control-custom"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label" htmlFor="state-name">State / UT</label>
                    <input
                      id="state-name"
                      type="text"
                      value={stateName}
                      onChange={e => setStateName(e.target.value)}
                      className="form-control-custom"
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label" htmlFor="country-name">Country</label>
                    <input
                      id="country-name"
                      type="text"
                      value={country}
                      onChange={e => setCountry(e.target.value)}
                      className="form-control-custom"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Type-Specific Fields */}
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
                  3. {delegateType.toUpperCase()} Specific Information
                </h4>

                {delegateType === 'student' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Programme Level</label>
                      <select
                        value={studentLevel}
                        onChange={e => setStudentLevel(e.target.value as StudentLevel)}
                        className="form-control-custom"
                      >
                        <option value="ug">Undergraduate (B.Tech, BBA, BCA, B.Sc)</option>
                        <option value="diploma">Polytechnic Diploma</option>
                        <option value="pg">Post-Graduate (M.Tech, MBA, M.Sc)</option>
                        <option value="phd">Research Scholar (Ph.D.)</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Programme & Branch</label>
                      <input
                        type="text"
                        value={programmeBranch}
                        onChange={e => setProgrammeBranch(e.target.value)}
                        placeholder="e.g. B.Tech Computer Science"
                        className="form-control-custom"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Year / Semester</label>
                      <input
                        type="text"
                        value={yearSemester}
                        onChange={e => setYearSemester(e.target.value)}
                        placeholder="e.g. 4th Year / 7th Sem"
                        className="form-control-custom"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Roll / Enrolment Number <span style={{ color: 'var(--red-600)' }}>*</span></label>
                      <input
                        type="text"
                        required
                        value={rollNumber}
                        onChange={e => setRollNumber(e.target.value)}
                        placeholder="e.g. 23NSIT0482"
                        className="form-control-custom"
                      />
                      {errors.rollNumber && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.rollNumber}</div>}
                    </div>

                    {(studentLevel === 'pg' || studentLevel === 'phd') && (
                      <div className="col-12">
                        <label className="form-label">Research Guide / Supervisor Name</label>
                        <input
                          type="text"
                          value={guideName}
                          onChange={e => setGuideName(e.target.value)}
                          placeholder="e.g. Prof. R. K. Sharma"
                          className="form-control-custom"
                        />
                      </div>
                    )}
                  </div>
                )}

                {delegateType === 'teacher' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Designation</label>
                      <input
                        type="text"
                        value={teacherDesignation}
                        onChange={e => setTeacherDesignation(e.target.value)}
                        placeholder="e.g. Assistant Professor"
                        className="form-control-custom"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Department</label>
                      <input
                        type="text"
                        value={teacherDepartment}
                        onChange={e => setTeacherDepartment(e.target.value)}
                        placeholder="e.g. Civil Engineering"
                        className="form-control-custom"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Highest Qualification</label>
                      <input
                        type="text"
                        value={highestQualification}
                        onChange={e => setHighestQualification(e.target.value)}
                        placeholder="e.g. Ph.D / M.Tech"
                        className="form-control-custom"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Employee / Staff ID (Optional)</label>
                      <input
                        type="text"
                        value={employeeId}
                        onChange={e => setEmployeeId(e.target.value)}
                        placeholder="e.g. EMP-2018-49"
                        className="form-control-custom"
                      />
                    </div>
                  </div>
                )}

                {delegateType === 'industry' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Organisation Type</label>
                      <select
                        value={orgType}
                        onChange={e => setOrgType(e.target.value as OrgType)}
                        className="form-control-custom"
                      >
                        <option value="industry">Corporate / Private Industry</option>
                        <option value="psu_govt">Public Sector Undertaking (PSU) / Govt</option>
                        <option value="research_org">National R&D Laboratory / Research Body</option>
                        <option value="other">Other Professional Body</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Professional Designation</label>
                      <input
                        type="text"
                        value={industryDesignation}
                        onChange={e => setIndustryDesignation(e.target.value)}
                        placeholder="e.g. Lead Engineer"
                        className="form-control-custom"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 4: Tracks of Interest Multi-select */}
              <div>
                <label className="form-label">
                  Tracks of Interest (Multi-select)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {BROCHURE_DATA.tracks.map(t => {
                    const isSelected = selectedTracks.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTrack(t.id)}
                        style={{
                          padding: '0.4rem 0.85rem',
                          borderRadius: 'var(--radius-pill)',
                          border: isSelected ? '1px solid var(--blue-600)' : '1px solid var(--border)',
                          backgroundColor: isSelected ? 'var(--blue-50)' : 'var(--surface)',
                          color: isSelected ? 'var(--blue-700)' : 'var(--text)',
                          fontWeight: 600,
                          fontSize: '0.8125rem',
                          cursor: 'pointer'
                        }}
                      >
                        {t.id}: {t.title.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 5: Logistics Preferences */}
              <div>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
                  4. Conference Logistics
                </h4>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Meal Preference</label>
                    <select
                      value={mealPreference}
                      onChange={e => setMealPreference(e.target.value as MealPreference)}
                      className="form-control-custom"
                    >
                      <option value="veg">Vegetarian</option>
                      <option value="non_veg">Non-Vegetarian</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Accommodation Needed at NSIT?</label>
                    <select
                      value={accommodationNeeded ? 'yes' : 'no'}
                      onChange={e => setAccommodationNeeded(e.target.value === 'yes')}
                      className="form-control-custom"
                    >
                      <option value="no">No, will arrange self travel/stay</option>
                      <option value="yes">Yes, request hostel stay (subject to availability)</option>
                    </select>
                  </div>

                  {accommodationNeeded && (
                    <>
                      <div className="col-md-4">
                        <label className="form-label">Gender (for room allocation)</label>
                        <select
                          value={gender}
                          onChange={e => setGender(e.target.value as any)}
                          className="form-control-custom"
                        >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="prefer_not_say">Prefer not to say</option>
                        </select>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label">Expected Arrival Date</label>
                        <input
                          type="date"
                          value={arrivalDate}
                          onChange={e => setArrivalDate(e.target.value)}
                          className="form-control-custom"
                        />
                      </div>

                      <div className="col-md-4">
                        <label className="form-label">Expected Departure Date</label>
                        <input
                          type="date"
                          value={departureDate}
                          onChange={e => setDepartureDate(e.target.value)}
                          className="form-control-custom"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Navigation buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="btn-secondary"
                >
                  <ArrowLeft size={16} />
                  <span>Previous</span>
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                >
                  <span>Review Profile</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Review & Consents */}
        {wizardStep === 3 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                Review Registration Profile
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                Please check all parameters carefully before confirming your profile.
              </p>
            </div>

            {/* Summary card */}
            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.75rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem' }}>
              <div className="row gy-3" style={{ fontSize: '0.875rem' }}>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Delegate Name:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{fullName}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Category & Role:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)', textTransform: 'capitalize' }}>
                    {delegateType} • {roleAtConference.replace('_', ' ')}
                  </div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Institution:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{institution}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>City & State:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{city}, {stateName}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Contact:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{session?.email} • +91 {session?.mobile}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Accommodation & Meals:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                    {accommodationNeeded ? 'Hostel Requested' : 'Self-Arranged'} • {mealPreference === 'veg' ? 'Vegetarian' : 'Non-Veg'}
                  </div>
                </div>
              </div>
            </div>

            {/* Consents */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentPrivacy}
                  onChange={e => setConsentPrivacy(e.target.checked)}
                  style={{ accentColor: 'var(--blue-600)', marginTop: '0.2rem' }}
                />
                <span>I consent to the processing of my profile details for conference registration, attendance certification, and programme publications at ETIMS 2027.</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentUpdates}
                  onChange={e => setConsentUpdates(e.target.checked)}
                  style={{ accentColor: 'var(--blue-600)', marginTop: '0.2rem' }}
                />
                <span>Send me conference milestone alerts, submission status updates, and session notifications via email and SMS.</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentAccurate}
                  onChange={e => setConsentAccurate(e.target.checked)}
                  style={{ accentColor: 'var(--blue-600)', marginTop: '0.2rem' }}
                />
                <span>I confirm that all submitted institutional and academic details are accurate and verifiable.</span>
              </label>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="btn-secondary"
              >
                <ArrowLeft size={16} />
                <span>Edit Details</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitProfile}
                className="btn-primary"
                style={{ padding: '0.75rem 2rem' }}
              >
                <span>Confirm & Save Profile</span>
                <CheckCircle2 size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Success Screen */}
        {wizardStep === 4 && (
          <div className="card-academic" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
            <div style={{ width: '68px', height: '68px', borderRadius: '50%', backgroundColor: 'var(--green-50)', color: 'var(--green-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
              <CheckCircle2 size={36} />
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Registration Profile Completed!
            </h2>

            <p style={{ fontSize: '0.95rem', color: 'var(--muted)', maxWidth: '480px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
              Welcome, <strong>{fullName}</strong>. Your delegate profile has been established. You can now submit research manuscripts or complete your conference fee payment.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => router.push('/participant')}
                className="btn-primary"
                style={{ padding: '0.75rem 2rem' }}
              >
                <span>Go to My Dashboard</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => router.push('/participant/fees')}
                className="btn-secondary"
                style={{ padding: '0.75rem 1.75rem' }}
              >
                <span>Proceed to Fee Payment</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
