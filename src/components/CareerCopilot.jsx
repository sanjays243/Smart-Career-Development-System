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
          background: '#111214',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: '16px',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          marginBottom: '12px'
        }}>
          <div style={{
            background: '#18191D',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '14px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#FAFAFA'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.15)',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles size={16} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Career Assistant</div>
                <div style={{ fontSize: '0.72rem', color: '#A1A1AA' }}>{engineLabel}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: '#D4D4D8',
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
                  background: m.role === 'user' ? '#059669' : '#18191D',
                  color: '#FAFAFA',
                  border: m.role === 'user' ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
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
              <div style={{ alignSelf: 'flex-start', color: '#10B981', fontSize: '0.82rem', padding: '6px 10px' }}>
                Generating response...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding: '8px 12px', display: 'flex', gap: '6px', overflowX: 'auto', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            {QUICK_PROMPTS.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(q)}
                style={{
                  whiteSpace: 'nowrap',
                  background: 'rgba(16, 185, 129, 0.12)',
                  color: '#10B981',
                  border: '1px solid rgba(16, 185, 129, 0.28)',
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
            style={{ padding: '10px 12px', display: 'flex', gap: '8px', background: '#141518', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}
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
                background: '#059669',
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
