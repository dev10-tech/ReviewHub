import { useState, useRef, useEffect } from 'react';
import { API_BASE_URL } from '../config';

const suggestedQuestions = [
  'Is Amazon a trustworthy company?',
  'Which banks have the best reviews?',
  'How do I spot fake reviews?',
  'What makes a company verified?',
];

const AIChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'ai', text: '👋 Hi! I\'m ReviewHub AI. Ask me anything about companies, reviews, or trustworthiness!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pulse, setPulse] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    // Pulse after 3 seconds to attract attention
    const t = setTimeout(() => setPulse(true), 3000);
    return () => clearTimeout(t);
  }, []);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { from: 'user', text: msg }]);
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { from: 'ai', text: data.reply || 'Hmm, I couldn\'t get a response. Try again!' }]);
    } catch {
      setMessages(prev => [...prev, { from: 'ai', text: '⚠️ Backend not reachable. Make sure server is running!' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <>
      <style>{`
        .ai-chat-btn {
          position: fixed; bottom: 28px; right: 28px; z-index: 9000;
          width: 60px; height: 60px; border-radius: 50%;
          background: linear-gradient(135deg, #00b67a, #059669);
          border: none; cursor: pointer; box-shadow: 0 8px 32px rgba(0,182,122,0.45);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; transition: transform 0.2s, box-shadow 0.2s;
          animation: ${pulse ? 'aiPulse 2s ease infinite' : 'none'};
        }
        .ai-chat-btn:hover { transform: scale(1.1); box-shadow: 0 12px 40px rgba(0,182,122,0.5); }
        @keyframes aiPulse {
          0%, 100% { box-shadow: 0 8px 32px rgba(0,182,122,0.4); }
          50% { box-shadow: 0 8px 48px rgba(0,182,122,0.8), 0 0 0 12px rgba(0,182,122,0.1); }
        }
        .ai-chat-window {
          position: fixed; bottom: 100px; right: 28px; z-index: 9001;
          width: 360px; max-width: calc(100vw - 40px);
          background: white; border-radius: 20px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06);
          display: flex; flex-direction: column; overflow: hidden;
          animation: slideUp 0.25s ease;
        }
        @keyframes slideUp { from { opacity:0; transform:translateY(20px) scale(0.95); } to { opacity:1; transform:translateY(0) scale(1); } }
        .ai-chat-header {
          background: linear-gradient(135deg, #0f172a, #1e293b);
          padding: 16px 20px; display: flex; align-items: center; gap: 12px;
        }
        .ai-avatar { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(135deg,#00b67a,#059669); display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
        .ai-status { width:8px; height:8px; border-radius:50%; background:#00b67a; animation: blink 1.5s ease infinite; }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        .ai-messages { flex:1; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:10px; max-height:320px; }
        .ai-bubble { max-width: 85%; padding: 10px 14px; border-radius: 16px; font-size: 0.875rem; line-height: 1.5; animation: fadeIn 0.2s ease; }
        .ai-bubble.ai { background: #f0fdf4; border: 1px solid #bbf7d0; color: #064e3b; border-bottom-left-radius: 4px; align-self: flex-start; }
        .ai-bubble.user { background: linear-gradient(135deg,#00b67a,#059669); color: white; border-bottom-right-radius: 4px; align-self: flex-end; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        .ai-suggestions { display:flex; flex-wrap:wrap; gap:6px; padding: 0 16px 12px; }
        .ai-suggestion-btn { background: #f0fdf4; border: 1px solid #bbf7d0; color: #059669; border-radius: 20px; padding: 5px 12px; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
        .ai-suggestion-btn:hover { background: #00b67a; color: white; border-color: #00b67a; }
        .ai-input-row { display:flex; gap:8px; padding: 12px 16px; border-top: 1px solid #f3f4f6; background: #fafafa; }
        .ai-input { flex:1; border: 1.5px solid #e5e7eb; border-radius: 12px; padding: 9px 12px; font-size: 0.875rem; outline: none; transition: border-color 0.2s; resize: none; font-family: inherit; background: white; }
        .ai-input:focus { border-color: #00b67a; }
        .ai-send-btn { width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(135deg,#00b67a,#059669); border: none; cursor: pointer; display:flex; align-items:center; justify-content:center; color: white; font-size: 1rem; transition: transform 0.15s; flex-shrink: 0; }
        .ai-send-btn:hover { transform: scale(1.05); }
        .ai-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .ai-typing { display:flex; gap:4px; align-items: center; padding: 8px 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 16px; border-bottom-left-radius: 4px; align-self: flex-start; }
        .ai-typing span { width:6px; height:6px; border-radius:50%; background:#00b67a; animation: typingDot 1.2s ease infinite; }
        .ai-typing span:nth-child(2) { animation-delay: 0.2s; }
        .ai-typing span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes typingDot { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
        .ai-badge { position: absolute; top: -4px; right: -4px; background: #ef4444; color: white; border-radius: 50%; width: 18px; height: 18px; font-size: 0.65rem; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 2px solid white; }
      `}</style>

      {/* Floating Button */}
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <button className="ai-chat-btn" onClick={() => { setOpen(o => !o); setPulse(false); }} title="Ask ReviewHub AI">
          {open ? '✕' : '✨'}
        </button>
        {!open && messages.length === 1 && <div className="ai-badge">AI</div>}
      </div>

      {/* Chat Window */}
      {open && (
        <div className="ai-chat-window">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-avatar">✨</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem' }}>ReviewHub AI</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <div className="ai-status" />
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}>Powered by Gemini</span>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '1.2rem', lineHeight: 1 }}>×</button>
          </div>

          {/* Messages */}
          <div className="ai-messages">
            {messages.map((m, i) => (
              <div key={i} className={`ai-bubble ${m.from}`}>{m.text}</div>
            ))}
            {loading && (
              <div className="ai-typing">
                <span /><span /><span />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Suggestions (only at start) */}
          {messages.length <= 1 && (
            <div className="ai-suggestions">
              {suggestedQuestions.map((q, i) => (
                <button key={i} className="ai-suggestion-btn" onClick={() => sendMessage(q)}>{q}</button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="ai-input-row">
            <textarea
              ref={inputRef}
              className="ai-input"
              placeholder="Ask anything about companies..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
            />
            <button className="ai-send-btn" onClick={() => sendMessage()} disabled={loading || !input.trim()}>
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AIChat;
