const router = require('express').Router();
const { auth, requirePro } = require('../middleware/auth');
const { scrapeTasksFromUrl } = require('../services/scraper');
const { encrypt } = require('../services/encryption');
const { parseNlpTask } = require('../services/nlp');
const { invalidateCache } = require('../services/cache');
const { testImapConnection, syncEmailsForUser } = require('../services/emailScraper');
const Task = require('../models/Task');
const User = require('../models/User');

// ─── POST /api/scraper/parse — Scrape URL & create tasks ───
router.post('/parse', auth, requirePro, async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required.' });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format.' });
    }

    // Scrape the page
    const extracted = await scrapeTasksFromUrl(url);

    if (!extracted.length) {
      return res.json({
        message: 'No task-like content found on this page.',
        tasks: [],
      });
    }

    // Create tasks from extracted content
    const createdTasks = [];

    for (const item of extracted.slice(0, 50)) {
      // Limit to 50 tasks per scrape
      const parsed = parseNlpTask(item.text);

      const task = await Task.create({
        userId: req.user._id,
        encryptedText: encrypt(parsed.text),
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        dueDate: parsed.dueDate,
        isAllDay: parsed.isAllDay,
        source: 'scraper',
      });

      createdTasks.push({
        _id: task._id,
        text: parsed.text,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        dueDate: parsed.dueDate,
        source: 'scraper',
      });
    }

    // Invalidate cache
    await invalidateCache(req.user._id.toString());

    res.json({
      message: `${createdTasks.length} tasks imported from URL.`,
      tasks: createdTasks,
    });
  } catch (error) {
    console.error('Scraper route error:', error);
    res.status(500).json({ error: 'Failed to scrape URL.' });
  }
});

// ─── POST /api/scraper/preview — Preview without saving ────
router.post('/preview', auth, requirePro, async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required.' });
    }

    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format.' });
    }

    const extracted = await scrapeTasksFromUrl(url);

    const previews = extracted.slice(0, 50).map((item) => {
      const parsed = parseNlpTask(item.text);
      return {
        text: parsed.text,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        type: item.type,
      };
    });

    res.json({ items: previews, total: extracted.length });
  } catch (error) {
    console.error('Scraper preview error:', error);
    res.status(500).json({ error: 'Failed to preview URL.' });
  }
});

// ─── POST /api/scraper/email/config — Save IMAP Settings ───
router.post('/email/config', auth, requirePro, async (req, res) => {
  try {
    const { host, port, user, password } = req.body;

    if (!host || !user || !password) {
      return res.status(400).json({ error: 'Host, user, and password are required.' });
    }

    const encryptedPassword = encrypt(password);

    // Test connection first
    try {
      await testImapConnection({ host, port, user, password: encryptedPassword });
    } catch (err) {
      console.error('IMAP Test Connection Error:', err);
      return res.status(400).json({ error: `Connection failed: ${err.message}` });
    }

    const imapConfig = {
      host,
      port: port || 993,
      user,
      password: encryptedPassword,
    };

    // Save to user
    await User.findByIdAndUpdate(req.user._id, { imapConfig });

    res.json({ 
      message: 'Email configuration saved and verified.',
      imapConfig: { ...imapConfig, password: '••••' } // Send dummy password for UI
    });
  } catch (error) {
    console.error('Email config error:', error);
    res.status(500).json({ error: 'Failed to save email configuration.' });
  }
});

// ─── POST /api/scraper/email/sync — Trigger Sync ───────────
router.post('/email/sync', auth, requirePro, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.imapConfig || !user.imapConfig.host) {
      return res.status(400).json({ error: 'Email sync not configured.' });
    }

    const tasks = await syncEmailsForUser(user.imapConfig);

    if (!tasks.length) {
      return res.json({ message: 'No new emails found from the last 7 days.', count: 0 });
    }

    // Create tasks in DB
    const createdTasks = [];
    for (const taskData of tasks) {
      // Robust duplicate check using messageId
      const exists = await Task.findOne({
        userId: user._id,
        source: 'email',
        messageId: taskData.messageId,
      });

      if (!exists) {
        const task = await Task.create({
          userId: user._id,
          encryptedText: encrypt(taskData.text),
          startTime: taskData.startTime,
          endTime: taskData.endTime,
          dueDate: taskData.dueDate,
          isAllDay: taskData.isAllDay,
          source: 'email',
          messageId: taskData.messageId,
          notes: `From: ${taskData.from}\n\n${taskData.content || ''}`,
        });
        createdTasks.push(task);
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id, 
      { 'imapConfig.lastSync': new Date() },
      { new: true }
    );

    await invalidateCache(user._id.toString());

    res.json({
      message: createdTasks.length > 0 
        ? `Sync complete. ${createdTasks.length} tasks imported.` 
        : 'Sync complete. No new actionable tasks found.',
      count: createdTasks.length,
      imapConfig: updatedUser.imapConfig
    });
  } catch (error) {
    console.error('Email sync error:', error);
    res.status(500).json({ error: error.message || 'Failed to sync emails.' });
  }
});

// ─── POST /api/scraper/email/disconnect — Clear Settings ───
router.post('/email/disconnect', auth, requirePro, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $unset: { imapConfig: 1 }
    });

    res.json({ message: 'Email integration disconnected.' });
  } catch (error) {
    console.error('Email disconnect error:', error);
    res.status(500).json({ error: 'Failed to disconnect email.' });
  }
});

module.exports = router;
