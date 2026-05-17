const router = require('express').Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Otp = require('../models/Otp');
const { auth } = require('../middleware/auth');
const { sendVerificationEmail } = require('../utils/emailService');

// ─── Google OAuth Redirect ─────────────────────────────────
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

// ─── Google OAuth Callback ─────────────────────────────────
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=auth_failed`,
  }),
  async (req, res) => {
    try {
      const user = req.user;

      if (user.mfaEnabled) {
        // Issue a temporary token that requires MFA completion
        const tempToken = jwt.sign(
          { userId: user._id, mfaPending: true },
          process.env.JWT_SECRET,
          { expiresIn: '5m' }
        );
        return res.redirect(
          `${process.env.CLIENT_URL}/mfa?token=${tempToken}`
        );
      }

      // No MFA — issue full JWT immediately
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${token}`);
    } catch (error) {
      console.error('Auth callback error:', error);
      res.redirect(`${process.env.CLIENT_URL}/login?error=server_error`);
    }
  }
);

// ─── Local Registration (Sends OTP) ─────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    let { username } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required.' });
    }

    if (!username) {
      username = email.split('@')[0];
    }

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ error: 'User already exists.' });
    }

    // Generate 6 digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Remove any existing pending OTPs for this email
    await Otp.deleteMany({ email });

    // Store temporarily
    await Otp.create({
      email,
      password, // Stored in plain text temporarily in short-lived TTL index (or we could hash it now, but doing it later is fine)
      username,
      code
    });

    const emailSent = await sendVerificationEmail(email, code);
    if (!emailSent) {
      return res.status(500).json({ error: 'Failed to dispatch email.' });
    }

    res.json({ verificationRequired: true, email });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// ─── Verify Email & Complete Registration ────────────────────
router.post('/verify-email', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ error: 'Email and OTP code required.' });
    }

    // Find the OTP document
    const otpDoc = await Otp.findOne({ email, code });
    if (!otpDoc) {
      return res.status(400).json({ error: 'Invalid or expired verification code.' });
    }

    // Ensure user doesn't somehow exist already
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      await Otp.deleteMany({ email }); // cleanup
      return res.status(400).json({ error: 'User already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(otpDoc.password, salt);

    const user = await User.create({
      email: otpDoc.email,
      password: hashedPassword,
      username: otpDoc.username,
    });

    // Cleanup OTP
    await Otp.deleteMany({ email });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Verification failed.' });
  }
});

// ─── Local Login ───────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !user.password) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    if (user.mfaEnabled) {
      const tempToken = jwt.sign(
        { userId: user._id, mfaPending: true },
        process.env.JWT_SECRET,
        { expiresIn: '5m' }
      );
      return res.json({ mfaRequired: true, tempToken });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// ─── MFA Setup: Generate Secret + QR Code ──────────────────
router.post('/mfa/setup', auth, async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `upTask (${req.user.email})`,
      issuer: 'upTask',
    });

    // Temporarily store secret (not yet enabled)
    await User.findByIdAndUpdate(req.user._id, {
      mfaSecret: secret.base32,
    });

    // Generate QR code as data URL
    const qrDataUrl = await qrcode.toDataURL(secret.otpauth_url);

    res.json({
      secret: secret.base32,
      qrCode: qrDataUrl,
    });
  } catch (error) {
    console.error('MFA setup error:', error);
    res.status(500).json({ error: 'Failed to setup MFA.' });
  }
});

// ─── MFA Enable: Verify first token & activate MFA ────────
router.post('/mfa/enable', auth, async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user._id);

    if (!user.mfaSecret) {
      return res.status(400).json({ error: 'MFA not set up. Call /auth/mfa/setup first.' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({ error: 'Invalid verification code.' });
    }

    user.mfaEnabled = true;
    await user.save();

    res.json({ message: 'MFA enabled successfully.' });
  } catch (error) {
    console.error('MFA enable error:', error);
    res.status(500).json({ error: 'Failed to enable MFA.' });
  }
});

// ─── MFA Verify: Complete login for MFA-enabled users ──────
router.post('/mfa/verify', async (req, res) => {
  try {
    const { tempToken, token } = req.body;

    // Verify the temporary token
    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);

    if (!decoded.mfaPending) {
      return res.status(400).json({ error: 'Invalid MFA flow.' });
    }

    const user = await User.findById(decoded.userId);

    if (!user || !user.mfaEnabled) {
      return res.status(400).json({ error: 'MFA not enabled for this user.' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({ error: 'Invalid verification code.' });
    }

    // Issue full JWT
    const fullToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token: fullToken });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'MFA session expired. Please login again.' });
    }
    console.error('MFA verify error:', error);
    res.status(500).json({ error: 'MFA verification failed.' });
  }
});

// ─── MFA Disable ───────────────────────────────────────────
router.post('/mfa/disable', auth, async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user._id);

    // Verify current TOTP before disabling
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 1,
    });

    if (!verified) {
      return res.status(400).json({ error: 'Invalid verification code.' });
    }

    user.mfaEnabled = false;
    user.mfaSecret = null;
    await user.save();

    res.json({ message: 'MFA disabled successfully.' });
  } catch (error) {
    console.error('MFA disable error:', error);
    res.status(500).json({ error: 'Failed to disable MFA.' });
  }
});

// ─── Get Current User ──────────────────────────────────────
router.get('/me', auth, (req, res) => {
  res.json({
    _id: req.user._id,
    email: req.user.email,
    username: req.user.username,
    mfaEnabled: req.user.mfaEnabled,
    isPro: req.user.isPro,
    imapConfig: req.user.imapConfig,
  });
});

// ─── Update Profile ────────────────────────────────────────
router.patch('/profile', auth, async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ error: 'Username is required.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { username } },
      { new: true }
    ).select('-password -mfaSecret');

    res.json(updatedUser);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed up update profile.' });
  }
});

// ─── Register FCM Token ────────────────────────────────────
router.post('/fcm-token', auth, async (req, res) => {
  try {
    const { fcmToken } = req.body;

    if (!fcmToken) {
      return res.status(400).json({ error: 'FCM token required.' });
    }

    // Add token if not already present
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { fcmTokens: fcmToken },
    });

    res.json({ message: 'FCM token registered.' });
  } catch (error) {
    console.error('FCM token error:', error);
    res.status(500).json({ error: 'Failed to register FCM token.' });
  }
});

module.exports = router;
