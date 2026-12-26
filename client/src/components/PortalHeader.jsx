import React from 'react';
import { Link } from 'react-router-dom';

export default function PortalHeader({ roleLabel, userLabel, onLogout, extraRight }) {
  return (
    <header className="portal-header">
      <div className="portal-header-inner">
        <Link to="/" className="brand-block" style={{ textDecoration: 'none' }}>
          <span className="brand-title">IDEA SUBMISSION</span>
          <span className="brand-subtitle">FULL STACK SOFTWARE DEVELOPMENT COMMUNITY</span>
        </Link>

        <div className="header-actions">
          {roleLabel && <span className="badge badge-purple">{roleLabel}</span>}
          {userLabel && (
            <span style={{ color: '#e2e8f0', fontSize: '0.86rem', fontWeight: 500 }}>
              {userLabel}
            </span>
          )}
          {extraRight}
          {onLogout && (
            <button type="button" className="btn btn-outline-light btn-sm" onClick={onLogout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
