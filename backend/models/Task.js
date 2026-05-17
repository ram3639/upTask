const mongoose = require('mongoose');

const subtaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    encryptedText: {
      type: String,
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },

    // ─── Time & Schedule ────────────────────
    isAllDay: {
      type: Boolean,
      default: false,
    },
    startTime: {
      type: Date,
      default: null,
    },
    endTime: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },

    // ─── Tracking & Organization ────────────
    tags: {
      type: [String],
      default: [],
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    reminders: {
      type: [Date],
      default: [],
    },
    subtasks: {
      type: [subtaskSchema],
      default: [],
    },
    notes: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      enum: ['manual', 'nlp', 'scraper', 'ocr', 'email'],
      default: 'manual',
    },
    messageId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient user-specific queries
taskSchema.index({ userId: 1, isCompleted: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
