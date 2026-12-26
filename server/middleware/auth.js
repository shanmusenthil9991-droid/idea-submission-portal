const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Participant = require('../models/Participant');
const { getJwtSecret } = require('../utils/crypto');

const getCookieOptions = (maxAgeMs) => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: maxAgeMs,
    path: '/',
  };
};

const requireAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.adminToken;
    if (!token) {
      return res.status(401).json({ message: 'Admin authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found.' });
    }

    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired admin session.' });
  }
};

const requireParticipant = async (req, res, next) => {
  try {
    const token = req.cookies?.participantToken;
    if (!token) {
      return res.status(401).json({ message: 'Participant authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== 'participant') {
      return res.status(403).json({ message: 'Access denied. Participant role required.' });
    }

    const participant = await Participant.findById(decoded.id);
    if (!participant || !participant.hasLoggedIn) {
      return res.status(401).json({ message: 'Participant session is invalid.' });
    }

    req.participant = participant;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired participant session.' });
  }
};

module.exports = {
  getCookieOptions,
  requireAdmin,
  requireParticipant,
};
