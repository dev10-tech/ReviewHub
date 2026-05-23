import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { API_BASE_URL } from '../config';

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg, isError = false) => {
    if (isError) setError(msg);
    else { setToast(msg); setTimeout(() => setToast(''), 3000); }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('reviewhub_user', JSON.stringify({
          id: data.userId, name: data.name, email: data.email,
        }));
        setToast('✅ Google login successful! Redirecting...');
        setTimeout(() => { window.location.href = '/'; }, 1200);
      } else {
        setError(data.error || 'Google sign-in failed.');
      }
    } catch {
      setError('Cannot connect to server.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        // Save user session to localStorage
        localStorage.setItem('reviewhub_user', JSON.stringify({
          id: data.userId,
          name: data.name,
          email: form.email,
        }));
        setToast('✅ Logged in successfully! Redirecting...');
        setTimeout(() => { window.location.href = '/'; }, 1200);
      } else {
        setError(data.error || 'Invalid email or password.');
      }
    } catch {
      setError('Cannot connect to server. Make sure backend is running!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh', paddingTop: '40px', paddingBottom: '60px' }}>
      {/* Success Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
          background: '#00b67a', color: 'white', padding: '14px 28px',
          borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,182,122,0.3)', zIndex: 9999,
          fontWeight: 600, fontSize: '0.9rem', whiteSpace: 'nowrap'
        }}>{toast}</div>
      )}

      <div className="form-card">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>★</div>
          <h2>Welcome back</h2>
          <p style={{ color: '#6b7280' }}>Log in to your ReviewHub account</p>
        </div>

        {/* Social Buttons */}
        {/* Google Sign In */}
        <div style={{ marginBottom: '16px' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google sign-in was cancelled or failed.')}
            width="100%"
            theme="outline"
            size="large"
            text="continue_with"
            shape="rectangular"
          />
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '10px',
            padding: '12px 16px', marginBottom: '16px', color: '#991b1b',
            fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            ❌ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={{ outline: error ? '2px solid #ef4444' : undefined }}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Your password"
              required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              style={{ outline: error ? '2px solid #ef4444' : undefined }}
            />
          </div>
          <div style={{ textAlign: 'right', marginBottom: '20px' }}>
            <Link to="#" style={{ fontSize: '0.85rem', color: 'var(--green)' }}>Forgot password?</Link>
          </div>

          <button
            type="submit"
            className="btn-full"
            disabled={loading}
            style={{ opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer', position: 'relative' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{
                  width: '16px', height: '16px', border: '2px solid white',
                  borderTopColor: 'transparent', borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite', display: 'inline-block'
                }}></span>
                Logging in...
              </span>
            ) : 'Log in'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.88rem', color: '#6b7280' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--green)', fontWeight: 600 }}>Sign up free</Link>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Login;
