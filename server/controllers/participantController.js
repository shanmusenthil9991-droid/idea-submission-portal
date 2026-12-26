const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Participant = require('../models/Participant');
const OTPGeneration = require('../models/OTPGeneration');
const ProblemStatement = require('../models/ProblemStatement');
const Selection = require('../models/Selection');
const Submission = require('../models/Submission');
const { getCurrentEvent, syncParticipantTimers } = require('../services/eventService');
const { getCookieOptions } = require('../middleware/auth');
const { getJwtSecret } = require('../utils/crypto');
const {
  SELECTION_DURATION_MS,
  PREPARATION_DURATION_MS,
  SUBMISSION_DURATION_MS,
} = require('../utils/constants');

exports.login = async (req, res, next) => {
  try {
    const { name, email, otp } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Participant Name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email ID is required.' });
    }
    if (!otp || !String(otp).trim()) {
      return res.status(400).json({ message: 'Common OTP is required.' });
    }

    const event = await getCurrentEvent();
    if (event.status === 'not_started') {
      return res.status(403).json({
        message: 'The event has not started yet. Please wait for the administrator to start the event.',
      });
    }
    if (event.status === 'paused') {
      return res.status(403).json({
        message: 'The event is currently paused. Please wait for the administrator to resume it.',
      });
    }
    if (event.status === 'ended') {
      return res.status(403).json({
        message: 'The event has ended. New logins are no longer accepted.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const participant = await Participant.findOne({ email: normalizedEmail });
    if (!participant) {
      return res.status(403).json({
        message: 'This Email ID is not authorized for the event.',
      });
    }

    if (participant.hasLoggedIn) {
      return res.status(409).json({
        message: 'This Email ID has already completed login. Duplicate logins are not permitted.',
      });
    }

    const activeOtp = await OTPGeneration.findOne({
      eventId: event._id,
      isActive: true,
    }).sort({ generationNumber: -1 });

    if (!activeOtp) {
      return res.status(400).json({
        message: 'No active Common OTP is available. Please ask the administrator to generate an OTP.',
      });
    }

    const isOtpValid = await bcrypt.compare(String(otp).trim(), activeOtp.otpHash);
    if (!isOtpValid) {
      return res.status(401).json({
        message: 'Invalid or outdated Common OTP. Please enter the latest OTP shared by the administrator.',
      });
    }

    const now = new Date();

    participant.name = name.trim();
    participant.hasLoggedIn = true;
    participant.isCurrentlyLoggedIn = true;
    participant.loggedInAt = now;
    participant.loggedOutAt = null;
    participant.otpUsedNumber = activeOtp.generationNumber;
    if (!participant.selectionStartedAt) {
      participant.selectionStartedAt = now;
      participant.selectionDeadlineAt = new Date(now.getTime() + SELECTION_DURATION_MS);
      participant.selectionExpired = false;
    }
    await participant.save();

    const token = jwt.sign(
      { id: participant._id, role: 'participant', email: participant.email },
      getJwtSecret(),
      { expiresIn: '12h' }
    );

    res.cookie('participantToken', token, getCookieOptions(12 * 60 * 60 * 1000));
    res.json({
      message: 'Login successful! Your 10-minute Problem Statement selection timer has started.',
      participant: {
        id: participant._id,
        name: participant.name,
        email: participant.email,
        selectionStartedAt: participant.selectionStartedAt,
        selectionDeadlineAt: participant.selectionDeadlineAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res) => {
  try {
    const token = req.cookies?.participantToken;
    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      if (decoded?.role === 'participant' && decoded?.id) {
        await Participant.findByIdAndUpdate(decoded.id, {
          $set: {
            hasLoggedIn: false,
            isCurrentlyLoggedIn: false,
            loggedOutAt: new Date(),
          },
        });
      }
    }
  } catch {
    // Ignore invalid/expired token on logout
  }

  const opts = {
    ...getCookieOptions(0),
    expires: new Date(0),
  };
  res.cookie('participantToken', '', opts);
  res.clearCookie('participantToken', opts);
  res.json({ message: 'Logged out successfully.' });
};

exports.getProfile = async (req, res, next) => {
  try {
    const [event, timerState, submission] = await Promise.all([
      getCurrentEvent(),
      syncParticipantTimers(req.participant),
      Submission.findOne({ participantId: req.participant._id }),
    ]);

    res.json({
      participant: {
        id: req.participant._id,
        name: req.participant.name,
        email: req.participant.email,
        loggedInAt: req.participant.loggedInAt,
        selectionStartedAt: req.participant.selectionStartedAt,
        selectionDeadlineAt: req.participant.selectionDeadlineAt,
        selectedAt: req.participant.selectedAt,
        ideaUnlockAt: req.participant.ideaUnlockAt,
      },
      eventStatus: event.status,
      ...timerState,
      hasSubmitted: Boolean(submission),
      submission: submission
        ? {
            ideaTitle: submission.ideaTitle,
            submittedAt: submission.submittedAt,
          }
        : null,
    });
  } catch (err) {
    next(err);
  }
};

exports.getProblemStatements = async (req, res, next) => {
  try {
    const takenSelections = await Selection.find().select('problemStatementId').lean();
    const takenIds = takenSelections.map((s) => s.problemStatementId);

    const problemStatements = await ProblemStatement.find({
      _id: { $nin: takenIds },
    }).sort({ psNumber: 1 });

    res.json({ problemStatements });
  } catch (err) {
    next(err);
  }
};

exports.selectProblemStatement = async (req, res, next) => {
  try {
    const { problemStatementId } = req.body;
    if (!problemStatementId) {
      return res.status(400).json({ message: 'Problem Statement ID is required.' });
    }

    const event = await getCurrentEvent();
    if (event.status === 'paused') {
      return res.status(403).json({ message: 'The event is currently paused.' });
    }
    if (event.status === 'ended') {
      return res.status(403).json({ message: 'The event has ended. Selections are closed.' });
    }

    const existingSelection = await Selection.findOne({ participantId: req.participant._id });
    if (existingSelection) {
      return res.status(409).json({
        message: 'You have already selected a Problem Statement. Selection cannot be changed.',
      });
    }

    const timerState = await syncParticipantTimers(req.participant);
    if (timerState.selectionExpired || timerState.selectionRemainingSeconds <= 0) {
      return res.status(403).json({
        message: 'Your 10-minute selection window has expired.',
      });
    }

    const ps = await ProblemStatement.findById(problemStatementId);
    if (!ps) {
      return res.status(404).json({ message: 'Problem Statement not found.' });
    }

    const alreadyTaken = await Selection.findOne({ problemStatementId: ps._id });
    if (alreadyTaken) {
      return res.status(409).json({
        message: 'This Problem Statement has already been selected by another participant. Please choose another one.',
      });
    }

    const now = new Date();
    const ideaUnlockAt = new Date(now.getTime() + PREPARATION_DURATION_MS);

    let selection;
    try {
      selection = await Selection.create({
        participantId: req.participant._id,
        problemStatementId: ps._id,
        psNumber: ps.psNumber,
        psCode: ps.psCode,
        psTitle: ps.title,
        selectedAt: now,
      });
    } catch (createErr) {
      if (createErr.code === 11000) {
        return res.status(409).json({
          message: 'This Problem Statement was just selected by another participant. Please choose another one.',
        });
      }
      throw createErr;
    }

    req.participant.selectedAt = now;
    req.participant.ideaUnlockAt = ideaUnlockAt;
    req.participant.ideaSubmissionDeadlineAt = new Date(
      ideaUnlockAt.getTime() + SUBMISSION_DURATION_MS
    );
    req.participant.ideaSubmissionExpired = false;
    await req.participant.save();

    res.status(201).json({
      message: `${ps.psCode} selected permanently! Your 10-minute idea preparation timer has started.`,
      selection,
      ideaUnlockAt,
      ideaUnlockRemainingSeconds: Math.ceil(PREPARATION_DURATION_MS / 1000),
    });
  } catch (err) {
    next(err);
  }
};

exports.getSelectionStatus = async (req, res, next) => {
  try {
    const [event, timerState, submission] = await Promise.all([
      getCurrentEvent(),
      syncParticipantTimers(req.participant),
      Submission.findOne({ participantId: req.participant._id }),
    ]);

    res.json({
      eventStatus: event.status,
      ...timerState,
      hasSubmitted: Boolean(submission),
    });
  } catch (err) {
    next(err);
  }
};

exports.getIdeaUnlockStatus = async (req, res, next) => {
  try {
    const [event, timerState, submission] = await Promise.all([
      getCurrentEvent(),
      syncParticipantTimers(req.participant),
      Submission.findOne({ participantId: req.participant._id }),
    ]);

    if (!timerState.hasSelected) {
      return res.status(400).json({
        message: 'No Problem Statement selected yet.',
        hasSelected: false,
        selectionExpired: timerState.selectionExpired,
      });
    }

    const ps = await ProblemStatement.findById(timerState.selection.problemStatementId);

    res.json({
      eventStatus: event.status,
      serverTime: timerState.serverTime,
      hasSelected: true,
      selection: timerState.selection,
      problemStatement: ps,
      isIdeaUnlocked: timerState.isIdeaUnlocked,
      ideaUnlockRemainingSeconds: timerState.ideaUnlockRemainingSeconds,
      ideaUnlockAt: req.participant.ideaUnlockAt,
      ideaSubmissionRemainingSeconds: timerState.ideaSubmissionRemainingSeconds,
      ideaSubmissionExpired: timerState.ideaSubmissionExpired,
      hasSubmitted: Boolean(submission),
    });
  } catch (err) {
    next(err);
  }
};

exports.submitIdea = async (req, res, next) => {
  try {
    const {
      ideaTitle,
      problemUnderstanding,
      proposedSolution,
      keyFeatures,
      expectedImpact,
      techStack,
    } = req.body;

    if (
      !ideaTitle?.trim() ||
      !problemUnderstanding?.trim() ||
      !proposedSolution?.trim() ||
      !keyFeatures?.trim() ||
      !expectedImpact?.trim()
    ) {
      return res.status(400).json({
        message: 'All required idea fields must be completed.',
      });
    }

    const event = await getCurrentEvent();
    if (event.status === 'paused') {
      return res.status(403).json({ message: 'The event is currently paused.' });
    }
    if (event.status === 'ended') {
      return res.status(403).json({ message: 'The event has ended. Submissions are closed.' });
    }

    const timerState = await syncParticipantTimers(req.participant);
    if (!timerState.hasSelected) {
      return res.status(400).json({ message: 'You must select a Problem Statement first.' });
    }

    if (!timerState.isIdeaUnlocked) {
      return res.status(403).json({
        message: `Idea submission is locked until the 10-minute preparation timer completes (${timerState.ideaUnlockRemainingSeconds}s remaining).`,
      });
    }

    if (timerState.ideaSubmissionExpired || timerState.ideaSubmissionRemainingSeconds <= 0) {
      return res.status(403).json({
        message: 'Your 10-minute idea submission window has expired.',
      });
    }

    const existingSubmission = await Submission.findOne({ participantId: req.participant._id });
    if (existingSubmission) {
      return res.status(409).json({
        message: 'You have already submitted your idea. Duplicate submissions are not allowed.',
      });
    }

    const submission = await Submission.create({
      participantId: req.participant._id,
      selectionId: timerState.selection._id,
      problemStatementId: timerState.selection.problemStatementId,
      ideaTitle: ideaTitle.trim(),
      problemUnderstanding: problemUnderstanding.trim(),
      proposedSolution: proposedSolution.trim(),
      keyFeatures: keyFeatures.trim(),
      expectedImpact: expectedImpact.trim(),
      techStack: techStack ? techStack.trim() : '',
      submittedAt: new Date(),
    });

    res.status(201).json({
      message: 'Your idea has been submitted successfully!',
      submission,
    });
  } catch (err) {
    next(err);
  }
};

exports.getSubmissionStatus = async (req, res, next) => {
  try {
    const [timerState, submission] = await Promise.all([
      syncParticipantTimers(req.participant),
      Submission.findOne({ participantId: req.participant._id }),
    ]);

    const selection = timerState.selection;
    const isExpired = Boolean(!submission && timerState.ideaSubmissionExpired);

    res.json({
      participantName: req.participant.name,
      participantEmail: req.participant.email,
      selectedPsNumber: selection ? selection.psCode : null,
      selectedPsTitle: selection ? selection.psTitle : null,
      hasSubmitted: Boolean(submission),
      ideaSubmissionExpired: isExpired,
      submissionStatus: submission
        ? 'Submitted'
        : isExpired
        ? 'Time Expired'
        : 'Pending',
      submittedAt: submission ? submission.submittedAt : null,
    });
  } catch (err) {
    next(err);
  }
};
