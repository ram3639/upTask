const admin = require('firebase-admin');
const path = require('path');

let firebaseInitialized = false;

const initializeFirebase = () => {
  if (firebaseInitialized) return;

  try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

    if (!serviceAccountPath) {
      console.warn('[WARN] FIREBASE_SERVICE_ACCOUNT_PATH not set - push notifications disabled');
      return;
    }

    const serviceAccount = require(path.resolve(serviceAccountPath));

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    firebaseInitialized = true;
    console.log('[OK] Firebase Admin initialized');
  } catch (error) {
    console.warn('[WARN] Firebase init failed:', error.message);
  }
};

module.exports = { admin, initializeFirebase };
