'use client';
import { useState, useEffect, useCallback } from 'react';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp, deleteDoc, getDoc } from 'firebase/firestore';

// This hook manages the Firebase Cloud Messaging (FCM) token and push notification permission.
export function useFCM() {
  const { firebaseApp, firestore, user } = useFirebase();
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [token, setToken] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

  const requestPermission = useCallback(async () => {
    const isFCMSupported = await isSupported();
    if (!isFCMSupported) {
        console.error('This browser does not support desktop notification');
        return false;
    }
    const status = await Notification.requestPermission();
    setPermission(status);
    if (status === 'granted') {
      await retrieveToken();
    }
    return status === 'granted';
  }, []);

  const saveTokenToFirestore = useCallback(async (fcmToken: string) => {
    if (!firestore || !fcmToken) return;
    try {
      const tokenRef = doc(firestore, 'fcmTokens', fcmToken);
      await setDoc(tokenRef, {
        createdAt: serverTimestamp(),
        userId: user?.uid || null // Optionally store user ID
      });
      setIsSubscribed(true);
      console.log('Token saved to Firestore.');
    } catch (error) {
      console.error('Error saving FCM token to Firestore:', error);
    }
  }, [firestore, user]);

  const deleteTokenFromFirestore = useCallback(async (fcmToken: string) => {
    if (!firestore || !fcmToken) return;
    try {
      const tokenRef = doc(firestore, 'fcmTokens', fcmToken);
      await deleteDoc(tokenRef);
      setIsSubscribed(false);
      console.log('Token deleted from Firestore.');
    } catch (error) {
      console.error('Error deleting FCM token from Firestore:', error);
    }
  }, [firestore]);
  
  const checkSubscription = useCallback(async (fcmToken: string) => {
    if (!firestore || !fcmToken) return false;
    const tokenRef = doc(firestore, 'fcmTokens', fcmToken);
    const docSnap = await getDoc(tokenRef);
    return docSnap.exists();
  }, [firestore]);


  const retrieveToken = useCallback(async () => {
    const isFCMSupported = await isSupported();
    if (!isFCMSupported || !firebaseApp || !vapidKey) {
        setIsTokenLoading(false);
        return;
    }

    setIsTokenLoading(true);
    try {
      const messaging = getMessaging(firebaseApp);
      const currentToken = await getToken(messaging, { vapidKey });
      if (currentToken) {
        setToken(currentToken);
        const subscribed = await checkSubscription(currentToken);
        setIsSubscribed(subscribed);
      } else {
        console.log('No registration token available. Request permission to generate one.');
        setToken(null);
        setIsSubscribed(false);
      }
    } catch (err) {
      console.error('An error occurred while retrieving token. ', err);
      setToken(null);
      setIsSubscribed(false);
    } finally {
      setIsTokenLoading(false);
    }
  }, [firebaseApp, vapidKey, checkSubscription]);

  useEffect(() => {
    const checkNotificationSupport = async () => {
        const isFCMSupported = await isSupported();
        if (isFCMSupported) {
            setPermission(Notification.permission);
        } else {
            setPermission('denied'); // Treat unsupported as denied
            setIsTokenLoading(false);
        }
    };
    checkNotificationSupport();
  }, []);

  useEffect(() => {
    if (permission === 'granted') {
      retrieveToken();
    } else {
        setIsTokenLoading(false);
    }
  }, [permission, retrieveToken]);

  useEffect(() => {
    if (firebaseApp && 'serviceWorker' in navigator) {
        const messaging = getMessaging(firebaseApp);
        const unsubscribeOnMessage = onMessage(messaging, (payload) => {
            console.log('Message received. ', payload);
            const notificationTitle = payload.notification?.title || 'Nuova Notifica';
            const notificationOptions = {
                body: payload.notification?.body,
                icon: payload.notification?.icon || '/logo.png'
            };

            new Notification(notificationTitle, notificationOptions);
        });
        
        const handleTokenRefresh = async () => {
            console.log('FCM token refreshing...');
            await retrieveToken();
        };
        // Firebase JS SDK v9+ doesn't have a direct onTokenRefresh equivalent.
        // It's handled internally by getToken if the token is expired.
        // We can periodically check or rely on re-requesting permission.
        // For simplicity, we just retrieve token on permission grant.

        return () => {
            unsubscribeOnMessage();
        };
    }
  }, [firebaseApp, retrieveToken]);

  const subscribe = useCallback(async () => {
    let currentToken = token;
    if (!currentToken) {
        await retrieveToken();
        // Re-assign after retrieval
        currentToken = await new Promise(resolve => {
            const check = () => {
                const updatedToken = (window as any).__FCM_TOKEN; // A bit of a hack to get latest state
                if (updatedToken) resolve(updatedToken);
                else setTimeout(check, 100);
            };
            check();
        });
    }

    if (currentToken) {
      await saveTokenToFirestore(currentToken);
    } else {
        console.error("Could not subscribe: No FCM token available.");
    }
  }, [token, saveTokenToFirestore, retrieveToken]);

  const unsubscribe = useCallback(async () => {
    if (token) {
      await deleteTokenFromFirestore(token);
    }
  }, [token, deleteTokenFromFirestore]);
  
  // A small hack to expose the latest token to the subscribe function
  useEffect(() => {
    (window as any).__FCM_TOKEN = token;
  }, [token]);

  return { permission, token, isTokenLoading, requestPermission, isSubscribed, subscribe, unsubscribe };
}
