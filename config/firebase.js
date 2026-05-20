const admin = require("firebase-admin");

// We use try-catch here so that if the environment variables are not set properly,
// the server doesn't crash on startup, but logs an error instead.
try {
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (privateKey) {
    // Remove wrapping quotes if they exist, then replace literal \n with real newlines
    privateKey = privateKey.replace(/^"|"$/g, '').replace(/\\n/g, '\n');
  }

  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !privateKey) {
    console.warn("Firebase environment variables are missing. Firestore will not work.");
  } else {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
    });
    console.log("Firebase Admin initialized successfully.");
  }
} catch (error) {
  console.error("Firebase Admin initialization error:", error);
}

const db = admin.apps.length > 0 && admin.firestore ? admin.firestore() : null;

module.exports = { admin, db };
