const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/auth');

router.post('/login', adminController.login);
router.post('/logout', adminController.logout);

// Protected Admin Routes
router.use(requireAdmin);
router.get('/dashboard', adminController.getDashboard);
router.post('/generate-otp', adminController.generateOtp);
router.get('/otp-status', adminController.getOtpStatus);
router.get('/participants', adminController.getParticipants);
router.post('/participants/import', adminController.importParticipants);
router.get('/problem-statements', adminController.getProblemStatements);
router.put('/problem-statements/:id', adminController.updateProblemStatement);
router.get('/selections', adminController.getSelections);
router.get('/submissions', adminController.getSubmissions);
router.get('/reports', adminController.exportReports);
router.post('/event/start', adminController.startEvent);
router.post('/event/pause', adminController.pauseEvent);
router.post('/event/resume', adminController.resumeEvent);
router.post('/event/end', adminController.endEvent);
router.post('/event/release-ideas', adminController.releaseIdeas);

module.exports = router;
