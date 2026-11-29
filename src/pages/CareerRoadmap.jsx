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
  const [roadmapData, setRoadmapData] = useState(null);
  const [completedItems, setCompletedItems] = useState({});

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
        return;
      }
      throw new Error(data.message || 'Server error');
    } catch (err) {
      console.warn('Roadmap fallback engaged:', err.message);
      // Instant fallback generation
      setRoadmapData(FALLBACK_ROADMAP(curr, targ));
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
    setCompletedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)',
        color: '#fff',
        padding: '45px 30px',
        borderRadius: '20px',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 10px 25px rgba(67, 56, 202, 0.25)'
      }}>
        <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', padding: '5px 15px', borderRadius: '30px', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 600 }}>
          🗺️ AI Skill Gap Analyzer & Career Pathway
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Interactive AI Career Roadmap</h1>
        <p style={{ fontSize: '1.1rem', color: '#c7d2fe', maxWidth: '750px', margin: '0 auto' }}>
          Discover exactly what skills, projects, and milestones you need to transition from your current role to your dream engineering position.
        </p>
      </div>

      {/* Preset Pathways */}
      <div style={{ marginBottom: '35px' }}>
        <h3 style={{ fontSize: '1.25rem', color: '#1e293b', marginBottom: '15px' }}>
          Popular Transition Tracks:
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '15px' }}>
          {presets.map((p, i) => (
            <div
              key={i}
              onClick={() => handleSelectPreset(p)}
              style={{
                background: '#fff',
                padding: '18px 20px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{p.icon}</div>
              <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem', color: '#1e293b' }}>{p.title}</h4>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', lineHeight: '1.4' }}>{p.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '30px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        marginBottom: '40px'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              Current Role or Status
            </label>
            <input
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              placeholder="e.g. Junior Frontend Developer, BCA Student"
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
              Target Dream Role
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Full Stack Engineer, AI Engineer"
              style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem' }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={loading}
          className="btn"
          style={{ width: '100%', padding: '14px', fontSize: '1.05rem', fontWeight: 600, background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)' }}
        >
          {loading ? '⚡ Generating Step-by-Step AI Pathway...' : '🚀 Generate Personalized Career Roadmap'}
        </button>
      </div>

      {/* Roadmap Output */}
      {roadmapData && (
        <div style={{
          background: '#fff',
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 6px 30px rgba(0,0,0,0.06)',
          border: '1px solid #e2e8f0'
        }}>
          {/* Overview Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
            borderBottom: '2px solid #f1f5f9',
            paddingBottom: '25px',
            marginBottom: '35px'
          }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                TRANSITION PATHWAY
              </span>
              <h2 style={{ fontSize: '1.8rem', color: '#1e293b', margin: '6px 0 8px' }}>
                {currentRole} <span style={{ color: '#4f46e5' }}>→</span> {targetRole}
              </h2>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem', maxWidth: '700px', lineHeight: '1.6' }}>
                {roadmapData.summary}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div style={{ background: '#e0e7ff', color: '#3730a3', padding: '8px 18px', borderRadius: '20px', fontWeight: 700, fontSize: '0.9rem' }}>
                ⏱️ Est. Time: {roadmapData.estimatedTimeMonths} Months
              </div>
              <div style={{ background: '#fef3c7', color: '#92400e', padding: '8px 18px', borderRadius: '20px', fontWeight: 700, fontSize: '0.9rem' }}>
                🎯 Difficulty: {roadmapData.difficulty}
              </div>
            </div>
          </div>

          {/* Phased Pathway Timeline */}
          <h3 style={{ fontSize: '1.4rem', color: '#1e293b', marginBottom: '25px' }}>
            Milestone Progression Phases
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', position: 'relative', marginBottom: '40px' }}>
            {(roadmapData.phases || []).map((phase, pIdx) => (
              <div
                key={pIdx}
                style={{
                  background: '#f8fafc',
                  borderLeft: '5px solid #4f46e5',
                  borderRadius: '14px',
                  padding: '28px',
                  border: '1px solid #e2e8f0',
                  borderLeftWidth: '5px',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '1.25rem', color: '#1e293b' }}>
                    {phase.phase}
                  </h4>
                  <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '4px 12px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 700 }}>
                    📅 {phase.duration}
                  </span>
                </div>

                {/* Skills to Master */}
                <div style={{ marginBottom: '16px' }}>
                  <strong style={{ fontSize: '0.88rem', color: '#475569', display: 'block', marginBottom: '8px' }}>
                    Core Skills to Master:
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {phase.skillsToMaster.map((sk, sIdx) => (
                      <span key={sIdx} style={{ background: '#ede9fe', color: '#5b21b6', padding: '4px 12px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 600 }}>
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Items Checklist */}
                <div style={{ marginBottom: '16px' }}>
                  <strong style={{ fontSize: '0.88rem', color: '#475569', display: 'block', marginBottom: '8px' }}>
                    Action Items & Deliverables (Click to check off):
                  </strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
                            fontSize: '0.92rem',
                            color: isDone ? '#94a3b8' : '#334155',
                            textDecoration: isDone ? 'line-through' : 'none'
                          }}
                        >
                          <span style={{ fontSize: '1.1rem' }}>{isDone ? '✅' : '⬜'}</span>
                          <span>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recommended Project */}
                {phase.recommendedProject && (
                  <div style={{ background: '#fff', padding: '14px 18px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase' }}>
                      🏆 Recommended Capstone Project:
                    </span>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.92rem', color: '#1e293b', fontWeight: 600 }}>
                      {phase.recommendedProject}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Certifications & Free Resources */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>
            <div style={{ background: '#f8fafc', padding: '25px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📜</span> Target Industry Certifications
              </h4>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', fontSize: '0.9rem', lineHeight: '1.7' }}>
                {(roadmapData.certifications || []).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: '#f8fafc', padding: '25px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📚</span> Curated Free Study Materials
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(roadmapData.freeResources || []).map((r, i) => (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: '#fff',
                      padding: '10px 14px',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      textDecoration: 'none',
                      color: '#4f46e5',
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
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
