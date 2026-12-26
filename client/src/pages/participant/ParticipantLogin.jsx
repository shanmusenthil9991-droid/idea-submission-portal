import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import { participantApi } from '../../services/api';

export default function ParticipantLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const loggedOutMsg = location.state?.loggedOut
    ? 'You have been logged out successfully.'
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Participant Name cannot be empty.');
      return;
    }
    if (!email.trim()) {
      setError('Authorized Email ID is required.');
      return;
    }
    if (!otp.trim()) {
      setError('Common OTP is required.');
      return;
    }

    setLoading(true);
    try {
      await participantApi.login({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      navigate('/participant/select-ps', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <PortalHeader roleLabel="Participant Portal" />
      <main className="hero-center">
        <div className="card auth-card animate-in">
          <div style={{ marginBottom: 20 }}>
            <span className="badge badge-purple" style={{ marginBottom: 10 }}>
              Student Sign In
            </span>
            <h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>Participant Login</h1>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>
              Use your authorized institutional email and the active Common OTP.
            </p>
          </div>

          {loggedOutMsg && !error && <div className="alert alert-success">{loggedOutMsg}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="p-name">
                Participant Name
              </label>
              <input
                id="p-name"
                type="text"
                className="form-input"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-email">
                Email ID
              </label>
              <input
                id="p-email"
                type="email"
                className="form-input"
                placeholder="e.g. name.dept@bitsathy.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-otp">
                Common OTP
              </label>
              <input
                id="p-otp"
                type="text"
                className="form-input"
                placeholder="Enter 6-digit Common OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={10}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 6 }}
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Login'}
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
