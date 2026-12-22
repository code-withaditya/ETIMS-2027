'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, Download, Filter, BookmarkPlus, Check, ArrowRight, ExternalLink } from 'lucide-react';
import { generateSingleMilestoneIcs, downloadIcs } from '@/utils/ics';

function getSessionLinks(session: SessionItem): Array<{ label: string; href: string }> {
  const title = session.title.toLowerCase();
  const track = session.track.toLowerCase();
  const links: Array<{ label: string; href: string }> = [];

  if (track.includes('t1') && track.includes('t4')) {
    links.push({ label: 'Tracks T1–T4 Details', href: '/tracks' });
  } else if (track.includes('t5') && track.includes('t8')) {
    links.push({ label: 'Tracks T5–T8 Details', href: '/tracks' });
  } else if (title.includes('registration')) {
    links.push({ label: 'Registration & Fee Pass', href: '/participant/fees' });
  } else if (title.includes('valedictory') || title.includes('certificate')) {
    links.push({ label: 'Verify Certificate Portal', href: '/verify-certificate' });
  } else if (session.type === 'Keynote') {
    links.push({ label: 'Explore Conference Tracks', href: '/tracks' });
  }

  links.push({ label: 'Venue & Hall Info', href: '/venue' });
  return links;
}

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
        
        {/* Hero Banner Card */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '24px', padding: '2.5rem 2rem', marginBottom: '2.25rem', textAlign: 'center', boxShadow: '0 4px 25px rgba(0,0,0,0.03)' }}>
          <div className="badge-pill" style={{ marginBottom: '0.65rem' }}>INTERACTIVE TIMETABLE • PHYSICAL MODE</div>
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.65rem', letterSpacing: '-0.02em' }}>
            Conference Schedule &amp; Technical Sessions
          </h1>
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', color: 'var(--muted)', fontSize: '1.1rem', maxWidth: '720px', margin: '0 auto 1.35rem auto', fontStyle: 'italic' }}>
            Browse Day 1 and Day 2 keynotes, technical track sessions, and networking breaks at NSIT Bihta. Jump directly to tracks, venue directions, or milestone deadlines.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link href="/important-dates" className="btn-secondary" style={{ padding: '0.5rem 1.1rem', fontSize: '0.8rem' }}>
              <Calendar size={14} />
              <span>Important Dates (Phases)</span>
            </Link>
            <Link href="/tracks" className="btn-secondary" style={{ padding: '0.5rem 1.1rem', fontSize: '0.8rem' }}>
              <span>Research Tracks T1–T8</span>
              <ArrowRight size={14} />
            </Link>
            <Link href="/venue" className="btn-secondary" style={{ padding: '0.5rem 1.1rem', fontSize: '0.8rem' }}>
              <MapPin size={14} />
              <span>Venue &amp; Halls</span>
            </Link>
            <Link href="/participant/submit-paper" className="btn-primary" style={{ padding: '0.5rem 1.2rem', fontSize: '0.8rem' }}>
              <span>Submit Paper</span>
              <ArrowRight size={14} />
            </Link>
          </div>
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
                background: activeDay === 'day1' ? 'linear-gradient(135deg, #F472B6, #BE185D)' : 'transparent',
                color: activeDay === 'day1' ? '#FFFFFF' : 'var(--burgundy)',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                boxShadow: activeDay === 'day1' ? '0 4px 12px rgba(190, 24, 93, 0.25)' : 'none',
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
                background: activeDay === 'day2' ? 'linear-gradient(135deg, #F472B6, #BE185D)' : 'transparent',
                color: activeDay === 'day2' ? '#FFFFFF' : 'var(--burgundy)',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                boxShadow: activeDay === 'day2' ? '0 4px 12px rgba(190, 24, 93, 0.25)' : 'none',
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
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radius-pill)',
                  border: `1px solid ${selectedType === type ? 'var(--brand-rose)' : 'var(--border)'}`,
                  backgroundColor: selectedType === type ? 'var(--bg-blush)' : 'var(--surface)',
                  color: selectedType === type ? 'var(--brand-rose)' : 'var(--text)',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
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
                  className="card-academic live-card"
                  style={{
                    padding: '1.75rem',
                    borderLeft: `4px solid ${
                      session.type === 'Keynote' ? 'var(--gold-bright)' :
                      session.type === 'Technical' ? 'var(--brand-rose)' :
                      session.type === 'Networking' ? 'var(--green-600)' : 'var(--burgundy)'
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

                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
                    {session.title}
                  </h3>

                  {session.speaker && (
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--blue-600)', marginBottom: '0.5rem' }}>
                      Speaker: {session.speaker}
                    </div>
                  )}

                  <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '0.85rem', lineHeight: 1.55 }}>
                    {session.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 600 }}>
                      <MapPin size={14} style={{ color: 'var(--brand-rose)' }} />
                      <span>{session.location}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      {getSessionLinks(session).map((lnk) => (
                        <Link
                          key={lnk.href + lnk.label}
                          href={lnk.href}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.28rem',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            color: 'var(--burgundy)',
                            backgroundColor: 'var(--bg-blush)',
                            border: '1px solid var(--border)',
                            padding: '0.25rem 0.7rem',
                            borderRadius: '999px',
                            textDecoration: 'none',
                          }}
                        >
                          <span>{lnk.label}</span>
                          <ExternalLink size={11} />
                        </Link>
                      ))}
                    </div>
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
