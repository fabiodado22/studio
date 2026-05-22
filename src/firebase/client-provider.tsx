'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

/**
 * FirebaseLiteProvider: Solo Firestore. 
 * NON importa firebase/auth o firebase/storage.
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
 * Usato in Admin, Login e pagine Evento (per chat/prenotazioni).
 */
export function FirebaseFullProvider({ children }: { children: ReactNode }) {
  const services = useMemo(() => {
    const { getAuth } = require('firebase/auth');
    const { getStorage } = require('firebase/storage');
    
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const firestore = getFirestore(app);
    const auth = getAuth(app);
    const storage = getStorage(app);
    
    return { app, firestore, auth, storage };
  }, []);

  return (
    <FirebaseProvider
      firebaseApp={services.app}
      auth={services.auth}
      firestore={services.firestore}
      storage={services.storage}
    >
      {children}
    </FirebaseProvider>
  );
}

// Deprecated: mantengo per compatibilità se qualche file lo importa ancora, 
// ma punta alla versione Full per sicurezza.
export const FirebaseClientProvider = FirebaseFullProvider;
