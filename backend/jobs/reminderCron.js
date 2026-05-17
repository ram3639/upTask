const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const { decrypt } = require('../services/encryption');
const { sendToAllDevices } = require('../services/notification');

/**
 * Start the reminder cron job.
 * Runs every minute, checks for tasks with reminders due within the current minute,
 * and sends push notifications to all registered devices.
 */
const startReminderCron = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), 0);
      const windowEnd = new Date(windowStart.getTime() + 60000); // +1 minute

      // Find tasks with reminders in the current minute window
      const tasks = await Task.find({
        reminders: {
          $elemMatch: {
            $gte: windowStart,
            $lt: windowEnd,
          },
        },
        isCompleted: false,
      }).lean();

      if (tasks.length === 0) return;

      // Group by user for batch notification
      const userTasks = {};
      for (const task of tasks) {
        const userId = task.userId.toString();
        if (!userTasks[userId]) userTasks[userId] = [];
        userTasks[userId].push(task);
      }

      // Send notifications per user
      for (const [userId, userTaskList] of Object.entries(userTasks)) {
        const user = await User.findById(userId).lean();

        if (!user || !user.fcmTokens || user.fcmTokens.length === 0) continue;

        for (const task of userTaskList) {
          const taskText = decrypt(task.encryptedText);
          const title = '[Reminder] upTask';
          const body =
            taskText.length > 100
              ? taskText.slice(0, 97) + '...'
              : taskText;

          await sendToAllDevices(user.fcmTokens, title, body);
          console.log(`[INFO] Reminder sent for task "${body}" to user ${userId}`);
        }
      }
    } catch (error) {
      console.error('Reminder cron error:', error.message);
    }
  });

  console.log('[INFO] Reminder cron job started (every minute)');
};

module.exports = { startReminderCron };
