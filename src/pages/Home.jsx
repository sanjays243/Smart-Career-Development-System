import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Play,
  FileSearch,
  Mic,
  Volume2,
  Map,
  Send,
  Briefcase,
  FileText,
  BarChart3,
  Layers
} from 'lucide-react';

const SUITE_FEATURES = [
  {
    to: '/ats-resume',
    badge: 'Semantic ATS Scanner',
    Icon: FileSearch,
    title: 'ATS Resume Analyzer',
    desc: 'Evaluate your resume against applicant tracking systems with multi-pillar scoring: keyword density, STAR impact metrics, and readability.',
    cta: 'Open ATS Scanner'
  },
  {
    to: '/mock-interview',
    badge: 'Voice Assessment',
    Icon: Mic,
    title: 'Mock Technical Interview',
    desc: 'Practice real engineering rounds with live speech-to-text dictation, spoken question prompts, filler-word tracking, and follow-up probes.',
    cta: 'Start Interview Practice'
  },
  {
    to: '/self-intro',
    badge: '60-Second Opener',
    Icon: Volume2,
    title: 'Elevator Pitch Builder',
    desc: 'Craft a structured self-introduction for interviews, networking, and career fairs with instant browser audio playback.',
    cta: 'Create Audio Pitch'
  },
  {
    to: '/career-roadmap',
    badge: 'Career Pathway',
    Icon: Map,
    title: 'Career Transition Roadmap',
    desc: 'Map out phased skills, deliverables, certifications, and capstone projects required to reach your target engineering role.',
    cta: 'Explore Roadmaps'
  },
  {
    to: '/ai-outreach',
    badge: 'Recruiter Suite',
    Icon: Send,
    title: 'Cover Letter & Cold Outreach',
    desc: 'Generate tailored cold emails, concise LinkedIn connection notes, and formal cover letters backed by your project metrics.',
    cta: 'Draft Outreach'
  },
  {
    to: '/portfolio',
    badge: 'GitHub Integration',
    Icon: Briefcase,
    title: 'Developer Portfolio Builder',
    desc: 'Auto-import repositories from GitHub, publish a shareable developer profile URL, and receive inquiries via your Recruiter Inbox.',
    cta: 'Build Portfolio'
  },
  {
    to: '/resume-builder',
    badge: 'ATS Print Ready',
    Icon: FileText,
    title: 'Live Resume Builder',
    desc: 'Edit credentials in real time, save multiple versions to your profile library, and export clean, print-ready PDF resumes.',
    cta: 'Open Resume Editor'
  },
  {
    to: '/dashboard',
    badge: 'Command Center',
    Icon: BarChart3,
    title: 'Analytics & Job Tracker',
    desc: 'Track applications across hiring stages, monitor ATS and mock interview score history, and view overall career readiness.',
    cta: 'Open Dashboard'
  }
];

