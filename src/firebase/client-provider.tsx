'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

/**
 * FirebaseLiteProvider: Solo Firestore. 
 * Ideale per Homepage, Gallery, Contatti.
 */
export function FirebaseLiteProvider({ children }: { children: ReactNode }) {
  const services = useMemo(() => {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const firestore = getFirestore(app);
    return { app, firestore };
  }, []);

  return (
    <FirebaseProvider
      firebaseApp={services.app}
      firestore={services.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}

/**
 * FirebaseFullProvider: Auth, Firestore e Storage.
 * Gestisce in modo sicuro l'inizializzazione per evitare errori durante il prerendering di Next.js.
 */
export function FirebaseFullProvider({ children }: { children: ReactNode }) {
  const services = useMemo(() => {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const firestore = getFirestore(app);

    // Durante il prerendering sul server, evitiamo di inizializzare Auth e Storage
    // che dipendono da API del browser.
    if (typeof window === 'undefined') {
      return { app, firestore, auth: null, storage: null };
    }

    try {
      const { getAuth } = require('firebase/auth');
      const { getStorage } = require('firebase/storage');
      
      const auth = getAuth(app);
      const storage = getStorage(app);
      
      return { app, firestore, auth, storage };
    } catch (error) {
      console.error("FirebaseFullProvider: Error initializing Auth/Storage", error);
      return { app, firestore, auth: null, storage: null };
    }
  }, []);

  return (
    <FirebaseProvider
      firebaseApp={services.app}
      auth={services.auth ?? undefined}
      firestore={services.firestore}
      storage={services.storage ?? undefined}
    >
      {children}
    </FirebaseProvider>
  );
}

// Deprecated: mantengo per compatibilità
export const FirebaseClientProvider = FirebaseFullProvider;
