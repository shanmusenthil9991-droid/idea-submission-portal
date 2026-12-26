const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ExcelJS = require('exceljs');
const Admin = require('../models/Admin');
const Participant = require('../models/Participant');
const OTPGeneration = require('../models/OTPGeneration');
const ProblemStatement = require('../models/ProblemStatement');
const Selection = require('../models/Selection');
const Submission = require('../models/Submission');
const AUTHORIZED_EMAILS = require('../seed/authorizedEmails');
const { getCurrentEvent } = require('../services/eventService');
const { getCookieOptions } = require('../middleware/auth');
const {
  getJwtSecret,
  generateOtpCode,
  encryptOtp,
  decryptOtp,
} = require('../utils/crypto');
const {
  MAX_OTP_GENERATIONS,
  OTP_COOLDOWN_SECONDS,
} = require('../utils/constants');

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const admin = await Admin.findOne({ username: username.trim().toLowerCase() });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const token = jwt.sign(
      { id: admin._id, role: 'admin', username: admin.username },
      getJwtSecret(),
      { expiresIn: '12h' }
    );

    res.cookie('adminToken', token, getCookieOptions(12 * 60 * 60 * 1000));
    res.json({
      message: 'Admin login successful.',
      admin: { username: admin.username, role: admin.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res) => {
  const opts = {
    ...getCookieOptions(0),
    expires: new Date(0),
  };
  res.cookie('adminToken', '', opts);
  res.clearCookie('adminToken', opts);
  res.json({ message: 'Admin logged out successfully.' });
};

exports.getDashboard = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    const [
      totalAuthorizedParticipants,
      totalLoggedInParticipants,
      totalProblemStatements,
      totalSelections,
      totalSubmissions,
      expiredParticipants,
    ] = await Promise.all([
      Participant.countDocuments(),
      Participant.countDocuments({ hasLoggedIn: true }),
      ProblemStatement.countDocuments(),
      Selection.countDocuments(),
      Submission.countDocuments(),
      Participant.countDocuments({ selectionExpired: true }),
    ]);

    const pendingSubmissions = Math.max(0, totalLoggedInParticipants - totalSubmissions);

    res.json({
      stats: {
        totalAuthorizedParticipants,
        totalLoggedInParticipants,
        totalProblemStatements,
        totalSelections,
        totalSubmissions,
        pendingSubmissions,
        expiredParticipants,
        currentOtpGenerationNumber: event.otpGenerationCount,
        maxOtpGenerations: MAX_OTP_GENERATIONS,
        eventStatus: event.status,
        ideasReleased: event.ideasReleased,
      },
      event,
      admin: req.admin,
    });
  } catch (err) {
    next(err);
  }
};

