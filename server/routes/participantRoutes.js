const express = require('express');
const router = express.Router();
const participantController = require('../controllers/participantController');
const { requireParticipant } = require('../middleware/auth');

router.post('/login', participantController.login);
router.post('/logout', participantController.logout);

// Protected Participant Routes
router.use(requireParticipant);
router.get('/profile', participantController.getProfile);
router.get('/problem-statements', participantController.getProblemStatements);
router.post('/select-ps', participantController.selectProblemStatement);
router.get('/selection-status', participantController.getSelectionStatus);
router.get('/idea-unlock-status', participantController.getIdeaUnlockStatus);
router.post('/submit-idea', participantController.submitIdea);
router.get('/submission-status', participantController.getSubmissionStatus);

module.exports = router;
