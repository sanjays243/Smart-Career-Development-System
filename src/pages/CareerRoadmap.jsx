import React, { useState, useEffect } from 'react';
import {
  Map,
  Zap,
  Bot,
  Cloud,
  GraduationCap,
  Clock,
  Target,
  TrendingUp,
  Calendar,
  CheckSquare,
  Square,
  Award,
  BookOpen,
  ExternalLink,
  ArrowRight
} from 'lucide-react';

const DEFAULT_PRESETS = [
  {
    title: 'Frontend to Senior Full-Stack Engineer',
    current: 'Frontend Developer',
    target: 'Senior Full Stack Engineer',
    icon: '⚡',
    description: 'Bridge backend architecture, database indexing, microservices, and system scaling.'
  },
  {
    title: 'Web Developer to AI / Machine Learning Engineer',
    current: 'Full Stack Developer',
    target: 'AI / Machine Learning Engineer',
    icon: '🤖',
    description: 'Master Python, PyTorch, LLM fine-tuning, embeddings, vector databases, and MLOps.'
  },
  {
    title: 'Software Developer to Cloud & DevOps Architect',
    current: 'Software Developer',
    target: 'Cloud & DevOps Architect',
    icon: '☁️',
    description: 'Transition into Docker, Kubernetes, Terraform IaC, AWS/GCP, and CI/CD automation.'
  },
  {
    title: 'College Graduate to Associate Software Engineer',
    current: 'Computer Science Student',
    target: 'Associate Software Engineer',
    icon: '🎓',
    description: 'Master Data Structures & Algorithms, Git, clean architecture, and standard interview tracks.'
  }
];

const FALLBACK_ROADMAP = (currentRole, targetRole) => ({
  estimatedTimeMonths: 6,
  difficulty: "Moderate - High Impact",
  summary: `Structured step-by-step career path transitioning from ${currentRole} to ${targetRole}, focusing on high-demand industry competencies and capstone projects.`,
  phases: [
    {
      phase: "Phase 1: Core Foundations & Skill Bridging",
      duration: "Weeks 1 to 4",
      skillsToMaster: ["System Architecture", "Modern API Design", "Database Modeling"],
      actionItems: [
        "Refactor existing codebases into clean modular architectures",
        "Deep dive into state management, concurrency, and async pipelines",
        "Set up automated unit and integration tests"
      ],
      recommendedProject: "Build an end-to-end microservice or interactive dashboard with authentication."
    },
    {
      phase: "Phase 2: Scalability, Cloud & Production Tooling",
      duration: "Weeks 5 to 12",
      skillsToMaster: ["Docker & Containers", "CI/CD Automation", "Caching (Redis)", "Cloud Services (AWS/GCP)"],
      actionItems: [
        "Containerize full-stack services and write docker-compose configurations",
        "Implement caching layers to reduce database load by 60%",
        "Configure GitHub Actions for automated build, test, and linting"
      ],
      recommendedProject: "Build an event-driven system with message queues and cloud storage."
    },
    {
      phase: "Phase 3: Capstone System & Interview Mastery",
      duration: "Weeks 13 to 20",
      skillsToMaster: ["System Design & High Availability", "Security Best Practices", "Technical Leadership"],
      actionItems: [
        "Study high-level system design patterns (Load balancers, CDN, Rate limiters)",
        "Perform live mock interviews weekly",
        "Polish portfolio with live deployed demos and measurable outcomes"
      ],
      recommendedProject: "Deploy a production-ready enterprise app on custom domain with monitoring & SSL."
    }
  ],
  certifications: [
    "AWS Certified Solutions Architect / Cloud Practitioner",
    "Meta Professional Developer Certificate",
    "Docker & Kubernetes Certified Associate"
  ],
  freeResources: [
    { title: "Roadmap.sh - Developer Roadmaps", type: "Interactive Guide", url: "https://roadmap.sh" },
    { title: "System Design Primer (GitHub)", type: "Open Source Study", url: "https://github.com/donnemartin/system-design-primer" },
    { title: "MDN Web Docs & Node.js Guides", type: "Documentation", url: "https://developer.mozilla.org" }
  ]
});

