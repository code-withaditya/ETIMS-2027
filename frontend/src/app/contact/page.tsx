'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Send, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { api } from '@/services/apiClient';

export default function ContactPage() {
  const { contact } = BROCHURE_DATA;
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [inquiryRef, setInquiryRef] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    category: 'General Conference Inquiry',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim() || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await api.post<{ success: boolean; inquiryId?: string; inquiry?: { id: string }; mailSent?: boolean }>('/admin/email/inquiries', {
        senderName: formData.fullName.trim(),
        senderEmail: formData.email.trim(),
        subject: formData.category,
        message: formData.message.trim(),
        source: 'contact_form',
      });
      setInquiryRef(res?.inquiryId || res?.inquiry?.id || null);
      setFormSubmitted(true);
      setFormData({ fullName: '', email: '', category: 'General Conference Inquiry', message: '' });
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit enquiry right now. Please try again or email etims2027@nsiterp.in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        
        {/* Hero Header Card */}
        <div style={{ 
          background: 'var(--surface)', 
          border: '1px solid var(--border)', 
          borderRadius: '24px', 
          padding: '3rem 2.5rem', 
          marginBottom: '3.5rem', 
          textAlign: 'center', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.03)' 
        }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt)', 
            color: 'var(--burgundy)', 
            border: '1px solid var(--border)', 
            padding: '0.25rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.8rem', 
            fontWeight: 700, 
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            CONFERENCE SECRETARIAT
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Contact & Enquiries
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '850px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Have questions regarding paper submissions, tracks, registration categories, or venue logistics? The ETIMS 2027 secretariat is here to assist.
          </p>
        </div>

        {/* Two-Column Layout */}
        <div className="row g-4">
          
          {/* Left Column: Convenor Secretariat + Student Volunteer Helpdesk */}
          <div className="col-lg-6">
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '18px', padding: '2.25rem', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <User size={20} />
                  </div>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                    Convenor Secretariat
                  </h3>
                </div>

                <div style={{ marginBottom: '1.75rem' }}>
                  <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.25rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.2rem' }}>
                    Dr. Atif Hussain
                  </h4>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.04em' }}>
                    Conference Convenor
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>
                    Assistant Professor, Department of Civil Engineering
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--burgundy)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
                    Netaji Subhas Institute of Technology (NSIT)
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.9rem', marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--info-blue-soft)', color: 'var(--info-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Mail size={16} />
                    </div>
                    <a href={`mailto:${contact.email}`} style={{ color: 'var(--info-blue)', fontWeight: 700, textDecoration: 'none' }}>
                      {contact.email}
                    </a>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(5, 150, 105, 0.12)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Phone size={16} />
                    </div>
                    <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} className="tabular-nums" style={{ color: 'var(--burgundy)', fontWeight: 700, textDecoration: 'none' }}>
                      {contact.phone}
                    </a>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.12)', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.1rem' }}>
                      <MapPin size={16} />
                    </div>
                    <span style={{ color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', lineHeight: 1.5 }}>
                      NSIT Campus, Amhara, Bihta, Patna – 801106, Bihar, India
                    </span>
                  </div>
                </div>
              </div>

              {/* Nested Tinted Callout Box: Student Volunteer Helpdesk */}
              <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <h5 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                    Student Volunteer Helpdesk
                  </h5>
                  <Link href="/volunteers/register" style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-gold)', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Register as Volunteer →
                  </Link>
                </div>
                <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.875rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                  During the conference days, dedicated student volunteer teams will manage the hospitality desk, registration counter, and transport guidance.
                </p>
              </div>

            </div>
          </div>

          {/* Right Column: Send an Official Enquiry Form */}
          <div className="col-lg-6">
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '18px', padding: '2.25rem', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--info-blue-soft)', color: 'var(--info-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Send size={20} />
                </div>
                <div>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                    Send an Official Enquiry
                  </h3>
                  <div style={{ fontSize: '0.825rem', color: 'var(--muted)', fontFamily: '"Newsreader", Georgia, serif' }}>
                    Fill out this form and the conference organizing team will reply to your registered email address.
                  </div>
                </div>
              </div>

              {formSubmitted ? (
                <div style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(22, 163, 74, 0.1)', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.5rem' }}>
                    Enquiry Submitted Successfully
                  </h3>
                  {inquiryRef && (
                    <div style={{ display: 'inline-block', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 700, color: '#166534', backgroundColor: '#DCFCE7', padding: '0.25rem 0.75rem', borderRadius: '999px', marginBottom: '0.75rem' }}>
                      Ref ID: {inquiryRef}
                    </div>
                  )}
                  <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted)', maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
                    Thank you for reaching out. Your enquiry has been recorded in our Secretariat Inbox and forwarded to the conference organizing committee.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFormSubmitted(false)}
                    style={{
                      background: 'var(--surface-alt)',
                      color: 'var(--burgundy)',
                      border: '1px solid var(--border)',
                      padding: '0.6rem 1.5rem',
                      borderRadius: '50px',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      fontFamily: '"Plus Jakarta Sans", sans-serif'
                    }}
                  >
                    Send another query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="contact-name" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                        FULL NAME <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="Dr. / Prof. / Mr. / Ms."
                        className="form-control-custom"
                        style={{ fontSize: '0.875rem' }}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label" htmlFor="contact-email" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                        EMAIL ADDRESS <span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@institution.ac.in"
                        className="form-control-custom"
                        style={{ fontSize: '0.875rem' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label" htmlFor="contact-category" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                      SUBJECT / AREA OF ENQUIRY
                    </label>
                    <select
                      id="contact-category"
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="form-control-custom"
                      style={{ fontSize: '0.875rem' }}
                    >
                      <option value="General Conference Inquiry">General Conference Inquiry</option>
                      <option value="Paper Submission & Tracks">Paper Submission & Tracks</option>
                      <option value="Registration & Fees">Registration & Fees</option>
                      <option value="Accommodation & Travel">Accommodation & Travel</option>
                      <option value="Sponsorship & Partnership">Sponsorship & Partnership</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label" htmlFor="contact-message" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                      MESSAGE <span style={{ color: '#DC2626' }}>*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={formData.message}
                      onChange={e => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Provide details about your query..."
                      className="form-control-custom"
                      style={{ height: 'auto', fontSize: '0.875rem' }}
                    />
                  </div>

                  {submitError && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '0.7rem 0.9rem', borderRadius: '10px', fontSize: '0.82rem', fontWeight: 600 }}>
                      <AlertCircle size={16} />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={submitting}
                      style={{
                        background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                        color: '#FFFFFF',
                        padding: '0.8rem 2rem',
                        borderRadius: '50px',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        border: 'none',
                        cursor: submitting ? 'not-allowed' : 'pointer',
                        opacity: submitting ? 0.75 : 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontFamily: '"Plus Jakarta Sans", sans-serif',
                        boxShadow: '0 4px 15px rgba(190, 24, 93, 0.28)'
                      }}
                    >
                      <Send size={16} />
                      <span>{submitting ? 'SUBMITTING…' : 'SUBMIT INQUIRY'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
