'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { DelegateService } from '@/services/delegate.service';
import { CmsService } from '@/services/cms.service';
import {
  DEFAULT_REGISTRATION_FORM_CONFIG,
  mergeRegistrationFormConfig,
  RegistrationFormConfig,
  FormFieldConfig,
} from '@/data/registrationFormData';
import { DelegateProfile, DelegateType, ConferenceRole, StudentLevel, OrgType, MealPreference } from '@/types';
import { BROCHURE_DATA } from '@/data/brochureData';
import { resolveFeeCategory } from '@/utils/feeCategory';
import { compressPortraitPhoto } from '@/utils/imageCompress';
import { CheckCircle2, User, GraduationCap, Briefcase, Building, ArrowRight, ArrowLeft, Save, AlertCircle, Upload, X, UtensilsCrossed, QrCode } from 'lucide-react';

export default function DelegateRegisterPage() {
  const [regOpen, setRegOpen] = useState(true);
  const [maxLimit, setMaxLimit] = useState(500);
  const [formConfig, setFormConfig] = useState<RegistrationFormConfig>(DEFAULT_REGISTRATION_FORM_CONFIG);

  useEffect(() => {
    const storedOpen = localStorage.getItem('etims_reg_open');
    if (storedOpen !== null) setRegOpen(storedOpen === 'true');
    const storedLimit = localStorage.getItem('etims_reg_limit');
    if (storedLimit !== null) setMaxLimit(parseInt(storedLimit, 10) || 500);
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.registration_controls) {
          setRegOpen(settings.registration_controls.isOpen ?? true);
          setMaxLimit(Number(settings.registration_controls.maxLimit) || 500);
        }
        if (settings?.registration_form_config) {
          setFormConfig(mergeRegistrationFormConfig(settings.registration_form_config));
        }
      })
      .catch(() => {});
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
                 The Admin has temporarily suspended or closed new participant registrations. Please check back later or contact the conference secretariat at <strong>support@nsiterp.in</strong> for inquiries.
               </p>
               <a href="/participant/status" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
                Return to Participant Dashboard
              </a>
            </div>
          </div>
        </div>
      </DelegateGate>
    );
  }

  return (
    <DelegateGate>
      <DelegateRegisterWizard formConfig={formConfig} />
    </DelegateGate>
  );
}