const Home = () => {
  return (
    <div className="home-page" style={{ color: '#F8FAFC' }}>
      {/* Hero Section */}
      <section style={{
        padding: '72px 8% 80px',
        background: 'radial-gradient(circle 750px at 85% 35%, rgba(37, 99, 235, 0.16) 0%, transparent 68%), linear-gradient(180deg, #112038 0%, #0B172B 100%)',
        marginBottom: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '40px',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '1px solid rgba(148, 163, 184, 0.16)'
      }}>
        <div style={{ flex: '1 1 520px', maxWidth: '660px', zIndex: 1 }}>
          <div className="pro-badge">
            <Sparkles size={15} />
            <span>Career Development Platform</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(2.6rem, 4.8vw, 4rem)',
            color: '#F8FAFC',
            lineHeight: '1.14',
            fontWeight: 800,
            marginBottom: '20px',
            letterSpacing: '-0.5px'
          }}>
            Accelerate Your Tech Career With <span className="neon-gradient-text">Precision</span>
          </h1>

          <p style={{
            fontSize: 'clamp(1.02rem, 1.6vw, 1.18rem)',
            color: '#CBD5E1',
            lineHeight: '1.68',
            marginBottom: '34px',
            maxWidth: '600px'
          }}>
            From semantic ATS resume optimization and voice mock interviews to structured career roadmaps and GitHub-synced portfolios — everything you need to land high-growth engineering roles.
          </p>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Link to="/ats-resume" className="btn" style={{ padding: '14px 30px', fontSize: '1rem' }}>
              <span>Get Started Free</span>
              <ArrowRight size={17} />
            </Link>

            <a
              href="#features-suite"
              className="btn btn-secondary"
              style={{ padding: '14px 26px', fontSize: '0.98rem' }}
            >
              <Play size={15} />
              <span>Explore Platform</span>
            </a>
          </div>
        </div>

        {/* Hero Showcase Visual */}
        <div style={{
          flex: '1 1 460px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1,
          position: 'relative'
        }}>
          <img
            src="/carrer.png"
            alt="Smart Career Development Platform Overview"
            style={{
              maxWidth: '100%',
              width: '580px',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: '14px',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              boxShadow: '0 20px 48px rgba(5, 11, 24, 0.65)'
            }}
          />
        </div>
      </section>

      {/* About Section */}
      <section style={{ maxWidth: '1240px', margin: '0 auto 70px', padding: '0 24px' }}>
        <div className="dark-card" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '40px',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: '1 1 560px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#38BDF8',
              fontWeight: 700,
              letterSpacing: '0.8px',
              textTransform: 'uppercase',
              fontSize: '0.82rem'
            }}>
              <Layers size={14} />
              About Platform
            </span>
            <h2 style={{ fontSize: '2.1rem', color: '#F8FAFC', margin: '10px 0 16px', fontWeight: 800 }}>
              Smart Career Development System
            </h2>
            <p style={{ fontSize: '1.03rem', color: '#CBD5E1', lineHeight: '1.75' }}>
              Smart Career Coach unifies the full job-search workflow into one clean workspace. Built for developers, students, and engineers, the platform connects ATS resume scoring, STAR bullet optimization, voice-enabled mock interviews, GitHub developer portfolios, transition roadmaps, and job application tracking.
            </p>
          </div>
          <div style={{ flex: '1 1 300px', textAlign: 'center' }}>
            <img
              src="/about-image.jpg"
              alt="Smart Career Coach Workspace"
              style={{
                maxWidth: '100%',
                borderRadius: '14px',
                border: '1px solid rgba(148, 163, 184, 0.22)',
                boxShadow: '0 12px 30px rgba(5, 11, 24, 0.5)'
              }}
            />
          </div>
        </div>
      </section>

      {/* Feature Cards Grid - Unified 4-Color System */}
      <section id="features-suite" style={{ maxWidth: '1240px', margin: '0 auto 70px', padding: '0 24px', scrollMarginTop: '100px' }}>
        <div style={{ textAlign: 'center', marginBottom: '42px' }}>
          <span style={{ color: '#38BDF8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.82rem' }}>
            Platform Suite
          </span>
          <h2 style={{ fontSize: '2.25rem', color: '#F8FAFC', marginTop: '8px', fontWeight: 800 }}>
            Everything You Need to Land Top Tech Roles
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '24px' }}>
          {SUITE_FEATURES.map(({ to, badge, Icon, title, desc, cta }) => (
            <div
              key={to}
              className="dark-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderTop: '3px solid #2563EB',
                padding: '28px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: 'rgba(37, 99, 235, 0.16)',
                    border: '1px solid rgba(56, 189, 248, 0.28)',
                    color: '#38BDF8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Icon size={20} />
                  </div>
                  <span style={{
                    background: 'rgba(37, 99, 235, 0.14)',
                    color: '#38BDF8',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    padding: '4px 12px',
                    borderRadius: '16px',
                    fontSize: '0.78rem',
                    fontWeight: 600
                  }}>
                    {badge}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.35rem', margin: '0 0 10px', color: '#F8FAFC', fontWeight: 700 }}>{title}</h3>
                <p style={{ color: '#94A3B8', lineHeight: '1.65', marginBottom: '22px', fontSize: '0.95rem' }}>
                  {desc}
                </p>
              </div>
              <Link to={to} className="btn" style={{ width: '100%' }}>
                <span>{cta}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
