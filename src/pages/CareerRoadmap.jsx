import React, { useState, useEffect } from 'react';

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
    <div style={{ padding: '40px 5%', maxWidth: '1240px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header Banner - Royal Violet Theme */}
      <div style={{
        background: 'linear-gradient(135deg, #1b0c36 0%, #3b1464 45%, #6d28d9 85%, #8b5cf6 100%)',
        color: '#fff',
        padding: '50px 35px',
        borderRadius: '24px',
        textAlign: 'center',
        marginBottom: '40px',
        border: '1px solid rgba(139, 92, 246, 0.45)',
        boxShadow: '0 14px 40px rgba(27, 12, 54, 0.6), 0 0 30px rgba(139, 92, 246, 0.25)'
      }}>
        <div style={{
          display: 'inline-block',
          background: 'rgba(139, 92, 246, 0.2)',
          color: '#c084fc',
          padding: '6px 20px',
          borderRadius: '30px',
          fontSize: '0.85rem',
          marginBottom: '15px',
          fontWeight: 700,
          border: '1px solid rgba(196, 181, 253, 0.45)',
          boxShadow: '0 0 16px rgba(139, 92, 246, 0.3)'
        }}>
          🗺️ AI Skill Gap Analyzer & Career Pathway
        </div>
        <h1 style={{ fontSize: '2.6rem', marginBottom: '12px', fontWeight: 800 }}>
          Interactive AI Career Roadmap
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#e9d5ff', maxWidth: '750px', margin: '0 auto', lineHeight: '1.6' }}>
          Discover exactly what skills, projects, and milestones you need to transition from your current role to your dream engineering position.
        </p>
      </div>

      {/* Preset Pathways */}
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '1.3rem', color: '#ffffff', marginBottom: '18px', fontWeight: 700 }}>
          Popular Transition Tracks:
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
          {presets.map((p, i) => (
            <div
              key={i}
              onClick={() => handleSelectPreset(p)}
              className="dark-card"
              style={{
                padding: '22px',
                cursor: 'pointer',
                borderRadius: '16px'
              }}
            >
              <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{p.icon}</div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', color: '#ffffff', fontWeight: 700 }}>{p.title}</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8', lineHeight: '1.5' }}>{p.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="dark-card" style={{ marginBottom: '45px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '22px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
              Current Role or Status
            </label>
            <input
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              placeholder="e.g. Junior Frontend Developer, BCA Student"
              style={{ width: '100%', padding: '13px 16px', fontSize: '0.95rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
              Target Dream Role
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Full Stack Engineer, AI Engineer"
              style={{ width: '100%', padding: '13px 16px', fontSize: '0.95rem' }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={loading}
          className="btn"
          style={{ width: '100%', padding: '16px', fontSize: '1.05rem', fontWeight: 700 }}
        >
          {loading ? '⚡ Generating Step-by-Step AI Pathway...' : '🚀 Generate Personalized Career Roadmap'}
        </button>
      </div>

      {/* Roadmap Output */}
      {roadmapData && (
        <div className="dark-card" style={{
          border: '1px solid rgba(99, 102, 241, 0.35)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45), 0 0 25px rgba(99, 102, 241, 0.15)',
          padding: '40px'
        }}>
          {/* Overview Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            paddingBottom: '25px',
            marginBottom: '35px'
          }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                TRANSITION PATHWAY
              </span>
              <h2 style={{ fontSize: '2rem', color: '#ffffff', margin: '6px 0 8px', fontWeight: 800 }}>
                {currentRole} <span style={{ color: '#38bdf8' }}>→</span> {targetRole}
              </h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '1rem', maxWidth: '700px', lineHeight: '1.65' }}>
                {roadmapData.summary}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.4)', padding: '8px 20px', borderRadius: '25px', fontWeight: 700, fontSize: '0.9rem' }}>
                ⏱️ Est. Time: {roadmapData.estimatedTimeMonths} Months
              </div>
              <div style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.4)', padding: '8px 20px', borderRadius: '25px', fontWeight: 700, fontSize: '0.9rem' }}>
                🎯 Difficulty: {roadmapData.difficulty}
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
              <div style={{ marginBottom: '26px', background: '#0B172B', padding: '18px 22px', borderRadius: '14px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', fontWeight: 700 }}>
                  <span style={{ color: '#e9d5ff' }}>📈 Milestone Mastery Progress</span>
                  <span style={{ color: '#c084fc' }}>{doneCount} / {totalActions} completed ({pct}%)</span>
                </div>
                <div style={{ height: '8px', background: '#17283F', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, #8b5cf6 0%, #37D5FF 100%)', transition: 'width 0.3s ease' }}></div>
                </div>
              </div>
            );
          })()}

          <h3 style={{ fontSize: '1.5rem', color: '#ffffff', marginBottom: '25px', fontWeight: 700 }}>
            Milestone Progression Phases
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', marginBottom: '40px' }}>
            {(roadmapData.phases || []).map((phase, pIdx) => (
              <div
                key={pIdx}
                style={{
                  background: '#09101f',
                  borderLeft: '5px solid #4f46e5',
                  borderRadius: '14px',
                  padding: '28px',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderLeftWidth: '5px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '1.3rem', color: '#ffffff', fontWeight: 700 }}>
                    {phase.phase}
                  </h4>
                  <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '5px 14px', borderRadius: '15px', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(56, 189, 248, 0.3)' }}>
                    📅 {phase.duration}
                  </span>
                </div>

                {/* Skills to Master */}
                <div style={{ marginBottom: '18px' }}>
                  <strong style={{ fontSize: '0.88rem', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
                    Core Skills to Master:
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {phase.skillsToMaster.map((sk, sIdx) => (
                      <span key={sIdx} style={{ background: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.35)', padding: '5px 14px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 600 }}>
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Items Checklist */}
                <div style={{ marginBottom: '18px' }}>
                  <strong style={{ fontSize: '0.88rem', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
                    Action Items & Deliverables (Click to check off):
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
                            gap: '12px',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            color: isDone ? '#64748b' : '#e2e8f0',
                            textDecoration: isDone ? 'line-through' : 'none',
                            transition: 'color 0.2s ease'
                          }}
                        >
                          <span style={{ fontSize: '1.2rem' }}>{isDone ? '✅' : '⬜'}</span>
                          <span>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recommended Project */}
                {phase.recommendedProject && (
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px 20px', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase' }}>
                      🏆 Recommended Capstone Project:
                    </span>
                    <p style={{ margin: '5px 0 0 0', fontSize: '0.95rem', color: '#f8fafc', fontWeight: 600 }}>
                      {phase.recommendedProject}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Certifications & Free Resources */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
            <div style={{ background: '#09101f', padding: '28px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <h4 style={{ margin: '0 0 14px 0', color: '#ffffff', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <span>📜</span> Target Industry Certifications
              </h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#94a3b8', fontSize: '0.92rem', lineHeight: '1.75' }}>
                {(roadmapData.certifications || []).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: '#09101f', padding: '28px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <h4 style={{ margin: '0 0 14px 0', color: '#ffffff', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <span>📚</span> Curated Free Study Materials
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(roadmapData.freeResources || []).map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      textDecoration: 'none',
                      color: '#38bdf8',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span>{r.title} ({r.type})</span>
                    <span>↗</span>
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