exports.generateOtp = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();

    if (event.status === 'ended') {
      return res.status(400).json({ message: 'Cannot generate OTP after the event has ended.' });
    }

    if (event.otpGenerationCount >= MAX_OTP_GENERATIONS) {
      return res.status(400).json({
        message: `Maximum limit of ${MAX_OTP_GENERATIONS} OTP generations reached.`,
      });
    }

    const latestOtp = await OTPGeneration.findOne({ eventId: event._id }).sort({
      generationNumber: -1,
    });

    const now = new Date();
    if (latestOtp && latestOtp.cooldownEndsAt > now) {
      const remaining = Math.ceil((latestOtp.cooldownEndsAt.getTime() - now.getTime()) / 1000);
      return res.status(429).json({
        message: `Please wait ${remaining} seconds before generating the next OTP.`,
        cooldownRemainingSeconds: remaining,
      });
    }

    // Deactivate all previous active OTPs for new logins
    await OTPGeneration.updateMany(
      { eventId: event._id, isActive: true },
      { $set: { isActive: false } }
    );

    const nextNumber = event.otpGenerationCount + 1;
    const plainOtp = generateOtpCode();
    const otpHash = await bcrypt.hash(plainOtp, 10);
    const otpEncrypted = encryptOtp(plainOtp);
    const cooldownEndsAt = new Date(now.getTime() + OTP_COOLDOWN_SECONDS * 1000);

    const otpDoc = await OTPGeneration.create({
      eventId: event._id,
      generationNumber: nextNumber,
      otpHash,
      otpEncrypted,
      isActive: true,
      generatedAt: now,
      cooldownEndsAt,
    });

    event.otpGenerationCount = nextNumber;
    await event.save();

    res.status(201).json({
      message: `Common OTP #${nextNumber} generated successfully.`,
      otp: {
        generationNumber: otpDoc.generationNumber,
        maxGenerations: MAX_OTP_GENERATIONS,
        currentOtp: plainOtp,
        generatedAt: otpDoc.generatedAt,
        cooldownEndsAt: otpDoc.cooldownEndsAt,
        cooldownRemainingSeconds: OTP_COOLDOWN_SECONDS,
        canGenerate: nextNumber < MAX_OTP_GENERATIONS,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getOtpStatus = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    const latestOtp = await OTPGeneration.findOne({ eventId: event._id }).sort({
      generationNumber: -1,
    });
    const history = await OTPGeneration.find({ eventId: event._id })
      .sort({ generationNumber: -1 })
      .select('generationNumber isActive generatedAt cooldownEndsAt');

    const now = new Date();
    let cooldownRemainingSeconds = 0;
    if (latestOtp && latestOtp.cooldownEndsAt > now) {
      cooldownRemainingSeconds = Math.ceil(
        (latestOtp.cooldownEndsAt.getTime() - now.getTime()) / 1000
      );
    }

    const currentOtp = latestOtp && latestOtp.isActive ? decryptOtp(latestOtp.otpEncrypted) : null;

    res.json({
      generationNumber: event.otpGenerationCount,
      maxGenerations: MAX_OTP_GENERATIONS,
      currentOtp,
      generatedAt: latestOtp ? latestOtp.generatedAt : null,
      cooldownRemainingSeconds,
      canGenerate:
        event.otpGenerationCount < MAX_OTP_GENERATIONS &&
        cooldownRemainingSeconds === 0 &&
        event.status !== 'ended',
      history,
    });
  } catch (err) {
    next(err);
  }
};

exports.getParticipants = async (req, res, next) => {
  try {
    const participants = await Participant.find().sort({ email: 1 }).lean();
    const selections = await Selection.find().lean();
    const submissions = await Submission.find().lean();

    const selectionMap = new Map(selections.map((s) => [String(s.participantId), s]));
    const submissionMap = new Map(submissions.map((s) => [String(s.participantId), s]));

    const now = new Date();
    const enriched = participants.map((p) => {
      const sel = selectionMap.get(String(p._id));
      const sub = submissionMap.get(String(p._id));
      const isExpired =
        p.selectionExpired ||
        (!sel && p.selectionDeadlineAt && new Date(p.selectionDeadlineAt) <= now);

      return {
        ...p,
        selectionExpired: isExpired,
        hasSelected: Boolean(sel),
        selectedPsCode: sel ? sel.psCode : null,
        selectedPsTitle: sel ? sel.psTitle : null,
        hasSubmitted: Boolean(sub),
        submittedAt: sub ? sub.submittedAt : null,
      };
    });

    res.json({ participants: enriched });
  } catch (err) {
    next(err);
  }
};

exports.importParticipants = async (req, res, next) => {
  try {
    const ops = AUTHORIZED_EMAILS.map((email) => ({
      updateOne: {
        filter: { email: email.toLowerCase() },
        update: { $setOnInsert: { email: email.toLowerCase() } },
        upsert: true,
      },
    }));
    const result = await Participant.bulkWrite(ops);
    const total = await Participant.countDocuments();
    res.json({
      message: `Authorized participant emails verified (${total} total).`,
      upsertedCount: result.upsertedCount || 0,
      total,
    });
  } catch (err) {
    next(err);
  }
};

exports.getProblemStatements = async (req, res, next) => {
  try {
    const problemStatements = await ProblemStatement.find().sort({ psNumber: 1 });
    res.json({ problemStatements });
  } catch (err) {
    next(err);
  }
};

exports.updateProblemStatement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { description, solutionGuidance } = req.body;

    if (!description || !description.trim() || !solutionGuidance || !solutionGuidance.trim()) {
      return res.status(400).json({
        message: 'Both description and solution guidance are required.',
      });
    }

    // Preserve psNumber, psCode, category, and original title
    const updated = await ProblemStatement.findByIdAndUpdate(
      id,
      {
        $set: {
          description: description.trim(),
          solutionGuidance: solutionGuidance.trim(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Problem statement not found.' });
    }

    res.json({
      message: `${updated.psCode} updated successfully.`,
      problemStatement: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.getSelections = async (req, res, next) => {
  try {
    const selections = await Selection.find()
      .populate('participantId', 'name email loggedInAt selectionExpired')
      .sort({ selectedAt: -1 });
    res.json({ selections });
  } catch (err) {
    next(err);
  }
};

exports.getSubmissions = async (req, res, next) => {
  try {
    const [participants, selections, submissions, event] = await Promise.all([
      Participant.find().sort({ email: 1 }).lean(),
      Selection.find().lean(),
      Submission.find().lean(),
      getCurrentEvent(),
    ]);

    const selectionMap = new Map(selections.map((s) => [String(s.participantId), s]));
    const submissionMap = new Map(submissions.map((s) => [String(s.participantId), s]));
    const now = new Date();

    const records = participants.map((p, idx) => {
      const sel = selectionMap.get(String(p._id)) || null;
      const sub = submissionMap.get(String(p._id)) || null;
      const isExpired =
        p.selectionExpired ||
        (!sel && p.selectionDeadlineAt && new Date(p.selectionDeadlineAt) <= now);

      let submissionStatus = 'Not Logged In';
      if (sub) {
        submissionStatus = 'Submitted';
      } else if (sel) {
        submissionStatus = 'Not Submitted';
      } else if (isExpired) {
        submissionStatus = 'Selection Expired';
      } else if (p.hasLoggedIn) {
        submissionStatus = 'Selecting PS';
      }

      return {
        sNo: idx + 1,
        participantId: p._id,
        participantName: p.name || '-',
        participantEmail: p.email,
        hasLoggedIn: p.hasLoggedIn,
        loggedInAt: p.loggedInAt,
        selectionExpired: isExpired,
        selectedPsNumber: sel ? sel.psCode : '-',
        psNumberNumeric: sel ? sel.psNumber : null,
        selectedPsTitle: sel ? sel.psTitle : '-',
        selectionTime: sel ? sel.selectedAt : null,
        ideaTitle: sub ? sub.ideaTitle : '-',
        submissionTime: sub ? sub.submittedAt : null,
        submissionStatus,
        ideaDetails: sub || null,
      };
    });

    res.json({
      records,
      ideasReleased: event.ideasReleased,
    });
  } catch (err) {
    next(err);
  }
};

exports.exportReports = async (req, res, next) => {
  try {
    const format = (req.query.format || 'xlsx').toLowerCase();
    const [participants, selections, submissions] = await Promise.all([
      Participant.find().sort({ email: 1 }).lean(),
      Selection.find().lean(),
      Submission.find().lean(),
    ]);

    const selectionMap = new Map(selections.map((s) => [String(s.participantId), s]));
    const submissionMap = new Map(submissions.map((s) => [String(s.participantId), s]));
    const now = new Date();

    const rows = participants.map((p, idx) => {
      const sel = selectionMap.get(String(p._id));
      const sub = submissionMap.get(String(p._id));
      const isExpired =
        p.selectionExpired ||
        (!sel && p.selectionDeadlineAt && new Date(p.selectionDeadlineAt) <= now);

      let status = 'Not Logged In';
      if (sub) status = 'Submitted';
      else if (sel) status = 'Not Submitted';
      else if (isExpired) status = 'Selection Expired';
      else if (p.hasLoggedIn) status = 'Selecting PS';

      return {
        sNo: idx + 1,
        participantName: p.name || '',
        participantEmail: p.email,
        psNumber: sel ? sel.psCode : '',
        psTitle: sel ? sel.psTitle : '',
        selectionTime: sel ? new Date(sel.selectedAt).toISOString() : '',
        ideaTitle: sub ? sub.ideaTitle : '',
        problemUnderstanding: sub ? sub.problemUnderstanding : '',
        proposedSolution: sub ? sub.proposedSolution : '',
        keyFeatures: sub ? sub.keyFeatures : '',
        expectedImpact: sub ? sub.expectedImpact : '',
        techStack: sub ? sub.techStack : '',
        submissionTime: sub ? new Date(sub.submittedAt).toISOString() : '',
        submissionStatus: status,
      };
    });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Idea Submissions');
    sheet.columns = [
      { header: 'S.No', key: 'sNo', width: 8 },
      { header: 'Participant Name', key: 'participantName', width: 24 },
      { header: 'Participant Email', key: 'participantEmail', width: 38 },
      { header: 'Selected PS Number', key: 'psNumber', width: 16 },
      { header: 'Selected PS Title', key: 'psTitle', width: 42 },
      { header: 'Selection Time', key: 'selectionTime', width: 24 },
      { header: 'Idea Title', key: 'ideaTitle', width: 32 },
      { header: 'Problem Understanding', key: 'problemUnderstanding', width: 40 },
      { header: 'Proposed Solution', key: 'proposedSolution', width: 40 },
      { header: 'Key Features', key: 'keyFeatures', width: 36 },
      { header: 'Expected Impact', key: 'expectedImpact', width: 36 },
      { header: 'Technology / Tools', key: 'techStack', width: 26 },
      { header: 'Submission Time', key: 'submissionTime', width: 24 },
      { header: 'Submission Status', key: 'submissionStatus', width: 18 },
    ];
    sheet.getRow(1).font = { bold: true };
    rows.forEach((r) => sheet.addRow(r));

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="fsdc-idea-submissions-report.csv"'
      );
      await workbook.csv.write(res);
      return res.end();
    }

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="fsdc-idea-submissions-report.xlsx"'
    );
    await workbook.xlsx.write(res);
    return res.end();
  } catch (err) {
    next(err);
  }
};

exports.startEvent = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    if (event.status === 'active') {
      return res.status(400).json({ message: 'Event is already active.' });
    }
    if (event.status === 'paused') {
      return res.status(400).json({ message: 'Event is paused. Use Resume Event to continue.' });
    }

    const isRestartFromEnded = event.status === 'ended';

    if (isRestartFromEnded) {
      await Promise.all([
        OTPGeneration.deleteMany({ eventId: event._id }),
        Selection.deleteMany({}),
        Submission.deleteMany({}),
        Participant.updateMany(
          {},
          {
            $set: {
              name: '',
              hasLoggedIn: false,
              isCurrentlyLoggedIn: false,
              loggedInAt: null,
              loggedOutAt: null,
              otpUsedNumber: null,
              selectionStartedAt: null,
              selectionDeadlineAt: null,
              selectionExpired: false,
              selectedAt: null,
              ideaUnlockAt: null,
              ideaSubmissionDeadlineAt: null,
              ideaSubmissionExpired: false,
            },
          }
        ),
      ]);
      event.otpGenerationCount = 0;
      event.ideasReleased = false;
      event.startedAt = new Date();
      event.endedAt = null;
    } else {
      event.startedAt = event.startedAt || new Date();
    }

    event.status = 'active';
    event.pausedAt = null;
    await event.save();

    res.json({
      message: isRestartFromEnded
        ? 'New event started fresh! All OTPs, selections, submissions, and participant logins have been reset.'
        : 'Event started successfully.',
      event,
    });
  } catch (err) {
    next(err);
  }
};

exports.pauseEvent = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    if (event.status !== 'active') {
      return res.status(400).json({ message: 'Only an active event can be paused.' });
    }
    event.status = 'paused';
    event.pausedAt = new Date();
    await event.save();
    res.json({ message: 'Event paused.', event });
  } catch (err) {
    next(err);
  }
};

