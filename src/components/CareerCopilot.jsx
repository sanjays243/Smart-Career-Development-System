import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';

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
  const [engineLabel, setEngineLabel] = useState('Career Assistant');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello. I am your Career Assistant. Ask for ATS bullet rewrites, interview prep tips, GitHub portfolio ideas, or offer negotiation advice.'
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
          setEngineLabel(data.engine.geminiConfigured ? 'Gemini LLM' : 'NLP Assistant');
        }
        setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
        return;
      }
      throw new Error('Copilot endpoint failed');
    } catch {
      const fallback = trimmed.toLowerCase().includes('resume') || trimmed.toLowerCase().includes('bullet')
        ? 'Use the Google XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]". Visit ATS Scanner (/ats-resume) to rewrite bullets directly.'
        : trimmed.toLowerCase().includes('salary') || trimmed.toLowerCase().includes('offer')
        ? 'Always negotiate total compensation (base + bonus + equity) after receiving a written offer, anchored on market bands and measurable impact.'
        : 'Use Mock Interview (/mock-interview) for spoken practice, ATS Scanner (/ats-resume) for keyword scoring, and Dashboard (/dashboard) to track applications.';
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
          height: '485px',
          background: '#0B172B',
          border: '1px solid rgba(148, 163, 184, 0.28)',
          borderRadius: '16px',
          boxShadow: '0 20px 48px rgba(5, 11, 24, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          marginBottom: '12px'
        }}>
          <div style={{
            background: '#132238',
            borderBottom: '1px solid rgba(148, 163, 184, 0.18)',
            padding: '14px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#F8FAFC'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(37, 99, 235, 0.2)',
                color: '#38BDF8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Career Assistant</div>
                <div style={{ fontSize: '0.72rem', color: '#94A3B8' }}>{engineLabel}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(148, 163, 184, 0.14)',
                border: 'none',
                color: '#CBD5E1',
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={15} />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '86%',
                  background: m.role === 'user' ? '#2563EB' : '#132238',
                  color: '#F8FAFC',
                  border: m.role === 'user' ? 'none' : '1px solid rgba(148, 163, 184, 0.2)',
                  padding: '10px 14px',
                  borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  fontSize: '0.86rem',
                  lineHeight: '1.5',
                  whiteSpace: 'pre-wrap'
                }}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', color: '#38BDF8', fontSize: '0.82rem', padding: '6px 10px' }}>
                Generating response...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: '8px 12px', display: 'flex', gap: '6px', overflowX: 'auto', borderTop: '1px solid rgba(148, 163, 184, 0.14)' }}>
            {QUICK_PROMPTS.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(q)}
                style={{
                  whiteSpace: 'nowrap',
                  background: 'rgba(37, 99, 235, 0.14)',
                  color: '#38BDF8',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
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

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{ padding: '10px 12px', display: 'flex', gap: '8px', background: '#0F1D32', borderTop: '1px solid rgba(148, 163, 184, 0.16)' }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a career question..."
              style={{ height: '40px', padding: '8px 12px', fontSize: '0.86rem' }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={{
                background: '#2563EB',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '0 14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        title="Open Career Assistant"
        className="btn"
        style={{
          borderRadius: '12px',
          padding: '11px 18px',
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        {isOpen ? <X size={17} /> : <MessageSquare size={17} />}
        <span>{isOpen ? 'Close Assistant' : 'Career Assistant'}</span>
      </button>
    </div>
  );
};

export default CareerCopilot;
