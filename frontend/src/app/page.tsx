'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar, MapPin, ArrowRight, Download,
  Layers, Award, Users, Building2,
  Mail, Phone, Sparkles, CheckCircle2, BookOpen, GraduationCap,
  Cpu, Atom, Briefcase, Settings, Microscope, BookOpenCheck, Lightbulb, Library
} from 'lucide-react';
import { SponsorsService, SponsorItem, DEFAULT_SPONSORS } from '@/components/home/SponsorsSection';
import { LiveCard, ScrollReveal, AnimatedCounter, BrochureSectionHeader } from '@/components/ui/MotionPrimitives';
import { PublicNoticeBanner } from '@/components/home/NoticeBanner';
import { CmsService } from '@/services/cms.service';

export default function HomePage() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [activeSponsors, setActiveSponsors] = useState<SponsorItem[]>([]);
  const [flippedTrackId, setFlippedTrackId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setActiveSponsors(SponsorsService.getActive());
    SponsorsService.fetchActive()
      .then((remote) => {
        if (remote) setActiveSponsors(remote);
      })
      .catch(() => {});
  }, []);

  // Typewriter / Backspace animation state for keywords
  const keywords = ['Engineering', 'Science', 'Management', 'Humanities'];
  const [keywordIndex, setKeywordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fullText = keywords[keywordIndex];
    let timer: NodeJS.Timeout;

    const handleTyping = () => {
      if (!isDeleting) {
        setCurrentText(fullText.substring(0, currentText.length + 1));
        if (currentText === fullText) {
          timer = setTimeout(() => setIsDeleting(true), 850);
          return;
        }
        timer = setTimeout(handleTyping, 55);
      } else {
        setCurrentText(fullText.substring(0, currentText.length - 1));
        if (currentText === '') {
          setIsDeleting(false);
          setKeywordIndex((prev) => (prev + 1) % keywords.length);
          timer = setTimeout(handleTyping, 120);
          return;
        }
        timer = setTimeout(handleTyping, 38);
      }
    };

    timer = setTimeout(handleTyping, isDeleting ? 38 : 55);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, keywordIndex]);

  const [activeCountdownTarget, setActiveCountdownTarget] = useState({
    label: 'Conference Dates (Physical Mode)',
    date: '2027-07-23T09:00:00+05:30',
    subtitle: '23 – 24 July 2027 · Physical Mode at NSIT Bihta',
  });

  const countdownMilestones = [
    { key: 'm1', label: 'Call for Papers', date: '2027-01-05T09:00:00+05:30', subtitle: 'January 2027 · Submission Portal Opening' },
    { key: 'm2', label: 'Full Paper Submission', date: '2027-03-30T23:59:59+05:30', subtitle: '30 March 2027 · Manuscript Submission Deadline' },
    { key: 'm3', label: 'Acceptance Notification', date: '2027-05-31T09:00:00+05:30', subtitle: '31 May 2027 · Review Feedback Issued' },
    { key: 'm4', label: 'Camera-Ready Submission', date: '2027-06-20T23:59:59+05:30', subtitle: '20 June 2027 · Final Paper Upload' },
    { key: 'm5', label: 'Early Registration Deadline', date: '2027-06-20T23:59:59+05:30', subtitle: '20 June 2027 · Early Bird Discount Cutoff' },
    { key: 'm6', label: 'Final Registration Deadline', date: '2027-07-10T23:59:59+05:30', subtitle: '10 July 2027 · Last Date for Delegate Registration' },
    { key: 'main', label: 'Conference Dates (Physical Mode)', date: '2027-07-23T09:00:00+05:30', subtitle: '23 – 24 July 2027 · Physical Mode at NSIT Bihta' },
  ];

  const computeTimeLeft = (dateString: string) => {
    const targetDate = new Date(dateString).getTime();
    const now = new Date().getTime();
    const difference = targetDate - now;
    if (difference > 0) {
      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      };
    }
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  };

  const handleSelectMilestone = (m: (typeof countdownMilestones)[0]) => {
    setActiveCountdownTarget(m);
    setTimeLeft(computeTimeLeft(m.date));
  };

  useEffect(() => {
    setTimeLeft(computeTimeLeft(activeCountdownTarget.date));
    const interval = setInterval(() => {
      setTimeLeft(computeTimeLeft(activeCountdownTarget.date));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeCountdownTarget]);

  const tracks = [
    { id: 'T1', code: 'T1', image: '/track/t1-cs-ai.png', accent: '#1E3A8A', name: 'Computer Science and Artificial Intelligence', count: '6 Official Topics', summary: 'AI, machine learning and deep learning; data science; cloud and HPC; cybersecurity and blockchain; computer vision and NLP; software engineering', icon: Sparkles },
    { id: 'T2', code: 'T2', image: '/track/t2-civil.png', accent: '#0F766E', name: 'Civil Engineering and Infrastructure', count: '6 Official Topics', summary: 'Structural, geotechnical, transportation and railway engineering; pavements; water resources and environmental engineering; construction management', icon: Building2 },
    { id: 'T3', code: 'T3', image: '/track/t3-electrical.png', accent: '#B45309', name: 'Electrical Engineering', count: '7 Official Topics', summary: 'Renewable energy; power systems and smart grids; power electronics and drives; electrical machines; energy storage; electric vehicles', icon: Award },
    { id: 'T4', code: 'T4', image: '/track/t4-mechanical.png', accent: '#7A1F3D', name: 'Mechanical and Manufacturing Engineering', count: '6 Official Topics', summary: 'Advanced and additive manufacturing; Industry 4.0; robotics and automation; thermal and fluid engineering; automobile & computational mechanics', icon: Settings },
    { id: 'T5', code: 'T5', image: '/track/t5-ece.png', accent: '#1D4ED8', name: 'Electronics and Communication Engineering', count: '7 Official Topics', summary: 'Wireless and 5G/6G communication; IoT and embedded systems; VLSI; signal and image processing; antennas, sensors & optical communication', icon: Cpu },
    { id: 'T6', code: 'T6', image: '/track/t6-applied-science.png', accent: '#0D9488', name: 'Applied Science', count: '8 Official Topics', summary: 'Applied and condensed-matter physics; photonics; nanomaterials; electrochemistry; catalysis and green chemistry; mathematical modelling & cryptography', icon: Atom },
    { id: 'T7', code: 'T7', image: '/track/t7-management.png', accent: '#B45309', name: 'Management', count: '8 Official Topics', summary: 'Technology and innovation management; operations and supply-chain; entrepreneurship; business analytics; FinTech; sustainable business and ESG', icon: Briefcase },
    { id: 'T8', code: 'T8', image: '/track/t8-humanities.png', accent: '#BE185D', name: 'Humanities and Library Science', count: '8 Official Topics', summary: 'English language, literature and linguistics; technical communication; ethics and culture; digital humanities; digital libraries & research metrics', icon: GraduationCap },
  ];

  const defaultMilestonesList = [
    { label: 'Call for Papers', date: 'Jan 2027', desc: 'Official conference call and portal opens across Tracks T1–T8', badge: 'OPEN', tone: 'teal' },
    { label: 'Full Paper Submission', date: '30 Mar 2027', desc: 'Submit full-length manuscript with 250–300 word abstract', badge: 'PROVISIONAL', tone: 'indigo' },
    { label: 'Acceptance Notification', date: '31 May 2027', desc: 'Independent domain peer-review outcomes sent to authors', badge: 'PROVISIONAL', tone: 'indigo' },
    { label: 'Camera-Ready Submission', date: '20 Jun 2027', desc: 'Upload final formatted manuscript & clearance forms', badge: 'PROVISIONAL', tone: 'teal' },
    { label: 'Early Registration Deadline', date: '20 Jun 2027', desc: 'Early-bird fee concession cutoff for delegates & scholars', badge: 'EARLY BIRD', tone: 'gold' },
    { label: 'Final Registration Deadline', date: '10 Jul 2027', desc: 'Closing deadline for delegate registration and badge issue', badge: 'FINAL CALL', tone: 'rose' },
  ];

  const [milestonesList, setMilestonesList] = useState(defaultMilestonesList);

  useEffect(() => {
    CmsService.fetchMilestones()
      .then((remote) => {
        if (remote && remote.length > 0) {
          const nonConf = remote.filter((m) => !m.isConference);
          if (nonConf.length > 0) {
            setMilestonesList(
              nonConf.map((m, idx) => ({
                label: m.title,
                date: m.dateFormatted || m.date,
                desc: m.description,
                badge: m.type || 'PROVISIONAL',
                tone: idx % 4 === 0 ? 'teal' : idx % 4 === 1 ? 'indigo' : idx % 4 === 2 ? 'gold' : 'rose',
              }))
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  const advisoryMembers = [
    { name: 'Dr. Kailash Chandra Ray', role: 'Associate Professor, Electrical Engineering', inst: 'IIT Patna' },
    { name: 'Dr. Raju Halder', role: 'Associate Professor, Computer Science & Engineering', inst: 'IIT Patna' },
    { name: 'Dr. Akhilendra Singh', role: 'Associate Professor, Mechanical Engineering', inst: 'IIT Patna' },
    { name: 'Dr. Debashisha Jena', role: 'Professor, Electrical & Electronics Engineering', inst: 'NIT Surathkal' },
    { name: 'Dr. Yatendra Kumar Singh', role: 'Associate Professor, Electrical Engineering', inst: 'IIT Patna' },
    { name: 'Mr. Gopal Krishna', role: 'Assistant Professor, CSE (AI & Data Science)', inst: 'GEC Munger' },
    { name: 'Mr. Chandan Kumar Sharma', role: 'Assistant Professor, Civil Engineering', inst: 'GEC Bhojpur' },
  ];

  const feeRows = [
    { category: 'Faculty / academicians', desc: 'For university and college faculty members, lecturers and professors.', early: '2,500', regular: '3,000' },
    { category: 'Industry professionals', desc: 'For corporate researchers, engineering consultants and industry delegates.', early: '3,500', regular: '4,000' },
    { category: 'Research scholars / PG', desc: 'For registered Ph.D. scholars and Post-Graduate (M.Tech/M.Sc/MBA) students.', early: '1,500', regular: '2,000' },
    { category: 'UG students', desc: 'For active undergraduate degree students (ID card verification required).', early: '800', regular: '1,000' },
    { category: 'Non-presenting co-author / attendee', desc: 'For co-authors or academic listeners attending sessions without presenting.', early: '500', regular: '500' },
  ];

  return (
    <div style={{ fontFamily: 'var(--font-body)', color: 'var(--text)' }}>
      {/* Live CMS Notice Banner */}
      <PublicNoticeBanner />

      {/* ==========================================================================
          HERO & ANIMATED GRADIENT MESH SHOWCASE (Ivory Base + Indigo/Teal/Gold)
          ========================================================================== */}
      <section
        className="hero-mesh bg-grid-pattern"
        style={{
          color: 'var(--text)',
          padding: '3rem 1rem 4.75rem 1rem',
          position: 'relative',
          overflow: 'hidden',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {/* Floating Blurred Indigo, Teal & Gold Shapes */}
        <div
          aria-hidden="true"
          className="hero-float-shape"
          style={{
            position: 'absolute',
            top: '-90px',
            left: '-70px',
            width: '360px',
            height: '360px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(30, 58, 138, 0.16) 0%, transparent 70%)',
            filter: 'blur(18px)',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-float-shape"
          style={{
            position: 'absolute',
            top: '50px',
            right: '-80px',
            width: '390px',
            height: '390px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(13, 148, 136, 0.16) 0%, transparent 70%)',
            filter: 'blur(20px)',
            animationDelay: '1.5s',
            pointerEvents: 'none',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-float-shape"
          style={{
            position: 'absolute',
            bottom: '-120px',
            left: '35%',
            width: '440px',
            height: '440px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(251, 191, 36, 0.16) 0%, transparent 70%)',
            filter: 'blur(22px)',
            animationDelay: '3s',
            pointerEvents: 'none',
          }}
        />

        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          {/* Top Institutional Header Card (Matches Brochure Top Strip) */}
          <LiveCard
            tilt={false}
            style={{
              marginBottom: '2.5rem',
              padding: '1.35rem 1.75rem',
              borderRadius: '20px',
              background: 'var(--surface)',
              borderTop: '3px solid var(--brand-rose)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1.5rem',
              }}
            >
              {/* ETIMS 2027 Logo */}
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid var(--gold-bright)',
                  boxShadow: '0 6px 18px rgba(190, 24, 93, 0.16)',
                  flexShrink: 0,
                  position: 'relative',
                  background: 'var(--bg-blush)',
                }}
              >
                <Image
                  src="/etims-logo.png"
                  alt="ETIMS 2027 Emblem"
                  fill
                  style={{ objectFit: 'cover', transform: 'scale(1.1)', borderRadius: '50%' }}
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>

              {/* Institutional Name */}
              <div style={{ textAlign: 'center', maxWidth: '660px' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    color: 'var(--accent-gold)',
                    textTransform: 'uppercase',
                    marginBottom: '0.2rem',
                  }}
                >
                  Organised By
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'clamp(1.15rem, 2.2vw, 1.5rem)',
                    fontWeight: 800,
                    color: 'var(--burgundy)',
                    lineHeight: 1.2,
                    marginBottom: '0.2rem',
                  }}
                >
                  NETAJI SUBHAS INSTITUTE OF TECHNOLOGY
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.82rem',
                    color: 'var(--muted)',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    marginBottom: '0.45rem',
                  }}
                >
                  AMHARA · BIHTA · PATNA · BIHAR · EST. 2007
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: 'var(--info-blue-soft)',
                      border: '1px solid var(--blue-200)',
                      borderRadius: '999px',
                      padding: '0.15rem 0.75rem',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--info-blue)',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    Approved by AICTE &amp; DST Bihar
                  </span>
                  <span
                    style={{
                      background: 'var(--brand-rose-soft)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: '999px',
                      padding: '0.15rem 0.75rem',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--brand-rose)',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    Affiliated to BEU, SBTE &amp; AKU
                  </span>
                </div>
              </div>

              {/* NSIT Logo */}
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid var(--gold-bright)',
                  boxShadow: '0 6px 18px rgba(190, 24, 93, 0.16)',
                  flexShrink: 0,
                  position: 'relative',
                  background: 'var(--bg-blush)',
                }}
              >
                <Image
                  src="/college-logo.png"
                  alt="NSIT Bihta Emblem"
                  fill
                  style={{ objectFit: 'cover', transform: 'scale(1.1)', borderRadius: '50%' }}
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>
            </div>
          </LiveCard>

          {/* Main Hero Centerpiece */}
          <div style={{ textAlign: 'center', marginBottom: '2.75rem' }}>
            <div
              style={{
                display: 'inline-block',
                background: 'var(--surface)',
                border: '1px solid var(--border-strong)',
                borderRadius: '999px',
                padding: '0.38rem 1.25rem',
                marginBottom: '1.1rem',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.78rem',
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: 'var(--brand-rose)',
                textTransform: 'uppercase',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              1st National Conference On
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.15rem, 4.6vw, 3.7rem)',
                fontWeight: 800,
                lineHeight: 1.14,
                marginBottom: '0.9rem',
                color: 'var(--burgundy)',
                letterSpacing: '-0.02em',
                maxWidth: '940px',
                marginLeft: 'auto',
                marginRight: 'auto',
              }}
            >
              Emerging Technologies, Innovation &amp; Multidisciplinary Studies
            </h1>

            {/* Rotating Keywords + Typewriter */}
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '1.08rem',
                fontWeight: 800,
                color: 'var(--brand-rose)',
                marginBottom: '0.65rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                minHeight: '1.75rem',
              }}
            >
              <span>ETIMS 2027 · </span>
              <span>{currentText}</span>
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  width: '7px',
                  height: '1.05em',
                  backgroundColor: 'var(--gold-bright)',
                  marginLeft: '4px',
                  verticalAlign: 'text-bottom',
                  animation: 'blink 1s infinite',
                }}
              />
            </div>

            {/* Brochure Diamond Ornament + Date Chips ("23" Burgundy, "24" Gold, "July 2027") */}
            <div className="diamond-divider" aria-hidden="true">
              <span>◆ ◆ ◆</span>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                flexWrap: 'wrap',
                marginBottom: '0.5rem',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '46px',
                  height: '42px',
                  padding: '0 0.75rem',
                  borderRadius: '8px',
                  background: '#7A1F3D',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 800,
                  fontSize: '1.25rem',
                  boxShadow: '0 4px 12px rgba(122, 31, 61, 0.25)',
                }}
              >
                23
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '46px',
                  height: '42px',
                  padding: '0 0.75rem',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #FBBF24, #B45309)',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 800,
                  fontSize: '1.25rem',
                  boxShadow: '0 4px 12px rgba(180, 83, 9, 0.25)',
                }}
              >
                24
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.5rem, 2.5vw, 1.95rem)',
                  fontWeight: 700,
                  color: 'var(--burgundy)',
                }}
              >
                July 2027
              </span>
              <span
                style={{
                  background: 'var(--info-blue-soft)',
                  color: 'var(--info-blue)',
                  border: '1px solid var(--blue-200)',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '999px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                dates tentative
              </span>
            </div>

            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(1.08rem, 2vw, 1.35rem)',
                fontStyle: 'italic',
                color: 'var(--muted)',
                maxWidth: '800px',
                margin: '0.75rem auto 2.25rem auto',
                fontWeight: 500,
              }}
            >
              &ldquo;Integrating Research, Technology, Tradition and Innovation Across Disciplines&rdquo;
            </p>

            {/* 4 Brochure Highlight Live-Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '1rem',
                marginBottom: '2.25rem',
                textAlign: 'left',
              }}
            >
              <LiveCard style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-gold)', marginBottom: '0.4rem', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <Calendar size={15} /> Conference Dates
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-sans)' }}>
                  23 – 24 July 2027
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                  Physical Mode · NSIT Campus
                </div>
              </LiveCard>

              <LiveCard style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--brand-rose)', marginBottom: '0.4rem', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <MapPin size={15} /> Venue &amp; Campus
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-sans)' }}>
                  NSIT Bihta, Patna
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                  9.2-Acre Campus · ~30 km West
                </div>
              </LiveCard>

              <LiveCard style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--info-blue)', marginBottom: '0.4rem', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <Layers size={15} /> Technical Scope
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-sans)' }}>
                  <AnimatedCounter target={8} /> Multidisciplinary Tracks
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                  Science, Engg, Mgmt &amp; Humanities
                </div>
              </LiveCard>

              <LiveCard style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-gold)', marginBottom: '0.4rem', fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <BookOpen size={15} /> Call for Papers
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--burgundy)', fontFamily: 'var(--font-sans)' }}>
                  <AnimatedCounter target={200} suffix="–300" /> Delegates
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '0.2rem' }}>
                  Peer-Reviewed Full-Length Papers
                </div>
              </LiveCard>
            </div>

            {/* 3 Primary Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.9rem', flexWrap: 'wrap', marginBottom: '2.75rem' }}>
              <Link href="/submission" className="btn-primary" style={{ padding: '0.85rem 1.9rem' }}>
                <span>Submit Abstract / Paper</span>
                <ArrowRight size={17} />
              </Link>
              <a
                href="/brochure/ETIMS-2027-Brochure.pdf"
                download="ETIMS-2027-Brochure.pdf"
                className="btn-secondary"
                style={{ padding: '0.85rem 1.9rem' }}
              >
                <Download size={17} style={{ color: 'var(--brand-rose)' }} />
                <span>Download Brochure (PDF)</span>
              </a>
              <Link href="/participant/signup" className="btn-gold" style={{ padding: '0.85rem 1.9rem' }}>
                <span>Register as Delegate</span>
                <ArrowRight size={17} />
              </Link>
            </div>

            {/* Light Brochure-Styled Countdown Card */}
            <LiveCard
              tilt={false}
              style={{
                background: 'var(--surface)',
                borderTop: '3px solid var(--brand-rose)',
                borderBottom: '3px solid var(--gold-bright)',
                borderRadius: '24px',
                padding: '2.5rem 2.25rem',
                maxWidth: '1050px',
                margin: '0 auto',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              {/* Soft Concentric Rose/Gold Halos */}
              <div aria-hidden="true" style={{ position: 'absolute', top: '-90px', right: '-90px', width: '260px', height: '260px', borderRadius: '50%', border: '1px solid rgba(190, 24, 93, 0.1)', pointerEvents: 'none' }} />
              <div aria-hidden="true" style={{ position: 'absolute', bottom: '-90px', left: '-90px', width: '260px', height: '260px', borderRadius: '50%', border: '1px solid rgba(180, 83, 9, 0.12)', pointerEvents: 'none' }} />

              <div className="row g-4 align-items-center" style={{ position: 'relative', zIndex: 2 }}>
                <div className="col-lg-6" style={{ textAlign: 'left' }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'clamp(2.25rem, 3.8vw, 3rem)',
                      fontWeight: 800,
                      color: 'var(--burgundy)',
                      lineHeight: 1.1,
                      marginBottom: '0.45rem',
                    }}
                  >
                    ETIMS <span style={{ color: 'var(--accent-gold)' }}>2027</span>
                  </div>

                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: 'var(--text)', fontStyle: 'italic', marginBottom: '1.1rem', lineHeight: 1.45 }}>
                    Emerging Technologies, Innovation &amp; Multidisciplinary Studies
                  </div>

                  <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
                    Conference Countdown (Physical Mode)
                  </h3>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.92rem', fontWeight: 700, color: 'var(--brand-rose)', marginBottom: '0.85rem' }}>
                    23 – 24 July 2027 · NSIT Campus, Bihta, Patna
                  </p>

                  <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>
                    Organised by: Netaji Subhas Institute of Technology, Amhara, Bihta, Patna (Est. 2007)
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.76rem', color: 'var(--info-blue)', fontWeight: 600, marginBottom: '1.5rem' }}>
                    *Dates are tentative &amp; provisional; subject to institutional and publisher approval.
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <Link href="/participant/signup" className="btn-primary" style={{ padding: '0.68rem 1.4rem', fontSize: '0.84rem' }}>
                      <span>Register for Conference</span>
                      <ArrowRight size={15} />
                    </Link>
                    <Link href="/important-dates" className="btn-secondary" style={{ padding: '0.68rem 1.4rem', fontSize: '0.84rem' }}>
                      <span>All Important Dates</span>
                    </Link>
                  </div>
                  <div style={{ marginTop: '0.75rem' }}>
                    <a href="#countdown" style={{ fontSize: '0.78rem', color: 'var(--muted)', textDecoration: 'none', fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                      ↓ Select any milestone below to preview its live countdown
                    </a>
                  </div>
                </div>

                {/* Right Column: 2x2 Indigo, Teal, Gold & Burgundy Countdown Tiles */}
                <div className="col-lg-6">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(125px, 1fr))', gap: '1rem' }}>
                    <div style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #312E81 100%)', borderRadius: '18px', padding: '1.6rem 1rem', textAlign: 'center', boxShadow: '0 10px 24px rgba(30, 58, 138, 0.28)', border: '1px solid rgba(255,255,255,0.22)' }}>
                      <div style={{ fontSize: '2.65rem', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.days}</div>
                      <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#E0E7FF', fontFamily: 'var(--font-sans)', marginTop: '0.35rem', fontWeight: 700, letterSpacing: '0.08em' }}>Days</div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 100%)', borderRadius: '18px', padding: '1.6rem 1rem', textAlign: 'center', boxShadow: '0 10px 24px rgba(13, 148, 136, 0.28)', border: '1px solid rgba(255,255,255,0.22)' }}>
                      <div style={{ fontSize: '2.65rem', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.hours}</div>
                      <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#CCFBF1', fontFamily: 'var(--font-sans)', marginTop: '0.35rem', fontWeight: 700, letterSpacing: '0.08em' }}>Hours</div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #FBBF24 0%, #B45309 100%)', borderRadius: '18px', padding: '1.6rem 1rem', textAlign: 'center', boxShadow: '0 10px 24px rgba(180, 83, 9, 0.25)', border: '1px solid rgba(255,255,255,0.22)' }}>
                      <div style={{ fontSize: '2.65rem', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.minutes}</div>
                      <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#FFFBEB', fontFamily: 'var(--font-sans)', marginTop: '0.35rem', fontWeight: 700, letterSpacing: '0.08em' }}>Mins</div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #BE185D 0%, #7A1F3D 100%)', borderRadius: '18px', padding: '1.6rem 1rem', textAlign: 'center', boxShadow: '0 10px 24px rgba(122, 31, 61, 0.25)', border: '1px solid rgba(255,255,255,0.22)' }}>
                      <div style={{ fontSize: '2.65rem', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.seconds}</div>
                      <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: '#FCE7F3', fontFamily: 'var(--font-sans)', marginTop: '0.35rem', fontWeight: 700, letterSpacing: '0.08em' }}>Secs</div>
                    </div>
                  </div>
                </div>
              </div>
            </LiveCard>
          </div>
        </div>
      </section>

      {/* ==========================================================================
          INTERACTIVE MILESTONE COUNTDOWN SWITCHER (#countdown)
          ========================================================================== */}
      <section id="countdown" style={{ padding: '3.5rem 1rem', background: 'var(--bg-blush)', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <BrochureSectionHeader
              eyebrow="INTERACTIVE SCHEDULE"
              title="Conference Dates & Milestone Tracker"
              subtitle="Click any conference milestone on the left to inspect its live countdown timer."
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
              {/* Left: 7 Interactive Milestones */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '18px', padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.45rem', boxShadow: 'var(--shadow-sm)' }}>
                {countdownMilestones.map((m) => {
                  const isActive = activeCountdownTarget.label === m.label;
                  return (
                    <button
                      type="button"
                      key={m.key}
                      onClick={() => handleSelectMilestone(m)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%',
                        textAlign: 'left',
                        background: isActive ? 'var(--brand-rose-soft)' : 'var(--bg-blush)',
                        color: isActive ? 'var(--burgundy)' : 'var(--text)',
                        border: isActive ? '1.5px solid var(--brand-rose)' : '1px solid var(--border)',
                        borderRadius: '10px',
                        padding: '0.62rem 0.9rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        boxShadow: isActive ? '0 4px 12px rgba(190, 24, 93, 0.14)' : 'none',
                      }}
                    >
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.88rem', fontWeight: isActive ? 800 : 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '1rem' }}>
                        {m.label}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700, color: isActive ? 'var(--brand-rose)' : 'var(--accent-gold)', flexShrink: 0 }}>
                        {m.date.split('T')[0].split('-').reverse().join(' ')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Bright Live Countdown Card */}
              <LiveCard
                style={{
                  background: 'var(--surface)',
                  borderTop: '4px solid var(--gold-bright)',
                  borderRadius: '18px',
                  padding: '1.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'inline-block', background: 'var(--info-blue-soft)', border: '1px solid var(--blue-200)', borderRadius: '999px', padding: '0.18rem 0.8rem', fontSize: '0.68rem', fontWeight: 800, color: 'var(--info-blue)', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
                    Active Milestone Target
                  </div>
                  <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.25rem' }}>
                    {activeCountdownTarget.label}
                  </h4>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.95rem', color: 'var(--accent-gold)', fontStyle: 'italic', marginBottom: '1.35rem', fontWeight: 600 }}>
                    {activeCountdownTarget.subtitle}
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(52px, 1fr))', gap: '0.6rem', marginBottom: '1.35rem' }}>
                  {[
                    { label: 'Days', val: timeLeft.days, accent: 'var(--brand-rose)' },
                    { label: 'Hours', val: timeLeft.hours, accent: 'var(--accent-gold)' },
                    { label: 'Mins', val: timeLeft.minutes, accent: 'var(--brand-rose)' },
                    { label: 'Secs', val: timeLeft.seconds, accent: 'var(--info-blue)' },
                  ].map((item) => (
                    <div key={item.label} style={{ background: 'var(--bg-blush)', border: '1px solid var(--border-strong)', borderRadius: '12px', padding: '0.75rem 0.25rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.45rem', fontWeight: 800, color: item.accent, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                        {item.val}
                      </div>
                      <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'var(--font-sans)', marginTop: '0.25rem', fontWeight: 700 }}>
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                    <Link href="/participant/signup" className="btn-primary" style={{ padding: '0.52rem 1.2rem', fontSize: '0.82rem' }}>
                      Register for Conference
                    </Link>
                    <Link href="/important-dates" className="btn-secondary" style={{ padding: '0.52rem 1.2rem', fontSize: '0.82rem' }}>
                      All Important Dates
                    </Link>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)', fontFamily: 'var(--font-body)', borderTop: '1px solid var(--border)', paddingTop: '0.55rem', textAlign: 'center', fontStyle: 'italic' }}>
                    *Dates are tentative &amp; provisional; subject to institutional and publisher approval.
                  </div>
                </div>
              </LiveCard>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 01 · ABOUT THE CONFERENCE & ANIMATED COUNTERS (INDIGO GRADIENT)
          ========================================================================== */}
      <section className="section-indigo-band bg-dot-pattern" style={{ padding: '4.75rem 1rem', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'center' }}>
              <div>
                <BrochureSectionHeader
                  number="01"
                  eyebrow="CONFERENCE VISION"
                  title="Fostering Research Across Science, Engineering, Management & Humanities"
                  align="left"
                />

                <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.08rem', lineHeight: 1.75, color: 'var(--text)', marginBottom: '1.15rem' }}>
                  Emerging technologies and complex societal challenges require multidisciplinary approaches integrating engineering, science, management and humanities. ETIMS 2027 provides a common platform for researchers, academicians, industry professionals and students to present findings, exchange ideas and explore collaboration.
                </p>

                <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.05rem', lineHeight: 1.75, color: 'var(--muted)', marginBottom: '1.65rem' }}>
                  The two-day physical event at NSIT Campus will feature keynote and invited lectures, parallel technical sessions, oral and poster presentations, industry interactions and panel discussions, promoting research dissemination and knowledge sharing.
                </p>

                <Link href="/about" style={{ color: 'var(--brand-rose)', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-sans)', fontSize: '0.95rem' }}>
                  <span>Learn more about the Institute &amp; Conference</span>
                  <ArrowRight size={17} />
                </Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.15rem' }}>
                <LiveCard style={{ padding: '1.5rem' }}>
                  <div className="icon-tile icon-tile-amber" style={{ marginBottom: '0.9rem', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '1.1rem' }}>
                    <AnimatedCounter target={8} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.45rem' }}>
                    Multidisciplinary Tracks
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.55, fontFamily: 'var(--font-sans)' }}>
                    AI, Civil Infrastructure, Electrical, Mechanical, ECE, Applied Sciences, Management, and Humanities.
                  </p>
                </LiveCard>

                <LiveCard style={{ padding: '1.5rem' }}>
                  <div className="icon-tile icon-tile-blue" style={{ marginBottom: '0.9rem' }}>
                    <Users size={20} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.45rem' }}>
                    <AnimatedCounter target={300} prefix="200–" /> Delegates
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.55, fontFamily: 'var(--font-sans)' }}>
                    National gathering of academicians, R&amp;D scientists, PhD scholars, students, and industry executives.
                  </p>
                </LiveCard>

                <LiveCard style={{ padding: '1.5rem' }}>
                  <div className="icon-tile icon-tile-rose" style={{ marginBottom: '0.9rem' }}>
                    <Award size={20} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.45rem' }}>
                    Merit Awards
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.55, fontFamily: 'var(--font-sans)' }}>
                    Best Paper, Best Student Paper and Best Poster awards recognizing research rigor and presentation.
                  </p>
                </LiveCard>

                <LiveCard style={{ padding: '1.5rem' }}>
                  <div className="icon-tile icon-tile-green" style={{ marginBottom: '0.9rem' }}>
                    <Building2 size={20} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.45rem' }}>
                    Physical Mode
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.55, fontFamily: 'var(--font-sans)' }}>
                    Hosted across NSIT Bihta&apos;s 9.2-acre campus: auditorium, digital library, and specialised labs.
                  </p>
                </LiveCard>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 02 · CALL FOR PAPERS (HOVER-FLIP TRACK CARDS T1–T8 · TEAL BAND)
          ========================================================================== */}
      <section className="section-teal-band bg-dot-pattern" style={{ padding: '4.5rem 1rem', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="02"
              eyebrow="CALL FOR PAPERS"
              title="Conference Tracks & Scope (T1–T8)"
              subtitle="Hover or tap any track card to flip and inspect detailed research topics across eight multidisciplinary engineering, science, management & humanities tracks."
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(265px, 1fr))', gap: '1.35rem', marginBottom: '2.5rem' }}>
              {tracks.map((track) => {
                const TrackIcon = track.icon;
                const isFlipped = flippedTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    id={track.id}
                    className={`flip-card-wrapper${isFlipped ? ' is-flipped' : ''}`}
                    onClick={() => setFlippedTrackId(isFlipped ? null : track.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFlippedTrackId(isFlipped ? null : track.id);
                      }
                    }}
                    aria-label={`${track.code}: ${track.name}. Hover or press Enter to view scope and topics.`}
                  >
                    <div className="flip-card-inner">
                      {/* Front Face: Track Banner Image + Badge + Title */}
                      <div className="flip-card-front">
                        <div style={{ position: 'relative', height: '132px', width: '100%', overflow: 'hidden', background: 'var(--surface-alt)' }}>
                          <img
                            src={track.image}
                            alt={track.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <div
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              inset: 0,
                              background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.12) 0%, rgba(15, 23, 42, 0.65) 100%)',
                            }}
                          />
                          <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className="track-badge-circle" style={{ width: '36px', height: '36px', fontSize: '0.78rem' }}>{track.code}</span>
                          </div>
                          <div style={{ position: 'absolute', bottom: '10px', right: '12px', background: 'rgba(255,255,255,0.92)', color: '#1E293B', padding: '0.18rem 0.6rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 800, fontFamily: 'var(--font-sans)' }}>
                            {track.count}
                          </div>
                        </div>

                        <div style={{ padding: '1.15rem 1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
                          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--burgundy)', lineHeight: 1.3, margin: 0 }}>
                            {track.name}
                          </h3>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.65rem', marginTop: '0.75rem' }}>
                            <span style={{ fontSize: '0.74rem', color: 'var(--brand-teal)', fontFamily: 'var(--font-sans)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <TrackIcon size={14} />
                              Hover / tap for topics
                            </span>
                            <ArrowRight size={15} style={{ color: 'var(--accent-gold)' }} />
                          </div>
                        </div>
                      </div>

                      {/* Back Face: Scope Details + Direct Actions */}
                      <div className="flip-card-back" style={{ padding: '1.35rem', justifyContent: 'space-between', background: 'linear-gradient(155deg, var(--surface) 0%, var(--teal-soft) 100%)' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                            <span className="badge-pill badge-teal" style={{ margin: 0, fontSize: '0.68rem' }}>Track {track.code}</span>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-gold)', fontFamily: 'var(--font-sans)' }}>{track.count}</span>
                          </div>
                          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.5rem', lineHeight: 1.25 }}>
                            {track.name}
                          </h4>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', lineHeight: 1.5, margin: 0 }}>
                            {track.summary}
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }} onClick={(e) => e.stopPropagation()}>
                          <Link
                            href={`/tracks/${track.id.toLowerCase()}`}
                            className="btn-secondary"
                            style={{ flex: 1, padding: '0.45rem 0.65rem', fontSize: '0.75rem' }}
                          >
                            Topics
                          </Link>
                          <Link
                            href={`/participant/submit-paper?track=${track.id}`}
                            className="btn-primary"
                            style={{ flex: 1.2, padding: '0.45rem 0.65rem', fontSize: '0.75rem' }}
                          >
                            Submit Paper
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: 'center' }}>
              <Link href="/tracks" className="btn-primary">
                <span>View All Track Details &amp; Topics</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 03 · MILESTONE TIMELINE (GOLD & INDIGO ACCENTS)
          ========================================================================== */}
      <section className="section-gold-band" style={{ padding: '4.5rem 1rem', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="03"
              eyebrow="MILESTONE TIMELINE"
              title="Important Dates & Submission Roadmap"
              subtitle="Provisional schedule; subject to institutional and publisher approval."
            />

            <LiveCard tilt={false} style={{ padding: '2.25rem', borderRadius: '22px' }}>
              <div style={{ position: 'relative', paddingLeft: '2.25rem', marginBottom: '1.75rem' }}>
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '14px',
                    bottom: '14px',
                    width: '3px',
                    borderRadius: '999px',
                    background: 'linear-gradient(180deg, #0D9488 0%, #1E3A8A 40%, #FBBF24 75%, #BE185D 100%)',
                  }}
                />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {milestonesList.map((m, idx) => {
                    const dotColor =
                      m.tone === 'teal' ? 'var(--brand-teal)'
                      : m.tone === 'indigo' ? 'var(--brand-indigo)'
                      : m.tone === 'gold' ? 'var(--accent-gold)'
                      : 'var(--brand-rose)';
                    const softBg =
                      m.tone === 'teal' ? 'var(--teal-soft)'
                      : m.tone === 'indigo' ? 'var(--indigo-soft)'
                      : m.tone === 'gold' ? 'var(--amber-50)'
                      : 'var(--brand-rose-soft)';

                    return (
                      <div key={m.label} style={{ position: 'relative' }}>
                        <div
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: '-2.25rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: dotColor,
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: 'var(--font-sans)',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            boxShadow: '0 0 0 4px var(--surface)',
                          }}
                        >
                          {idx + 1}
                        </div>

                        <div
                          style={{
                            background: 'var(--bg-ivory)',
                            border: '1px solid var(--border)',
                            borderLeft: `4px solid ${dotColor}`,
                            borderRadius: '14px',
                            padding: '0.95rem 1.25rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '0.75rem',
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.15rem' }}>
                              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 800, color: 'var(--burgundy)' }}>
                                {m.label}
                              </span>
                              <span
                                style={{
                                  background: softBg,
                                  color: dotColor,
                                  padding: '0.12rem 0.55rem',
                                  borderRadius: '999px',
                                  fontFamily: 'var(--font-sans)',
                                  fontSize: '0.65rem',
                                  fontWeight: 800,
                                  letterSpacing: '0.05em',
                                }}
                              >
                                {m.badge}
                              </span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                              {m.desc}
                            </div>
                          </div>

                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 800, color: dotColor, flexShrink: 0 }}>
                            {m.date}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Featured Conference Dates Finale Node */}
                  <div style={{ position: 'relative' }}>
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '-2.25rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #FBBF24, #B45309)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 0 0 4px var(--surface), 0 0 14px rgba(251, 191, 36, 0.55)',
                      }}
                    >
                      <Calendar size={12} />
                    </div>
                    <div
                      style={{
                        background: 'linear-gradient(90deg, var(--teal-soft) 0%, var(--bg-cream) 100%)',
                        border: '1.5px solid var(--gold-bright)',
                        borderRadius: '14px',
                        padding: '1.15rem 1.35rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                        <span className="track-badge-circle" style={{ width: '36px', height: '36px', fontSize: '0.72rem' }}>23–24</span>
                        <div>
                          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                            Conference Dates (Physical Mode · Tentative)
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--brand-teal)', fontFamily: 'var(--font-sans)', fontWeight: 700 }}>
                            Inaugural, Keynotes, Technical Tracks &amp; Awards at NSIT Bihta
                          </div>
                        </div>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.96rem', fontWeight: 800, color: 'var(--accent-gold)' }}>
                        23–24 Jul 2027
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '0.9rem 1.2rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                  <Calendar size={18} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                  <span>Early registration closes <strong>20 June 2027</strong>. Final registration closes <strong>10 July 2027</strong>.</span>
                </div>
                <Link href="/participant/signup" className="btn-gold" style={{ padding: '0.6rem 1.4rem', fontSize: '0.84rem' }}>
                  Register Early
                </Link>
              </div>
            </LiveCard>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 04 · HOW TO SUBMIT, REVIEW & WHO SHOULD ATTEND
          ========================================================================== */}
      <section style={{ padding: '4.5rem 1rem', background: 'var(--bg-blush)', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'stretch' }}>
              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
                <div>
                  <BrochureSectionHeader
                    number="04"
                    eyebrow="HOW TO SUBMIT"
                    title="Call for Papers & Submission Protocol"
                    align="left"
                  />

                  <div className="cream-note-box" style={{ marginBottom: '1.25rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: 'var(--burgundy)', marginBottom: '0.4rem' }}>
                      Submission Guidelines (Brochure Notice)
                    </h3>
                    <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: 'var(--text)', margin: 0 }}>
                      Submit original, unpublished full-length papers through the official submission portal. Include an abstract of approximately <strong>250–300 words</strong> (PDF/DOCX, max 10 MB), subject to the final publisher template. At least one author of each accepted paper must register and present in person.
                    </p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', marginBottom: '1.25rem', fontFamily: 'var(--font-sans)', fontSize: '0.86rem' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--green-600)', flexShrink: 0, marginTop: '3px' }} />
                      <div><strong>Preliminary Screening:</strong> Relevance, originality, and similarity check before review.</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--green-600)', flexShrink: 0, marginTop: '3px' }} />
                      <div><strong>Independent Peer Review:</strong> Evaluation by track domain experts and advisory board.</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--green-600)', flexShrink: 0, marginTop: '3px' }} />
                      <div><strong>In-Person Presentation:</strong> At least one author presents physically at NSIT Bihta.</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1rem 1.2rem' }}>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                      Review &amp; Publication Statement
                    </h4>
                    <p style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.5, fontFamily: 'var(--font-sans)', marginBottom: '0.35rem' }}>
                      The organizing committee is exploring publication arrangements with an established academic publisher. Proceedings outlet, indexing status, and any charges will be announced only after formal confirmation.
                    </p>
                    <em style={{ fontSize: '0.8rem', color: 'var(--info-blue)', fontFamily: 'var(--font-body)' }}>
                      Publisher and indexing are not yet confirmed; no publication or indexing guarantee is made.
                    </em>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <Link href="/call-for-papers" className="btn-secondary" style={{ padding: '0.62rem 1.35rem', fontSize: '0.82rem' }}>
                    Submission Guidelines
                  </Link>
                  <Link href="/participant/login" className="btn-primary" style={{ padding: '0.62rem 1.35rem', fontSize: '0.82rem' }}>
                    Submit Paper (Portal)
                  </Link>
                </div>
              </div>

              {/* Right Column: Who Should Attend + Awards */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '18px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
                  <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', color: 'var(--burgundy)', marginBottom: '1rem' }}>
                    Who Should Attend
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
                    {[
                      { icon: GraduationCap, title: 'Faculty & Academicians', sub: 'Professors & educators', tile: 'icon-tile-rose' },
                      { icon: Microscope, title: 'Scientists & R&D Teams', sub: 'Labs & research bodies', tile: 'icon-tile-blue' },
                      { icon: BookOpenCheck, title: 'Scholars & PG Students', sub: 'PhD & Masters scholars', tile: 'icon-tile-amber' },
                      { icon: Lightbulb, title: 'UG Students', sub: 'Undergraduate innovators', tile: 'icon-tile-rose' },
                      { icon: Briefcase, title: 'Industry & Entrepreneurs', sub: 'Corporate & PSU leaders', tile: 'icon-tile-green' },
                      { icon: Library, title: 'Librarians & Info Pros', sub: 'Knowledge & LIS experts', tile: 'icon-tile-blue' },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <LiveCard key={item.title} tilt={false} style={{ padding: '0.75rem 0.9rem', borderRadius: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div className={`icon-tile ${item.tile}`} style={{ width: '36px', height: '36px', borderRadius: '9px' }}>
                              <Icon size={17} />
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--burgundy)', fontFamily: 'var(--font-sans)', lineHeight: 1.2 }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>
                                {item.sub}
                              </div>
                            </div>
                          </div>
                        </LiveCard>
                      );
                    })}
                  </div>
                </div>

                <LiveCard className="cream-note-box" style={{ padding: '1.25rem 1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <Award size={28} style={{ color: 'var(--accent-gold)', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.08rem', color: 'var(--burgundy)', marginBottom: '0.25rem' }}>
                        Awards &amp; Recognition
                      </h4>
                      <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.5, margin: 0 }}>
                        <strong>Best Paper</strong>, <strong>Best Student Paper</strong> and <strong>Best Poster</strong> awards may be presented based on originality, research quality and presentation.
                      </p>
                    </div>
                  </div>
                </LiveCard>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 05 · ORGANISING STRUCTURE & ADVISORY COMMITTEE
          ========================================================================== */}
      <section style={{ padding: '4.5rem 1rem', background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="05"
              eyebrow="LEADERSHIP & GOVERNANCE"
              title="Organising Structure & Advisory Board"
              subtitle="Guiding leadership and distinguished advisory members steering ETIMS 2027 at NSIT Bihta."
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.4rem', marginBottom: '2.75rem' }}>
              {[
                { img: '/faculty/msi.png', role: 'Chief Patron', name: 'Mr. M. M. Singh', sub: 'Chairman, Netaji Subhas Institute of Technology' },
                { img: '/faculty/managing_director.jpg', role: 'Patron', name: 'Mrs. Nitu Singh', sub: 'Managing Director, Netaji Subhas Institute of Technology' },
                { img: '/faculty/director_jyotirmayee_dalei.jpg', role: 'Co-Patron', name: 'Dr. Jyotirmayee Dalei', sub: 'Director, Netaji Subhas Institute of Technology' },
                { img: '/faculty/Dr. Atif Hussain.jpeg', role: 'Convenor', name: 'Dr. Atif Hussain', sub: 'Assistant Professor, Dept. of Civil Engineering, NSIT' },
              ].map((leader) => (
                <LiveCard key={leader.name} style={{ padding: '1.85rem 1.35rem', textAlign: 'center' }}>
                  <div style={{ width: '78px', height: '78px', borderRadius: '50%', margin: '0 auto 1rem auto', overflow: 'hidden', border: '2.5px solid var(--gold-bright)', position: 'relative', background: 'var(--surface-alt)' }}>
                    <img src={leader.img} alt={leader.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }} onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }} />
                  </div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.28rem', fontFamily: 'var(--font-sans)', letterSpacing: '0.08em' }}>
                    {leader.role}
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.25rem' }}>
                    {leader.name}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--muted)', fontFamily: 'var(--font-sans)', margin: 0 }}>
                    {leader.sub}
                  </p>
                </LiveCard>
              ))}
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
              <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', color: 'var(--burgundy)', marginBottom: '1.35rem' }}>
                Advisory Committee
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem', fontFamily: 'var(--font-sans)' }}>
                {advisoryMembers.map((adv) => (
                  <LiveCard key={adv.name} tilt={false} style={{ padding: '1rem', background: 'var(--bg-blush)', borderRadius: '12px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--burgundy)', marginBottom: '0.2rem' }}>{adv.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: 'var(--font-body)', marginBottom: '0.35rem' }}>{adv.role}</div>
                    <span style={{ display: 'inline-block', fontSize: '0.72rem', color: 'var(--info-blue)', background: 'var(--info-blue-soft)', padding: '0.12rem 0.55rem', borderRadius: '999px', fontWeight: 700 }}>
                      {adv.inst}
                    </span>
                  </LiveCard>
                ))}
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <Link href="/committees" style={{ color: 'var(--brand-rose)', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-sans)', fontSize: '0.98rem' }}>
                <span>View Full Committees &amp; Co-Convenors</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 06 · REGISTRATION FEES (Burgundy Header Table Matching Brochure)
          ========================================================================== */}
      <section style={{ padding: '4.5rem 1rem', background: 'var(--bg-blush)', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="06"
              eyebrow="REGISTRATION FEES"
              title="Participation Investment (INR)"
              subtitle="Early registration: 20 June 2027 · Final registration: 10 July 2027."
            />

            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border-strong)',
                borderRadius: '20px',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-md)',
                marginBottom: '1.75rem',
              }}
            >
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-sans)' }}>
                  <thead>
                    <tr style={{ background: 'linear-gradient(90deg, #7A1F3D 0%, #9D174D 100%)', color: '#FFFFFF', borderBottom: '2px solid #FBBF24' }}>
                      <th style={{ padding: '1.1rem 1.5rem', fontWeight: 800, fontSize: '0.88rem', width: '50%', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                        Category
                      </th>
                      <th style={{ padding: '1.1rem 1.5rem', fontWeight: 800, fontSize: '0.88rem', width: '25%' }}>
                        Early (INR)
                        <span style={{ display: 'block', fontSize: '0.72rem', color: '#FDE68A', fontWeight: 600 }}>Till 20 June 2027</span>
                      </th>
                      <th style={{ padding: '1.1rem 1.5rem', fontWeight: 800, fontSize: '0.88rem', width: '25%' }}>
                        Regular (INR)
                        <span style={{ display: 'block', fontSize: '0.72rem', color: '#FCE7F3', fontWeight: 600 }}>Till 10 July 2027</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeRows.map((row, idx) => (
                      <tr key={row.category} style={{ borderBottom: idx < feeRows.length - 1 ? '1px solid var(--border)' : 'none', backgroundColor: idx % 2 === 1 ? 'var(--bg-tint-soft)' : 'transparent' }}>
                        <td style={{ padding: '1.15rem 1.5rem' }}>
                          <div style={{ fontWeight: 700, color: 'var(--burgundy)', fontSize: '0.98rem', marginBottom: '0.15rem' }}>{row.category}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>{row.desc}</div>
                        </td>
                        <td style={{ padding: '1.15rem 1.5rem', fontWeight: 800, color: 'var(--brand-rose)', fontSize: '1.05rem', fontFamily: 'var(--font-mono)' }}>
                          ₹ {row.early}
                        </td>
                        <td style={{ padding: '1.15rem 1.5rem', fontWeight: 700, color: 'var(--text)', fontSize: '1.05rem', fontFamily: 'var(--font-mono)' }}>
                          ₹ {row.regular}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="cream-note-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem' }}>
              <div style={{ flex: 1, minWidth: '280px', fontFamily: 'var(--font-sans)', fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                <p style={{ marginBottom: '0.35rem' }}>
                  Fees include conference participation, materials, refreshments/meals and applicable certificate. Publication charges, if any, will be notified separately.
                </p>
                <div>
                  <strong style={{ color: 'var(--burgundy)' }}>Official Institute Remittance (UPI / NEFT):</strong> Available inside the delegate registration portal.
                </div>
              </div>
              <Link href="/participant/signup" className="btn-primary">
                <span>Register as Participant</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 07 · SPONSORS, PARTNERS & SPONSORSHIP INVITATION
          ========================================================================== */}
      <section id="sponsors" style={{ padding: '4.5rem 1rem', background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <BrochureSectionHeader
              number="07"
              eyebrow="COLLABORATION & SPONSORSHIP"
              title="Sponsors & Partners"
              subtitle="Proudly supported by academic institutions, affiliating bodies, and technology pioneers."
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))', gap: '1.35rem', marginBottom: '2.25rem' }}>
              {(() => {
                const listToRender = isClient ? activeSponsors : DEFAULT_SPONSORS.filter((s) => s.isActive !== false);
                if (listToRender.length === 0) {
                  return (
                    <div style={{ gridColumn: '1 / -1', padding: '2rem', background: 'var(--surface)', borderRadius: '14px', border: '1px solid var(--border)', color: 'var(--muted)', fontWeight: 600 }}>
                      No active sponsors or partners currently displayed.
                    </div>
                  );
                }
                return listToRender.map((sp) => {
                  const hasLogo = sp.logoUrl && sp.logoUrl.trim().length > 0;
                  const cardContent = (
                    <LiveCard
                      key={sp.id}
                      style={{
                        padding: '1.65rem',
                        minHeight: '165px',
                        cursor: sp.websiteUrl ? 'pointer' : 'default',
                        height: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.8rem', height: '100%' }}>
                        <div style={{ width: '62px', height: '62px', borderRadius: '50%', background: 'var(--surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1.5px solid var(--border-strong)' }}>
                          {hasLogo ? (
                            <img
                              src={sp.logoUrl}
                              alt={sp.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                const parent = (e.target as HTMLElement).parentElement;
                                if (parent) {
                                  parent.innerHTML = `<span style="font-weight: 800; font-size: 1.1rem; color: var(--burgundy);">${sp.name.substring(0, 2).toUpperCase()}</span>`;
                                }
                              }}
                            />
                          ) : (
                            <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--burgundy)', fontFamily: 'var(--font-sans)' }}>
                              {sp.name.substring(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div style={{ textAlign: 'center' }}>
                          {sp.tier && (
                            <span style={{ fontSize: '0.68rem', color: 'var(--accent-gold)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', fontFamily: 'var(--font-sans)', display: 'block', marginBottom: '0.2rem' }}>
                              {sp.tier}
                            </span>
                          )}
                          <span style={{ fontWeight: 700, color: 'var(--burgundy)', fontFamily: 'var(--font-sans)', fontSize: '0.94rem', lineHeight: 1.3, display: 'block' }}>
                            {sp.name}
                          </span>
                        </div>

                        {sp.websiteUrl && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--info-blue)', fontWeight: 700, fontFamily: 'var(--font-sans)' }}>
                            Visit website ↗
                          </span>
                        )}
                      </div>
                    </LiveCard>
                  );

                  if (sp.websiteUrl) {
                    return (
                      <a key={sp.id} href={sp.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                        {cardContent}
                      </a>
                    );
                  }
                  return <React.Fragment key={sp.id}>{cardContent}</React.Fragment>;
                });
              })()}
            </div>

            {/* Brochure Cream Sponsorship Box */}
            <div className="cream-note-box" style={{ maxWidth: '860px', margin: '0 auto', textAlign: 'left' }}>
              <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
                Sponsorship Invitation
              </h4>
              <p style={{ fontSize: '0.92rem', color: 'var(--muted)', lineHeight: 1.6, margin: 0 }}>
                ETIMS 2027 invites sponsorship and participation from industries, PSUs, research organizations and professional bodies. Opportunities may include institutional visibility, exhibition stalls and souvenir advertisements. Sponsorship categories and benefits will be communicated separately.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          WHY NSIT BIHTA SHOWCASE SECTION WITH CAMPUS IMAGES
          ========================================================================== */}
      <section className="section-teal-band bg-dot-pattern" style={{ padding: '4.5rem 1rem', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="08A"
              eyebrow="WHY NSIT BIHTA"
              title="Why Present at Netaji Subhas Institute of Technology?"
              subtitle="Established in 2007 and approved by AICTE, BEU, SBTE & AKU — a vibrant 9.2-acre multidisciplinary engineering campus near Patna."
            />

            {/* Animated Institutional KPIs */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.25rem' }}>
              {[
                { label: 'Established Legacy', value: 2007, suffix: '', color: 'var(--brand-indigo)' },
                { label: 'Dedicated Technical Tracks', value: 8, suffix: ' Tracks', color: 'var(--brand-teal)' },
                { label: 'Expected Delegates', value: 300, suffix: '+', color: 'var(--accent-gold)' },
                { label: 'Campus Acreage', value: 9, suffix: '.2 Acres', color: 'var(--brand-rose)' },
              ].map((stat) => (
                <LiveCard key={stat.label} style={{ padding: '1.25rem', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: stat.color, lineHeight: 1.1 }}>
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--muted)', marginTop: '0.35rem' }}>
                    {stat.label}
                  </div>
                </LiveCard>
              ))}
            </div>

            {/* 3 Campus Image Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {[
                {
                  img: '/campus/nsit-campus-aerial.jpg',
                  tag: '9.2-Acre Green Campus',
                  title: 'Amhara Academic & Research Corridor',
                  desc: 'Scenic, accessible physical venue ~30 km west of Patna Junction & Airport, designed for collegial scholarly exchange.',
                  accent: 'var(--brand-indigo)',
                },
                {
                  img: '/campus/nsit-auditorium.jpg',
                  tag: 'Plenary & Keynotes',
                  title: 'Modern Auditorium & Parallel Halls',
                  desc: 'Air-conditioned plenary auditorium and dedicated track rooms for keynotes, oral presentations, and technical panels.',
                  accent: 'var(--accent-gold)',
                },
                {
                  img: '/campus/nsit-research-labs.jpg',
                  tag: 'Innovation & Labs',
                  title: 'Specialized Labs & Digital Library',
                  desc: 'Multidisciplinary engineering workshops, AI & computing clusters, and digital library spaces open to visiting scholars.',
                  accent: 'var(--brand-teal)',
                },
              ].map((card) => (
                <LiveCard key={card.title} style={{ overflow: 'hidden', padding: 0, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: '205px', width: '100%', overflow: 'hidden' }}>
                    <img
                      src={card.img}
                      alt={card.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '12px',
                        left: '12px',
                        backgroundColor: 'rgba(255, 255, 255, 0.94)',
                        color: card.accent,
                        padding: '0.25rem 0.75rem',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        fontFamily: 'var(--font-sans)',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
                      }}
                    >
                      {card.tag}
                    </span>
                  </div>
                  <div style={{ padding: '1.4rem', flex: 1 }}>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.18rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.45rem' }}>
                      {card.title}
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--muted)', lineHeight: 1.6, fontFamily: 'var(--font-sans)', margin: 0 }}>
                      {card.desc}
                    </p>
                  </div>
                </LiveCard>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 08 · HOST CAMPUS (NSIT BIHTA)
          ========================================================================== */}
      <section className="section-indigo-band" style={{ padding: '4.5rem 1rem', borderBottom: '1px solid var(--border)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="08"
              eyebrow="VENUE & ACCESS"
              title="Netaji Subhas Institute of Technology, Bihta"
              subtitle="ETIMS 2027 will be held in physical mode at NSIT, Amhara, Bihta, approximately 30 km west of Patna."
            />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem', alignItems: 'stretch' }}>
              <LiveCard style={{ padding: '1.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                  <div>
                    <div style={{ marginBottom: '1.15rem' }}>
                      <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
                        Campus Infrastructure (9.2 Acres)
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.55, fontFamily: 'var(--font-sans)' }}>
                        Equipped with laboratories, engineering workshops, digital library, auditorium, hostels, and sports facilities.
                      </p>
                    </div>

                    <div style={{ marginBottom: '1.15rem' }}>
                      <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
                        Accommodation Notice
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.55, fontFamily: 'var(--font-sans)' }}>
                        Limited accommodation may be available upon prior request, subject to availability. Travel details will be shared through the website.
                      </p>
                    </div>

                    <div style={{ border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden', background: 'var(--bg-blush)', marginBottom: '1.15rem' }}>
                      <div style={{ position: 'relative', height: '135px', background: 'linear-gradient(135deg, var(--surface-alt) 0%, var(--bg-cream) 100%)' }}>
                        <Image src="/college-logo.png" alt="NSIT Campus Emblem" fill style={{ objectFit: 'contain', padding: '1.25rem' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                        <div style={{ position: 'absolute', bottom: '8px', left: '10px', background: 'var(--surface)', color: 'var(--burgundy)', border: '1px solid var(--border-strong)', padding: '0.18rem 0.65rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, fontFamily: 'var(--font-sans)' }}>
                          NSIT Campus · Bihta, Patna
                        </div>
                      </div>
                      <div style={{ padding: '0.8rem 1rem', borderTop: '1px solid var(--border)' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--burgundy)', fontFamily: 'var(--font-sans)', marginBottom: '0.15rem' }}>
                          Coordinates: 25.54° N, 84.85° E · Amhara, Bihta, Patna – 801106
                        </div>
                        <a href="https://maps.google.com/?q=Netaji+Subhas+Institute+of+Technology+Bihta+Patna" target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: 'var(--info-blue)', fontWeight: 700, textDecoration: 'none', fontFamily: 'var(--font-sans)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <MapPin size={13} />
                          <span>Open coordinates in Google Maps</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.9rem' }}>
                    <Link href="/venue" style={{ color: 'var(--brand-rose)', fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: 'var(--font-sans)' }}>
                      <span>Detailed travel &amp; transport directions</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </LiveCard>

              <LiveCard style={{ padding: '1.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
                  <div>
                    <h3 className="section-bar" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', color: 'var(--burgundy)', marginBottom: '1.25rem' }}>
                      Conference Venue
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}>
                      <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Address</div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>Amhara, Bihta, Patna – 801106, Bihar, India</div>
                      </div>

                      <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--info-blue)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Proximity</div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>~30 km from Patna Junction &amp; Jay Prakash Narayan Airport</div>
                      </div>

                      <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--green-600)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Rail Connectivity</div>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>Bihta Railway Station &amp; Danapur Junction</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
                    <a href="https://maps.google.com/?q=Netaji+Subhas+Institute+of+Technology+Bihta+Patna" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '0.68rem 1.3rem', fontSize: '0.82rem' }}>
                      <MapPin size={15} />
                      <span>Open in Google Maps</span>
                    </a>
                    <Link href="/contact" className="btn-secondary" style={{ padding: '0.68rem 1.3rem', fontSize: '0.82rem' }}>
                      Contact Helpdesk
                    </Link>
                  </div>
                </div>
              </LiveCard>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ==========================================================================
          SECTION 09 · CONTACT & ENQUIRIES (SECRETARIAT)
          ========================================================================== */}
      <section style={{ padding: '4.5rem 1rem', background: 'var(--bg)' }}>
        <ScrollReveal>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <BrochureSectionHeader
              number="09"
              eyebrow="CONTACT AND ENQUIRIES"
              title="Conference Secretariat"
              subtitle="For queries regarding paper submissions, registrations, sponsorships, or accommodation, reach out to the convenor."
            />

            <LiveCard
              style={{
                padding: '2rem 2.25rem',
                maxWidth: '820px',
                margin: '0 auto',
                borderTop: '3px solid var(--gold-bright)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.2rem', fontFamily: 'var(--font-sans)', letterSpacing: '0.07em' }}>
                    Conference Convenor
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', color: 'var(--burgundy)', marginBottom: '0.2rem' }}>
                    Dr. Atif Hussain
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text)', fontFamily: 'var(--font-sans)', fontWeight: 600, marginBottom: '0.35rem' }}>
                    Assistant Professor, Department of Civil Engineering, NSIT
                  </p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.5, margin: 0 }}>
                    Netaji Subhas Institute of Technology, Amhara, Bihta, Patna – 801106, Bihar, India
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '1rem 0', fontFamily: 'var(--font-sans)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={18} style={{ color: 'var(--brand-rose)' }} />
                    <a href="mailto:etims2027@nsiterp.in" style={{ color: 'var(--info-blue)', textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem' }}>
                      etims2027@nsiterp.in
                    </a>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={18} style={{ color: 'var(--accent-gold)' }} />
                    <a href="tel:+918340258426" style={{ color: 'var(--text)', textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem' }}>
                      +91 83402 58426
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', flexWrap: 'wrap' }}>
                  <Link href="/participant/signup" className="btn-primary">
                    Register as Delegate
                  </Link>
                  <Link href="/contact" className="btn-secondary">
                    Send Enquiry
                  </Link>
                </div>
              </div>
            </LiveCard>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
