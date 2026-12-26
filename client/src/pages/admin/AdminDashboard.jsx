import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/PortalHeader';
import { adminApi } from '../../services/api';

const TABS = [
  { id: 'otp', label: 'B. OTP Management' },
  { id: 'event', label: 'F. Event Management' },
  { id: 'participants', label: 'A. Participant Management' },
  { id: 'selections', label: 'D. Participant Selection Details' },
  { id: 'submissions', label: 'E. Idea Submissions' },
  { id: 'ps', label: 'C. Problem Statement Management' },
  { id: 'reports', label: 'G. Export Reports' },
];

const EVENT_STATUS_LABELS = {
  not_started: { text: 'Not Started', cls: 'badge-slate' },
  active: { text: 'Active (Live)', cls: 'badge-success' },
  paused: { text: 'Paused', cls: 'badge-warning' },
  ended: { text: 'Ended', cls: 'badge-danger' },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('otp');
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [otpStatus, setOtpStatus] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const [copiedOtp, setCopiedOtp] = useState(false);

  const [participants, setParticipants] = useState([]);
  const [problemStatements, setProblemStatements] = useState([]);
  const [selections, setSelections] = useState([]);
  const [records, setRecords] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [psFilter, setPsFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [editingPs, setEditingPs] = useState(null);
  const [editDesc, setEditDesc] = useState('');
  const [editGuidance, setEditGuidance] = useState('');
  const [viewingIdea, setViewingIdea] = useState(null);

  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [actionBusy, setActionBusy] = useState(false);

  const showMessage = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 5000);
  };

  const fetchAll = useCallback(async () => {
    try {
      const [dashRes, otpRes, partRes, psRes, selRes, subRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getOtpStatus(),
        adminApi.getParticipants(),
        adminApi.getProblemStatements(),
        adminApi.getSelections(),
        adminApi.getSubmissions(),
      ]);
      setDashboard(dashRes.data);
      setOtpStatus(otpRes.data);
      setCooldown(otpRes.data.cooldownRemainingSeconds || 0);
      setParticipants(partRes.data.participants);
      setProblemStatements(psRes.data.problemStatements);
      setSelections(selRes.data.selections);
      setRecords(subRes.data.records);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // 15-second OTP cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // Proceed to login screen even if request fails
    } finally {
      navigate('/admin/login', { replace: true, state: { loggedOut: true } });
    }
  };

  const handleGenerateOtp = async () => {
    setActionBusy(true);
    try {
      const res = await adminApi.generateOtp();
      showMessage('success', res.data.message);
      await fetchAll();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to generate OTP.');
      if (err.response?.data?.cooldownRemainingSeconds) {
        setCooldown(err.response.data.cooldownRemainingSeconds);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleCopyOtp = async () => {
    if (!otpStatus?.currentOtp) return;
    try {
      await navigator.clipboard.writeText(otpStatus.currentOtp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    } catch {
      showMessage('error', 'Clipboard permission denied.');
    }
  };

  const handleEventAction = async (actionFn) => {
    setActionBusy(true);
    try {
      const res = await actionFn();
      showMessage('success', res.data.message);
      await fetchAll();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Event action failed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleImportParticipants = async () => {
    setActionBusy(true);
    try {
      const res = await adminApi.importParticipants();
      showMessage('success', res.data.message);
      await fetchAll();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Import failed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSavePsEdit = async (e) => {
    e.preventDefault();
    if (!editingPs) return;
    setActionBusy(true);
    try {
      const res = await adminApi.updateProblemStatement(editingPs._id, {
        description: editDesc,
        solutionGuidance: editGuidance,
      });
      showMessage('success', res.data.message);
      setEditingPs(null);
      await fetchAll();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to update problem statement.');
    } finally {
      setActionBusy(false);
    }
  };

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.participantName.toLowerCase().includes(q) ||
        r.participantEmail.toLowerCase().includes(q) ||
        r.ideaTitle.toLowerCase().includes(q);
      const matchPs = psFilter === 'ALL' || r.selectedPsNumber === psFilter;
      const matchStatus = statusFilter === 'ALL' || r.submissionStatus === statusFilter;
      return matchSearch && matchPs && matchStatus;
    });
  }, [records, searchQuery, psFilter, statusFilter]);

  if (loading || !dashboard) {
    return (
      <div className="page-shell">
        <PortalHeader roleLabel="Admin Portal" />
        <div className="container" style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>
          Loading Admin Dashboard...
        </div>
      </div>
    );
  }

  const stats = dashboard.stats;
  const eventBadge = EVENT_STATUS_LABELS[stats.eventStatus] || EVENT_STATUS_LABELS.not_started;
  const canGenerateOtp =
    cooldown === 0 &&
    (otpStatus?.generationNumber || 0) < (otpStatus?.maxGenerations || 10) &&
    stats.eventStatus !== 'ended';

  return (
    <div className="page-shell">
      <PortalHeader
        roleLabel="Admin"
        userLabel={dashboard.admin?.username}
        onLogout={handleLogout}
        extraRight={
          <button
            type="button"
            className="btn btn-outline-light btn-sm"
            onClick={fetchAll}
          >
            Refresh Data
          </button>
        }
      />

      <main className="container animate-in">
        {feedback.text && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.text}
          </div>
        )}

        {/* Summary Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Authorized Participants</div>
            <div className="stat-value">{stats.totalAuthorizedParticipants}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Logged-In Participants</div>
            <div className="stat-value">{stats.totalLoggedInParticipants}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Problem Statements</div>
            <div className="stat-value">{stats.totalProblemStatements}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total PS Selections</div>
            <div className="stat-value">{stats.totalSelections}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Submitted Ideas</div>
            <div className="stat-value">{stats.totalSubmissions}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Submissions</div>
            <div className="stat-value">{stats.pendingSubmissions}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">OTP Generation</div>
            <div className="stat-value">
              {stats.currentOtpGenerationNumber}/{stats.maxOtpGenerations}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Event Status</div>
            <div style={{ marginTop: 8 }}>
              <span className={`badge ${eventBadge.cls}`}>{eventBadge.text}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tab-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* B. OTP Management */}
        {activeTab === 'otp' && (
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>Common OTP Management</h2>
            <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: 20 }}>
              Generate up to 10 common OTPs (15-second cooldown between generations). Generating a new
              OTP invalidates the previous OTP for new logins without logging out existing
              participants.
            </p>

            <div className="otp-display-box" style={{ marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#5b21b6' }}>
                  CURRENT ACTIVE COMMON OTP ({otpStatus?.generationNumber || 0}/
                  {otpStatus?.maxGenerations || 10})
                </div>
                <div className="otp-digits">
                  {otpStatus?.currentOtp ? otpStatus.currentOtp : '------'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCopyOtp}
                  disabled={!otpStatus?.currentOtp}
                >
                  {copiedOtp ? 'Copied!' : 'Copy OTP'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleGenerateOtp}
                  disabled={!canGenerateOtp || actionBusy}
                >
                  {otpStatus?.generationNumber >= otpStatus?.maxGenerations
                    ? 'Max 10 OTPs Reached'
                    : cooldown > 0
                    ? `Wait ${cooldown}s...`
                    : 'Generate Common OTP'}
                </button>
              </div>
            </div>

            {cooldown > 0 && (
              <div className="alert alert-info">
                Cooldown active: Next OTP generation will be enabled in <strong>{cooldown}s</strong>.
              </div>
            )}

            <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>OTP Generation History</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Generation #</th>
                    <th>Status</th>
                    <th>Generated At</th>
                  </tr>
                </thead>
                <tbody>
                  {otpStatus?.history?.length ? (
                    otpStatus.history.map((h) => (
                      <tr key={h._id}>
                        <td>
                          <strong>
                            {h.generationNumber} / {otpStatus.maxGenerations}
                          </strong>
                        </td>
                        <td>
                          <span className={`badge ${h.isActive ? 'badge-success' : 'badge-slate'}`}>
                            {h.isActive ? 'Active' : 'Invalidated'}
                          </span>
                        </td>
                        <td>{new Date(h.generatedAt).toLocaleString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: '#64748b' }}>
                        No OTPs generated yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* F. Event Management */}
        {activeTab === 'event' && (
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>Event Lifecycle Management</h2>
            <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: 20 }}>
              Control when participants can log in, select Problem Statements, and submit ideas.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span>Current Status:</span>
              <span className={`badge ${eventBadge.cls}`}>{eventBadge.text}</span>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => {
                  if (stats.eventStatus === 'ended') {
                    const ok = window.confirm(
                      'Starting a new event after ending will reset all OTPs, PS selections, idea submissions, and participant logins to start fresh from the beginning. Continue?'
                    );
                    if (!ok) return;
                  }
                  handleEventAction(adminApi.startEvent);
                }}
                disabled={
                  (stats.eventStatus !== 'not_started' && stats.eventStatus !== 'ended') ||
                  actionBusy
                }
              >
                {stats.eventStatus === 'ended' ? 'Start New Event (From First)' : 'Start Event'}
              </button>
              <button
                type="button"
                className="btn btn-warning"
                onClick={() => handleEventAction(adminApi.pauseEvent)}
                disabled={stats.eventStatus !== 'active' || actionBusy}
              >
                Pause Event
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleEventAction(adminApi.resumeEvent)}
                disabled={stats.eventStatus !== 'paused' || actionBusy}
              >
                Resume Event
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleEventAction(adminApi.endEvent)}
                disabled={stats.eventStatus === 'ended' || actionBusy}
              >
                End Event
              </button>
            </div>

            <div
              style={{
                borderTop: '1px solid #e2e8f0',
                paddingTop: 18,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.05rem' }}>Final Idea Reveal Control</h3>
                <p style={{ fontSize: '0.86rem', color: '#475569' }}>
                  Release all submitted ideas after all logged-in participants have submitted or
                  after the event is ended.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleEventAction(adminApi.releaseIdeas)}
                disabled={stats.ideasReleased || actionBusy}
              >
                {stats.ideasReleased ? 'Ideas Released ✓' : 'Release All Submitted Ideas'}
              </button>
            </div>
          </div>
        )}

        {/* A. Participant Management */}
        {activeTab === 'participants' && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.35rem' }}>
                  Authorized Participants ({participants.length})
                </h2>
                <p style={{ color: '#475569', fontSize: '0.88rem' }}>
                  Only preloaded institutional emails can log in. Participant names are captured
                  at login.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleImportParticipants}
                disabled={actionBusy}
              >
                Verify / Re-Sync 27 Emails
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Authorized Email</th>
                    <th>Entered Name</th>
                    <th>Login Status</th>
                    <th>OTP #</th>
                    <th>Selection Status</th>
                    <th>Submission</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p, i) => (
                    <tr key={p._id}>
                      <td>{i + 1}</td>
                      <td>{p.email}</td>
                      <td>{p.name || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                      <td>
                        {p.hasLoggedIn ? (
                          p.isCurrentlyLoggedIn === false ? (
                            <span className="badge badge-warning">Logged Out</span>
                          ) : (
                            <span className="badge badge-success">Logged In</span>
                          )
                        ) : (
                          <span className="badge badge-slate">Not Logged In</span>
                        )}
                      </td>
                      <td>{p.otpUsedNumber ? `#${p.otpUsedNumber}` : '-'}</td>
                      <td>
                        {p.hasSelected ? (
                          <span className="badge badge-purple">{p.selectedPsCode}</span>
                        ) : p.selectionExpired ? (
                          <span className="badge badge-danger">Expired</span>
                        ) : p.hasLoggedIn ? (
                          <span className="badge badge-warning">In Progress</span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        <span
                          className={`badge ${p.hasSubmitted ? 'badge-success' : 'badge-slate'}`}
                        >
                          {p.hasSubmitted ? 'Submitted' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* D. Participant Selection Details */}
        {activeTab === 'selections' && (
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>
              Participant Selection Details ({selections.length})
            </h2>
            <p style={{ color: '#475569', fontSize: '0.88rem', marginBottom: 18 }}>
              Live view of Problem Statement selections and expired selection timers.
            </p>

            <div className="table-wrap" style={{ marginBottom: 24 }}>
              <table>
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Participant Name</th>
                    <th>Participant Email</th>
                    <th>PS Number</th>
                    <th>PS Title</th>
                    <th>Selection Time</th>
                  </tr>
                </thead>
                <tbody>
                  {selections.length ? (
                    selections.map((s, idx) => (
                      <tr key={s._id}>
                        <td>{idx + 1}</td>
                        <td>{s.participantId?.name || '-'}</td>
                        <td>{s.participantId?.email || '-'}</td>
                        <td>
                          <span className="badge badge-purple">{s.psCode}</span>
                        </td>
                        <td>{s.psTitle}</td>
                        <td>{new Date(s.selectedAt).toLocaleString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#64748b' }}>
                        No Problem Statements selected yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>
              Expired Selection Timers ({stats.expiredParticipants})
            </h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Participant Name</th>
                    <th>Email</th>
                    <th>Logged In At</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.filter((p) => p.selectionExpired && !p.hasSelected).length ? (
                    participants
                      .filter((p) => p.selectionExpired && !p.hasSelected)
                      .map((p) => (
                        <tr key={p._id}>
                          <td>{p.name || '-'}</td>
                          <td>{p.email}</td>
                          <td>{p.loggedInAt ? new Date(p.loggedInAt).toLocaleString() : '-'}</td>
                          <td>
                            <span className="badge badge-danger">Timer Expired</span>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>
                        No expired selection timers.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* E. Idea Submissions */}
        {activeTab === 'submissions' && (
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>
              Idea Submissions &amp; Participant Progress
            </h2>
            <p style={{ color: '#475569', fontSize: '0.88rem', marginBottom: 16 }}>
              Search by participant name/email, filter by Problem Statement or submission status,
              and inspect submitted ideas.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Search name, email, or idea..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="form-select"
                value={psFilter}
                onChange={(e) => setPsFilter(e.target.value)}
              >
                <option value="ALL">All Problem Statements</option>
                {problemStatements.map((ps) => (
                  <option key={ps._id} value={ps.psCode}>
                    {ps.psCode} - {ps.title}
                  </option>
                ))}
              </select>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Not Submitted">Not Submitted</option>
                <option value="Selecting PS">Selecting PS</option>
                <option value="Selection Expired">Selection Expired</option>
                <option value="Not Logged In">Not Logged In</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Participant Name</th>
                    <th>Participant Email</th>
                    <th>Selected PS Number</th>
                    <th>Selected PS Title</th>
                    <th>Selection Time</th>
                    <th>Idea Title</th>
                    <th>Submission Time</th>
                    <th>Submission Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((r) => (
                    <tr key={r.participantId}>
                      <td>{r.sNo}</td>
                      <td>{r.participantName}</td>
                      <td>{r.participantEmail}</td>
                      <td>
                        {r.selectedPsNumber !== '-' ? (
                          <span className="badge badge-purple">{r.selectedPsNumber}</span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{r.selectedPsTitle}</td>
                      <td>{r.selectionTime ? new Date(r.selectionTime).toLocaleString() : '-'}</td>
                      <td>{r.ideaTitle}</td>
                      <td>{r.submissionTime ? new Date(r.submissionTime).toLocaleString() : '-'}</td>
                      <td>
                        <span
                          className={`badge ${
                            r.submissionStatus === 'Submitted'
                              ? 'badge-success'
                              : r.submissionStatus === 'Selection Expired'
                              ? 'badge-danger'
                              : r.submissionStatus === 'Not Submitted'
                              ? 'badge-warning'
                              : 'badge-slate'
                          }`}
                        >
                          {r.submissionStatus}
                        </span>
                      </td>
                      <td>
                        {r.ideaDetails ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setViewingIdea(r)}
                          >
                            View Idea
                          </button>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* C. Problem Statement Management */}
        {activeTab === 'ps' && (
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>
              Problem Statement Management (30 Items)
            </h2>
            <p style={{ color: '#475569', fontSize: '0.88rem', marginBottom: 18 }}>
              Original PS numbers and titles are preserved. You can customize the student-friendly
              problem description and proposed solution guidance.
            </p>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>PS #</th>
                    <th>Category</th>
                    <th>Original Title</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {problemStatements.map((ps) => (
                    <tr key={ps._id}>
                      <td>
                        <span className="badge badge-purple">{ps.psCode}</span>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{ps.category}</td>
                      <td>
                        <strong>{ps.title}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setEditingPs(ps);
                            setEditDesc(ps.description);
                            setEditGuidance(ps.solutionGuidance);
                          }}
                        >
                          Edit Guidance
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* G. Export Reports */}
        {activeTab === 'reports' && (
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: 6 }}>Export Event Reports</h2>
            <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: 20 }}>
              Download complete participant selection and idea submission records as Excel (.xlsx)
              or CSV (.csv).
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <a
                href={adminApi.getReportUrl('xlsx')}
                className="btn btn-primary"
                download="fsdc-idea-submissions-report.xlsx"
              >
                Download Excel Report (.xlsx)
              </a>
              <a
                href={adminApi.getReportUrl('csv')}
                className="btn btn-secondary"
                download="fsdc-idea-submissions-report.csv"
              >
                Download CSV Report (.csv)
              </a>
            </div>
          </div>
        )}
      </main>

      {/* Edit PS Modal */}
      {editingPs && (
        <div className="modal-backdrop">
          <div className="modal-content animate-in">
            <span className="badge badge-purple" style={{ marginBottom: 8 }}>
              {editingPs.psCode}
            </span>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>{editingPs.title}</h2>
            <form onSubmit={handleSavePsEdit}>
              <div className="form-group">
                <label className="form-label">Problem Description</label>
                <textarea
                  className="form-textarea"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Proposed Solution Guidance</label>
                <textarea
                  className="form-textarea"
                  value={editGuidance}
                  onChange={(e) => setEditGuidance(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingPs(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={actionBusy}>
                  {actionBusy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Submitted Idea Modal */}
      {viewingIdea && viewingIdea.ideaDetails && (
        <div className="modal-backdrop">
          <div className="modal-content animate-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-purple">{viewingIdea.selectedPsNumber}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setViewingIdea(null)}
              >
                Close
              </button>
            </div>
            <h2 style={{ fontSize: '1.4rem', marginTop: 10, marginBottom: 4 }}>
              {viewingIdea.ideaDetails.ideaTitle}
            </h2>
            <p style={{ fontSize: '0.86rem', color: '#475569', marginBottom: 16 }}>
              By <strong>{viewingIdea.participantName}</strong> ({viewingIdea.participantEmail}) •{' '}
              {viewingIdea.selectedPsTitle}
            </p>

            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <h4 style={{ fontSize: '0.9rem', color: '#5b21b6' }}>Problem Understanding</h4>
                <p style={{ fontSize: '0.9rem', color: '#334155', whiteSpace: 'pre-wrap' }}>
                  {viewingIdea.ideaDetails.problemUnderstanding}
                </p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.9rem', color: '#5b21b6' }}>Proposed Solution</h4>
                <p style={{ fontSize: '0.9rem', color: '#334155', whiteSpace: 'pre-wrap' }}>
                  {viewingIdea.ideaDetails.proposedSolution}
                </p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.9rem', color: '#5b21b6' }}>Key Features</h4>
                <p style={{ fontSize: '0.9rem', color: '#334155', whiteSpace: 'pre-wrap' }}>
                  {viewingIdea.ideaDetails.keyFeatures}
                </p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.9rem', color: '#5b21b6' }}>Expected Impact</h4>
                <p style={{ fontSize: '0.9rem', color: '#334155', whiteSpace: 'pre-wrap' }}>
                  {viewingIdea.ideaDetails.expectedImpact}
                </p>
              </div>
              {viewingIdea.ideaDetails.techStack && (
                <div>
                  <h4 style={{ fontSize: '0.9rem', color: '#5b21b6' }}>Technology / Tools</h4>
                  <p style={{ fontSize: '0.9rem', color: '#334155' }}>
                    {viewingIdea.ideaDetails.techStack}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
