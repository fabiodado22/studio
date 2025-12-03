'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getMessaging, Messaging } from 'firebase/messaging';

// --- Type Definitions ---
interface FirebaseServices {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  storage: FirebaseStorage;
  messaging: Messaging | null; // Messaging can be unavailable
}

// --- Singleton for Firebase Services ---
// This will hold the initialized services to prevent re-initialization.
let firebaseServices: FirebaseServices | null = null;

// --- Main Initialization Function ---
/**
 * Initializes Firebase services on the client side.
 * It's a singleton function, ensuring it only runs once.
 * It handles different environments (browser/server) and Firebase Hosting auto-config.
 *
 * @returns {FirebaseServices} An object containing all initialized Firebase services.
 */
export function initializeFirebase(): FirebaseServices {
  if (firebaseServices) {
    return firebaseServices;
  }

  let app: FirebaseApp;

  // Standard initialization check
  if (!getApps().length) {
    try {
      // Firebase Hosting provides config via environment variables.
      // This will automatically succeed in that environment.
      app = initializeApp();
    } catch (e) {
      // In local dev or other environments, fall back to the config file.
      app = initializeApp(firebaseConfig);
    }
  } else {
    // If already initialized, get the existing app.
    app = getApp();
  }

  // Initialize all required services
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const storage = getStorage(app);

  // Safely initialize messaging only in the browser
  let messaging: Messaging | null = null;
  if (typeof window !== 'undefined') {
    try {
      messaging = getMessaging(app);
    } catch (e) {
      console.error("Firebase Messaging could not be initialized.", e);
    }
  }

  // Store services in the singleton
  firebaseServices = {
    firebaseApp: app,
    auth,
    firestore,
    storage,
    messaging,
  };

  return firebaseServices;
}


// --- Export Hooks and Providers ---
export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
