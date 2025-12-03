"use client";

import { useState, useEffect, useCallback } from "react";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { useFirebase } from "@/firebase";
import { useToast } from "./use-toast";

export function useFcm() {
  const { toast } = useToast();
  const { messaging } = useFirebase();

  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isTokenLoading, setTokenLoading] = useState(true);

  // Set initial permission status from the browser
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
    setTokenLoading(false);
  }, []);

  // Listen for foreground messages
  useEffect(() => {
    if (messaging && permission === "granted" && 'serviceWorker' in navigator) {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground message received for debugging:", payload);

        // Manually show a system notification
        const { notification } = payload;
        if (notification && notification.title) {
          const notificationTitle = notification.title;
          const notificationOptions = {
            body: notification.body,
            icon: notification.icon || '/logo.png',
          };
          
          navigator.serviceWorker.getRegistration().then(registration => {
            if(registration) {
              registration.showNotification(notificationTitle, notificationOptions);
            }
          });
        }
      });
      return () => unsubscribe();
    }
  }, [messaging, permission]);


  const retrieveToken = useCallback(async () => {
    if (!messaging) {
      console.warn("Firebase Messaging service is not available.");
      setTokenLoading(false);
      return;
    }
    
    setTokenLoading(true);
    try {
      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        console.error("VAPID key is not configured in environment variables.");
        setTokenLoading(false);
        return;
      }
      const currentToken = await getToken(messaging, { vapidKey });
      if (currentToken) {
        console.log("FCM Token:", currentToken);
        setPermission('granted');
      } else {
        console.log("No registration token available. Request permission to generate one.");
        // This state means we need to ask the user.
        setPermission('default');
      }
    } catch (err: any) {
      console.error("An error occurred while retrieving token.", err);
      if (err.code === 'messaging/token-subscribe-failed' && (err.message.includes('401') || err.message.includes('credential'))) {
        console.error("FCM Token Subscription Failed: This can be due to an incorrect VAPID key or the 'Firebase Cloud Messaging API' not being enabled in your Google Cloud project. Please verify both in your project settings.");
      }
      
      const errorMessage = err.message || '';
       if (errorMessage.includes('permission-denied') || errorMessage.includes('permission-blocked')) {
        setPermission('denied');
      } else {
        setPermission('default');
      }
    } finally {
        setTokenLoading(false);
    }
  }, [messaging]);

  const requestPermission = useCallback(async () => {
    if ('Notification' in window && messaging) {
        setTokenLoading(true);
        try {
            const status = await Notification.requestPermission();
            setPermission(status);
            if (status === 'granted') {
                await retrieveToken();
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Permesso negato',
                    description: 'Non potrai ricevere notifiche sui nuovi eventi.'
                })
            }
        } catch (error) {
            console.error("Error requesting notification permission:", error);
        } finally {
            setTokenLoading(false);
        }
    }
  }, [messaging, retrieveToken, toast]);

  // Effect to retrieve token automatically if permission was already granted
  useEffect(() => {
    if (permission === 'granted') {
      retrieveToken();
    }
  }, [permission, retrieveToken]);

  return { permission, isTokenLoading, requestPermission };
}
