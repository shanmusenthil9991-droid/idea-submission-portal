import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const publicApi = {
  getEventStatus: () => api.get('/event/public-status'),
};

export const adminApi = {
  login: (data) => api.post('/admin/login', data),
  logout: () => api.post('/admin/logout'),
  getDashboard: () => api.get('/admin/dashboard'),
  generateOtp: () => api.post('/admin/generate-otp'),
  getOtpStatus: () => api.get('/admin/otp-status'),
  getParticipants: () => api.get('/admin/participants'),
  importParticipants: () => api.post('/admin/participants/import'),
  getProblemStatements: () => api.get('/admin/problem-statements'),
  updateProblemStatement: (id, data) => api.put(`/admin/problem-statements/${id}`, data),
  getSelections: () => api.get('/admin/selections'),
  getSubmissions: () => api.get('/admin/submissions'),
  startEvent: () => api.post('/admin/event/start'),
  pauseEvent: () => api.post('/admin/event/pause'),
  resumeEvent: () => api.post('/admin/event/resume'),
  endEvent: () => api.post('/admin/event/end'),
  releaseIdeas: () => api.post('/admin/event/release-ideas'),
  getReportUrl: (format) =>
    `${import.meta.env.VITE_API_URL || '/api'}/admin/reports?format=${format}`,
};

export const participantApi = {
  login: (data) => api.post('/participant/login', data),
  logout: () => api.post('/participant/logout'),
  getProfile: () => api.get('/participant/profile'),
  getProblemStatements: () => api.get('/participant/problem-statements'),
  selectPs: (problemStatementId) => api.post('/participant/select-ps', { problemStatementId }),
  getSelectionStatus: () => api.get('/participant/selection-status'),
  getIdeaUnlockStatus: () => api.get('/participant/idea-unlock-status'),
  submitIdea: (data) => api.post('/participant/submit-idea', data),
  getSubmissionStatus: () => api.get('/participant/submission-status'),
};

export default api;
