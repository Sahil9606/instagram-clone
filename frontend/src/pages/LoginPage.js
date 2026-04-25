import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <h1 className="auth-logo">Instagram</h1>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <input
              type="email"
              placeholder="Phone number, username, or email"
              value={form.email}
              onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
              required
              autoComplete="email"
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
              required
              autoComplete="current-password"
            />
            <button type="submit" className="auth-submit" disabled={loading || !form.email || !form.password}>
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <div className="auth-divider"><span>OR</span></div>

          <button className="facebook-login">
            <span>🔵</span> Log in with Facebook
          </button>

          <Link to="/accounts/password/reset" className="forgot-password">Forgot password?</Link>
        </div>

        <div className="auth-card auth-switch">
          <p>Don't have an account? <Link to="/register"><strong>Sign up</strong></Link></p>
        </div>

        <div className="auth-app-links">
          <p>Get the app.</p>
          <div className="app-badges">
            <a href="#app-store"><img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" /></a>
            <a href="#google-play"><img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" /></a>
          </div>
        </div>
      </div>
    </div>
  );
}
