import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { API_BASE_URL } from '../config';

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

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
        setToast('🎉 Google login successful! Welcome!');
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

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (res.ok) {
        // Auto-login after signup
        localStorage.setItem('reviewhub_user', JSON.stringify({
          id: data.userId,
          name: form.firstName,
          email: form.email,
        }));
        setToast('🎉 Account created! Welcome to ReviewHub!');
        setTimeout(() => { window.location.href = '/'; }, 1400);
      } else {
        setError(data.error || 'Signup failed. Please try again.');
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
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎉</div>
          <h2>Create your account</h2>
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
            text="signup_with"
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>First Name</label>
              <input type="text" placeholder="" required
                value={form.firstName}
                onChange={e => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" placeholder="" required
                value={form.lastName}
                onChange={e => setForm({ ...form, lastName: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label>Email address</label>
            <input type="email" placeholder="you@example.com" required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="At least 8 characters" required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} />
            {/* Password strength bar */}
            {form.password.length > 0 && (
              <div style={{ marginTop: '6px' }}>
                <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '4px', transition: 'width 0.3s, background 0.3s',
                    width: form.password.length >= 12 ? '100%' : form.password.length >= 8 ? '66%' : '33%',
                    background: form.password.length >= 12 ? '#00b67a' : form.password.length >= 8 ? '#facc15' : '#ef4444',
                  }}></div>
                </div>
                <span style={{ fontSize: '0.72rem', color: '#6b7280' }}>
                  {form.password.length >= 12 ? '💪 Strong' : form.password.length >= 8 ? '⚠️ Medium' : '❌ Too short'}
                </span>
              </div>
            )}
          </div>

          <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '16px', lineHeight: '1.6' }}>
            By creating an account you agree to our{' '}
            <Link to="#" style={{ color: 'var(--green)' }}>Terms of Service</Link> and{' '}
            <Link to="#" style={{ color: 'var(--green)' }}>Privacy Policy</Link>.
          </div>

          <button
            type="submit"
            className="btn-full"
            disabled={loading}
            style={{ opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{
                  width: '16px', height: '16px', border: '2px solid white',
                  borderTopColor: 'transparent', borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite', display: 'inline-block'
                }}></span>
                Creating account...
              </span>
            ) : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.88rem', color: '#6b7280' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--green)', fontWeight: 600 }}>Log in</Link>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Signup;
