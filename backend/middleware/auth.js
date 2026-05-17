const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * JWT authentication middleware.
 * Extracts Bearer token from Authorization header,
 * verifies it, and attaches the user to req.user.
 */
const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if this is a temporary MFA-pending token
    if (decoded.mfaPending) {
      return res.status(403).json({ error: 'MFA verification required.' });
    }

    const user = await User.findById(decoded.userId).select('-mfaSecret');

    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    return res.status(500).json({ error: 'Authentication failed.' });
  }
};

/**
 * Pro-tier middleware. Must be used after auth middleware.
 */
const requirePro = (req, res, next) => {
  if (!req.user.isPro) {
    return res.status(403).json({ error: 'Pro subscription required.' });
  }
  next();
};

module.exports = { auth, requirePro };
