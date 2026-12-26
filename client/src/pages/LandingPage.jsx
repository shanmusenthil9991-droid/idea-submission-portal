import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalHeader from '../components/PortalHeader';
import { publicApi } from '../services/api';

const STATUS_BADGE = {
  not_started: { text: 'Event Not Started', cls: 'badge-slate' },
  active: { text: 'Event Live', cls: 'badge-success' },
  paused: { text: 'Event Paused', cls: 'badge-warning' },
  ended: { text: 'Event Ended', cls: 'badge-danger' },
};

export default function LandingPage() {
  const [eventStatus, setEventStatus] = useState('not_started');

  useEffect(() => {
    publicApi
      .getEventStatus()
      .then((res) => setEventStatus(res.data.status))
      .catch(() => {});
  }, []);

  const badge = STATUS_BADGE[eventStatus] || STATUS_BADGE.not_started;

  return (
    <div className="page-shell">
      <PortalHeader
        extraRight={<span className={`badge ${badge.cls}`}>{badge.text}</span>}
      />

      <main className="hero-center">
        <div className="landing-wrapper animate-in">
          <div style={{ marginBottom: 14 }}>
            <span className="badge badge-purple" style={{ padding: '6px 16px', fontSize: '0.82rem' }}>
              Student Innovation &amp; Problem Solving Portal
            </span>
          </div>
          <h1 className="landing-title">IDEA SUBMISSION</h1>
          <p className="landing-subtitle">FULL STACK SOFTWARE DEVELOPMENT COMMUNITY</p>

          <div className="portal-choice-grid">
            <div className="card portal-choice-card">
              <div>
                <span className="badge badge-purple" style={{ marginBottom: 12 }}>
                  Participant Portal
                </span>
                <h2 style={{ fontSize: '1.4rem', marginBottom: 8 }}>Participant Login</h2>
                <p style={{ color: '#475569', fontSize: '0.94rem' }}>
                  Sign in with your authorized college email ID, enter your name, and use the
                  common OTP shared by the event coordinator to select a Problem Statement and
                  submit your idea.
                </p>
              </div>
              <Link to="/participant/login" className="btn btn-primary" style={{ width: '100%' }}>
                Enter Participant Portal
              </Link>
            </div>

            <div className="card portal-choice-card">
              <div>
                <span className="badge badge-slate" style={{ marginBottom: 12 }}>
                  Administrator Portal
                </span>
                <h2 style={{ fontSize: '1.4rem', marginBottom: 8 }}>Admin Login</h2>
                <p style={{ color: '#475569', fontSize: '0.94rem' }}>
                  Manage event lifecycle, generate common OTPs, monitor live participant selections,
                  review submitted ideas, and export Excel or CSV reports.
                </p>
              </div>
              <Link to="/admin/login" className="btn btn-secondary" style={{ width: '100%' }}>
                Enter Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
