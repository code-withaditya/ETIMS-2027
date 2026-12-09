'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Calendar, MapPin, ArrowRight, Download, UserPlus, 
  Layers, Search, ShieldCheck, Award, Users, Building2, 
  Mail, Phone, ExternalLink, Sparkles, CheckCircle2, Clock, BookOpen, GraduationCap,
  Cpu, Atom, Briefcase, Settings, Microscope, BookOpenCheck, Lightbulb, Library
} from 'lucide-react';
import { SponsorsService, SponsorItem, DEFAULT_SPONSORS } from '@/components/home/SponsorsSection';

export default function HomePage() {
  const [trackSearch, setTrackSearch] = useState('');
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [activeSponsors, setActiveSponsors] = useState<SponsorItem[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setActiveSponsors(SponsorsService.getActive());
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
        // Typing forward
        setCurrentText(fullText.substring(0, currentText.length + 1));
        if (currentText === fullText) {
          // Pause at full word before deleting
          timer = setTimeout(() => setIsDeleting(true), 750);
          return;
        }
        timer = setTimeout(handleTyping, 55);
      } else {
        // Deleting backward (backspace feel)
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
    subtitle: '23 – 24 July 2027 · Physical Mode at NSIT Bihta'
  });

  const countdownMilestones = [
    { key: 'm1', label: 'Call for Papers Announcement', date: '2027-01-05T09:00:00+05:30', subtitle: '5 January 2027 · Submission Portal Opening' },
    { key: 'm2', label: 'Full Paper Submission Deadline', date: '2027-03-30T23:59:59+05:30', subtitle: '30 March 2027 · Manuscript Submission Deadline' },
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

  const handleSelectMilestone = (m: typeof countdownMilestones[0]) => {
    setActiveCountdownTarget(m);
    setTimeLeft(computeTimeLeft(m.date));
  };

  useEffect(() => {
    // Initialize immediately
    setTimeLeft(computeTimeLeft(activeCountdownTarget.date));
    
    const interval = setInterval(() => {
      setTimeLeft(computeTimeLeft(activeCountdownTarget.date));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeCountdownTarget]);

  const tracks = [
    { id: 'T1', code: 'T1', name: 'Computer Science and Artificial Intelligence', count: '7 Subthemes', subthemes: ['Machine Learning & Deep Learning', 'Natural Language Processing & LLMs', 'Cybersecurity & Blockchain', 'Cloud, Edge & Distributed Computing'] },
    { id: 'T2', code: 'T2', name: 'Civil Engineering and Infrastructure', count: '8 Subthemes', subthemes: ['Smart Materials & Sustainable Structures', 'Geotechnical & Earthquake Engineering', 'Transportation & Urban Planning', 'Water Resources & Environmental Engineering'] },
    { id: 'T3', code: 'T3', name: 'Electrical Engineering', count: '6 Subthemes', subthemes: ['Smart Grids & Renewable Energy Integration', 'Power Electronics & Electric Vehicles', 'Advanced Control Systems & Automation', 'High Voltage Engineering & Smart Diagnostics'] },
    { id: 'T4', code: 'T4', name: 'Mechanical and Manufacturing Engineering', count: '7 Subthemes', subthemes: ['Advanced Manufacturing & 3D Printing', 'Robotics, Mechatronics & Industry 4.0', 'Thermal Engineering & Energy Systems', 'Automotive & Composite Materials'] },
    { id: 'T5', code: 'T5', name: 'Electronics and Communication Engineering', count: '7 Subthemes', subthemes: ['VLSI Design & Embedded Systems', '5G/6G Wireless Communications & IoT', 'Signal, Image & Speech Processing', 'RF, Antennas & Microwave Engineering'] },
    { id: 'T6', code: 'T6', name: 'Applied Science', count: '6 Subthemes', subthemes: ['Advanced Nanomaterials & Catalysis', 'Quantum Computing & Photonics', 'Computational Mathematics & Statistics', 'Green Chemistry & Environmental Physics'] },
    { id: 'T7', code: 'T7', name: 'Management', count: '6 Subthemes', subthemes: ['Digital Transformation & Business Analytics', 'Fintech, ESG & Sustainable Finance', 'Supply Chain Resilience & Operations', 'Strategic Leadership & Entrepreneurship'] },
    { id: 'T8', code: 'T8', name: 'Humanities and Library Science', count: '6 Subthemes', subthemes: ['Digital Libraries & Knowledge Management', 'Socio-Economic Impacts of AI & Tech', 'Ethics, Philosophy & Cultural Heritage', 'Information Literacy in the Digital Age'] },
  ];

  const filteredTracks = tracks.filter(t => 
    t.name.toLowerCase().includes(trackSearch.toLowerCase()) || 
    t.subthemes.some(sub => sub.toLowerCase().includes(trackSearch.toLowerCase()))
  );

  return (
    <div style={{ fontFamily: '"Newsreader", Georgia, serif', color: 'var(--text, #0F172A)' }}>
      
      {/* ==========================================================================
          HERO & COUNTDOWN SECTION (3-Font Typography System)
          ========================================================================== */}
      <section style={{ 
        background: 'linear-gradient(135deg, #070F1F 0%, #0B1F3A 100%)', 
        color: '#FFFFFF', 
        padding: '4rem 1rem 5rem 1rem', 
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          
          {/* Top Institutional Header Block with Larger Seamless Emblems */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: '1.75rem', 
            marginBottom: '3rem', 
            background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.12) 0%, transparent 70%)',
            borderBottom: '1px solid rgba(245, 158, 11, 0.35)', 
            paddingBottom: '2rem',
            paddingTop: '0.5rem',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            borderRadius: '16px'
          }}>
            {/* ETIMS 2027 Logo (68px Seamless Circle) */}
            <div style={{ width: '68px', height: '68px', borderRadius: '50%', overflow: 'hidden', border: '1.5px solid rgba(245, 158, 11, 0.55)', boxShadow: '0 0 20px rgba(245, 158, 11, 0.2)', flexShrink: 0, position: 'relative', background: '#0B1F3A' }}>
              <Image src="/etims-logo.png" alt="ETIMS Emblem" fill style={{ objectFit: 'cover', transform: 'scale(1.12)', borderRadius: '50%' }} onError={(e)=>{(e.target as HTMLElement).style.display='none'}} />
            </div>

            {/* Compact Institutional Text Block */}
            <div style={{ textAlign: 'center', maxWidth: '650px' }}>
              <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.15em', color: '#FCD34D', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                Hosted & Organized By
              </div>
              <div style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: 'clamp(1.2rem, 2.2vw, 1.55rem)', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, marginBottom: '0.2rem', letterSpacing: '-0.01em' }}>
                NETAJI SUBHAS INSTITUTE OF TECHNOLOGY
              </div>
              <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: '#94A3B8', marginBottom: '0.4rem', fontStyle: 'italic' }}>
                Amhara, Bihta, Patna · Est. 2007
              </div>
              <div style={{ 
                display: 'inline-block', 
                background: 'rgba(16, 185, 129, 0.12)', 
                border: '1px solid rgba(16, 185, 129, 0.35)', 
                borderRadius: '25px', 
                padding: '0.15rem 0.85rem', 
                fontSize: '0.75rem', 
                fontWeight: 700, 
                color: '#34D399', 
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                letterSpacing: '0.04em',
                textTransform: 'uppercase'
              }}>
                Affiliated to BEU, SBTE & AKU
              </div>
            </div>

            {/* NSIT Logo (68px Seamless Circle) */}
            <div style={{ width: '68px', height: '68px', borderRadius: '50%', overflow: 'hidden', border: '1.5px solid rgba(245, 158, 11, 0.55)', boxShadow: '0 0 20px rgba(245, 158, 11, 0.2)', flexShrink: 0, position: 'relative', background: '#0B1F3A' }}>
              <Image src="/college-logo.png" alt="NSIT Emblem" fill style={{ objectFit: 'cover', transform: 'scale(1.12)', borderRadius: '50%' }} onError={(e)=>{(e.target as HTMLElement).style.display='none'}} />
            </div>
          </div>

          {/* Main Hero Centerpiece */}
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ 
              display: 'inline-block', 
              background: 'rgba(245, 158, 11, 0.15)', 
              border: '1px solid rgba(245, 158, 11, 0.35)', 
              borderRadius: '20px', 
              padding: '0.35rem 1.25rem', 
              marginBottom: '1.25rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#F59E0B',
              textTransform: 'uppercase'
            }}>
              1st National Conference On
            </div>

            <h1 style={{ 
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 'clamp(2.25rem, 4.5vw, 3.8rem)', 
              fontWeight: 700, 
              lineHeight: 1.15, 
              marginBottom: '1rem',
              color: '#FFFFFF',
              letterSpacing: '-0.02em'
            }}>
              Emerging Technologies, Innovation & Multidisciplinary Studies
            </h1>

            <div style={{ 
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '1.15rem',
              fontWeight: 700,
              color: '#60A5FA',
              marginBottom: '0.75rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              minHeight: '1.8rem'
            }}>
              <span>ETIMS 2027 · </span>
              <span>{currentText}</span>
              <span style={{ 
                display: 'inline-block', 
                width: '8px', 
                height: '1.1em', 
                backgroundColor: '#F59E0B', 
                marginLeft: '4px', 
                verticalAlign: 'text-bottom',
                animation: 'blink 1s infinite'
              }} />
            </div>

            <p style={{ 
              fontFamily: '"Newsreader", Georgia, serif',
              fontSize: 'clamp(1.2rem, 2.2vw, 1.6rem)', 
              fontStyle: 'italic', 
              color: '#FCD34D', 
              maxWidth: '850px', 
              margin: '0 auto 2.5rem auto',
              fontWeight: 600
            }}>
              &ldquo;Integrating Research, Technology, Tradition and Innovation Across Disciplines&rdquo;
            </p>

            {/* 4 Highlight Cards Row */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
              gap: '1rem', 
              marginBottom: '2.5rem',
              textAlign: 'left'
            }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '1.25rem', backdropFilter: 'blur(8px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F59E0B', marginBottom: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  <Calendar size={15} /> Conference Dates
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>23 – 24 July 2027</div>
                <div style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: '0.2rem', fontFamily: '"Newsreader", Georgia, serif' }}>Physical Mode (NSIT Campus)</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '1.25rem', backdropFilter: 'blur(8px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F59E0B', marginBottom: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  <MapPin size={15} /> Venue & Location
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>NSIT Bihta Campus</div>
                <div style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: '0.2rem', fontFamily: '"Newsreader", Georgia, serif' }}>Patna, Bihar (9.2 Acre Campus)</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '1.25rem', backdropFilter: 'blur(8px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F59E0B', marginBottom: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  <Layers size={15} /> Technical Tracks
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>8 Multidisciplinary Tracks</div>
                <div style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: '0.2rem', fontFamily: '"Newsreader", Georgia, serif' }}>AI, Engg, Sciences & Mgmt</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '1.25rem', backdropFilter: 'blur(8px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F59E0B', marginBottom: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  <BookOpen size={15} /> Submissions
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Call for Papers Open</div>
                <div style={{ fontSize: '0.85rem', color: '#94A3B8', marginTop: '0.2rem', fontFamily: '"Newsreader", Georgia, serif' }}>Peer-Reviewed Proceedings</div>
              </div>
            </div>

            {/* 3 Primary Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
              <a href="http://localhost:3000/submission/" style={{ background: '#D97706', color: '#FFFFFF', padding: '0.85rem 2rem', borderRadius: '50px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 20px rgba(217, 119, 6, 0.4)' }}>
                <span>Submit Abstract / Paper</span>
                <ArrowRight size={17} />
              </a>
              <a href="/brochure/ETIMS-2027-Brochure.pdf" download="ETIMS-2027-Brochure.pdf" style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#FFFFFF', border: '1px solid rgba(255, 255, 255, 0.3)', padding: '0.85rem 2rem', borderRadius: '50px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                <Download size={17} />
                <span>Download Brochure (PDF)</span>
              </a>
               <a href="http://localhost:3000/participant/signup/" style={{ background: '#E11D48', color: '#FFFFFF', padding: '0.85rem 2rem', borderRadius: '50px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 20px rgba(225, 29, 72, 0.4)' }}>
                <span>Register for Candidate</span>
                <ArrowRight size={17} />
              </a>
            </div>

            {/* Compact Institutional Dark Navy Blue Countdown Card */}
            {/* Single Remixed Two-Column Countdown Card */}
            <div style={{ 
              background: 'linear-gradient(135deg, #0b1524 0%, #101d30 100%)', 
              borderTop: '2px solid #F59E0B',
              borderBottom: '2px solid #F59E0B',
              borderRadius: '24px', 
              padding: '3rem 2.5rem', 
              maxWidth: '1050px', 
              margin: '0 auto', 
              boxShadow: '0 20px 40px rgba(0,0,0,0.45)', 
              position: 'relative', 
              overflow: 'hidden' 
            }}>
              
              {/* Concentric Ring Background Decor */}
              <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '300px', height: '300px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', top: '-150px', right: '-150px', width: '400px', height: '400px', borderRadius: '50%', border: '1px solid rgba(245,158,11,0.1)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', bottom: '-100px', left: '-100px', width: '300px', height: '300px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', pointerEvents: 'none' }} />

              <div className="row g-4 align-items-center" style={{ position: 'relative', zIndex: 2 }}>
                
                {/* Left Column */}
                <div className="col-lg-6" style={{ textAlign: 'left' }}>
                  <div style={{ 
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', 
                    fontSize: 'clamp(2.5rem, 4vw, 3.25rem)', 
                    fontWeight: 700, 
                    color: '#FFFFFF', 
                    lineHeight: 1.1, 
                    marginBottom: '0.5rem',
                    letterSpacing: '-0.02em'
                  }}>
                    ETIMS <span style={{ color: '#F59E0B' }}>2027</span>
                  </div>

                  <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: '#E2E8F0', fontStyle: 'italic', marginBottom: '1.25rem', lineHeight: 1.4 }}>
                    Emerging Technologies, Innovation & Multidisciplinary Studies
                  </div>

                  <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.35rem' }}>
                    Conference Dates (Physical Mode)
                  </h3>
                  <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: '#FCD34D', fontStyle: 'italic', marginBottom: '1rem', lineHeight: 1.4 }}>
                    23 – 24 July 2027 · NSIT Campus, Bihta, Patna (9.2 Acre Campus)
                  </p>

                  <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.875rem', color: '#94A3B8', marginBottom: '0.2rem', lineHeight: 1.4 }}>
                    Organized by: Netaji Subhas Institute of Technology, Amhara, Bihta, Patna, Bihar (Est. 2007)
                  </div>
                  <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.775rem', color: '#64748B', fontStyle: 'italic', marginBottom: '1.75rem' }}>
                    *Dates are tentative & provisional; subject to institutional and publisher approval.
                  </div>

                  <div style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
                    <a href="/participant/signup/" style={{ background: '#F59E0B', color: '#0F172A', padding: '0.75rem 1.5rem', borderRadius: '50px', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)' }}>
                      <span>Register for Conference</span>
                      <ArrowRight size={15} />
                    </a>
                    <a href="/important-dates/" style={{ background: 'transparent', color: '#FFFFFF', border: '1px solid rgba(255, 255, 255, 0.3)', padding: '0.75rem 1.5rem', borderRadius: '50px', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                      <span>All Important Dates</span>
                    </a>
                  </div>
                  <div style={{ marginTop: '0.75rem' }}>
                    <a href="#countdown" style={{ fontSize: '0.775rem', color: '#94A3B8', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <span>↓ Scroll to Full Live Countdown & Milestones Card</span>
                    </a>
                  </div>
                </div>

                {/* Right Column (2x2 Grid of 4 Rounded Tiles in Warm Amber/Orange) */}
                <div className="col-lg-6">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(130px, 1fr))', gap: '1rem' }}>
                    
                    <div style={{ background: 'linear-gradient(135deg, #e87a1e 0%, #d97706 100%)', borderRadius: '18px', padding: '1.75rem 1rem', textAlign: 'center', boxShadow: '0 8px 25px rgba(217, 119, 6, 0.35)', border: '1px solid rgba(255,255,255,0.2)' }}>
                      <div style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.days}</div>
                      <div style={{ fontSize: '0.8rem', textTransform: 'lowercase', color: '#FEF3C7', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.3rem', fontWeight: 700, letterSpacing: '0.05em' }}>days</div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #e87a1e 0%, #d97706 100%)', borderRadius: '18px', padding: '1.75rem 1rem', textAlign: 'center', boxShadow: '0 8px 25px rgba(217, 119, 6, 0.35)', border: '1px solid rgba(255,255,255,0.2)' }}>
                      <div style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.hours}</div>
                      <div style={{ fontSize: '0.8rem', textTransform: 'lowercase', color: '#FEF3C7', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.3rem', fontWeight: 700, letterSpacing: '0.05em' }}>hours</div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #e87a1e 0%, #d97706 100%)', borderRadius: '18px', padding: '1.75rem 1rem', textAlign: 'center', boxShadow: '0 8px 25px rgba(217, 119, 6, 0.35)', border: '1px solid rgba(255,255,255,0.2)' }}>
                      <div style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.minutes}</div>
                      <div style={{ fontSize: '0.8rem', textTransform: 'lowercase', color: '#FEF3C7', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.3rem', fontWeight: 700, letterSpacing: '0.05em' }}>mins</div>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #e87a1e 0%, #d97706 100%)', borderRadius: '18px', padding: '1.75rem 1rem', textAlign: 'center', boxShadow: '0 8px 25px rgba(217, 119, 6, 0.35)', border: '1px solid rgba(255,255,255,0.2)' }}>
                      <div style={{ fontSize: '2.75rem', fontWeight: 800, color: '#FFFFFF', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{timeLeft.seconds}</div>
                      <div style={{ fontSize: '0.8rem', textTransform: 'lowercase', color: '#FEF3C7', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.3rem', fontWeight: 700, letterSpacing: '0.05em' }}>secs</div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Full-Width Bottom Progress Bar */}
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '6px', background: 'rgba(255, 255, 255, 0.1)', overflow: 'hidden' }}>
                <div style={{ width: '72%', height: '100%', background: 'linear-gradient(90deg, #D97706, #F59E0B)' }} />
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 03 / #countdown · TWO-COLUMN COMPACT SCHEDULE & LIVE COUNTER
          ========================================================================== */}
      <section id="countdown" style={{ padding: '2.5rem 1rem', background: 'var(--surface, #FFFFFF)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <h2 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, marginBottom: '0.25rem', color: 'var(--navy-900, #0B1F3A)' }}>
              Conference Dates (Physical Mode)
            </h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', fontStyle: 'italic' }}>
              Inaugural Ceremony, Keynote Addresses & Technical Tracks at NSIT Campus, Bihta, Patna
            </p>
          </div>

          {/* Two-Column Split Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
            
              {/* Left Side: 7 Single-Line Stacked Dates (No Milestone Labels) */}
            <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '14px', padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.4rem' }}>
              {countdownMilestones.map((m) => {
                const isActive = activeCountdownTarget.label === m.label;
                return (
                  <div
                    key={m.label}
                    onClick={() => handleSelectMilestone(m)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: isActive ? '#0b1524' : 'var(--surface, #FFFFFF)',
                      color: isActive ? '#FFFFFF' : 'var(--text, #0F172A)',
                      border: isActive ? '1.5px solid #F59E0B' : '1px solid var(--border, #E2E8F0)',
                      borderRadius: '8px',
                      padding: '0.55rem 0.85rem',
                      cursor: 'pointer',
                      transition: 'background 0.1s ease',
                      boxShadow: isActive ? '0 3px 10px rgba(11, 31, 58, 0.25)' : 'none'
                    }}
                  >
                    <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.9rem', fontWeight: isActive ? 700 : 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '1rem' }}>
                      {m.label}
                    </span>
                    <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.8rem', fontWeight: 700, color: isActive ? '#F59E0B' : '#2563EB', flexShrink: 0 }}>
                      {m.date.split('T')[0].split('-').reverse().join(' ')}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Right Side: Live Interactive Countdown Timer Card (#0b1524) */}
            <div style={{ 
              background: '#0b1524', 
              borderTop: '3px solid #F59E0B', 
              borderRadius: '14px', 
              padding: '1.75rem', 
              color: '#FFFFFF',
              boxShadow: '0 10px 30px rgba(11, 31, 58, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              
              <div>
                <div style={{ display: 'inline-block', background: 'rgba(245, 158, 11, 0.2)', border: '1px solid rgba(245, 158, 11, 0.4)', borderRadius: '20px', padding: '0.15rem 0.75rem', fontSize: '0.65rem', fontWeight: 700, color: '#F59E0B', fontFamily: '"Plus Jakarta Sans", sans-serif', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Active Target
                </div>
                <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.25rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.2rem' }}>
                  {activeCountdownTarget.label}
                </h4>
                <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.9rem', color: '#FCD34D', fontStyle: 'italic', marginBottom: '1.25rem' }}>
                  {activeCountdownTarget.subtitle}
                </p>
              </div>

              {/* 4 Compact Rounded Clock Tiles */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(50px, 1fr))', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', padding: '0.65rem 0.2rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#F59E0B', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{timeLeft.days}</div>
                  <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.2rem', fontWeight: 700 }}>Days</div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', padding: '0.65rem 0.2rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#F59E0B', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{timeLeft.hours}</div>
                  <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.2rem', fontWeight: 700 }}>Hours</div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', padding: '0.65rem 0.2rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#F59E0B', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{timeLeft.minutes}</div>
                  <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.2rem', fontWeight: 700 }}>Mins</div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', padding: '0.65rem 0.2rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#F59E0B', fontFamily: '"Plus Jakarta Sans", sans-serif', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{timeLeft.seconds}</div>
                  <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif', marginTop: '0.2rem', fontWeight: 700 }}>Secs</div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <a href="http://localhost:3000/participant/signup/" style={{ background: '#F59E0B', color: '#0F172A', padding: '0.5rem 1.1rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Register for Conference
                  </a>
                  <a href="http://localhost:3000/important-dates/" style={{ background: 'transparent', color: '#FFFFFF', border: '1px solid rgba(255, 255, 255, 0.3)', padding: '0.5rem 1.1rem', borderRadius: '50px', fontSize: '0.78rem', fontWeight: 600, textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    All Important Dates
                  </a>
                </div>

                <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.5rem', textAlign: 'center' }}>
                  <em style={{ color: '#64748B', fontFamily: '"Newsreader", Georgia, serif' }}>*Dates are tentative & provisional; subject to institutional approval.</em>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 01 · CONFERENCE VISION
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--bg, #F8FAFC)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'center' }}>
            
            {/* Left Column: Editorial Text + Link */}
            <div>
              <div style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.4rem', 
                background: 'rgba(245, 158, 11, 0.1)', 
                border: '1px solid rgba(245, 158, 11, 0.35)', 
                borderRadius: '50px', 
                padding: '0.35rem 1.1rem', 
                marginBottom: '1.25rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#D97706',
                letterSpacing: '0.05em',
                textTransform: 'uppercase'
              }}>
                <span>• 01 · CONFERENCE VISION</span>
              </div>

              <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2rem, 3vw, 2.75rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', lineHeight: 1.2, marginBottom: '1.25rem', letterSpacing: '-0.02em' }}>
                Fostering Research Across Science, Engineering, Management & Humanities
              </h2>

              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', lineHeight: 1.75, color: 'var(--text, #0F172A)', marginBottom: '1.25rem' }}>
                Emerging technologies and complex societal challenges require multidisciplinary approaches integrating engineering, science, management and humanities. ETIMS 2027 provides a common platform for researchers, academicians, industry professionals and students to present findings, exchange ideas and explore collaboration.
              </p>

              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', lineHeight: 1.75, color: 'var(--muted, #475569)', marginBottom: '1.75rem' }}>
                The two-day physical event at NSIT Campus will feature keynote and invited lectures, parallel technical sessions, oral and poster presentations, industry interactions and panel discussions, promoting research dissemination and knowledge sharing.
              </p>

              <div>
                <Link href="/about" style={{ color: '#D97706', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem' }}>
                  <span>Learn more about conference vision</span>
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            {/* Right Column: 2x2 Grid of Rounded Icon Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
              
              {/* Card 1: Warm Amber/Gold */}
              <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', transition: 'all 0.2s ease' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '1.1rem', fontWeight: 800, marginBottom: '1rem' }}>
                  8
                </div>
                <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
                  Multidisciplinary Tracks
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Covering AI, Civil Infrastructure, Electrical Power, Manufacturing, ECE, Applied Sciences, Management, and Humanities.
                </p>
              </div>

              {/* Card 2: Soft Sky Blue */}
              <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid rgba(37, 99, 235, 0.25)', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', transition: 'all 0.2s ease' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(37, 99, 235, 0.12)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Users size={20} />
                </div>
                <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
                  200 - 300 Delegates
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Anticipated national gathering of academicians, scientists, PhD scholars, UG students and industry executives.
                </p>
              </div>

              {/* Card 3: Soft Mint/Emerald */}
              <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', transition: 'all 0.2s ease' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Award size={20} />
                </div>
                <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
                  Merit Awards & Recognition
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Best Paper, Best Student Paper and Best Poster awards presented based on originality, research quality and presentation.
                </p>
              </div>

              {/* Card 4: Soft Peach/Orange */}
              <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid rgba(225, 29, 72, 0.2)', borderRadius: '16px', padding: '1.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', transition: 'all 0.2s ease' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(225, 29, 72, 0.1)', color: '#E11D48', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <Building2 size={20} />
                </div>
                <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
                  Physical Interactive Mode
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  Held at NSIT Bihta campus featuring modern auditorium, digital library, specialized laboratories, and panel venues.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 02 · RESEARCH CALL (8 TRACKS T1–T8)
          ========================================================================== */}
      <section style={{ padding: '2.5rem 1rem', background: 'var(--surface, #FFFFFF)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <span style={{ 
              display: 'inline-block',
              background: 'var(--surface-alt, #F1F5F9)', 
              color: 'var(--navy-900, #0B1F3A)', 
              border: '1px solid var(--border, #E2E8F0)', 
              padding: '0.2rem 0.9rem', 
              borderRadius: '50px', 
              fontSize: '0.8rem', 
              fontWeight: 700, 
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              marginBottom: '0.5rem'
            }}>02</span>
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
              Conference Tracks & Scope (8 Multidisciplinary Tracks)
            </h2>
          </div>

          {/* 4-Column Track Grid (Medium Size Cards) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '20px', marginBottom: '2.5rem' }}>
            {tracks.map((track) => {
              let TrackIcon = Layers;
              let summary = '';
              if (track.code === 'T1') { TrackIcon = Sparkles; summary = 'AI, ML & deep learning, NLP & LLMs, cybersecurity, blockchain, cloud & HPC'; }
              else if (track.code === 'T2') { TrackIcon = Building2; summary = 'Structural, geotechnical & railway engineering, pavements, water resources, construction management'; }
              else if (track.code === 'T3') { TrackIcon = Award; summary = 'Renewable energy, smart grids, power electronics & drives, electric vehicles, energy management'; }
              else if (track.code === 'T4') { TrackIcon = Settings; summary = 'Additive manufacturing (3D printing), Industry 4.0, robotics, thermal-fluid & automotive systems'; }
              else if (track.code === 'T5') { TrackIcon = Cpu; summary = 'Wireless & 5G/6G, IoT & embedded systems, VLSI, signal & image processing, optical communication'; }
              else if (track.code === 'T6') { TrackIcon = Atom; summary = 'Condensed-matter physics, photonics, nanomaterials, electrochemistry, green chemistry, optimization & cryptography'; }
              else if (track.code === 'T7') { TrackIcon = Briefcase; summary = 'Innovation & supply-chain management, entrepreneurship, business analytics, FinTech & sustainable ESG practices'; }
              else if (track.code === 'T8') { TrackIcon = GraduationCap; summary = 'Linguistics, technical communication, ethics & culture, digital humanities, digital libraries & research metrics'; }

              return (
                <div key={track.id} id={track.id} style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '1.35rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 16px rgba(0,0,0,0.04)', transition: 'all 0.2s ease', minHeight: '210px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ background: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', border: '1px solid rgba(37, 99, 235, 0.25)', padding: '0.2rem 0.7rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                        {track.code}
                      </span>
                      <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'var(--surface-alt, #F1F5F9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                        <TrackIcon size={18} />
                      </div>
                    </div>
                    
                    <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                      {track.name}
                    </h3>

                    <p style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '1rem' }}>
                      {summary}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border, #E2E8F0)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-light, #64748B)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
                      {track.count}
                    </span>
                    <Link href={`/tracks/${track.id.toLowerCase()}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#2563EB', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                      <span>Explore</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link href="/tracks" style={{ background: 'var(--navy-900, #0B1F3A)', color: '#FFFFFF', padding: '0.7rem 1.75rem', borderRadius: '50px', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', boxShadow: '0 4px 15px rgba(11, 31, 58, 0.2)' }}>
              <span>View All Track Details & Topics</span>
              <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 03 · CONFERENCE CALENDAR
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--bg, #F8FAFC)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.35)', 
              borderRadius: '50px', 
              padding: '0.35rem 1.1rem', 
              marginBottom: '1rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#D97706',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              <span>• 03 · CONFERENCE CALENDAR</span>
            </div>

            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              Important Dates & Milestones
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', maxWidth: '750px', margin: '0 auto' }}>
              Please take note of the submission, review, and registration milestones. Dates are tentative and subject to institutional and publisher approval.
            </p>
          </div>

          {/* Framed Two-Column Milestone Card Container */}
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1px solid rgba(245, 158, 11, 0.3)', 
            borderRadius: '20px', 
            padding: '2rem', 
            boxShadow: '0 10px 30px rgba(0,0,0,0.04)' 
          }}>
            
            {/* 2-Column Grid of 7 Milestone Pill-Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px', marginBottom: '1.75rem' }}>
              
              {/* Item 1: Call for Papers Announcement (Soft Rose/Blush Tint) */}
              <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text, #0F172A)' }}>Call for Papers Announcement</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: '#DC2626', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>5 January 2027</span>
              </div>

              {/* Item 2: Full Paper Submission Deadline (Warm Gold/Amber Border & Accent) */}
              <div style={{ background: 'rgba(245, 158, 11, 0.06)', border: '1.5px solid rgba(245, 158, 11, 0.45)', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text, #0F172A)' }}>Full Paper Submission Deadline</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: '#D97706', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>30 March 2027</span>
              </div>

              {/* Item 3: Acceptance Notification */}
              <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text, #0F172A)' }}>Acceptance Notification</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: '#2563EB', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>31 May 2027</span>
              </div>

              {/* Item 4: Camera-Ready Submission */}
              <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text, #0F172A)' }}>Camera-Ready Submission</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: '#2563EB', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>20 June 2027</span>
              </div>

              {/* Item 5: Early Registration Deadline (Warm Gold/Amber Border & Accent) */}
              <div style={{ background: 'rgba(245, 158, 11, 0.06)', border: '1.5px solid rgba(245, 158, 11, 0.45)', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text, #0F172A)' }}>Early Registration Deadline</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: '#D97706', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>20 June 2027</span>
              </div>

              {/* Item 6: Final Registration Deadline */}
              <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text, #0F172A)' }}>Final Registration Deadline</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.875rem', fontWeight: 700, color: '#DC2626', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>10 July 2027</span>
              </div>

              {/* Item 7: Conference Dates (Physical Mode) (Warm Gold/Amber Border & Accent - Full Width or Spanned) */}
              <div style={{ gridColumn: '1 / -1', background: 'rgba(245, 158, 11, 0.08)', border: '1.5px solid #F59E0B', borderRadius: '12px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>Conference Dates (Physical Mode)</span>
                <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.9rem', fontWeight: 800, color: '#D97706', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>23 - 24 July 2027</span>
              </div>

            </div>

            {/* Bottom Early-Registration Callout Bar */}
            <div style={{ 
              background: 'var(--surface-alt, #F1F5F9)', 
              border: '1px solid var(--border, #E2E8F0)', 
              borderRadius: '12px', 
              padding: '12px 18px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              flexWrap: 'wrap', 
              gap: '1rem' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                <Calendar size={18} style={{ color: '#D97706', flexShrink: 0 }} />
                <span>Early registration cutoff is <strong>20 June 2027</strong>. Final registration closes <strong>10 July 2027</strong>.</span>
              </div>

              <a href="http://localhost:3000/delegate/signup/" style={{ background: '#D97706', color: '#FFFFFF', padding: '0.65rem 1.5rem', borderRadius: '50px', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 15px rgba(217, 119, 6, 0.3)' }}>
                Register Early
              </a>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 04 · AUTHOR INSTUCTIONS & CALL FOR PAPERS (Two-Column Layout)
          ========================================================================== */}
      <section style={{ padding: '2.5rem 1rem', background: 'var(--surface, #FFFFFF)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'stretch' }}>
            
            {/* Left Column: Protocol, Review Stages, Notice & Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
              <div>
                <div style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '0.4rem', 
                  background: 'rgba(245, 158, 11, 0.1)', 
                  border: '1px solid rgba(245, 158, 11, 0.35)', 
                  borderRadius: '50px', 
                  padding: '0.3rem 1rem', 
                  marginBottom: '1rem',
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#D97706',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase'
                }}>
                  <span>• 04 · AUTHOR INSTRUCTIONS</span>
                </div>

                <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', lineHeight: 1.2, marginBottom: '0.75rem' }}>
                  Call for Papers & Submission Protocol
                </h2>

                <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', lineHeight: 1.6, color: 'var(--text, #0F172A)', marginBottom: '1.25rem' }}>
                  Submit original, unpublished full-length papers through the official submission portal. Include an abstract of approximately 250–300 words, subject to the final publisher template.
                </p>

                {/* Three Check-Circle Review & Presentation Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: '#16A34A', flexShrink: 0, marginTop: '3px' }} />
                    <div><strong>Preliminary Screening:</strong> Manuscripts undergo scrutiny for scope, relevance, originality and similarity indexing.</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: '#16A34A', flexShrink: 0, marginTop: '3px' }} />
                    <div><strong>Peer Review:</strong> Double-blind or independent peer review by academic experts.</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} style={{ color: '#16A34A', flexShrink: 0, marginTop: '3px' }} />
                    <div><strong>Author Presentation:</strong> At least one author of each accepted paper must register and present in person.</div>
                  </div>
                </div>

                {/* Rounded Card: Review and Publication Notice */}
                <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '14px', padding: '1rem', marginBottom: '1.25rem' }}>
                  <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.35rem' }}>
                    Review and Publication Notice:
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--muted, #475569)', lineHeight: 1.45, fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '0.4rem' }}>
                    The organizing committee is exploring publication arrangements with an established academic publisher. Proceedings outlet, indexing status, manuscript requirements and any charges will be announced only after formal confirmation.
                  </p>
                  <em style={{ fontSize: '0.78rem', color: '#DC2626', fontFamily: '"Newsreader", Georgia, serif', display: 'block' }}>
                    *Publisher and indexing are not yet confirmed; no publication or indexing guarantee is made.
                  </em>
                </div>
              </div>

              {/* Two Action Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link href="/call-for-papers" style={{ background: '#2563EB', color: '#FFFFFF', padding: '0.6rem 1.4rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 15px rgba(37, 99, 235, 0.25)' }}>
                  FULL SUBMISSION GUIDELINES
                </Link>
                <a href="http://localhost:3000/participant/login/" style={{ background: '#F59E0B', color: '#0F172A', padding: '0.6rem 1.4rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.25)' }}>
                  SUBMIT PAPER (PORTAL)
                </a>
              </div>
            </div>

            {/* Right Column: Who Should Attend? Grid + Awards Card */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              
              {/* Who Should Attend? Top Container Card */}
              <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '16px', padding: '1.5rem' }}>
                <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1rem' }}>
                  Who Should Attend?
                </h3>
                
                {/* 2-Column x 3-Row Grid of Bordered Mini-Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
                  
                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <GraduationCap size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2 }}>Faculty & Academicians</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginTop: '0.1rem' }}>Professors & teaching researchers</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Microscope size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2 }}>Scientists & R&D Teams</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginTop: '0.1rem' }}>National labs and corporate research</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(37, 99, 235, 0.1)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <BookOpenCheck size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2 }}>Scholars & PG Students</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginTop: '0.1rem' }}>PhD and Master degree scholars</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.12)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Lightbulb size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2 }}>UG Engineering Students</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginTop: '0.1rem' }}>Undergraduate innovators</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Briefcase size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2 }}>Industry Professionals</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginTop: '0.1rem' }}>Entrepreneurs & tech specialists</div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(168, 85, 247, 0.1)', color: '#9333EA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Library size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.2 }}>Librarians & Info Officers</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginTop: '0.1rem' }}>Knowledge management experts</div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Bottom Rounded Card: Awards and Recognition */}
              <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.35)', borderRadius: '16px', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <Award size={28} style={{ color: '#D97706', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.25rem' }}>
                    Awards and Recognition
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', lineHeight: 1.45 }}>
                    Best Paper, Best Student Paper and Best Poster awards may be presented based on originality, research quality and presentation. Track-wise awards depend on the number and quality of eligible submissions.
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 05 · LEADERSHIP & GOVERNANCE
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--bg, #F8FAFC)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.35)', 
              borderRadius: '50px', 
              padding: '0.35rem 1.1rem', 
              marginBottom: '1rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#D97706',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              <span>• 05 · LEADERSHIP & GOVERNANCE</span>
            </div>

            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              Organising Structure & Advisory Board
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', maxWidth: '750px', margin: '0 auto' }}>
              Guiding leadership and distinguished advisory members steering ETIMS 2027 at Netaji Subhas Institute of Technology, Bihta.
            </p>
          </div>

          {/* Top 4 Leadership Cards With Circular Photos */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            
             {/* Chief Patron */}
             <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '2rem 1.5rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
               <div style={{ width: '76px', height: '76px', borderRadius: '50%', margin: '0 auto 1rem auto', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#0B1F3A' }}>
                 <Image src="/faculty/msi.png" alt="Mr. M. M. Singh" fill style={{ objectFit: 'cover', objectPosition: 'top' }} onError={(e)=>{(e.currentTarget as HTMLElement).style.display='none'}} />
                 <div style={{ position: 'absolute', inset: 0, display: 'none', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontWeight: 700, fontSize: '1.2rem', fontFamily: '"Playfair Display", Georgia, serif' }} ref={(el)=>{if(el && el.previousElementSibling && (el.previousElementSibling as HTMLImageElement).naturalWidth===0) { el.style.display='flex'; }}} id="fallback-msi">MS</div>
               </div>
               <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>Chief Patron</div>
               <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Mr. M. M. Singh</h3>
               <p style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Chairman, Netaji Subhas Institute of Technology</p>
             </div>

             {/* Patron */}
             <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '2rem 1.5rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
               <div style={{ width: '76px', height: '76px', borderRadius: '50%', margin: '0 auto 1rem auto', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#0B1F3A' }}>
                 <Image src="/faculty/managing_director.jpg" alt="Mrs. Nitu Singh" fill style={{ objectFit: 'cover', objectPosition: 'top' }} onError={(e)=>{(e.currentTarget as HTMLElement).style.display='none'}} />
               </div>
               <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>Patron</div>
               <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Mrs. Nitu Singh</h3>
               <p style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Managing Director, Netaji Subhas Institute of Technology</p>
             </div>

             {/* Co-Patron */}
             <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '2rem 1.5rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
               <div style={{ width: '76px', height: '76px', borderRadius: '50%', margin: '0 auto 1rem auto', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#0B1F3A' }}>
                 <Image src="/faculty/director_jyotirmayee_dalei.jpg" alt="Dr. Jyotirmayee Dalei" fill style={{ objectFit: 'cover', objectPosition: 'top' }} onError={(e)=>{(e.currentTarget as HTMLElement).style.display='none'}} />
               </div>
               <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>Co-Patron</div>
               <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Jyotirmayee Dalei</h3>
               <p style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Director, Netaji Subhas Institute of Technology</p>
             </div>

             {/* Convenor */}
             <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '2rem 1.5rem', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
               <div style={{ width: '76px', height: '76px', borderRadius: '50%', margin: '0 auto 1rem auto', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#0B1F3A' }}>
                 <Image src="/faculty/Dr. Atif Hussain.jpeg" alt="Dr. Atif Hussain" fill style={{ objectFit: 'cover', objectPosition: 'top' }} onError={(e)=>{(e.currentTarget as HTMLElement).style.display='none'}} />
               </div>
               <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.3rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>Convenor</div>
               <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Atif Hussain</h3>
               <p style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>Assistant Professor, Department of Civil Engineering, NSIT</p>
             </div>

          </div>

          {/* National Advisory Committee Card Grid */}
          <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', marginBottom: '2rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.5rem' }}>
              National Advisory Committee
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              
              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Kailash Chandra Ray</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Associate Professor, Electrical Engineering</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>IIT Patna</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Raju Halder</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Associate Professor, Computer Science</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>IIT Patna</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Akhilendra Singh</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Associate Professor, Mechanical Engineering</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>IIT Patna</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Debashisha Jena</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Professor, Electrical & Electronics Engg</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>NIT Surathkal</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Dr. Yatendra Kumar Singh</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Associate Professor, Electrical Engineering</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>IIT Patna</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Mr. Gopal Krishna</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Assistant Professor, CSE (AI & Data Science)</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>GEC Munger</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--surface-alt, #F1F5F9)', borderRadius: '12px', border: '1px solid var(--border, #E2E8F0)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>Mr. Chandan Kumar Sharma</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', marginBottom: '0.1rem' }}>Assistant Professor, Civil Engineering</div>
                <div style={{ fontSize: '0.8rem', color: '#2563EB', fontWeight: 600 }}>GEC Bhojpur</div>
              </div>

            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link href="/committees" style={{ color: '#D97706', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '1rem' }}>
              <span>View Full Committee Members & Organising Team</span>
              <ArrowRight size={17} />
            </Link>
          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 06 · PARTICIPATION INVESTMENT (FEES)
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--surface, #FFFFFF)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.35)', 
              borderRadius: '50px', 
              padding: '0.35rem 1.1rem', 
              marginBottom: '1rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#D97706',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              <span>• 06 · REGISTRATION FEES</span>
            </div>

            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              Participation Investment (Official Registration Fees)
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', maxWidth: '750px', margin: '0 auto' }}>
              Official registration fee schedule in INR. Early bird registration rates apply until <strong>20 June 2027</strong>.
            </p>
          </div>

          {/* Three-Column Fee Schedule Card Container (NO Action Column) */}
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1px solid rgba(245, 158, 11, 0.3)', 
            borderRadius: '20px', 
            overflow: 'hidden', 
            boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
            marginBottom: '2rem'
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                <thead>
                  <tr style={{ background: '#0b1524', color: '#FFFFFF', borderBottom: '2px solid #F59E0B' }}>
                    <th style={{ padding: '1.15rem 1.5rem', fontWeight: 700, fontSize: '0.9rem', width: '50%' }}>Participant Category</th>
                    <th style={{ padding: '1.15rem 1.5rem', fontWeight: 700, fontSize: '0.9rem', width: '25%' }}>Early Bird (INR) <span style={{ display: 'block', fontSize: '0.72rem', color: '#FCD34D', fontWeight: 500 }}>Till 20 June 2027</span></th>
                    <th style={{ padding: '1.15rem 1.5rem', fontWeight: 700, fontSize: '0.9rem', width: '25%' }}>Regular (INR) <span style={{ display: 'block', fontSize: '0.72rem', color: '#93C5FD', fontWeight: 500 }}>Till 10 July 2027</span></th>
                  </tr>
                </thead>
                <tbody style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  
                  <tr style={{ borderBottom: '1px solid var(--border, #E2E8F0)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '1rem', marginBottom: '0.2rem' }}>Faculty / academicians</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>For university and college faculty members, lecturers and professors.</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 800, color: '#16A34A', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 2,500</td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--text, #0F172A)', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 3,000</td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid var(--border, #E2E8F0)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '1rem', marginBottom: '0.2rem' }}>Industry professionals</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>For corporate researchers, engineering consultants and industry delegates.</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 800, color: '#16A34A', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 3,500</td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--text, #0F172A)', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 4,000</td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid var(--border, #E2E8F0)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '1rem', marginBottom: '0.2rem' }}>Research scholars / PG</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>For registered PhD scholars and Post-Graduate (M.Tech/M.Sc/MBA/etc.) students.</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 800, color: '#16A34A', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 1,500</td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--text, #0F172A)', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 2,000</td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid var(--border, #E2E8F0)' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '1rem', marginBottom: '0.2rem' }}>UG students</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>For active undergraduate degree students (ID card verification required).</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 800, color: '#16A34A', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 800</td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--text, #0F172A)', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 1,000</td>
                  </tr>

                  <tr>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontSize: '1rem', marginBottom: '0.2rem' }}>Non-presenting co-author / attendee</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>For co-authors or academic listeners attending sessions without presenting a paper.</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 800, color: '#16A34A', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 500</td>
                    <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--text, #0F172A)', fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>₹ 500</td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>

          {/* Remittance Notes & Single Registration CTA Below the Schedule */}
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1px solid var(--border, #E2E8F0)', 
            borderRadius: '16px', 
            padding: '1.75rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: '1.5rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
          }}>
            <div style={{ flex: 1, minWidth: '280px', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.9rem', color: 'var(--muted, #475569)', lineHeight: 1.6 }}>
              <p style={{ marginBottom: '0.4rem' }}>
                Registration fees include conference participation, delegate kit/materials, refreshments/meals during physical sessions, and applicable certificate. Publication charges, if any, will be notified separately following publisher confirmation.
              </p>
              <div>
                <strong>Official Institute Remittance (UPI / NEFT):</strong> Available in the delegate registration portal.
              </div>
            </div>

            <div>
                  <a href="http://localhost:3000/participant/signup/" style={{ background: '#D97706', color: '#FFFFFF', padding: '0.85rem 2.25rem', borderRadius: '50px', fontWeight: 700, fontSize: '0.95rem', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 20px rgba(217, 119, 6, 0.35)' }}>
                  <span>Register as Participant</span>
                <ArrowRight size={17} />
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 07 · OFFICIAL SUPPORT & COLLABORATION
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--bg, #F8FAFC)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <span style={{ background: '#2563EB', color: '#FFFFFF', padding: '0.25rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>07</span>
            <h2 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '2.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
              Sponsors & Partners
            </h2>
          </div>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem', color: 'var(--muted, #475569)', maxWidth: '650px', margin: '0 auto 2rem auto' }}>
            Proudly supported by leading academic institutions, affiliating bodies, and industry technology pioneers.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
            {(() => {
              const listToRender = isClient ? activeSponsors : DEFAULT_SPONSORS.filter(s => s.isActive !== false);
              if (listToRender.length === 0) {
                return (
                  <div style={{ gridColumn: '1 / -1', padding: '2rem', background: 'var(--surface, #FFFFFF)', borderRadius: '14px', border: '1px solid var(--border, #E2E8F0)', color: 'var(--muted, #475569)', fontWeight: 600 }}>
                    No active sponsors or partners currently displayed.
                  </div>
                );
              }
              return listToRender.map(sp => {
                const hasLogo = sp.logoUrl && sp.logoUrl.trim().length > 0;
                const cardContent = (
                  <div
                    key={sp.id}
                    style={{
                      background: 'var(--surface, #FFFFFF)',
                      border: '1px solid var(--border, #E2E8F0)',
                      borderRadius: '16px',
                      padding: '1.75rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.85rem',
                      minHeight: '160px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      cursor: sp.websiteUrl ? 'pointer' : 'default',
                      height: '100%'
                    }}
                  >
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--surface-alt, #F1F5F9)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border, #E2E8F0)' }}>
                      {hasLogo ? (
                        <img
                          src={sp.logoUrl}
                          alt={sp.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            const parent = (e.target as HTMLElement).parentElement;
                            if (parent) {
                              parent.innerHTML = `<span style="font-weight: 800; font-size: 1.15rem; color: var(--navy-900);">${sp.name.substring(0, 2).toUpperCase()}</span>`;
                            }
                          }}
                        />
                      ) : (
                        <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                          {sp.name.substring(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div style={{ textAlign: 'center' }}>
                      {sp.tier && (
                        <span style={{ fontSize: '0.7rem', color: '#2563EB', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: '"Plus Jakarta Sans", sans-serif', display: 'block', marginBottom: '0.2rem' }}>
                          {sp.tier}
                        </span>
                      )}
                      <span style={{ fontWeight: 750, color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem', lineHeight: 1.3, display: 'block' }}>
                        {sp.name}
                      </span>
                    </div>

                    {sp.websiteUrl && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--muted, #475569)', fontWeight: 600, fontFamily: '"Plus Jakarta Sans", sans-serif', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.25rem' }}>
                        Visit website ↗
                      </span>
                    )}
                  </div>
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

        </div>
      </section>

      {/* ==========================================================================
          SECTION 08 · HOST CAMPUS
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--surface, #FFFFFF)', borderBottom: '1px solid var(--border, #E2E8F0)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.35)', 
              borderRadius: '50px', 
              padding: '0.35rem 1.1rem', 
              marginBottom: '1rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#D97706',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              <span>• 08 · HOST CAMPUS</span>
            </div>

            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              Netaji Subhas Institute of Technology, Bihta
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', maxWidth: '850px', margin: '0 auto' }}>
              ETIMS 2027 will be held in physical mode at NSIT, Amhara, Bihta, located approximately 30 km west of Patna, Bihar (established in 2007, approved by AICTE & DST Bihar, and affiliated with BEU, SBTE & AKU).
            </p>
          </div>

          {/* Two-Column Split Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'stretch' }}>
            
            {/* Left Column: Infrastructure, Accommodation, Campus Photo & Map Card Container */}
            <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div>
                
                {/* Infrastructure */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.35rem' }}>
                    Campus Infrastructure (9.2 Acres)
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Equipped with advanced laboratories, engineering workshops, digital library, air-conditioned auditorium, hostels, and sports complex.
                  </p>
                </div>

                {/* Accommodation */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.35rem' }}>
                    Accommodation Notice
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--muted, #475569)', lineHeight: 1.5, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Limited accommodation may be available upon prior request, subject to availability. Travel details and routes will be shared through the conference website.
                  </p>
                </div>

                {/* Campus Photo & Embedded Map With Coordinates */}
                <div style={{ border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', overflow: 'hidden', background: 'var(--surface, #FFFFFF)', marginBottom: '1.25rem' }}>
                  <div style={{ position: 'relative', height: '140px', background: '#0B1F3A' }}>
                    <Image src="/college-logo.png" alt="NSIT Campus" fill style={{ objectFit: 'contain', padding: '1.5rem' }} onError={(e)=>{(e.target as HTMLElement).style.display='none'}} />
                    <div style={{ position: 'absolute', bottom: '8px', left: '10px', background: 'rgba(0,0,0,0.65)', color: '#FFFFFF', padding: '0.15rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                      NSIT Campus · Bihta, Patna
                    </div>
                  </div>
                  <div style={{ padding: '0.75rem 1rem', background: 'var(--surface-alt, #F1F5F9)', borderTop: '1px solid var(--border, #E2E8F0)' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '0.15rem' }}>
                      Coordinates: 25.56° N, 84.88° E · Amhara, Bihta, Patna – 801106
                    </div>
                    <a href="https://maps.google.com/?q=Netaji+Subhas+Institute+of+Technology+Bihta+Patna" target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.78rem', color: '#2563EB', fontWeight: 600, textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MapPin size={13} />
                      <span>Open coordinates in Google Maps</span>
                    </a>
                  </div>
                </div>

              </div>

              {/* Bottom Link inside Container */}
              <div style={{ borderTop: '1px solid var(--border, #E2E8F0)', paddingTop: '1rem', marginTop: 'auto' }}>
                <Link href="/venue" style={{ color: '#2563EB', fontWeight: 700, fontSize: '0.875rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  <span>Detailed travel & transport directions</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* Right Column: Conference Venue Card */}
            <div style={{ background: 'var(--surface-alt, #F1F5F9)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '18px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div>
                <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.25rem' }}>
                  Conference Venue
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.9rem', color: 'var(--text, #0F172A)' }}>
                  
                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Address</div>
                    <div style={{ fontWeight: 600 }}>Amhara, Bihta, Patna - 801106, Bihar, India</div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Proximity</div>
                    <div style={{ fontWeight: 600 }}>~30 km from Patna Junction & Jay Prakash Narayan Airport</div>
                  </div>

                  <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '12px', padding: '1rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', marginBottom: '0.2rem' }}>Rail Connectivity</div>
                    <div style={{ fontWeight: 600 }}>Bihta Railway Station & Danapur Junction</div>
                  </div>

                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', borderTop: '1px solid var(--border, #E2E8F0)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
                <a href="https://maps.google.com/?q=Netaji+Subhas+Institute+of+Technology+Bihta+Patna" target="_blank" rel="noopener noreferrer" style={{ background: '#2563EB', color: '#FFFFFF', padding: '0.7rem 1.25rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)' }}>
                  <MapPin size={15} />
                  <span>OPEN IN GOOGLE MAPS</span>
                </a>
                <Link href="/contact" style={{ background: 'transparent', color: 'var(--navy-900, #0B1F3A)', border: '1px solid var(--border-strong, #CBD5E1)', padding: '0.7rem 1.25rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  CONTACT HELPDESK
                </Link>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ==========================================================================
          SECTION 09 · CONFERENCE SECRETARIAT
          ========================================================================== */}
      <section style={{ padding: '5rem 1rem', background: 'var(--bg, #F8FAFC)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              background: 'rgba(245, 158, 11, 0.1)', 
              border: '1px solid rgba(245, 158, 11, 0.35)', 
              borderRadius: '50px', 
              padding: '0.35rem 1.1rem', 
              marginBottom: '1rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#D97706',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}>
              <span>• 09 · SECRETARIAT</span>
            </div>

            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2.25rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem' }}>
              Contact Conference Secretariat
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.1rem', color: 'var(--muted, #475569)', maxWidth: '750px', margin: '0 auto' }}>
              For queries regarding paper submissions, registrations, sponsorships, or accommodation, please reach out to the organizing secretariat.
            </p>
          </div>

          {/* Single Compact Secretariat Card */}
          <div style={{ 
            background: 'var(--surface, #FFFFFF)', 
            border: '1px solid rgba(245, 158, 11, 0.35)', 
            borderRadius: '18px', 
            padding: '24px 28px', 
            maxWidth: '820px', 
            margin: '0 auto', 
            boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            
            {/* Convenor & Address Block */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.2rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>
                Convenor & Secretariat Desk
              </div>
              <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>
                Dr. Atif Hussain
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text, #0F172A)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600, marginBottom: '0.35rem' }}>
                Convenor, ETIMS 2027 · Department of Civil Engineering
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif', lineHeight: 1.5 }}>
                Netaji Subhas Institute of Technology, Amhara, Bihta, Patna – 801106, Bihar, India
              </p>
            </div>

            {/* Direct Contact Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border, #E2E8F0)', borderBottom: '1px solid var(--border, #E2E8F0)', padding: '1rem 0', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={18} style={{ color: '#2563EB' }} />
                <a href="mailto:etims2027@nsiterp.in" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem' }}>etims2027@nsiterp.in</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={18} style={{ color: '#2563EB' }} />
                <a href="tel:+918340258426" style={{ color: 'var(--text, #0F172A)', textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem' }}>+91 83402 58426</a>
              </div>
            </div>

            {/* Action Buttons (Fitted Inside Same Card) */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', flexWrap: 'wrap' }}>
              <a href="http://localhost:3000/delegate/signup/" style={{ background: '#D97706', color: '#FFFFFF', padding: '0.7rem 1.75rem', borderRadius: '50px', fontWeight: 700, fontSize: '0.875rem', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 15px rgba(217, 119, 6, 0.3)' }}>
                Register as Candidate
              </a>
              <Link href="/contact" style={{ background: 'var(--surface-alt, #F1F5F9)', color: 'var(--navy-900, #0B1F3A)', border: '1px solid var(--border, #E2E8F0)', padding: '0.7rem 1.75rem', borderRadius: '50px', fontWeight: 700, fontSize: '0.875rem', textDecoration: 'none', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                Send Enquiry
              </Link>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
