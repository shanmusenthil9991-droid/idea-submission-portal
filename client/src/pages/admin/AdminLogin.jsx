import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import { adminApi } from '../../services/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const loggedOutMsg = location.state?.loggedOut
    ? 'You have been logged out successfully.'
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Username and password are required.');
      return;
    }

    setLoading(true);
    try {
      await adminApi.login({ username: username.trim(), password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <PortalHeader roleLabel="Admin Portal" />
      <main className="hero-center">
        <div className="card auth-card animate-in">
          <div style={{ marginBottom: 20 }}>
            <span className="badge badge-slate" style={{ marginBottom: 10 }}>
              Restricted Access
            </span>
            <h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>Admin Login</h1>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>
              Sign in with your administrator credentials to manage the event.
            </p>
          </div>

          {loggedOutMsg && !error && <div className="alert alert-success">{loggedOutMsg}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="a-username">
                Admin Username
              </label>
              <input
                id="a-username"
                type="text"
                className="form-input"
                placeholder="Enter admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="a-password">
                Password
              </label>
              <input
                id="a-password"
                type="password"
                className="form-input"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 6 }}
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Login to Admin Dashboard'}
            </button>
          </form>

          <div style={{ marginTop: 18, textAlign: 'center' }}>
            <Link to="/" style={{ color: '#5b21b6', fontSize: '0.88rem', fontWeight: 600 }}>
              ← Back to Portal Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
