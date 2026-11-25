'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, Download, Filter, BookmarkPlus, Check, Sparkles } from 'lucide-react';
import { generateSingleMilestoneIcs, downloadIcs } from '@/utils/ics';

interface SessionItem {
  id: string;
  time: string;
  title: string;
  location: string;
  track: string;
  type: 'Keynote' | 'Technical' | 'Networking' | 'Break';
  speaker?: string;
  description: string;
}

const SCHEDULE_DATA: Record<'day1' | 'day2', SessionItem[]> = {
  day1: [
    {
      id: 'd1-1',
      time: '09:00 AM – 10:00 AM',
      title: 'Grand Inauguration & Lighting of Lamp',
      location: 'NSIT Main Auditorium, Bihta',
      track: 'All Tracks',
      type: 'Keynote',
      speaker: 'Hon’ble Vice-Chancellor & Conference Chair',
      description: 'Official opening ceremony, welcome address, and release of the ETIMS 2027 conference proceedings brochure.'
    },
    {
      id: 'd1-2',
      time: '10:00 AM – 11:15 AM',
      title: 'Keynote Address: AI & Next-Gen Smart Infrastructure',
      location: 'NSIT Main Auditorium, Bihta',
      track: 'Track 1 & Track 4',
      type: 'Keynote',
      speaker: 'Prof. Alok Verma (Distinguished Scientist)',
      description: 'Keynote presentation exploring artificial intelligence applications in large-scale civil and cyber-physical systems.'
    },
    {
      id: 'd1-3',
      time: '11:15 AM – 11:30 AM',
      title: 'Networking & High Tea',
      location: 'Central Lawn & Exhibition Hall',
      track: 'All Tracks',
      type: 'Break',
      description: 'Networking session for delegates, academicians, and industry leaders.'
    },
    {
      id: 'd1-4',
      time: '11:30 AM – 01:30 PM',
      title: 'Technical Session 1: Artificial Intelligence & Machine Learning (T1)',
      location: 'Hall A (Academic Block 2)',
      track: 'Track 1',
      type: 'Technical',
      description: 'Oral paper presentations and peer discussions on deep learning, NLP, and intelligent autonomous systems.'
    },
    {
      id: 'd1-5',
      time: '11:30 AM – 01:30 PM',
      title: 'Technical Session 2: Green Energy & Sustainability (T3)',
      location: 'Hall B (Academic Block 2)',
      track: 'Track 3',
      type: 'Technical',
      description: 'Presentations on photovoltaic systems, smart grid optimization, and sustainable power storage.'
    },
    {
      id: 'd1-6',
      time: '01:30 PM – 02:30 PM',
      title: 'Delegate Lunch & Poster Exhibition',
      location: 'NSIT Dining Hall',
      track: 'All Tracks',
      type: 'Networking',
      description: 'Complimentary buffet lunch for registered conference participants.'
    },
    {
      id: 'd1-7',
      time: '02:30 PM – 05:00 PM',
      title: 'Technical Session 3: IoT & Cyber-Physical Systems (T2)',
      location: 'Hall A (Academic Block 2)',
      track: 'Track 2',
      type: 'Technical',
      description: 'Presentations on industrial IoT protocols, embedded sensor arrays, and secure edge computing.'
    }
  ],
  day2: [
    {
      id: 'd2-1',
      time: '09:30 AM – 10:45 AM',
      title: 'Invited Talk: Entrepreneurship & Digital Transformation',
      location: 'NSIT Main Auditorium, Bihta',
      track: 'Track 5',
      type: 'Keynote',
      speaker: 'Dr. Ramesh Kumar (Industry Expert)',
      description: 'Industry keynote on fostering startup ecosystems and digital innovation in emerging economies.'
    },
    {
      id: 'd2-2',
      time: '11:00 AM – 01:00 PM',
      title: 'Technical Session 4: Civil Infrastructure & Smart Cities (T4)',
      location: 'Hall A (Academic Block 2)',
      track: 'Track 4',
      type: 'Technical',
      description: 'Paper presentations on smart urban drainage, earthquake-resistant structures, and traffic telemetry.'
    },
    {
      id: 'd2-3',
      time: '01:00 PM – 02:00 PM',
      title: 'Networking Lunch',
      location: 'NSIT Dining Hall',
      track: 'All Tracks',
      type: 'Networking',
      description: 'Networking lunch and sponsor exhibition showcase.'
    },
    {
      id: 'd2-4',
      time: '02:00 PM – 04:00 PM',
      title: 'Technical Session 5: Multidisciplinary & Emerging Topics (T8)',
      location: 'Hall B (Academic Block 2)',
      track: 'Track 8',
      type: 'Technical',
      description: 'Cross-disciplinary research presentations spanning science, humanities, and technology.'
    },
    {
      id: 'd2-5',
      time: '04:15 PM – 05:30 PM',
      title: 'Valedictory Function & Best Paper Awards',
      location: 'NSIT Main Auditorium, Bihta',
      track: 'All Tracks',
      type: 'Keynote',
      speaker: 'Conference Convenor Dr. Atif Hussain',
      description: 'Presentation of Best Paper certificates, delegate feedback summary, and formal vote of thanks.'
    }
  ]
};

