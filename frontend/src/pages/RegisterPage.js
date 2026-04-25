import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', fullName: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <h1 className="auth-logo">Instagram</h1>
          <p className="auth-tagline">Sign up to see photos and videos from your friends.</p>

          <button className="facebook-login">
            <span>🔵</span> Log in with Facebook
          </button>

          <div className="auth-divider"><span>OR</span></div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <input
              type="email"
              placeholder="Mobile Number or Email"
              value={form.email}
              onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm(f => ({ ...f, fullName: e.target.value }))}
              required
              maxLength={50}
            />
            <input
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm(f => ({ ...f, username: e.target.value.toLowerCase() }))}
              required
              minLength={3}
              maxLength={30}
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
              required
              minLength={6}
            />
            <p className="auth-terms">
              By signing up, you agree to our <a href="#terms">Terms</a>, <a href="#privacy">Privacy Policy</a> and <a href="#cookies">Cookies Policy</a>.
            </p>
            <button type="submit" className="auth-submit" disabled={loading || !form.email || !form.fullName || !form.username || !form.password}>
              {loading ? 'Creating account…' : 'Sign up'}
            </button>
          </form>
        </div>

        <div className="auth-card auth-switch">
          <p>Have an account? <Link to="/login"><strong>Log in</strong></Link></p>
        </div>
      </div>
    </div>
  );
}
