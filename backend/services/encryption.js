const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';

/**
 * Encrypt plaintext using AES-256-CBC.
 * Returns string in format: "iv_hex:ciphertext_hex"
 */
const encrypt = (text) => {
  if (!text) return '';

  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  // Generate a fresh random IV for each encryption (more secure than a static IV)
  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  // Prefix the IV so we can decrypt later
  return `${iv.toString('hex')}:${encrypted}`;
};

/**
 * Decrypt ciphertext back to plaintext.
 * Expects input in format: "iv_hex:ciphertext_hex"
 */
const decrypt = (encryptedText) => {
  if (!encryptedText) return '';

  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  const [ivHex, ciphertext] = encryptedText.split(':');

  if (!ivHex || !ciphertext) {
    throw new Error('Invalid encrypted text format');
  }

  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
};

module.exports = { encrypt, decrypt };
