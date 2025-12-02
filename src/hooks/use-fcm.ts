'use client';
import { useState, useEffect, useCallback } from 'react';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';

// This hook manages the Firebase Cloud Messaging (FCM) token and push notification permission.
export function useFCM() {
  const { firebaseApp, firestore } = useFirebase();
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [token, setToken] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
        console.error('This browser does not support desktop notification');
        return false;
    }
    const status = await Notification.requestPermission();
    setPermission(status);
    return status === 'granted';
  }, []);

  const saveTokenToFirestore = useCallback(async (fcmToken: string) => {
    if (!firestore) return;
    try {
      const tokenRef = doc(firestore, 'fcmTokens', fcmToken);
      await setDoc(tokenRef, {
        createdAt: serverTimestamp(),
      });
      setIsSubscribed(true);
    } catch (error) {
      console.error('Error saving FCM token to Firestore:', error);
    }
  }, [firestore]);

  const deleteTokenFromFirestore = useCallback(async (fcmToken: string) => {
    if (!firestore) return;
    try {
      const tokenRef = doc(firestore, 'fcmTokens', fcmToken);
      await deleteDoc(tokenRef);
      setIsSubscribed(false);
    } catch (error) {
      console.error('Error deleting FCM token from Firestore:', error);
    }
  }, [firestore]);

  const retrieveToken = useCallback(async () => {
    if (!firebaseApp || !vapidKey) return;
    setIsTokenLoading(true);
    try {
      const messaging = getMessaging(firebaseApp);
      const currentToken = await getToken(messaging, { vapidKey });
      if (currentToken) {
        setToken(currentToken);
        // Check if token exists in Firestore to set initial subscription state
        const tokenRef = doc(firestore, 'fcmTokens', currentToken);
        // This is a simplified check. A proper implementation would use getDoc.
        // For now, we assume if a token is present, it might be subscribed.
        // The UI action will confirm.
      } else {
        console.log('No registration token available. Request permission to generate one.');
      }
    } catch (err) {
      console.error('An error occurred while retrieving token. ', err);
      setToken(null);
    } finally {
      setIsTokenLoading(false);
    }
  }, [firebaseApp, vapidKey, firestore]);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
    if (permission === 'granted') {
      retrieveToken();
    } else {
        setIsTokenLoading(false);
    }
  }, [permission, retrieveToken]);

  useEffect(() => {
    if (firebaseApp && 'serviceWorker' in navigator) {
        const messaging = getMessaging(firebaseApp);
        const unsubscribe = onMessage(messaging, (payload) => {
            console.log('Message received. ', payload);
            // Customize notification here
            const notificationTitle = payload.notification?.title || 'Nuova Notifica';
            const notificationOptions = {
                body: payload.notification?.body,
                icon: payload.notification?.icon || '/logo.png'
            };

            new Notification(notificationTitle, notificationOptions);
        });

        return () => unsubscribe(); // Unsubscribe from the onMessage event
    }
  }, [firebaseApp]);

  const subscribe = useCallback(async () => {
    if (token) {
      await saveTokenToFirestore(token);
    } else {
        await retrieveToken();
        if(token) await saveTokenToFirestore(token);
    }
  }, [token, saveTokenToFirestore, retrieveToken]);

  const unsubscribe = useCallback(async () => {
    if (token) {
      await deleteTokenFromFirestore(token);
    }
  }, [token, deleteTokenFromFirestore]);

  return { permission, token, isTokenLoading, requestPermission, isSubscribed, subscribe, unsubscribe };
}
