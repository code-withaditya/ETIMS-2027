'use client';

import React, { useState } from 'react';
import { MapPin, Mail, Phone, Send, CheckCircle2, Building, Info } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { VenueMap } from '@/components/venue/VenueMap';

export default function ContactPage() {
  const { contact, conference } = BROCHURE_DATA;
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    category: 'Paper Submission Query',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.message) return;
    setFormSubmitted(true);
    setFormData({ fullName: '', email: '', category: 'Paper Submission Query', message: '' });
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-pill">Venue & Enquiries</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Venue & Convenor Contact
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '750px', margin: '0 auto' }}>
            Reach out to conference convenors or plan your in-person visit to NSIT Bihta, Patna.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {/* Left: Venue Information Card */}
          <div className="col-lg-5">
            <div className="card-academic" style={{ height: '100%', padding: '2.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
                <div className="icon-tile icon-tile-blue">
                  <Building size={20} />
                </div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Venue Information
                </h2>
              </div>

              {/* Institution mini card with pin */}
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <MapPin size={20} style={{ color: 'var(--amber-500)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900)', margin: '0 0 0.25rem 0' }}>
                      {conference.venueName}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                      {conference.venueAddress}
                    </p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--amber-600)', fontWeight: 600, display: 'inline-block', marginTop: '0.35rem' }}>
                      {conference.venueDistance}
                    </span>
                  </div>
                </div>
              </div>

              {/* Accommodation & Travel Note */}
              <div style={{ backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-100)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#92400E', fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.35rem' }}>
                  <Info size={16} />
                  <span>Accommodation & Travel Note</span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: '#78350F', margin: 0, lineHeight: 1.5 }}>
                  {conference.accommodationNote}
                </p>
              </div>

              {/* Convenor Contact Details */}
              <div>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.85rem' }}>
                  Convenor Details
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.875rem' }}>
                  <div>
                    <strong style={{ color: 'var(--navy-900)' }}>{contact.convenor}</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>{contact.convenorDesignation}</div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
                    <a href={`mailto:${contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600, textDecoration: 'none' }}>
                      {contact.email}
                    </a>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={16} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
                    <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} style={{ color: 'var(--blue-600)', fontWeight: 600, textDecoration: 'none' }}>
                      {contact.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Send an Enquiry Form */}
          <div className="col-lg-7">
            <div className="card-academic" style={{ height: '100%', padding: '2.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
                <div className="icon-tile icon-tile-green">
                  <Send size={20} />
                </div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Send an Enquiry
                </h2>
              </div>

              {formSubmitted ? (
                <div style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--green-50)', color: 'var(--green-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                    Enquiry Submitted Successfully
                  </h3>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', maxWidth: '420px', margin: '0 auto 1.5rem auto' }}>
                    Thank you for reaching out. The conference convenor team will review your enquiry and respond to your email.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFormSubmitted(false)}
                    className="btn-secondary"
                    style={{ fontSize: '0.875rem' }}
                  >
                    Send another query
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="contact-name">
                        Full Name <span style={{ color: 'var(--red-600)' }}>*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="e.g. Dr. Ramesh Kumar"
                        className="form-control-custom"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label" htmlFor="contact-email">
                        Email Address <span style={{ color: 'var(--red-600)' }}>*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@institution.edu.in"
                        className="form-control-custom"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label" htmlFor="contact-category">
                      Enquiry Category
                    </label>
                    <select
                      id="contact-category"
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                      className="form-control-custom"
                    >
                      <option value="Paper Submission Query">Paper Submission & Tracks</option>
                      <option value="Registration & Fee Query">Registration Fees & PhonePe</option>
                      <option value="Accommodation Request">Accommodation Request</option>
                      <option value="Sponsorship & Partnership">Sponsorship & Partnership</option>
                      <option value="General Query">General Conference Query</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label" htmlFor="contact-message">
                      Message <span style={{ color: 'var(--red-600)' }}>*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={formData.message}
                      onChange={e => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please write your detailed query here..."
                      className="form-control-custom"
                      style={{ height: 'auto' }}
                    />
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="btn-primary"
                      style={{ padding: '0.75rem 2rem' }}
                    >
                      <Send size={16} />
                      <span>Send Enquiry Message</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Venue Map with offline fallback */}
        <div style={{ marginTop: '2rem' }}>
          <VenueMap />
        </div>

      </div>
    </div>
  );
}
