'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Calendar, Tag, AlertTriangle } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { STORE_KEYS } from '@/config/store-keys';
import { StorageService } from '@/services/storage.service';
import { CmsService } from '@/services/cms.service';
import { Announcement } from '@/types';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(BROCHURE_DATA.announcementsDefault);

  useEffect(() => {
    const stored = StorageService.get<Announcement[]>(STORE_KEYS.ANNOUNCEMENTS, []);
    if (stored.length > 0) {
      setAnnouncements(stored);
    }
    CmsService.fetchAnnouncements()
      .then((list) => {
        if (list.length > 0) setAnnouncements(list);
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-narrow">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="badge-pill">Official Notices</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Announcements & Updates
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: '0 auto' }}>
            Official notices, timeline revisions, and administrative communications for ETIMS 2027.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className="card-academic"
              style={{
                padding: '1.75rem',
                borderLeft: ann.isEmergency ? '4px solid var(--red-600)' : '4px solid var(--blue-600)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge-pill" style={{ margin: 0, fontSize: '0.6875rem', padding: '0.15rem 0.6rem' }}>
                    {ann.category}
                  </span>
                  {ann.isEmergency && (
                    <span className="badge-pill" style={{ margin: 0, fontSize: '0.6875rem', padding: '0.15rem 0.6rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA' }}>
                      <AlertTriangle size={11} style={{ marginRight: '0.25rem' }} />
                      Important
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                  <Calendar size={13} />
                  <span>{new Date(ann.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                {ann.title}
              </h3>

              <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                {ann.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
