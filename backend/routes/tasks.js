const router = require('express').Router();
const Task = require('../models/Task');
const { auth } = require('../middleware/auth');
const { encrypt, decrypt } = require('../services/encryption');
const { getCache, setCache, invalidateCache } = require('../services/cache');
const { parseNlpTask } = require('../services/nlp');

// ─── GET /api/tasks — List all tasks (with Redis caching) ──
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id.toString();

    // Check Redis cache first
    const cached = await getCache(userId);
    if (cached) {
      return res.json({ tasks: cached, source: 'cache' });
    }

    // Cache miss — query MongoDB
    const tasks = await Task.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Decrypt task text before sending
    const decryptedTasks = tasks.map((task) => ({
      ...task,
      text: decrypt(task.encryptedText),
      encryptedText: undefined, // Don't expose ciphertext to client
    }));

    // Cache the result
    await setCache(userId, decryptedTasks);

    res.json({ tasks: decryptedTasks, source: 'db' });
  } catch (error) {
    console.error('GET /api/tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks.' });
  }
});

// ─── GET /api/tasks/:id — Get single task ───────────────────
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({
      ...task,
      text: decrypt(task.encryptedText),
      encryptedText: undefined,
    });
  } catch (error) {
    console.error('GET /api/tasks/:id error:', error);
    res.status(500).json({ error: 'Failed to fetch task.' });
  }
});

// ─── POST /api/tasks — Create task (manual or NLP) ──────────
router.post('/', auth, async (req, res) => {
  try {
    const {
      text,
      useNlp = false,
      isAllDay,
      startTime,
      endTime,
      dueDate,
      tags,
      priority,
      reminders,
      subtasks,
      notes,
      timezoneOffset,
    } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Task text is required.' });
    }

    let taskData = {
      userId: req.user._id,
      tags: tags || [],
      priority: priority || 'Medium',
      reminders: reminders || [],
      subtasks: subtasks || [],
      notes: notes || '',
      source: 'manual',
    };

    if (useNlp) {
      // Parse natural language input with client timezone
      const parsed = parseNlpTask(text, new Date(), timezoneOffset);
      taskData.encryptedText = encrypt(parsed.text);
      taskData.startTime = parsed.startTime;
      taskData.endTime = parsed.endTime;
      taskData.dueDate = parsed.dueDate;
      taskData.isAllDay = parsed.isAllDay;
      taskData.source = 'nlp';
    } else {
      // Manual input — use provided fields directly
      taskData.encryptedText = encrypt(text);
      taskData.isAllDay = isAllDay || false;
      taskData.startTime = startTime || null;
      taskData.endTime = endTime || null;
      taskData.dueDate = dueDate || null;
    }

    const task = await Task.create(taskData);

    // Invalidate cache
    await invalidateCache(req.user._id.toString());

    // Return decrypted response
    const response = task.toObject();
    response.text = decrypt(response.encryptedText);
    delete response.encryptedText;

    res.status(201).json(response);
  } catch (error) {
    console.error('POST /api/tasks error:', error);
    res.status(500).json({ error: 'Failed to create task.' });
  }
});

// ─── POST /api/tasks/nlp/preview — Preview NLP parse without saving
router.post('/nlp/preview', auth, (req, res) => {
  try {
    const { text, timezoneOffset } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required.' });
    }

    const parsed = parseNlpTask(text, new Date(), timezoneOffset);
    res.json(parsed);
  } catch (error) {
    console.error('NLP preview error:', error);
    res.status(500).json({ error: 'Failed to parse text.' });
  }
});

// ─── PUT /api/tasks/:id — Update task ───────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const {
      text,
      isAllDay,
      startTime,
      endTime,
      dueDate,
      tags,
      priority,
      reminders,
      subtasks,
      notes,
    } = req.body;

    // Re-encrypt text if it changed
    if (text !== undefined) {
      task.encryptedText = encrypt(text);
    }

    // Update other fields if provided
    if (isAllDay !== undefined) task.isAllDay = isAllDay;
    if (startTime !== undefined) task.startTime = startTime;
    if (endTime !== undefined) task.endTime = endTime;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags !== undefined) task.tags = tags;
    if (priority !== undefined) task.priority = priority;
    if (reminders !== undefined) task.reminders = reminders;
    if (subtasks !== undefined) task.subtasks = subtasks;
    if (notes !== undefined) task.notes = notes;

    await task.save();

    // Invalidate cache
    await invalidateCache(req.user._id.toString());

    const response = task.toObject();
    response.text = decrypt(response.encryptedText);
    delete response.encryptedText;

    res.json(response);
  } catch (error) {
    console.error('PUT /api/tasks/:id error:', error);
    res.status(500).json({ error: 'Failed to update task.' });
  }
});

// ─── PATCH /api/tasks/:id/complete — Toggle task completion ─
router.patch('/:id/complete', auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    task.isCompleted = !task.isCompleted;
    await task.save();

    await invalidateCache(req.user._id.toString());

    res.json({ _id: task._id, isCompleted: task.isCompleted });
  } catch (error) {
    console.error('PATCH complete error:', error);
    res.status(500).json({ error: 'Failed to toggle completion.' });
  }
});

// ─── PATCH /api/tasks/:id/subtasks/:subtaskId/complete ──────
router.patch('/:id/subtasks/:subtaskId/complete', auth, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) {
      return res.status(404).json({ error: 'Subtask not found.' });
    }

    subtask.isCompleted = !subtask.isCompleted;
    await task.save();

    await invalidateCache(req.user._id.toString());

    res.json({ subtaskId: subtask._id, isCompleted: subtask.isCompleted });
  } catch (error) {
    console.error('PATCH subtask complete error:', error);
    res.status(500).json({ error: 'Failed to toggle subtask.' });
  }
});

// ─── DELETE /api/tasks/:id — Delete task ────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    await invalidateCache(req.user._id.toString());

    res.json({ message: 'Task deleted.', _id: task._id });
  } catch (error) {
    console.error('DELETE /api/tasks/:id error:', error);
    res.status(500).json({ error: 'Failed to delete task.' });
  }
});

module.exports = router;
