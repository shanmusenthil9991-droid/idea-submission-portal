const Event = require('../models/Event');
const Selection = require('../models/Selection');
const Submission = require('../models/Submission');
const { SUBMISSION_DURATION_MS } = require('../utils/constants');

/**
 * Retrieves the singleton Event document, creating one if missing.
 */
async function getCurrentEvent() {
  let event = await Event.findOne();
  if (!event) {
    event = await Event.create({
      name: 'Full Stack Software Development Community - Idea Submission Event',
      status: 'not_started',
      otpGenerationCount: 0,
    });
  }
  return event;
}

/**
 * Computes authoritative server-side remaining seconds for selection and idea unlock.
 * Automatically marks selectionExpired = true when the 10-minute window lapses without selection.
 */
async function syncParticipantTimers(participant) {
  const now = new Date();
  const selection = await Selection.findOne({ participantId: participant._id });

  let selectionRemainingSeconds = 0;
  if (!selection && participant.selectionDeadlineAt) {
    const diffMs = participant.selectionDeadlineAt.getTime() - now.getTime();
    if (diffMs <= 0) {
      if (!participant.selectionExpired) {
        participant.selectionExpired = true;
        await participant.save();
      }
      selectionRemainingSeconds = 0;
    } else {
      selectionRemainingSeconds = Math.ceil(diffMs / 1000);
    }
  }

  let ideaUnlockRemainingSeconds = 0;
  let isIdeaUnlocked = false;
  let ideaSubmissionRemainingSeconds = 0;
  let ideaSubmissionExpired = Boolean(participant.ideaSubmissionExpired);

  if (selection && participant.ideaUnlockAt) {
    const unlockDiffMs = participant.ideaUnlockAt.getTime() - now.getTime();
    if (unlockDiffMs <= 0) {
      isIdeaUnlocked = true;
      ideaUnlockRemainingSeconds = 0;

      const submissionDeadline =
        participant.ideaSubmissionDeadlineAt ||
        new Date(participant.ideaUnlockAt.getTime() + SUBMISSION_DURATION_MS);
      const subDiffMs = submissionDeadline.getTime() - now.getTime();

      if (subDiffMs <= 0) {
        ideaSubmissionRemainingSeconds = 0;
        const existingSub = await Submission.findOne({ participantId: participant._id }).lean();
        if (!existingSub && !participant.ideaSubmissionExpired) {
          participant.ideaSubmissionExpired = true;
          await participant.save();
          ideaSubmissionExpired = true;
        }
      } else {
        ideaSubmissionRemainingSeconds = Math.ceil(subDiffMs / 1000);
      }
    } else {
      ideaUnlockRemainingSeconds = Math.ceil(unlockDiffMs / 1000);
    }
  }

  return {
    serverTime: now.toISOString(),
    hasSelected: Boolean(selection),
    selection,
    selectionExpired: participant.selectionExpired,
    selectionRemainingSeconds,
    isIdeaUnlocked,
    ideaUnlockRemainingSeconds,
    ideaSubmissionRemainingSeconds,
    ideaSubmissionExpired,
  };
}

module.exports = {
  getCurrentEvent,
  syncParticipantTimers,
};