function DelegateRegisterWizard({ formConfig }: { formConfig: RegistrationFormConfig }) {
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
  const [mealNeeded, setMealNeeded] = useState<boolean>(profile?.mealNeeded !== false);
  const [mealPreference, setMealPreference] = useState<MealPreference | string>(
    profile?.mealPreference || formConfig.meal.menuOptions[0] || 'Vegetarian'
  );
  const [customFields, setCustomFields] = useState<Record<string, string>>(profile?.customFields || {});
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

  const enabledCategories = formConfig.categories.filter((c) => c.enabled);
  const activeCategories = enabledCategories.length > 0 ? enabledCategories : formConfig.categories;
  const currentCategoryConfig = activeCategories.find((c) => c.id === delegateType) || activeCategories[0];

  useEffect(() => {
    if (activeCategories.length > 0 && !activeCategories.some((c) => c.id === delegateType)) {
      setDelegateType(activeCategories[0].id);
    }
  }, [activeCategories, delegateType]);

  useEffect(() => {
    if (!formConfig.hostel.available && accommodationNeeded) {
      setAccommodationNeeded(false);
    }
  }, [formConfig.hostel.available, accommodationNeeded]);

  useEffect(() => {
    if (formConfig.meal.menuOptions.length > 0 && !mealPreference) {
      setMealPreference(formConfig.meal.menuOptions[0]);
    }
  }, [formConfig.meal.menuOptions, mealPreference]);

  const fieldMap = new Map(formConfig.fields.map((f) => [f.id, f]));
  const isFieldVisible = (id: string) => {
    const f = fieldMap.get(id);
    return f ? f.visible : true;
  };
  const isFieldRequired = (id: string) => {
    const f = fieldMap.get(id);
    return f ? f.visible && f.required : false;
  };
  const getFieldMeta = (id: string, fallbackLabel: string, fallbackPlaceholder = '') => {
    const f = fieldMap.get(id);
    return {
      label: f?.label || fallbackLabel,
      placeholder: f?.placeholder || fallbackPlaceholder,
      required: f ? f.visible && f.required : false,
      visible: f ? f.visible : true,
      options: f?.options || [],
    };
  };

  const getCustomFieldsForSection = (section: FormFieldConfig['section']) =>
    formConfig.fields.filter((f) => f.isCustom && f.visible && f.section === section);

  const renderCustomSectionFields = (section: FormFieldConfig['section']) => {
    const customList = getCustomFieldsForSection(section);
    if (customList.length === 0) return null;
    return customList.map((f) => (
      <div key={f.id} className={f.type === 'textarea' ? 'col-12' : 'col-md-6'}>
        <label className="form-label">
          {f.label} {f.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
        </label>
        {f.type === 'select' ? (
          <select
            value={customFields[f.id] || ''}
            required={f.required}
            onChange={(e) => setCustomFields((prev) => ({ ...prev, [f.id]: e.target.value }))}
            className="form-control-custom"
          >
            <option value="">{f.placeholder || 'Select an option'}</option>
            {(f.options || []).map((opt, idx) => (
              <option key={idx} value={opt}>{opt}</option>
            ))}
          </select>
        ) : f.type === 'textarea' ? (
          <textarea
            rows={2}
            value={customFields[f.id] || ''}
            required={f.required}
            onChange={(e) => setCustomFields((prev) => ({ ...prev, [f.id]: e.target.value }))}
            placeholder={f.placeholder}
            className="form-control-custom"
          />
        ) : (
          <input
            type="text"
            value={customFields[f.id] || ''}
            required={f.required}
            onChange={(e) => setCustomFields((prev) => ({ ...prev, [f.id]: e.target.value }))}
            placeholder={f.placeholder}
            className="form-control-custom"
          />
        )}
        {errors[f.id] && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors[f.id]}</div>}
      </div>
    ));
  };

  const renderSelectOption = (raw: string): { value: string; label: string } => {
    const colonIdx = raw.indexOf(':');
    if (colonIdx > 0 && !raw.slice(0, colonIdx).includes(' ')) {
      return { value: raw.slice(0, colonIdx).trim(), label: raw.slice(colonIdx + 1).trim() };
    }
    if (raw.toLowerCase().startsWith('presenting')) return { value: 'presenting', label: raw };
    if (raw.toLowerCase().includes('co-author')) return { value: 'co_author', label: raw };
    if (raw.toLowerCase().startsWith('attendee')) return { value: 'attendee', label: raw };
    return { value: raw, label: raw };
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    const builtinValues: Record<string, string> = {
      fullName,
      roleAtConference,
      institution,
      city,
      state: stateName,
      country,
      studentLevel,
      programmeBranch,
      yearSemester,
      rollNumber,
      guideName,
      teacherDesignation,
      teacherDepartment,
      highestQualification,
      employeeId,
      orgType,
      industryDesignation,
    };

    for (const f of formConfig.fields) {
      if (!f.visible || !f.required) continue;
      if (f.section === 'student' && delegateType !== 'student') continue;
      if (f.section === 'teacher' && delegateType !== 'teacher') continue;
      if (f.section === 'industry' && delegateType !== 'industry') continue;
      const val = f.isCustom ? (customFields[f.id] || '') : (builtinValues[f.id] || '');
      if (!String(val).trim()) {
        errs[f.id] = `${f.label} is required.`;
      }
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
      accommodationNeeded: formConfig.hostel.visible && formConfig.hostel.available ? accommodationNeeded : false,
      gender: formConfig.hostel.visible && formConfig.hostel.available && accommodationNeeded ? gender : undefined,
      arrivalDate: formConfig.hostel.visible && formConfig.hostel.available && accommodationNeeded ? arrivalDate : undefined,
      departureDate: formConfig.hostel.visible && formConfig.hostel.available && accommodationNeeded ? departureDate : undefined,
      mealNeeded,
      mealPreference: mealNeeded ? (mealPreference as MealPreference) : 'no_meal',
      customFields: Object.keys(customFields).length > 0 ? customFields : undefined,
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
                { num: 1, label: 'Participant Category' },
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

        {/* STEP 1: Participant Category Cards */}
        {wizardStep === 1 && (
          <div className="card-academic" style={{ padding: '2.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                {formConfig.step1Title}
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: '0.25rem 0 0 0' }}>
                {formConfig.step1Subtitle}
              </p>
            </div>

            <div className="row g-3 mb-4">
              {activeCategories.map((cat) => {
                const isSel = delegateType === cat.id;
                const IconComp = cat.id === 'student' ? GraduationCap : cat.id === 'teacher' ? User : Briefcase;
                const tileCls = cat.id === 'student' ? 'icon-tile-blue' : cat.id === 'teacher' ? 'icon-tile-green' : 'icon-tile-purple';
                const colCls = activeCategories.length === 1 ? 'col-12' : activeCategories.length === 2 ? 'col-md-6' : 'col-md-4';
                return (
                  <div key={cat.id} className={colCls}>
                    <div
                      onClick={() => setDelegateType(cat.id)}
                      style={{
                        border: isSel ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                        backgroundColor: isSel ? 'var(--blue-50)' : 'var(--surface)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '1.75rem 1.25rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        height: '100%',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div className={`icon-tile ${tileCls}`} style={{ margin: '0 auto 1rem auto' }}>
                        <IconComp size={22} />
                      </div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                        {cat.label}
                      </h3>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>
                        {cat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => setWizardStep(2)}
                className="btn-primary"
                style={{ padding: '0.65rem 1.75rem' }}
              >
                <span>{formConfig.step1ButtonText}</span>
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
                  {formConfig.step2Title}
                </h2>
                <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                  Category: <strong style={{ color: 'var(--blue-600)' }}>{currentCategoryConfig?.label || delegateType}</strong>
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
                  {formConfig.personalSectionTitle}
                </h4>

                <div className="row g-3">
                  {isFieldVisible('fullName') && (() => {
                    const meta = getFieldMeta('fullName', 'Full Name (as to appear on certificate)', 'Enter full name as on certificate');
                    return (
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="full-name">
                          {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                        </label>
                        <input
                          id="full-name"
                          type="text"
                          required={meta.required}
                          value={fullName}
                          onChange={e => setFullName(e.target.value)}
                          placeholder={meta.placeholder}
                          className="form-control-custom"
                        />
                        {errors.fullName && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.fullName}</div>}
                      </div>
                    );
                  })()}

                  {isFieldVisible('roleAtConference') && (() => {
                    const meta = getFieldMeta('roleAtConference', 'Role at Conference');
                    const opts = meta.options.length > 0
                      ? meta.options
                      : ['Presenting Author (Oral / Poster)', 'Non-Presenting Co-Author', 'Attendee Only'];
                    return (
                      <div className="col-md-6">
                        <label className="form-label">
                          {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                        </label>
                        <select
                          value={roleAtConference}
                          required={meta.required}
                          onChange={e => setRoleAtConference(e.target.value as ConferenceRole)}
                          className="form-control-custom"
                        >
                          {opts.map((raw, idx) => {
                            const parsed = renderSelectOption(raw);
                            return <option key={idx} value={parsed.value}>{parsed.label}</option>;
                          })}
                        </select>
                        {errors.roleAtConference && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.roleAtConference}</div>}
                      </div>
                    );
                  })()}
                  {renderCustomSectionFields('personal')}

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
                  {formConfig.institutionSectionTitle}
                </h4>

                <div className="row g-3">
                  {isFieldVisible('institution') && (() => {
                    const meta = getFieldMeta('institution', 'Institution / College / Organisation', 'e.g. Netaji Subhas Institute of Technology, Bihta');
                    return (
                      <div className="col-12">
                        <label className="form-label" htmlFor="inst-name">
                          {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                        </label>
                        <input
                          id="inst-name"
                          type="text"
                          required={meta.required}
                          value={institution}
                          onChange={e => setInstitution(e.target.value)}
                          placeholder={meta.placeholder}
                          className="form-control-custom"
                        />
                        {errors.institution && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.institution}</div>}
                      </div>
                    );
                  })()}

                  {isFieldVisible('city') && (() => {
                    const meta = getFieldMeta('city', 'City', 'e.g. Patna');
                    return (
                      <div className="col-md-4">
                        <label className="form-label" htmlFor="city-name">
                          {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                        </label>
                        <input
                          id="city-name"
                          type="text"
                          required={meta.required}
                          value={city}
                          onChange={e => setCity(e.target.value)}
                          placeholder={meta.placeholder}
                          className="form-control-custom"
                        />
                        {errors.city && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.city}</div>}
                      </div>
                    );
                  })()}

                  {isFieldVisible('state') && (() => {
                    const meta = getFieldMeta('state', 'State / UT', 'Bihar');
                    return (
                      <div className="col-md-4">
                        <label className="form-label" htmlFor="state-name">
                          {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                        </label>
                        <input
                          id="state-name"
                          type="text"
                          required={meta.required}
                          value={stateName}
                          onChange={e => setStateName(e.target.value)}
                          placeholder={meta.placeholder}
                          className="form-control-custom"
                        />
                        {errors.state && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.state}</div>}
                      </div>
                    );
                  })()}

                  {isFieldVisible('country') && (() => {
                    const meta = getFieldMeta('country', 'Country', 'India');
                    return (
                      <div className="col-md-4">
                        <label className="form-label" htmlFor="country-name">
                          {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                        </label>
                        <input
                          id="country-name"
                          type="text"
                          required={meta.required}
                          value={country}
                          onChange={e => setCountry(e.target.value)}
                          placeholder={meta.placeholder}
                          className="form-control-custom"
                        />
                        {errors.country && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.country}</div>}
                      </div>
                    );
                  })()}
                  {renderCustomSectionFields('institution')}
                </div>
              </div>

              {/* Section 3: Type-Specific Fields */}
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
                  {currentCategoryConfig?.sectionHeading || `3. ${delegateType.toUpperCase()} Specific Information`}
                </h4>

                {delegateType === 'student' && (
                  <div className="row g-3">
                    {isFieldVisible('studentLevel') && (() => {
                      const meta = getFieldMeta('studentLevel', 'Programme Level');
                      const opts = meta.options.length > 0
                        ? meta.options
                        : ['ug:Undergraduate (B.Tech, BBA, BCA, B.Sc)', 'diploma:Polytechnic Diploma', 'pg:Post-Graduate (M.Tech, MBA, M.Sc)', 'phd:Research Scholar (Ph.D.)'];
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <select
                            value={studentLevel}
                            required={meta.required}
                            onChange={e => setStudentLevel(e.target.value as StudentLevel)}
                            className="form-control-custom"
                          >
                            {opts.map((raw, idx) => {
                              const parsed = renderSelectOption(raw);
                              return <option key={idx} value={parsed.value}>{parsed.label}</option>;
                            })}
                          </select>
                        </div>
                      );
                    })()}

                    {isFieldVisible('programmeBranch') && (() => {
                      const meta = getFieldMeta('programmeBranch', 'Programme & Branch', 'e.g. B.Tech Computer Science');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={programmeBranch}
                            onChange={e => setProgrammeBranch(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.programmeBranch && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.programmeBranch}</div>}
                        </div>
                      );
                    })()}

                    {isFieldVisible('yearSemester') && (() => {
                      const meta = getFieldMeta('yearSemester', 'Year / Semester', 'e.g. 4th Year / 7th Sem');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={yearSemester}
                            onChange={e => setYearSemester(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.yearSemester && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.yearSemester}</div>}
                        </div>
                      );
                    })()}

                    {isFieldVisible('rollNumber') && (() => {
                      const meta = getFieldMeta('rollNumber', 'Roll / Enrolment Number', 'e.g. 23NSIT0482');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={rollNumber}
                            onChange={e => setRollNumber(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.rollNumber && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.rollNumber}</div>}
                        </div>
                      );
                    })()}

                    {isFieldVisible('guideName') && (studentLevel === 'pg' || studentLevel === 'phd' || isFieldRequired('guideName')) && (() => {
                      const meta = getFieldMeta('guideName', 'Research Guide / Supervisor Name', 'e.g. Prof. R. K. Sharma');
                      return (
                        <div className="col-12">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={guideName}
                            onChange={e => setGuideName(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.guideName && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.guideName}</div>}
                        </div>
                      );
                    })()}
                    {renderCustomSectionFields('student')}
                  </div>
                )}

                {delegateType === 'teacher' && (
                  <div className="row g-3">
                    {isFieldVisible('teacherDesignation') && (() => {
                      const meta = getFieldMeta('teacherDesignation', 'Designation', 'e.g. Assistant Professor');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={teacherDesignation}
                            onChange={e => setTeacherDesignation(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.teacherDesignation && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.teacherDesignation}</div>}
                        </div>
                      );
                    })()}

                    {isFieldVisible('teacherDepartment') && (() => {
                      const meta = getFieldMeta('teacherDepartment', 'Department', 'e.g. Civil Engineering');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={teacherDepartment}
                            onChange={e => setTeacherDepartment(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.teacherDepartment && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.teacherDepartment}</div>}
                        </div>
                      );
                    })()}

                    {isFieldVisible('highestQualification') && (() => {
                      const meta = getFieldMeta('highestQualification', 'Highest Qualification', 'e.g. Ph.D / M.Tech');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={highestQualification}
                            onChange={e => setHighestQualification(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.highestQualification && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.highestQualification}</div>}
                        </div>
                      );
                    })()}

                    {isFieldVisible('employeeId') && (() => {
                      const meta = getFieldMeta('employeeId', 'Employee / Staff ID (Optional)', 'e.g. EMP-2018-49');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={employeeId}
                            onChange={e => setEmployeeId(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.employeeId && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.employeeId}</div>}
                        </div>
                      );
                    })()}
                    {renderCustomSectionFields('teacher')}
                  </div>
                )}

                {delegateType === 'industry' && (
                  <div className="row g-3">
                    {isFieldVisible('orgType') && (() => {
                      const meta = getFieldMeta('orgType', 'Organisation Type');
                      const opts = meta.options.length > 0
                        ? meta.options
                        : ['industry:Corporate / Private Industry', 'psu_govt:Public Sector Undertaking (PSU) / Govt', 'research_org:National R&D Laboratory / Research Body', 'other:Other Professional Body'];
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <select
                            value={orgType}
                            required={meta.required}
                            onChange={e => setOrgType(e.target.value as OrgType)}
                            className="form-control-custom"
                          >
                            {opts.map((raw, idx) => {
                              const parsed = renderSelectOption(raw);
                              return <option key={idx} value={parsed.value}>{parsed.label}</option>;
                            })}
                          </select>
                        </div>
                      );
                    })()}

                    {isFieldVisible('industryDesignation') && (() => {
                      const meta = getFieldMeta('industryDesignation', 'Professional Designation', 'e.g. Lead Engineer');
                      return (
                        <div className="col-md-6">
                          <label className="form-label">
                            {meta.label} {meta.required && <span style={{ color: 'var(--red-600)' }}>*</span>}
                          </label>
                          <input
                            type="text"
                            required={meta.required}
                            value={industryDesignation}
                            onChange={e => setIndustryDesignation(e.target.value)}
                            placeholder={meta.placeholder}
                            className="form-control-custom"
                          />
                          {errors.industryDesignation && <div style={{ color: 'var(--red-600)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{errors.industryDesignation}</div>}
                        </div>
                      );
                    })()}
                    {renderCustomSectionFields('industry')}
                  </div>
                )}
              </div>

              {/* Section 4: Tracks of Interest Multi-select */}
              <div>
                <label className="form-label">
                  {formConfig.tracksLabel}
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
                  {formConfig.logisticsSectionTitle}
                </h4>

                <div className="row g-3">
                  {/* Meal Preference (Yes/No always + Menu when Yes) */}
                  <div className="col-md-6">
                    <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem', height: '100%' }}>
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <UtensilsCrossed size={14} style={{ color: 'var(--burgundy)' }} />
                        <span>{formConfig.meal.mealNeededLabel}</span>
                      </label>
                      <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: '0 0 0.65rem 0', lineHeight: 1.4 }}>
                        {formConfig.meal.wastageHint}
                      </p>

                      {formConfig.meal.askMealNeeded && (
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setMealNeeded(true);
                              if (!mealPreference || mealPreference === 'no_meal') {
                                setMealPreference(formConfig.meal.menuOptions[0] || 'Vegetarian');
                              }
                            }}
                            style={{
                              flex: 1,
                              padding: '0.5rem 0.75rem',
                              borderRadius: '8px',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: mealNeeded ? '2px solid var(--burgundy)' : '1px solid var(--border)',
                              backgroundColor: mealNeeded ? 'var(--brand-rose-soft)' : 'var(--surface)',
                              color: mealNeeded ? 'var(--burgundy)' : 'var(--text)',
                            }}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setMealNeeded(false)}
                            style={{
                              flex: 1,
                              padding: '0.5rem 0.75rem',
                              borderRadius: '8px',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              border: !mealNeeded ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                              backgroundColor: !mealNeeded ? 'var(--blue-50)' : 'var(--surface)',
                              color: !mealNeeded ? 'var(--blue-700)' : 'var(--text)',
                            }}
                          >
                            No (Opt Out)
                          </button>
                        </div>
                      )}

                      {mealNeeded || !formConfig.meal.askMealNeeded ? (
                        <div>
                          <label className="form-label" style={{ fontSize: '0.78rem' }}>{formConfig.meal.menuLabel}</label>
                          <select
                            value={mealPreference}
                            onChange={e => setMealPreference(e.target.value)}
                            className="form-control-custom"
                          >
                            {formConfig.meal.menuOptions.map((opt, idx) => (
                              <option key={idx} value={opt}>{opt}</option>
                            ))}
                          </select>
                          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: '0.4rem' }}>
                            {formConfig.meal.foodMenuNote}
                          </div>
                          {formConfig.meal.mealQrEnabled && (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.5rem', fontSize: '0.72rem', fontWeight: 700, color: '#0F766E', backgroundColor: '#F0FDFA', border: '1px solid #99F6E4', padding: '0.25rem 0.55rem', borderRadius: '999px' }}>
                              <QrCode size={12} /> Meal QR Pass will appear on your Dashboard after payment
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.78rem', color: 'var(--blue-700)', backgroundColor: 'var(--blue-50)', padding: '0.5rem 0.7rem', borderRadius: '8px', fontWeight: 600 }}>
                          {formConfig.meal.noLabel} — helps avoid food wastage.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Hostel Accommodation */}
                  {formConfig.hostel.visible && (
                    <div className="col-md-6">
                      <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem', height: '100%' }}>
                        <label className="form-label">{formConfig.hostel.label}</label>
                        {formConfig.hostel.available ? (
                          <>
                            <select
                              value={accommodationNeeded ? 'yes' : 'no'}
                              onChange={e => setAccommodationNeeded(e.target.value === 'yes')}
                              className="form-control-custom"
                            >
                              <option value="no">{formConfig.hostel.noLabel}</option>
                              <option value="yes">{formConfig.hostel.yesLabel}</option>
                            </select>
                            <p style={{ fontSize: '0.75rem', color: 'var(--muted)', margin: '0.45rem 0 0 0', lineHeight: 1.4 }}>
                              {formConfig.hostel.shortNoteAvailable}
                            </p>
                          </>
                        ) : (
                          <div style={{ backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-200)', borderRadius: '8px', padding: '0.65rem 0.8rem', fontSize: '0.8rem', color: '#92400E', lineHeight: 1.45 }}>
                            <strong>Hostel Unavailable:</strong> {formConfig.hostel.shortNoteUnavailable}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {formConfig.hostel.visible && formConfig.hostel.available && accommodationNeeded && formConfig.hostel.showExtraStayFields && (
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
                  {renderCustomSectionFields('logistics')}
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
                {formConfig.step3Title}
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                {formConfig.step3Subtitle}
              </p>
            </div>

            {/* Summary card */}
            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.75rem', borderRadius: 'var(--radius-lg)', marginBottom: '2rem' }}>
              <div className="row gy-3" style={{ fontSize: '0.875rem' }}>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Participant Name:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{fullName}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Category &amp; Role:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)', textTransform: 'capitalize' }}>
                    {currentCategoryConfig?.label || delegateType} • {roleAtConference.replace('_', ' ')}
                  </div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Institution:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{institution}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>City &amp; State:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{[city, stateName].filter(Boolean).join(', ') || country}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Contact:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{session?.email} • +91 {session?.mobile}</div>
                </div>
                <div className="col-sm-6">
                  <span style={{ color: 'var(--muted)' }}>Hostel &amp; Meals:</span>
                  <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                    {!formConfig.hostel.available ? 'Hostel Unavailable' : accommodationNeeded ? 'Hostel Requested' : 'Self-Arranged'} • {mealNeeded ? `Yes (${mealPreference})` : 'No Meal Needed'}
                  </div>
                </div>
                {Object.entries(customFields).filter(([, v]) => String(v).trim()).map(([fid, val]) => {
                  const cf = fieldMap.get(fid);
                  return (
                    <div key={fid} className="col-sm-6">
                      <span style={{ color: 'var(--muted)' }}>{cf?.label || fid}:</span>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{val}</div>
                    </div>
                  );
                })}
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
                <span>{formConfig.consentPrivacyText}</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentUpdates}
                  onChange={e => setConsentUpdates(e.target.checked)}
                  style={{ accentColor: 'var(--blue-600)', marginTop: '0.2rem' }}
                />
                <span>{formConfig.consentUpdatesText}</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={consentAccurate}
                  onChange={e => setConsentAccurate(e.target.checked)}
                  style={{ accentColor: 'var(--blue-600)', marginTop: '0.2rem' }}
                />
                <span>{formConfig.consentAccurateText}</span>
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
                <span>{formConfig.submitButtonText}</span>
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
              Welcome, <strong>{fullName}</strong>. Your participant profile has been established. You can now submit research manuscripts or complete your conference fee payment.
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
