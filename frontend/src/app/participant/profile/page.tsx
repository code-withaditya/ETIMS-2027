'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { DelegateService } from '@/services/delegate.service';
import { PaymentService } from '@/services/payment.service';
import { CmsService } from '@/services/cms.service';
import {
  DEFAULT_REGISTRATION_FORM_CONFIG,
  mergeRegistrationFormConfig,
  RegistrationFormConfig,
} from '@/data/registrationFormData';
import { compressPortraitPhoto, getInitials } from '@/utils/imageCompress';
import { User, CheckCircle2, ArrowLeft, Save, AlertCircle, Lock, Upload, X, UtensilsCrossed } from 'lucide-react';

export default function DelegateProfilePage() {
  return (
    <DelegateGate>
      <DelegateProfileEditor />
    </DelegateGate>
  );
}

function DelegateProfileEditor() {
  const { session, profile, setProfileState, refreshProfile } = useDelegateAuth();
  const userReg = session ? PaymentService.getByDelegateId(session.delegateId) : null;
  const isPaid = userReg?.paymentStatus === 'paid';

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [institution, setInstitution] = useState(profile?.institution || '');
  const [city, setCity] = useState(profile?.city || '');
  const [stateName, setStateName] = useState(profile?.state || '');
  const [country, setCountry] = useState(profile?.country || 'India');
  const [mealNeeded, setMealNeeded] = useState<boolean>(profile?.mealNeeded !== false);
  const [mealPreference, setMealPreference] = useState<string>(profile?.mealPreference || 'Vegetarian');
  const [accommodationNeeded, setAccommodationNeeded] = useState(profile?.accommodationNeeded || false);
  const [gender, setGender] = useState<'male' | 'female' | 'prefer_not_say'>(profile?.gender || 'prefer_not_say');
  const [arrivalDate, setArrivalDate] = useState(profile?.arrivalDate || '2027-07-22');
  const [departureDate, setDepartureDate] = useState(profile?.departureDate || '2027-07-24');
  const [formConfig, setFormConfig] = useState<RegistrationFormConfig>(DEFAULT_REGISTRATION_FORM_CONFIG);

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.registration_form_config) {
          setFormConfig(mergeRegistrationFormConfig(settings.registration_form_config));
        }
      })
      .catch(() => {});
  }, []);
  const [photoUrl, setPhotoUrl] = useState(profile?.photoUrl || '');
  const [photoError, setPhotoError] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const updatedProfile = {
      ...profile,
      fullName: fullName.trim(),
      institution: institution.trim(),
      city: city.trim(),
      state: stateName.trim(),
      country: country.trim(),
      mealNeeded,
      mealPreference: mealNeeded ? mealPreference : 'no_meal',
      accommodationNeeded: formConfig.hostel.available ? accommodationNeeded : false,
      gender: formConfig.hostel.available && accommodationNeeded ? gender : undefined,
      arrivalDate: formConfig.hostel.available && accommodationNeeded ? arrivalDate : undefined,
      departureDate: formConfig.hostel.available && accommodationNeeded ? departureDate : undefined,
      photoUrl: photoUrl || '',
      updatedAt: new Date().toISOString()
    };

    try {
      const saved = await DelegateService.saveProfileRemote(updatedProfile);
      setProfileState(saved);
      DelegateService.saveProfile(saved);
      await refreshProfile();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    }
  };

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '780px' }}>
        
        <div style={{ marginBottom: '2rem' }}>
          <Link
            href="/participant"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--blue-600)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}
          >
            <ArrowLeft size={16} />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Account Settings</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
            Participant Profile &amp; Preferences
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>
            Update institutional affiliation, travel logistics, and contact details.
          </p>
        </div>

        {savedSuccess && (
          <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid var(--green-200)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', color: 'var(--green-700)', fontSize: '0.875rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} />
            <span>Profile details updated successfully!</span>
          </div>
        )}

        <div className="card-academic" style={{ padding: '2.5rem' }}>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Delegate Type Status (Locked after payment per Section 9.1) */}
            <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Participant Category
                </span>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', textTransform: 'capitalize' }}>
                  {profile?.delegateType} ({profile?.feeCategoryCode})
                </div>
              </div>

              {isPaid ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--amber-700)', fontSize: '0.75rem', fontWeight: 600 }}>
                  <Lock size={14} />
                  <span>Category locked after payment</span>
                </div>
              ) : (
                <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.75rem' }}>
                  Active Profile
                </span>
              )}
            </div>

            {/* Basic Information */}
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label" htmlFor="prof-name">
                  Full Name (on certificate) <span style={{ color: 'var(--red-600)' }}>*</span>
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Registered Email</label>
                <input
                  type="email"
                  disabled
                  value={session?.email}
                  className="form-control-custom"
                  style={{ backgroundColor: 'var(--surface-alt)' }}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Verified Mobile (+91)</label>
                <input
                  type="text"
                  disabled
                  value={`+91 ${session?.mobile}`}
                  className="form-control-custom"
                  style={{ backgroundColor: 'var(--surface-alt)' }}
                />
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="prof-inst">
                  Institution / Organisation <span style={{ color: 'var(--red-600)' }}>*</span>
                </label>
                <input
                  id="prof-inst"
                  type="text"
                  required
                  value={institution}
                  onChange={e => setInstitution(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="prof-city">City</label>
                <input
                  id="prof-city"
                  type="text"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="prof-state">State</label>
                <input
                  id="prof-state"
                  type="text"
                  value={stateName}
                  onChange={e => setStateName(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div className="col-md-4">
                <label className="form-label" htmlFor="prof-country">Country</label>
                <input
                  id="prof-country"
                  type="text"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div className="col-md-6">
                <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.9rem' }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <UtensilsCrossed size={14} style={{ color: 'var(--burgundy)' }} />
                    <span>{formConfig.meal.mealNeededLabel}</span>
                  </label>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>
                    {formConfig.meal.wastageHint}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem' }}>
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
                        padding: '0.45rem',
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
                        padding: '0.45rem',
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
                  {mealNeeded ? (
                    <>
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
                    </>
                  ) : (
                    <div style={{ fontSize: '0.78rem', color: 'var(--blue-700)', fontWeight: 600 }}>
                      {formConfig.meal.noLabel}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-md-6">
                <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.9rem' }}>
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
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: '0.45rem' }}>
                        {formConfig.hostel.shortNoteAvailable}
                      </div>
                      {accommodationNeeded && (
                        <div className="row g-2 mt-2">
                          <div className="col-12">
                            <label className="form-label" style={{ fontSize: '0.75rem' }}>Gender (for Room)</label>
                            <select value={gender} onChange={e => setGender(e.target.value as any)} className="form-control-custom">
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="prefer_not_say">Prefer not to say</option>
                            </select>
                          </div>
                          <div className="col-6">
                            <label className="form-label" style={{ fontSize: '0.75rem' }}>Arrival</label>
                            <input type="date" value={arrivalDate} onChange={e => setArrivalDate(e.target.value)} className="form-control-custom" />
                          </div>
                          <div className="col-6">
                            <label className="form-label" style={{ fontSize: '0.75rem' }}>Departure</label>
                            <input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} className="form-control-custom" />
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-200)', borderRadius: '8px', padding: '0.6rem 0.75rem', fontSize: '0.78rem', color: '#92400E' }}>
                      <strong>Hostel Unavailable:</strong> {formConfig.hostel.shortNoteUnavailable}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-12">
                <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  {photoUrl ? (
                    <img src={photoUrl} alt="Participant Portrait" style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-bright)' }} />
                  ) : (
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--brand-rose-soft)', color: 'var(--burgundy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                      {getInitials(fullName)}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900)' }}>
                      Profile Photo for ID Card <span style={{ color: 'var(--muted)', fontWeight: 600 }}>(Optional)</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      Optional — if omitted, your avatar/initials appear on your Digital ID Card.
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

            <div style={{ textAlign: 'right', marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
              <button
                type="submit"
                className="btn-primary"
                style={{ padding: '0.65rem 2rem' }}
              >
                <Save size={16} />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