exports.resumeEvent = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    if (event.status !== 'paused') {
      return res.status(400).json({ message: 'Only a paused event can be resumed.' });
    }
    event.status = 'active';
    event.pausedAt = null;
    await event.save();
    res.json({ message: 'Event resumed.', event });
  } catch (err) {
    next(err);
  }
};

exports.endEvent = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    if (event.status === 'ended') {
      return res.status(400).json({ message: 'Event has already ended.' });
    }
    event.status = 'ended';
    event.endedAt = new Date();
    await event.save();

    await Promise.all([
      OTPGeneration.updateMany({ eventId: event._id, isActive: true }, { $set: { isActive: false } }),
      Participant.updateMany({}, { $set: { isCurrentlyLoggedIn: false } }),
    ]);

    res.json({
      message: 'Event ended and completely stopped. No further logins, selections, or submissions will be accepted.',
      event,
    });
  } catch (err) {
    next(err);
  }
};

exports.releaseIdeas = async (req, res, next) => {
  try {
    const event = await getCurrentEvent();
    const totalSubmissions = await Submission.countDocuments();
    const totalLoggedIn = await Participant.countDocuments({ hasLoggedIn: true });

    if (event.status !== 'ended' && totalSubmissions < totalLoggedIn) {
      return res.status(400).json({
        message: 'Ideas can only be released after all logged-in participants have submitted or the event is ended.',
      });
    }

    event.ideasReleased = true;
    await event.save();
    res.json({ message: 'All submitted ideas have been released for final reveal.', event });
  } catch (err) {
    next(err);
  }
};
