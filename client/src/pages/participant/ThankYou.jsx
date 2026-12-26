import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import { participantApi } from '../../services/api';

export default function ThankYou() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    participantApi
      .getSubmissionStatus()
      .then((res) => {
        if (!res.data.hasSubmitted && !res.data.ideaSubmissionExpired) {
          navigate('/participant/select-ps', { replace: true });
          return;
        }
        setStatus(res.data);
      })
      .catch(() => {
        navigate('/participant/login', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = async () => {
    await participantApi.logout();
    navigate('/', { replace: true });
  };

  if (loading || !status) {
    return (
      <div className="page-shell">
        <PortalHeader roleLabel="Participant Portal" />
        <div className="container" style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>
          Loading Confirmation...
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <PortalHeader
        roleLabel="Participant"
        userLabel={status.participantName}
        onLogout={handleLogout}
      />

      <main className="hero-center">
        <div className="card animate-in" style={{ maxWidth: 620, width: '100%', textAlign: 'center' }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: status.hasSubmitted ? '#d1fae5' : '#fef3c7',
              color: status.hasSubmitted ? '#059669' : '#d97706',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 800,
              marginBottom: 16,
            }}
          >
            {status.hasSubmitted ? '✓' : '⏱'}
          </div>
          <h1 style={{ fontSize: '2.1rem', color: '#0f172a', marginBottom: 10 }}>
            {status.hasSubmitted ? 'THANK YOU!' : 'THANK YOU FOR PARTICIPATING!'}
          </h1>
          <p style={{ color: '#475569', fontSize: '1rem', marginBottom: 24 }}>
            {status.hasSubmitted
              ? 'Your idea has been submitted successfully. Thank you for participating in the Full Stack Software Development Community Idea Submission Event.'
              : 'Your 10-minute idea submission window has ended. Thank you for participating in the Full Stack Software Development Community Idea Submission Event.'}
          </p>

          <div
            style={{
              background: '#f5f3ff',
              border: '1px solid #ddd6fe',
              borderRadius: 14,
              padding: 20,
              textAlign: 'left',
              display: 'grid',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Participant Name</span>
              <strong style={{ color: '#0f172a' }}>{status.participantName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Selected PS Number</span>
              <strong style={{ color: '#5b21b6' }}>{status.selectedPsNumber}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span style={{ color: '#64748b', fontWeight: 600 }}>Submission Status</span>
              <span className={`badge ${status.hasSubmitted ? 'badge-success' : 'badge-warning'}`}>
                {status.submissionStatus}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginTop: 22 }}
            onClick={handleLogout}
          >
            Finish &amp; Logout
          </button>
        </div>
      </main>
    </div>
  );
}
