import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

const COLLECTION = 'users';

/**
 * Get or create a user document
 */
export async function ensureUserDoc(userId, displayName) {
  const ref = doc(db, COLLECTION, userId);
  const snap = await getDoc(ref);
  
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName: displayName || 'User',
      tables: [],
      settings: {
        darkMode: false,
        notifications: true
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
  
  return ref;
}

/**
 * Subscribe to real-time updates for a user's data
 */
export function subscribeToUserData(userId, callback) {
  const ref = doc(db, COLLECTION, userId);
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...snap.data() });
    }
  });
}

/**
 * Update the user's tables array
 */
export async function updateTables(userId, tables) {
  const ref = doc(db, COLLECTION, userId);
  await updateDoc(ref, {
    tables,
    updatedAt: serverTimestamp()
  });
}

/**
 * Update user settings
 */
export async function updateSettings(userId, settings) {
  const ref = doc(db, COLLECTION, userId);
  await updateDoc(ref, {
    settings,
    updatedAt: serverTimestamp()
  });
}

/**
 * Update display name
 */
export async function updateDisplayName(userId, displayName) {
  const ref = doc(db, COLLECTION, userId);
  await updateDoc(ref, {
    displayName,
    updatedAt: serverTimestamp()
  });
}
