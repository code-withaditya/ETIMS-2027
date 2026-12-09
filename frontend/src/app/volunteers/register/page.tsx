'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { UserPlus, CheckCircle2, ShieldCheck, ArrowRight, Camera, Mail } from 'lucide-react';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';

export default function VolunteerRegisterPage() {
  const [submitted, setSubmitted] = useState<VolunteerApplication | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');

  const [controls, setControls] = useState({ isOpen: true, maxLimit: 100, closedMsg: '', limitMsg: '' });
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    setControls(VolunteerService.getControls());
    setTotalCount(VolunteerService.getAll().length);
  }, []);
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    rollNumber: '',
    photoUrl: '',
    course: 'B.Tech',
    branch: 'Computer Science and Engineering',
    session: '2025–2029',
    section: 'A',
    nsitDeclaration: false
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMsg('Photo size must be under 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        setFormData({ ...formData, photoUrl: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.fullName || !formData.email || !formData.mobile || !formData.rollNumber || !formData.course || !formData.branch) {
      setErrorMsg('Please fill out all required fields.');
      return;
    }

    try {
      const newApp = VolunteerService.register({
        fullName: formData.fullName,
        email: formData.email,
        mobile: formData.mobile,
        rollNumber: formData.rollNumber,
        photoUrl: formData.photoUrl,
        course: formData.course,
        branch: formData.branch,
        session: formData.session,
        section: formData.section
      });

      setSubmitted(newApp);
    } catch (err) {
      setErrorMsg('Failed to submit volunteer registration. Please try again.');
    }
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom" style={{ maxWidth: '800px' }}>
        
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt, #F1F5F9)', 
            color: 'var(--navy-900, #0B1F3A)', 
            border: '1px solid var(--border, #E2E8F0)', 
            padding: '0.25rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.8rem', 
            fontWeight: 700, 
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            NSIT STUDENT CORPS
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Student Volunteer Registration
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.15rem', color: 'var(--muted, #475569)', maxWidth: '700px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Register using your own email ID to join the official organizing volunteer team for ETIMS 2027 at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna.
          </p>
        </div>

        {submitted ? (
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1.5px solid #16A34A', 
            borderRadius: '24px', 
            padding: '3rem 2.5rem', 
            textAlign: 'center', 
            boxShadow: '0 10px 30px rgba(22, 163, 74, 0.08)' 
          }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(22, 163, 74, 0.1)', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
              <CheckCircle2 size={36} />
            </div>
            
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              Registration Submitted Successfully!
            </h2>
            
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted, #475569)', maxWidth: '550px', margin: '0 auto 1.75rem auto', lineHeight: 1.6 }}>
              Your application has been received and queued for Super Admin approval. Once approved, an email notification will be dispatched to <strong style={{ color: 'var(--navy-900)' }}>{submitted.email}</strong> containing your login credentials and portal access link.
            </p>

            <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '14px', padding: '1.25rem', maxWidth: '420px', margin: '0 auto 2rem auto', textAlign: 'left', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ color: 'var(--muted)' }}>Application ID:</span>
                <strong style={{ color: 'var(--navy-900)' }}>{submitted.id}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ color: 'var(--muted)' }}>Login Email ID:</span>
                <strong style={{ color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>{submitted.email}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Status:</span>
                <span style={{ color: '#D97706', fontWeight: 700, textTransform: 'uppercase' }}>{submitted.status}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link
                href="/admin/login"
                style={{
                  background: '#0B1F3A',
                  color: '#FFFFFF',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '50px',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontFamily: '"Plus Jakarta Sans", sans-serif'
                }}
              >
                <span>Go to Portal Login</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/"
                style={{
                  background: 'transparent',
                  color: 'var(--navy-900, #0B1F3A)',
                  border: '1.5px solid var(--border, #E2E8F0)',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '50px',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontFamily: '"Plus Jakarta Sans", sans-serif'
                }}
              >
                <span>Return to Home</span>
              </Link>
            </div>
          </div>
        ) : (!controls.isOpen || (controls.maxLimit > 0 && totalCount >= controls.maxLimit)) ? (
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1.5px solid #D97706', 
            borderRadius: '24px', 
            padding: '3rem 2.5rem', 
            textAlign: 'center', 
            boxShadow: '0 10px 30px rgba(217, 119, 6, 0.08)' 
          }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(217, 119, 6, 0.1)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
              <ShieldCheck size={36} />
            </div>
            
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem' }}>
              {!controls.isOpen ? 'Volunteer Registration Closed' : 'Volunteer Capacity Limit Reached'}
            </h2>
            
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', maxWidth: '600px', margin: '0 auto 1.75rem auto', lineHeight: 1.6 }}>
              {!controls.isOpen ? controls.closedMsg : controls.limitMsg}
            </p>

            <div style={{ background: 'var(--surface-alt, #F8FAFC)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '14px', padding: '1.25rem', maxWidth: '450px', margin: '0 auto 2rem auto', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.85rem' }}>
              <strong>Secretariat Inquiry & Support:</strong><br />
              Email: <a href="mailto:etims2027@nsiterp.in" style={{ color: '#2563EB', fontWeight: 600 }}>etims2027@nsiterp.in</a><br />
              Phone: <strong style={{ color: 'var(--navy-900)' }}>+91 83402 58426</strong>
            </div>

            <div>
              <Link
                href="/"
                style={{
                  background: '#0B1F3A',
                  color: '#FFFFFF',
                  padding: '0.75rem 2rem',
                  borderRadius: '50px',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontFamily: '"Plus Jakarta Sans", sans-serif'
                }}
              >
                <span>Return to Home</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1px solid var(--border, #E2E8F0)', 
            borderRadius: '24px', 
            padding: '2.5rem', 
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)' 
          }}>
            
            {errorMsg && (
              <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#DC2626', padding: '1rem 1.25rem', borderRadius: '12px', fontSize: '0.875rem', marginBottom: '1.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              
              {/* Photo Upload Section */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: 'var(--surface-alt, #F8FAFC)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ width: '76px', height: '76px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#0B1F3A', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ color: '#FFFFFF', fontWeight: 700, fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.25rem' }}>
                      {formData.fullName ? formData.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'NSIT'}
                    </span>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.3rem', display: 'block' }}>
                    VOLUNTEER PASSPORT PHOTO (OPTIONAL)
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <label style={{
                      background: 'var(--surface, #FFFFFF)',
                      color: 'var(--navy-900, #0B1F3A)',
                      border: '1px solid var(--border, #E2E8F0)',
                      padding: '0.45rem 1rem',
                      borderRadius: '50px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem'
                    }}>
                      <Camera size={14} style={{ color: '#D97706' }} />
                      <span>Upload Photo</span>
                      <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                    </label>
                    <span style={{ fontSize: '0.775rem', color: 'var(--muted, #475569)' }}>PNG, JPG or JPEG up to 2MB.</span>
                  </div>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    FULL NAME <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    YOUR EMAIL ADDRESS (LOGIN ID) <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. rahul.sharma@gmail.com"
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    MOBILE NUMBER <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onChange={e => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    NSIT ROLL NUMBER / REGISTRATION ID <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.rollNumber}
                    onChange={e => setFormData({ ...formData, rollNumber: e.target.value })}
                    placeholder="e.g. 251043"
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  />
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    COURSE <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={formData.course}
                    onChange={e => setFormData({ ...formData, course: e.target.value })}
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  >
                    <option value="B.Tech">B.Tech</option>
                    <option value="BCA">BCA</option>
                    <option value="BBA">BBA</option>
                    <option value="M.Tech">M.Tech</option>
                    <option value="MCA">MCA</option>
                    <option value="MBA">MBA</option>
                  </select>
                </div>

                <div className="col-md-5">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    BRANCH / DEPARTMENT <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={formData.branch}
                    onChange={e => setFormData({ ...formData, branch: e.target.value })}
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  >
                    <option value="Computer Science and Engineering">Computer Science and Engineering</option>
                    <option value="Artificial Intelligence & Data Science">Artificial Intelligence & Data Science</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Electrical & Electronics Engineering">Electrical & Electronics Engineering</option>
                    <option value="Management Studies">Management Studies</option>
                    <option value="Applied Sciences">Applied Sciences</option>
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
                    SESSION <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={formData.session}
                    onChange={e => setFormData({ ...formData, session: e.target.value })}
                    className="form-control-custom"
                    style={{ fontSize: '0.875rem' }}
                  >
                    <option value="2025–2029">2025–2029</option>
                    <option value="2024–2028">2024–2028</option>
                    <option value="2023–2027">2023–2027</option>
                    <option value="2026–2030">2026–2030</option>
                  </select>
                </div>
              </div>

              {/* NSIT Student Eligibility Declaration Checkbox */}
              <div style={{ backgroundColor: 'var(--surface-alt, #F8FAFC)', padding: '1rem 1.25rem', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <input
                  type="checkbox"
                  id="nsit-check"
                  required
                  checked={formData.nsitDeclaration}
                  onChange={e => setFormData({ ...formData, nsitDeclaration: e.target.checked })}
                  style={{ marginTop: '0.2rem', width: '18px', height: '18px', accentColor: '#D97706', cursor: 'pointer' }}
                />
                <label htmlFor="nsit-check" style={{ fontSize: '0.825rem', color: 'var(--navy-900, #0B1F3A)', cursor: 'pointer', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  <strong>NSIT Student Declaration:</strong> I hereby declare that I am currently enrolled as a student at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna, and agree to serve voluntarily during ETIMS 2027.
                </label>
              </div>

              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <button
                  type="submit"
                  style={{
                    background: '#F59E0B',
                    color: '#0F172A',
                    padding: '0.85rem 2.5rem',
                    borderRadius: '50px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)'
                  }}
                >
                  <UserPlus size={17} />
                  <span>Submit Volunteer Application</span>
                </button>
              </div>

            </form>

          </div>
        )}

      </div>
    </div>
  );
}
