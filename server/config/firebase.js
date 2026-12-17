const admin = require('firebase-admin');

let firebaseEnabled = false;

function initFirebaseAdmin() {
  if (admin.apps.length > 0) {
    firebaseEnabled = true;
    return admin;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    firebaseEnabled = true;
    console.log('[Auth] Firebase Admin SDK initialized');
  } else {
    firebaseEnabled = false;
    console.log('[Auth] Firebase Admin credentials not set — running with Local JWT + bcrypt auth mode');
  }

  return admin;
}

async function verifyFirebaseIdToken(idToken) {
  if (!firebaseEnabled) {
    throw new Error('Firebase Admin is not configured on the server');
  }
  return admin.auth().verifyIdToken(idToken);
}

function isFirebaseConfigured() {
  return firebaseEnabled;
}

module.exports = {
  initFirebaseAdmin,
  verifyFirebaseIdToken,
  isFirebaseConfigured,
};
