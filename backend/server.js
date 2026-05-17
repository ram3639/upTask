require('dotenv').config();

const express = require('express');
const cors = require('cors');
const passport = require('./config/passport');
const connectDB = require('./config/db');
const { initializeFirebase } = require('./config/firebase');
const { startReminderCron } = require('./jobs/reminderCron');

// ─── Initialize Express ────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ─────────────────────────────────────────────
app.use((req, res, next) => {
  console.log(`[REQ] ${req.method} ${req.url}`);
  next();
});
app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || 'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:3001'
    ],
    credentials: true,
  })
);

// Raw body for Razorpay webhook signature verification
app.use('/api/payment/webhook', express.raw({ type: 'application/json' }));

// JSON parsing for all other routes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Passport initialization (no sessions — JWT only)
app.use(passport.initialize());

// ─── Routes ─────────────────────────────────────────────────
app.use('/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/scraper', require('./routes/scraper'));

// ─── Health Check ───────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ─── Global Error Handler ───────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

// ─── Start Server ───────────────────────────────────────────
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Initialize Firebase (graceful — won't crash if not configured)
    initializeFirebase();

    // Start reminder cron job
    startReminderCron();

    // Redis connects automatically on import (config/redis.js)

    app.listen(PORT, () => {
      console.log(`
  ╔═══════════════════════════════════════════╗
  ║                                           ║
  ║   [OK] upTask API running on port ${PORT}      ║
  ║   [INFO] Environment: ${process.env.NODE_ENV || 'development'}        ║
  ║                                           ║
  ╚═══════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('[ERROR] Server startup failed:', error);
    process.exit(1);
  }
};

startServer();
