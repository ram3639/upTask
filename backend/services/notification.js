const { admin } = require('../config/firebase');

/**
 * Send a push notification via Firebase Cloud Messaging.
 * @param {string} fcmToken - Device/browser FCM registration token
 * @param {string} title - Notification title
 * @param {string} body - Notification body
 * @returns {Promise<string|null>} Message ID or null on failure
 */
const sendPushNotification = async (fcmToken, title, body) => {
  try {
    if (!admin.apps.length) {
      console.warn('[WARN] Firebase not initialized - skipping push notification');
      return null;
    }

    const message = {
      token: fcmToken,
      notification: {
        title,
        body,
      },
      webpush: {
        notification: {
          icon: '/icon-192.png',
          badge: '/badge-72.png',
        },
      },
    };

    const messageId = await admin.messaging().send(message);
    console.log(`[OK] Push sent: ${messageId}`);
    return messageId;
  } catch (error) {
    // If token is invalid/expired, the caller should remove it
    if (
      error.code === 'messaging/registration-token-not-registered' ||
      error.code === 'messaging/invalid-registration-token'
    ) {
      console.warn(`[WARN] Invalid FCM token: ${fcmToken.slice(0, 20)}...`);
      return null;
    }
    console.error('[ERROR] Push notification error:', error.message);
    return null;
  }
};

/**
 * Send push notification to all of a user's registered devices.
 * @param {string[]} fcmTokens - Array of FCM tokens
 * @param {string} title
 * @param {string} body
 */
const sendToAllDevices = async (fcmTokens, title, body) => {
  const results = await Promise.allSettled(
    fcmTokens.map((token) => sendPushNotification(token, title, body))
  );
  return results;
};

module.exports = { sendPushNotification, sendToAllDevices };
