import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import CountdownTimer from '../../components/CountdownTimer';
import { participantApi } from '../../services/api';

export default function ProblemSelection() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [problemStatements, setProblemStatements] = useState([]);
  const [remainingSec, setRemainingSec] = useState(0);
  const [expired, setExpired] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmPs, setConfirmPs] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [profRes, psRes] = await Promise.all([
        participantApi.getProfile(),
        participantApi.getProblemStatements(),
      ]);
      const data = profRes.data;

      if (data.hasSubmitted) {
        navigate('/participant/thank-you', { replace: true });
        return;
      }
      if (data.hasSelected) {
        if (data.isIdeaUnlocked) {
          navigate('/participant/submit-idea', { replace: true });
        } else {
          navigate('/participant/prepare', { replace: true });
        }
        return;
      }

      setProfile(data.participant);
      setRemainingSec(data.selectionRemainingSeconds);
      setExpired(data.selectionExpired || data.selectionRemainingSeconds <= 0);
      setProblemStatements(psRes.data.problemStatements);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/participant/login', { replace: true });
        return;
      }
      setError('Failed to load problem statements.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTimerExpire = useCallback(() => {
    setExpired(true);
    participantApi.getSelectionStatus().catch(() => {});
  }, []);

  const handleSelectConfirm = async () => {
    if (!confirmPs) return;
    setSubmitting(true);
    setError('');
    try {
      await participantApi.selectPs(confirmPs._id);
      navigate('/participant/prepare', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not select problem statement.');
      setConfirmPs(null);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await participantApi.logout();
    navigate('/participant/login', { replace: true });
  };

  const categories = useMemo(() => {
    const cats = Array.from(new Set(problemStatements.map((ps) => ps.category)));
    return ['ALL', ...cats];
  }, [problemStatements]);

  const filteredPs = useMemo(() => {
    return problemStatements.filter((ps) => {
      const matchCat = categoryFilter === 'ALL' || ps.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        ps.psCode.toLowerCase().includes(q) ||
        ps.title.toLowerCase().includes(q) ||
        ps.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [problemStatements, categoryFilter, searchQuery]);

  if (loading) {
    return (
      <div className="page-shell">
        <PortalHeader roleLabel="Participant Portal" />
        <div className="container" style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>
          Loading Problem Statements...
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <PortalHeader
        roleLabel="Participant"
        userLabel={profile ? `${profile.name} (${profile.email})` : ''}
        onLogout={handleLogout}
        extraRight={
          !expired && (
            <CountdownTimer
              initialSeconds={remainingSec}
              onExpire={handleTimerExpire}
              label="Selection Time Left"
            />
          )
        }
      />

      <main className="container animate-in">
        <div className="card" style={{ marginBottom: 24 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <span className="badge badge-purple" style={{ marginBottom: 8 }}>
                Step 1 of 2 • Choose 1 Problem Statement
              </span>
              <h1 style={{ fontSize: '1.6rem' }}>
                Problem Statement Selection ({problemStatements.length} Available)
              </h1>
              <p style={{ color: '#475569', fontSize: '0.92rem', marginTop: 4 }}>
                Select ONE Problem Statement within 10 minutes. Once selected, your choice is
                permanently locked.
              </p>
            </div>
            {!expired && (
              <CountdownTimer
                initialSeconds={remainingSec}
                onExpire={handleTimerExpire}
                label="Time Remaining"
              />
            )}
          </div>

          {expired && (
            <div className="alert alert-error" style={{ marginTop: 16, marginBottom: 0 }}>
              <strong>Selection Time Expired:</strong> Your 10-minute Problem Statement selection
              window has ended without a selection. Please contact the event administrator.
            </div>
          )}

          {error && (
            <div className="alert alert-error" style={{ marginTop: 16, marginBottom: 0 }}>
              {error}
            </div>
          )}

          {!expired && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12,
                marginTop: 18,
              }}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Search by PS number, title, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'ALL'
                      ? `All Categories (${problemStatements.length})`
                      : cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {!expired && (
          <div className="ps-grid">
            {filteredPs.map((ps) => (
              <div key={ps._id} className="card ps-card">
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    <span className="badge badge-purple">{ps.psCode}</span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                      {ps.category.replace(/^Category \d+:\s*/, '')}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: 8, color: '#0f172a' }}>
                    {ps.title}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: '#475569' }}>{ps.description}</p>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setConfirmPs(ps)}
                  disabled={expired}
                >
                  Select {ps.psCode}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {confirmPs && (
        <div className="modal-backdrop">
          <div className="modal-content animate-in" style={{ maxWidth: 520 }}>
            <span className="badge badge-warning" style={{ marginBottom: 10 }}>
              Permanent Selection Confirmation
            </span>
            <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>
              Confirm {confirmPs.psCode}: {confirmPs.title}
            </h2>
            <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: 16 }}>
              Once confirmed, your Problem Statement selection is permanently locked and cannot be
              changed. A 10-minute idea preparation timer will start immediately.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmPs(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSelectConfirm}
                disabled={submitting}
              >
                {submitting ? 'Locking Selection...' : 'Confirm & Lock Selection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