export default function SchedulePage() {
  const [activeDay, setActiveDay] = useState<'day1' | 'day2'>('day1');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const toggleSave = (id: string) => {
    if (savedIds.includes(id)) {
      setSavedIds(savedIds.filter(i => i !== id));
    } else {
      setSavedIds([...savedIds, id]);
    }
  };

  const currentSessions = SCHEDULE_DATA[activeDay].filter(s => {
    if (selectedType === 'All') return true;
    if (selectedType === 'Saved') return savedIds.includes(s.id);
    return s.type === selectedType;
  });

  const handleDownloadIcs = (session: SessionItem) => {
    const isDay1 = activeDay === 'day1';
    const dateStr = isDay1 ? '2027-07-23T09:00:00Z' : '2027-07-24T09:00:00Z';
    const icsContent = generateSingleMilestoneIcs({
      id: session.id,
      title: session.title,
      date: session.time,
      dateFormatted: session.time,
      isoDate: dateStr,
      type: 'TENTATIVE',
      description: `${session.description} (Location: ${session.location})`,
      isConference: false
    });
    downloadIcs(`${session.id}-schedule.ics`, icsContent);
  };

  return (
    <div style={{ padding: '4rem 0 6rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '960px' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Interactive Timetable</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Conference Schedule & Sessions
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '700px', margin: '0 auto' }}>
            Browse day-wise keynotes and technical sessions. Bookmark talks to build your personalized itinerary and export reminders.
          </p>
        </div>

        {/* Day Switcher & Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          
          {/* Day Tabs */}
          <div style={{ display: 'flex', backgroundColor: 'var(--surface-alt)', padding: '0.3rem', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border)' }}>
            <button
              type="button"
              onClick={() => setActiveDay('day1')}
              style={{
                padding: '0.5rem 1.5rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                backgroundColor: activeDay === 'day1' ? 'var(--blue-600)' : 'transparent',
                color: activeDay === 'day1' ? '#FFFFFF' : 'var(--text)',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                boxShadow: activeDay === 'day1' ? '0 2px 8px rgba(29, 78, 216, 0.25)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              Day 1 • 23 July 2027
            </button>
            <button
              type="button"
              onClick={() => setActiveDay('day2')}
              style={{
                padding: '0.5rem 1.5rem',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                backgroundColor: activeDay === 'day2' ? 'var(--blue-600)' : 'transparent',
                color: activeDay === 'day2' ? '#FFFFFF' : 'var(--text)',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                boxShadow: activeDay === 'day2' ? '0 2px 8px rgba(29, 78, 216, 0.25)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              Day 2 • 24 July 2027
            </button>
          </div>

          {/* Type Filters */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['All', 'Keynote', 'Technical', 'Networking', 'Saved'].map(type => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                style={{
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  border: `1px solid ${selectedType === type ? 'var(--blue-600)' : 'var(--border)'}`,
                  backgroundColor: selectedType === type ? 'var(--blue-50)' : 'var(--surface)',
                  color: selectedType === type ? 'var(--blue-700)' : 'var(--text)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {type} {type === 'Saved' && `(${savedIds.length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Sessions List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {currentSessions.length === 0 ? (
            <div className="card-academic" style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)' }}>
              No sessions found matching this filter criteria.
            </div>
          ) : (
            currentSessions.map(session => {
              const isSaved = savedIds.includes(session.id);
              return (
                <div
                  key={session.id}
                  className="card-academic"
                  style={{
                    padding: '1.75rem',
                    borderLeft: `4px solid ${
                      session.type === 'Keynote' ? 'var(--amber-500)' :
                      session.type === 'Technical' ? 'var(--blue-600)' :
                      session.type === 'Networking' ? 'var(--green-600)' : 'var(--purple-500)'
                    }`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          backgroundColor: 'var(--surface-alt)',
                          padding: '0.3rem 0.75rem',
                          borderRadius: 'var(--radius-pill)',
                          fontSize: '0.775rem',
                          fontWeight: 700,
                          color: 'var(--navy-900)'
                        }}
                      >
                        <Clock size={13} style={{ color: 'var(--blue-600)' }} />
                        {session.time}
                      </span>

                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.6rem',
                          borderRadius: 'var(--radius-pill)',
                          backgroundColor: session.type === 'Keynote' ? 'var(--amber-50)' : session.type === 'Technical' ? 'var(--blue-50)' : session.type === 'Networking' ? 'var(--green-50)' : 'var(--purple-50)',
                          color: session.type === 'Keynote' ? 'var(--amber-600)' : session.type === 'Technical' ? 'var(--blue-600)' : session.type === 'Networking' ? 'var(--green-600)' : 'var(--purple-600)'
                        }}
                      >
                        {session.type} • {session.track}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => toggleSave(session.id)}
                        title={isSaved ? "Remove from my itinerary" : "Bookmark session"}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.35rem 0.75rem',
                          borderRadius: 'var(--radius-pill)',
                          border: `1px solid ${isSaved ? 'var(--blue-600)' : 'var(--border)'}`,
                          backgroundColor: isSaved ? 'var(--blue-600)' : 'var(--surface)',
                          color: isSaved ? '#FFFFFF' : 'var(--text)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {isSaved ? <Check size={13} /> : <BookmarkPlus size={13} />}
                        <span>{isSaved ? 'Bookmarked' : 'Bookmark'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadIcs(session)}
                        title="Add to Calendar (.ics)"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.35rem 0.75rem',
                          borderRadius: 'var(--radius-pill)',
                          border: '1px solid var(--border)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--text)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        <Download size={13} />
                        <span>.ics</span>
                      </button>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.35rem' }}>
                    {session.title}
                  </h3>

                  {session.speaker && (
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--blue-600)', marginBottom: '0.5rem' }}>
                      Speaker: {session.speaker}
                    </div>
                  )}

                  <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '0.75rem', lineHeight: 1.5 }}>
                    {session.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7875rem', color: 'var(--muted)' }}>
                    <MapPin size={13} style={{ color: 'var(--amber-500)' }} />
                    <span>{session.location}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