const CareerRoadmap = () => {
  const [currentRole, setCurrentRole] = useState('Frontend Developer');
  const [targetRole, setTargetRole] = useState('Senior Full Stack Engineer');
  const [presets, setPresets] = useState(DEFAULT_PRESETS);
  const [loading, setLoading] = useState(false);
  const [roadmapData, setRoadmapData] = useState(() => {
    try {
      const saved = localStorage.getItem('sc_roadmap_last');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [completedItems, setCompletedItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sc_roadmap_checks') || '{}');
    } catch { return {}; }
  });

  useEffect(() => {
    fetch('/api/roadmap/presets')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.presets && data.presets.length > 0) {
          setPresets(data.presets);
        }
      })
      .catch(() => {});
  }, []);

  const handleGenerate = async (curr = currentRole, targ = targetRole) => {
    if (!curr.trim() || !targ.trim()) return;

    setLoading(true);
    setRoadmapData(null);

    try {
      const res = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentRole: curr, targetRole: targ })
      });

      const data = await res.json();
      if (res.ok && data.success && data.roadmap) {
        setRoadmapData(data.roadmap);
        localStorage.setItem('sc_roadmap_last', JSON.stringify(data.roadmap));
        return;
      }
      throw new Error(data.message || 'Server error');
    } catch (err) {
      console.warn('Roadmap fallback engaged:', err.message);
      // Instant fallback generation
      const fb = FALLBACK_ROADMAP(curr, targ);
      setRoadmapData(fb);
      localStorage.setItem('sc_roadmap_last', JSON.stringify(fb));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (p) => {
    setCurrentRole(p.current);
    setTargetRole(p.target);
    handleGenerate(p.current, p.target);
  };

  const toggleCheck = (id) => {
    setCompletedItems(prev => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem('sc_roadmap_checks', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1240px', margin: '0 auto', color: '#F8FAFC' }}>
      {/* Unified Professional Header */}
      <div className="pro-banner">
        <div className="pro-badge">
          <Map size={15} />
          <span>Skill Gap Analyzer & Career Pathway</span>
        </div>
        <h1 style={{ fontSize: '2.45rem', marginBottom: '12px', fontWeight: 800 }}>
          Career Transition Roadmap
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '720px', margin: '0 auto', lineHeight: '1.65' }}>
          Discover exactly what skills, projects, and milestones you need to transition from your current role to your target engineering position.
        </p>
      </div>

      {/* Preset Pathways */}
      <div style={{ marginBottom: '36px' }}>
        <h3 style={{ fontSize: '1.25rem', color: '#F8FAFC', marginBottom: '16px', fontWeight: 700 }}>
          Popular Transition Tracks
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
          {presets.map((p, i) => {
            const IconComp = i === 0 ? Zap : i === 1 ? Bot : i === 2 ? Cloud : GraduationCap;
            return (
              <div
                key={i}
                onClick={() => handleSelectPreset(p)}
                className="dark-card"
                style={{
                  padding: '22px',
                  cursor: 'pointer',
                  borderTop: '3px solid #2563EB'
                }}
              >
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(37, 99, 235, 0.16)',
                  color: '#38BDF8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '12px'
                }}>
                  <IconComp size={19} />
                </div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '1.02rem', color: '#F8FAFC', fontWeight: 700 }}>{p.title}</h4>
                <p style={{ margin: 0, fontSize: '0.86rem', color: '#94A3B8', lineHeight: '1.5' }}>{p.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Input Form */}
      <div className="dark-card" style={{ marginBottom: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '22px' }}>
          <div>
            <label>Current Role or Status</label>
            <input
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              placeholder="e.g. Junior Frontend Developer, BCA Student"
            />
          </div>

          <div>
            <label>Target Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Full Stack Engineer, AI Engineer"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={loading}
          className="btn"
          style={{ width: '100%', padding: '15px', fontSize: '1.02rem' }}
        >
          <span>{loading ? 'Generating Career Pathway...' : 'Generate Personalized Career Roadmap'}</span>
          <ArrowRight size={17} />
        </button>
      </div>

      {/* Roadmap Output */}
      {roadmapData && (
        <div className="dark-card" style={{ borderTop: '3px solid #2563EB', padding: '36px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
            paddingBottom: '24px',
            marginBottom: '28px'
          }}>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38BDF8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Transition Pathway
              </span>
              <h2 style={{ fontSize: '1.9rem', color: '#F8FAFC', margin: '6px 0 8px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span>{currentRole}</span>
                <ArrowRight size={22} color="#38BDF8" />
                <span>{targetRole}</span>
              </h2>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.98rem', maxWidth: '700px', lineHeight: '1.65' }}>
                {roadmapData.summary}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ background: 'rgba(37, 99, 235, 0.18)', color: '#38BDF8', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '8px 16px', borderRadius: '10px', fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={15} /> Est. Time: {roadmapData.estimatedTimeMonths} Months
              </div>
              <div style={{ background: '#0B172B', color: '#CBD5E1', border: '1px solid rgba(148, 163, 184, 0.25)', padding: '8px 16px', borderRadius: '10px', fontWeight: 600, fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Target size={15} color="#38BDF8" /> {roadmapData.difficulty}
              </div>
            </div>
          </div>

          {/* Phased Pathway Timeline */}
          {(() => {
            const totalActions = (roadmapData.phases || []).reduce((acc, ph) => acc + (ph.actionItems?.length || 0), 0);
            const doneCount = (roadmapData.phases || []).reduce((acc, ph, pIdx) => (
              acc + (ph.actionItems || []).filter((_, aIdx) => completedItems[`p${pIdx}-a${aIdx}`]).length
            ), 0);
            const pct = totalActions > 0 ? Math.round((doneCount / totalActions) * 100) : 0;
            return (
              <div style={{ marginBottom: '26px', background: '#0B172B', padding: '18px 22px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 700, alignItems: 'center' }}>
                  <span style={{ color: '#F8FAFC', display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                    <TrendingUp size={16} color="#38BDF8" /> Milestone Mastery Progress
                  </span>
                  <span style={{ color: '#38BDF8' }}>{doneCount} / {totalActions} completed ({pct}%)</span>
                </div>
                <div style={{ height: '8px', background: '#132238', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #2563EB 0%, #38BDF8 100%)', transition: 'width 0.3s ease' }}></div>
                </div>
              </div>
            );
          })()}

          <h3 style={{ fontSize: '1.38rem', color: '#F8FAFC', marginBottom: '22px', fontWeight: 700 }}>
            Milestone Progression Phases
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', marginBottom: '36px' }}>
            {(roadmapData.phases || []).map((phase, pIdx) => (
              <div
                key={pIdx}
                style={{
                  background: '#0B172B',
                  borderLeft: '4px solid #2563EB',
                  borderRadius: '12px',
                  padding: '26px',
                  border: '1px solid rgba(148, 163, 184, 0.16)',
                  borderLeftWidth: '4px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '1.22rem', color: '#F8FAFC', fontWeight: 700 }}>
                    {phase.phase}
                  </h4>
                  <span style={{ background: 'rgba(37, 99, 235, 0.16)', color: '#38BDF8', padding: '5px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(56, 189, 248, 0.25)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} /> {phase.duration}
                  </span>
                </div>

                {/* Skills to Master */}
                <div style={{ marginBottom: '18px' }}>
                  <strong style={{ fontSize: '0.86rem', color: '#94A3B8', display: 'block', marginBottom: '8px' }}>
                    Core Skills to Master
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {phase.skillsToMaster.map((sk, sIdx) => (
                      <span key={sIdx} style={{ background: '#132238', color: '#CBD5E1', border: '1px solid rgba(148, 163, 184, 0.22)', padding: '5px 12px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 600 }}>
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Items Checklist */}
                <div style={{ marginBottom: '18px' }}>
                  <strong style={{ fontSize: '0.86rem', color: '#94A3B8', display: 'block', marginBottom: '8px' }}>
                    Deliverables (Click to mark complete)
                  </strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {phase.actionItems.map((item, aIdx) => {
                      const checkId = `p${pIdx}-a${aIdx}`;
                      const isDone = !!completedItems[checkId];
                      return (
                        <div
                          key={aIdx}
                          onClick={() => toggleCheck(checkId)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            cursor: 'pointer',
                            fontSize: '0.94rem',
                            color: isDone ? '#64748B' : '#E2E8F0',
                            textDecoration: isDone ? 'line-through' : 'none',
                            transition: 'color 0.2s ease'
                          }}
                        >
                          {isDone ? <CheckSquare size={18} color="#38BDF8" /> : <Square size={18} color="#94A3B8" />}
                          <span>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recommended Project */}
                {phase.recommendedProject && (
                  <div style={{ background: '#132238', padding: '15px 18px', borderRadius: '10px', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38BDF8', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Award size={14} /> Recommended Capstone Project
                    </span>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.94rem', color: '#F8FAFC', fontWeight: 600 }}>
                      {phase.recommendedProject}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Certifications & Free Resources */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            <div style={{ background: '#0B172B', padding: '24px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
              <h4 style={{ margin: '0 0 14px 0', color: '#F8FAFC', fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <Award size={18} color="#38BDF8" />
                <span>Target Industry Certifications</span>
              </h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#CBD5E1', fontSize: '0.92rem', lineHeight: '1.75', listStyleType: 'disc' }}>
                {(roadmapData.certifications || []).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: '#0B172B', padding: '24px', borderRadius: '12px', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
              <h4 style={{ margin: '0 0 14px 0', color: '#F8FAFC', fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <BookOpen size={18} color="#38BDF8" />
                <span>Curated Free Study Materials</span>
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(roadmapData.freeResources || []).map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: '#132238',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid rgba(148, 163, 184, 0.18)',
                      textDecoration: 'none',
                      color: '#38BDF8',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <span>{r.title} ({r.type})</span>
                    <ExternalLink size={15} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerRoadmap;
