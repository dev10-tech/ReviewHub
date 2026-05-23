import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const WriteReview = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [toast, setToast] = useState({ msg: '', type: '' });
  const [form, setForm] = useState({
    company: searchParams.get('company') || '',
    title: '', body: '', name: '', email: '',
  });
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  // Prefill name from logged-in user
  useEffect(() => {
    const savedUser = localStorage.getItem('reviewhub_user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setForm(f => ({
        ...f,
        name: f.name || user.name || '',
        email: f.email || user.email || '',
      }));
    }
  }, []);

  const getAISuggestion = async () => {
    if (!form.company || !rating) {
      showToast('⚠️ Select a company name and star rating first', 'warn');
      return;
    }
    setAiLoading(true);
    setAiSuggestion('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/review-assist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: form.company, rating, partialText: form.body }),
      });
      const data = await res.json();
      if (data.suggestion) setAiSuggestion(data.suggestion);
      else if (data.reason === 'no_key') setAiSuggestion('🔑 Add GEMINI_API_KEY to backend .env to enable AI suggestions.');
      else setAiSuggestion('Could not generate suggestion right now.');
    } catch {
      setAiSuggestion('⚠️ AI service not reachable.');
    } finally {
      setAiLoading(false);
    }
  };

  const useAISuggestion = () => {
    setForm(f => ({ ...f, body: f.body ? f.body + ' ' + aiSuggestion : aiSuggestion }));
    setAiSuggestion('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) { showToast('⚠️ Please select a star rating', 'warn'); return; }
    try {
      const res = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, rating }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        showToast('✅ Review submitted! Thank you.', 'success');
        setTimeout(() => navigate('/'), 2500);
      } else {
        showToast('❌ ' + (data.error || 'Failed to submit. Try again.'), 'error');
      }
    } catch {
      showToast('⚠️ Cannot connect to server.', 'error');
    }
  };

  const ratingLabels = ['', 'Terrible 😡', 'Bad 😕', 'Okay 😐', 'Good 😊', 'Excellent 🤩'];
  const ratingColors = ['', '#ef4444', '#f97316', '#facc15', '#84cc16', '#00b67a'];

  if (submitted) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px', animation: 'bounce 0.6s ease' }}>🎉</div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#111827' }}>Review Submitted!</h2>
        <p style={{ color: '#6b7280', marginTop: '8px' }}>Thank you for helping the community make better decisions.</p>
        <p style={{ color: '#9ca3af', fontSize: '0.82rem', marginTop: '12px' }}>Redirecting to home...</p>
        <style>{`@keyframes bounce { 0%,100%{transform:scale(1)} 50%{transform:scale(1.2)} }`}</style>
      </div>
    </div>
  );

  return (
    <>
      {/* Toast */}
      {toast.msg && (
        <div style={{
          position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
          background: toast.type === 'success' ? '#00b67a' : toast.type === 'error' ? '#ef4444' : '#f59e0b',
          color: 'white', padding: '14px 28px', borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)', zIndex: 9999,
          fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap',
        }}>{toast.msg}</div>
      )}

      <div className="page-hero" style={{ padding: '40px 20px' }}>
        <h1>Write a Review</h1>
        <p>Your honest feedback helps millions of people make better decisions</p>
      </div>

      <div style={{ maxWidth: '640px', margin: '40px auto', padding: '0 20px 80px' }}>
        <div className="form-card" style={{ margin: 0 }}>
          <h2>Share your experience</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>Help others by writing an honest review about a company.</p>

          <form id="reviewForm" onSubmit={handleSubmit}>
            {/* Company */}
            <div className="form-group">
              <label>Company Name *</label>
              <input type="text" placeholder="e.g. Amazon, Airbnb, Netflix..." required
                value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
            </div>

            {/* Star Rating */}
            <div className="form-group">
              <label>Your Rating *</label>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map(star => (
                  <span key={star}
                    className={`star-pick ${(hoverRating || rating) >= star ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{ cursor: 'pointer', fontSize: '2.2rem', color: (hoverRating || rating) >= star ? ratingColors[hoverRating || rating] : '#d1d5db', transition: 'color 0.15s, transform 0.15s', display: 'inline-block' }}
                    onMouseDown={e => e.currentTarget.style.transform = 'scale(1.3)'}
                    onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                  >★</span>
                ))}
              </div>
              {(hoverRating || rating) > 0 && (
                <p style={{ fontSize: '0.88rem', fontWeight: 700, color: ratingColors[hoverRating || rating], marginTop: '6px' }}>
                  {ratingLabels[hoverRating || rating]}
                </p>
              )}
            </div>

            {/* Title */}
            <div className="form-group">
              <label>Review Title *</label>
              <input type="text" placeholder="Summarize your experience in one line" required
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>

            {/* Body + AI assistant */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0 }}>Your Review *</label>
                <button type="button" onClick={getAISuggestion} disabled={aiLoading}
                  style={{
                    background: 'linear-gradient(135deg,#0f172a,#1e293b)',
                    color: 'white', border: 'none', borderRadius: '8px',
                    padding: '5px 12px', fontSize: '0.75rem', fontWeight: 700,
                    cursor: aiLoading ? 'not-allowed' : 'pointer', display: 'flex',
                    alignItems: 'center', gap: '5px', opacity: aiLoading ? 0.7 : 1,
                  }}>
                  {aiLoading ? '⏳ Thinking...' : '✨ AI Assist'}
                </button>
              </div>
              <textarea placeholder="Tell us about your experience. What did you like or dislike?" rows="5" required
                value={form.body} onChange={e => setForm({ ...form, body: e.target.value })}
                style={{ resize: 'vertical' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{form.body.length} characters</span>
                {form.body.length > 50 && <span style={{ fontSize: '0.72rem', color: '#00b67a', fontWeight: 600 }}>✓ Great length!</span>}
              </div>
            </div>

            {/* AI Suggestion Box */}
            {aiSuggestion && (
              <div style={{
                background: 'linear-gradient(135deg, #0f172a, #1e293b)',
                borderRadius: '12px', padding: '16px', marginBottom: '16px',
                border: '1px solid rgba(0,182,122,0.3)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '1rem' }}>✨</span>
                  <span style={{ color: '#00b67a', fontWeight: 700, fontSize: '0.82rem' }}>AI Suggestion</span>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.72rem' }}>Powered by Gemini</span>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.875rem', lineHeight: '1.7', margin: '0 0 12px' }}>
                  {aiSuggestion}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={useAISuggestion} style={{
                    background: '#00b67a', color: 'white', border: 'none', borderRadius: '8px',
                    padding: '7px 16px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                  }}>Use this →</button>
                  <button type="button" onClick={() => setAiSuggestion('')} style={{
                    background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)',
                    border: 'none', borderRadius: '8px', padding: '7px 16px', fontSize: '0.8rem', cursor: 'pointer',
                  }}>Dismiss</button>
                </div>
              </div>
            )}

            {/* Name */}
            <div className="form-group">
              <label>Your Name</label>
              <input type="text" placeholder="How it will appear on your review"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>

            {/* Email */}
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="We'll verify your review"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '14px', marginBottom: '20px', fontSize: '0.82rem', color: '#065f46', lineHeight: '1.6' }}>
              <strong>📋 Review Guidelines:</strong><br />
              • Be honest and specific about your experience<br />
              • Focus on facts rather than opinions<br />
              • Don't include personal information<br />
              • Reviews are published publicly
            </div>

            <button type="submit" className="btn-full">Submit Review</button>
          </form>
        </div>
      </div>
    </>
  );
};

export default WriteReview;
