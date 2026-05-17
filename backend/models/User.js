const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    oauthId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    password: {
      type: String,
      select: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      trim: true,
    },
    mfaSecret: {
      type: String,
      default: null,
    },
    mfaEnabled: {
      type: Boolean,
      default: false,
    },
    isPro: {
      type: Boolean,
      default: false,
    },
    fcmTokens: {
      type: [String],
      default: [],
    },
    imapConfig: {
      host: { type: String, trim: true },
      port: { type: Number, default: 993 },
      user: { type: String, trim: true },
      password: { type: String }, // Encrypted
      lastSync: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
