import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseClientEnabled = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let firebaseAuth = null;
let googleProvider = null;

if (isFirebaseClientEnabled) {
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  firebaseAuth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
}

export async function firebaseLoginEmail(email, password) {
  if (!firebaseAuth) throw new Error('Firebase is not configured.');
  const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
  return cred.user.getIdToken();
}

export async function firebaseRegisterEmail(email, password) {
  if (!firebaseAuth) throw new Error('Firebase is not configured.');
  const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
  return cred.user.getIdToken();
}

export async function firebaseLoginGoogle() {
  if (!firebaseAuth || !googleProvider) throw new Error('Firebase Google Auth is not configured.');
  const cred = await signInWithPopup(firebaseAuth, googleProvider);
  return {
    idToken: await cred.user.getIdToken(),
    name: cred.user.displayName,
  };
}

export async function firebaseResetPassword(email) {
  if (!firebaseAuth) throw new Error('Firebase is not configured.');
  await sendPasswordResetEmail(firebaseAuth, email);
}

export async function firebaseLogout() {
  if (firebaseAuth) {
    await signOut(firebaseAuth);
  }
}
