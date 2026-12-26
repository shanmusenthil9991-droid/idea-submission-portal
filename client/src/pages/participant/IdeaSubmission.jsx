import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import CountdownTimer from '../../components/CountdownTimer';
import { participantApi } from '../../services/api';

export default function IdeaSubmission() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [ps, setPs] = useState(null);
  const [submissionRemainingSec, setSubmissionRemainingSec] = useState(0);
  const [form, setForm] = useState({
    ideaTitle: '',
    problemUnderstanding: '',
    proposedSolution: '',
    keyFeatures: '',
    expectedImpact: '',
    techStack: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [profRes, unlockRes] = await Promise.all([
        participantApi.getProfile(),
        participantApi.getIdeaUnlockStatus(),
      ]);
      const data = unlockRes.data;
      if (data.hasSubmitted) {
        navigate('/participant/thank-you', { replace: true });
        return;
      }
      if (!data.isIdeaUnlocked) {
        navigate('/participant/prepare', { replace: true });
        return;
      }
      if (data.ideaSubmissionExpired || data.ideaSubmissionRemainingSeconds <= 0) {
        navigate('/participant/thank-you', { replace: true });
        return;
      }
      setProfile(profRes.data.participant);
      setPs(data.problemStatement);
      setSubmissionRemainingSec(data.ideaSubmissionRemainingSeconds);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/participant/login', { replace: true });
        return;
      }
      navigate('/participant/select-ps', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !form.ideaTitle.trim() ||
      !form.problemUnderstanding.trim() ||
      !form.proposedSolution.trim() ||
      !form.keyFeatures.trim() ||
      !form.expectedImpact.trim()
    ) {
      setError('Please fill in all required fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      await participantApi.submitIdea(form);
      navigate('/participant/thank-you', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimerExpire = useCallback(async () => {
    try {
      await participantApi.getSubmissionStatus();
    } catch {
      // ignore
    }
    navigate('/participant/thank-you', { replace: true });
  }, [navigate]);

  const handleLogout = async () => {
    await participantApi.logout();
    navigate('/participant/login', { replace: true });
  };

  if (loading || !profile || !ps) {
    return (
      <div className="page-shell">
        <PortalHeader roleLabel="Participant Portal" />
        <div className="container" style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>
          Loading Idea Submission Form...
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <PortalHeader
        roleLabel="Participant"
        userLabel={`${profile.name} (${profile.email})`}
        onLogout={handleLogout}
        extraRight={
          <CountdownTimer
            initialSeconds={submissionRemainingSec}
            onExpire={handleTimerExpire}
            label="Submission Time Left"
          />
        }
      />

      <main className="container animate-in" style={{ maxWidth: 920 }}>
        <div className="card" style={{ marginBottom: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="badge badge-purple" style={{ marginBottom: 8 }}>
                {ps.psCode} • {ps.category}
              </span>
              <h1 style={{ fontSize: '1.5rem', marginBottom: 6 }}>{ps.title}</h1>
            </div>
            <div style={{ fontSize: '0.86rem', color: '#475569', textAlign: 'right' }}>
              <div>
                <strong>Participant:</strong> {profile.name}
              </div>
              <div>
                <strong>Email:</strong> {profile.email}
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#f5f3ff',
              border: '1px solid #ddd6fe',
              borderRadius: 12,
              padding: 16,
              marginTop: 14,
            }}
          >
            <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: 8 }}>
              <strong>Problem Description:</strong> {ps.description}
            </p>
            <p style={{ fontSize: '0.9rem', color: '#334155' }}>
              <strong>Proposed Solution Guidance:</strong> {ps.solutionGuidance}
            </p>
          </div>
        </div>

        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 8,
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: 4 }}>Submit Your Idea</h2>
              <p style={{ color: '#475569', fontSize: '0.9rem' }}>
                Submit within 10 minutes. You can submit only one idea for your selected Problem
                Statement.
              </p>
            </div>
            <CountdownTimer
              initialSeconds={submissionRemainingSec}
              onExpire={handleTimerExpire}
              label="Time Remaining"
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="ideaTitle">
                Idea Title *
              </label>
              <input
                id="ideaTitle"
                type="text"
                className="form-input"
                placeholder="Enter a clear, concise title for your solution"
                value={form.ideaTitle}
                onChange={handleChange('ideaTitle')}
                maxLength={200}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="problemUnderstanding">
                Problem Understanding *
              </label>
              <textarea
                id="problemUnderstanding"
                className="form-textarea"
                placeholder="Explain the core pain points and challenges you identified in this problem statement..."
                value={form.problemUnderstanding}
                onChange={handleChange('problemUnderstanding')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="proposedSolution">
                Proposed Solution *
              </label>
              <textarea
                id="proposedSolution"
                className="form-textarea"
                placeholder="Describe your innovative full-stack solution architecture and workflow..."
                value={form.proposedSolution}
                onChange={handleChange('proposedSolution')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="keyFeatures">
                Key Features *
              </label>
              <textarea
                id="keyFeatures"
                className="form-textarea"
                placeholder="List the core features and capabilities of your proposed system..."
                value={form.keyFeatures}
                onChange={handleChange('keyFeatures')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="expectedImpact">
                Expected Impact *
              </label>
              <textarea
                id="expectedImpact"
                className="form-textarea"
                placeholder="Describe the measurable impact, efficiency gains, or social/business value..."
                value={form.expectedImpact}
                onChange={handleChange('expectedImpact')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="techStack">
                Technology / Tools to be Used (Optional)
              </label>
              <input
                id="techStack"
                type="text"
                className="form-input"
                placeholder="e.g. React, Node.js, Express, MongoDB, Redis, Docker"
                value={form.techStack}
                onChange={handleChange('techStack')}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px 20px', fontSize: '1rem' }}
              disabled={submitting}
            >
              {submitting ? 'Submitting Idea...' : 'Submit Idea'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
