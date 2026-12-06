import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const QUICK_PROMPTS = [
  'How do I rewrite a weak resume bullet?',
  'Give me system design interview tips',
  'How to negotiate a job offer salary?',
  'What makes a developer portfolio stand out?'
];

const CareerCopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [engineLabel, setEngineLabel] = useState('AI Coach');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am your **Smart Career Copilot**. Ask me for ATS bullet rewrites, interview prep tips, GitHub portfolio ideas, or offer negotiation scripts!'
    }
  ]);
  const location = useLocation();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (textToSend = input) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/copilot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          pageContext: location.pathname,
          history: nextMessages.slice(-5)
        })
      });
      const data = await res.json();
      if (res.ok && data.success && data.reply) {
        if (data.engine?.provider) {
          setEngineLabel(data.engine.geminiConfigured ? 'Gemini LLM' : 'NLP Coach');
        }
        setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
        return;
      }
      throw new Error('Copilot endpoint failed');
    } catch {
      const fallback = trimmed.toLowerCase().includes('resume') || trimmed.toLowerCase().includes('bullet')
        ? 'Tip: Use the Google XYZ formula — "Accomplished [X] as measured by [Y], by doing [Z]". Visit ATS Scanner (/ats-resume) to auto-rewrite any bullet!'
        : trimmed.toLowerCase().includes('salary') || trimmed.toLowerCase().includes('offer')
        ? 'Tip: Always negotiate total compensation (base + bonus + equity) after getting a written offer, anchored on market bands and project impact.'
        : 'Great question! Use Voice Mock Interview (/mock-interview) for spoken technical drills, ATS Scanner (/ats-resume) for keyword scoring, and Dashboard (/dashboard) to track applications.';
      setMessages(prev => [...prev, { role: 'assistant', text: fallback }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1200 }}>
      {isOpen && (
        <div style={{
          width: '360px',
          maxWidth: 'calc(100vw - 32px)',
          height: '490px',
          background: '#0B172B',
          border: '1px solid rgba(55, 213, 255, 0.45)',
          borderRadius: '20px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65), 0 0 30px rgba(22, 139, 255, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          marginBottom: '14px'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #168BFF 0%, #7655FF 100%)',
            padding: '14px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#fff'
          }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>🤖 AI Career Copilot</div>
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>Engine: {engineLabel}</div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                color: '#fff',
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontWeight: 700
              }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '86%',
                  background: m.role === 'user'
                    ? 'linear-gradient(135deg, #168BFF 0%, #4f46e5 100%)'
                    : 'rgba(23, 40, 63, 0.95)',
                  color: '#f8fafc',
                  border: m.role === 'user' ? 'none' : '1px solid rgba(55, 213, 255, 0.22)',
                  padding: '10px 14px',
                  borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  fontSize: '0.86rem',
                  lineHeight: '1.5',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', color: '#37D5FF', fontSize: '0.82rem', padding: '6px 10px' }}>
                ⚡ Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div style={{ padding: '6px 12px', display: 'flex', gap: '6px', overflowX: 'auto', borderTop: '1px solid rgba(82, 106, 137, 0.2)' }}>
            {QUICK_PROMPTS.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(q)}
                style={{
                  whiteSpace: 'nowrap',
                  background: 'rgba(22, 139, 255, 0.14)',
                  color: '#37D5FF',
                  border: '1px solid rgba(55, 213, 255, 0.3)',
                  borderRadius: '14px',
                  padding: '4px 10px',
                  fontSize: '0.73rem',
                  cursor: 'pointer'
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{ padding: '10px 12px', display: 'flex', gap: '8px', background: '#091324', borderTop: '1px solid rgba(82, 106, 137, 0.25)' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask career AI anything..."
              style={{ height: '40px', padding: '8px 12px', fontSize: '0.86rem' }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                background: 'linear-gradient(135deg, #168BFF 0%, #7655FF 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                padding: '0 16px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="Open AI Career Copilot"
        style={{
          background: 'linear-gradient(135deg, #168BFF 0%, #7655FF 100%)',
          color: '#fff',
          border: '1px solid rgba(55, 213, 255, 0.45)',
          borderRadius: '30px',
          padding: '12px 20px',
          fontWeight: 700,
          fontSize: '0.92rem',
          cursor: 'pointer',
          boxShadow: '0 8px 25px rgba(22, 139, 255, 0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginLeft: 'auto'
        }}
      >
        <span>{isOpen ? '✕ Close Copilot' : '🤖 AI Career Copilot'}</span>
      </button>
    </div>
  );
};

export default CareerCopilot;
