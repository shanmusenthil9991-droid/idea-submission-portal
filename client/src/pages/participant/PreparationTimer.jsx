import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import CountdownTimer from '../../components/CountdownTimer';
import { participantApi } from '../../services/api';

export default function PreparationTimer() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [statusData, setStatusData] = useState(null);
  const [profile, setProfile] = useState(null);

  const loadStatus = useCallback(async () => {
    try {
      const [profRes, unlockRes] = await Promise.all([
        participantApi.getProfile(),
        participantApi.getIdeaUnlockStatus(),
      ]);
      setProfile(profRes.data.participant);
      const data = unlockRes.data;

      if (data.hasSubmitted) {
        navigate('/participant/thank-you', { replace: true });
        return;
      }
      if (data.isIdeaUnlocked || data.ideaUnlockRemainingSeconds <= 0) {
        navigate('/participant/submit-idea', { replace: true });
        return;
      }

      setStatusData(data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/participant/login', { replace: true });
        return;
      }
      if (err.response?.status === 400) {
        navigate('/participant/select-ps', { replace: true });
        return;
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleUnlock = useCallback(() => {
    navigate('/participant/submit-idea', { replace: true });
  }, [navigate]);

  const handleLogout = async () => {
    await participantApi.logout();
    navigate('/participant/login', { replace: true });
  };

  if (loading || !statusData) {
    return (
      <div className="page-shell">
        <PortalHeader roleLabel="Participant Portal" />
        <div className="container" style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>
          Loading Preparation Timer...
        </div>
      </div>
    );
  }

  const ps = statusData.problemStatement;

  return (
    <div className="page-shell">
      <PortalHeader
        roleLabel="Participant"
        userLabel={profile ? `${profile.name} (${profile.email})` : ''}
        onLogout={handleLogout}
      />

      <main className="hero-center">
        <div className="card animate-in" style={{ maxWidth: 740, width: '100%', textAlign: 'center' }}>
          <span className="badge badge-success" style={{ marginBottom: 12 }}>
            Selection Locked
          </span>
          <h1 style={{ fontSize: '1.75rem', color: '#0f172a' }}>
            YOUR PROBLEM STATEMENT HAS BEEN SELECTED!
          </h1>
          <p style={{ color: '#475569', fontSize: '1rem', marginTop: 8 }}>
            Your idea submission will open after:
          </p>

          <CountdownTimer
            initialSeconds={statusData.ideaUnlockRemainingSeconds}
            onExpire={handleUnlock}
            big
          />

          <div
            style={{
              textAlign: 'left',
              background: '#f5f3ff',
              border: '1px solid #ddd6fe',
              borderRadius: 14,
              padding: 20,
              marginTop: 12,
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 8 }}>
              <span className="badge badge-purple">{ps.psCode}</span>
              <span style={{ fontSize: '0.82rem', color: '#5b21b6', fontWeight: 600 }}>
                {ps.category}
              </span>
            </div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>{ps.title}</h2>
            <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: 10 }}>
              <strong>Problem Overview:</strong> {ps.description}
            </p>
            <p style={{ fontSize: '0.9rem', color: '#334155' }}>
              <strong>Innovative Solution Guidance:</strong> {ps.solutionGuidance}
            </p>
          </div>

          <p style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 16 }}>
            Use this 15-minute preparation window to structure your idea. You will be redirected
            automatically when the timer reaches 00:00.
          </p>
        </div>
      </main>
    </div>
  );
}
