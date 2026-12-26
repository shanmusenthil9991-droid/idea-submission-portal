import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ParticipantLogin from './pages/participant/ParticipantLogin';
import ProblemSelection from './pages/participant/ProblemSelection';
import PreparationTimer from './pages/participant/PreparationTimer';
import IdeaSubmission from './pages/participant/IdeaSubmission';
import ThankYou from './pages/participant/ThankYou';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Admin Portal */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Participant Portal */}
        <Route path="/participant/login" element={<ParticipantLogin />} />
        <Route path="/participant/select-ps" element={<ProblemSelection />} />
        <Route path="/participant/prepare" element={<PreparationTimer />} />
        <Route path="/participant/submit-idea" element={<IdeaSubmission />} />
        <Route path="/participant/thank-you" element={<ThankYou />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
