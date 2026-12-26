const crypto = require('crypto');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'fsdc_dev_jwt_secret_change_in_production';

const getEncryptionKey = () => {
  const raw = process.env.OTP_ENCRYPTION_SECRET || getJwtSecret();
  return crypto.createHash('sha256').update(raw).digest();
};

const generateOtpCode = () => {
  return String(crypto.randomInt(100000, 1000000));
};

const encryptOtp = (plainOtp) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  let encrypted = cipher.update(plainOtp, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
};

const decryptOtp = (payload) => {
  if (!payload || !payload.includes(':')) return null;
  const [ivHex, authTagHex, encryptedHex] = payload.split(':');
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

module.exports = {
  getJwtSecret,
  generateOtpCode,
  encryptOtp,
  decryptOtp,
};
