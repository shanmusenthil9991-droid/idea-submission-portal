require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Participant = require('../models/Participant');
const ProblemStatement = require('../models/ProblemStatement');
const Event = require('../models/Event');
const AUTHORIZED_EMAILS = require('./authorizedEmails');
const PROBLEM_STATEMENTS = require('./problemStatementsData');

/**
 * Ensures initial Admin, Event, 27 authorized participant emails, and 30 problem statements exist.
 * Idempotent: does not overwrite existing participant logins or admin-edited PS descriptions.
 */
async function ensureInitialSeed() {
  const adminUsername = (process.env.ADMIN_USERNAME || 'shanmugayini').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Shanmuga03@';

  const existingAdmin = await Admin.findOne({ username: adminUsername });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await Admin.create({
      username: adminUsername,
      passwordHash,
      role: 'admin',
    });
    console.log(`Seeded initial admin: ${adminUsername}`);
  }

  let event = await Event.findOne();
  if (!event) {
    event = await Event.create({
      name: 'Full Stack Software Development Community - Idea Submission Event',
      status: 'not_started',
      otpGenerationCount: 0,
      ideasReleased: false,
    });
    console.log('Seeded default event');
  }

  const emailOps = AUTHORIZED_EMAILS.map((email) => ({
    updateOne: {
      filter: { email: email.toLowerCase() },
      update: { $setOnInsert: { email: email.toLowerCase() } },
      upsert: true,
    },
  }));
  const emailRes = await Participant.bulkWrite(emailOps);

  const psOps = PROBLEM_STATEMENTS.map((ps) => ({
    updateOne: {
      filter: { psNumber: ps.psNumber },
      update: { $setOnInsert: ps },
      upsert: true,
    },
  }));
  const psRes = await ProblemStatement.bulkWrite(psOps);

  return {
    emailsUpserted: emailRes.upsertedCount || 0,
    psUpserted: psRes.upsertedCount || 0,
  };
}

if (require.main === module) {
  connectDB()
    .then(async () => {
      const result = await ensureInitialSeed();
      console.log('Seed completed:', result);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = ensureInitialSeed;
