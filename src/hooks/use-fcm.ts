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
    if (messaging && permission === "granted") {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground message received:", payload);
        toast({
            title: payload.notification?.title,
            description: payload.notification?.body,
        });
      });
      return () => unsubscribe();
    }
  }, [messaging, permission, toast]);


  const retrieveToken = useCallback(async () => {
    if (!messaging) {
      console.warn("Firebase Messaging service is not available.");
      setTokenLoading(false);
      return;
    }
    
    setTokenLoading(true);
    console.log("Requesting FCM token...");
    try {
      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        console.error("VAPID key is missing. Please add NEXT_PUBLIC_FIREBASE_VAPID_KEY to your .env.local file.");
        toast({
          title: "Configurazione mancante",
          description: "La chiave VAPID per le notifiche non è configurata.",
          variant: "destructive",
        });
        setTokenLoading(false);
        return;
      }

      // Wait for service worker to be ready
      await navigator.serviceWorker.ready;
      console.log("Service Worker is ready.");

      const currentToken = await getToken(messaging, { vapidKey });
      if (currentToken) {
        console.log("FCM Token:", currentToken);
        setPermission('granted');
      } else {
        console.log("No registration token available. Request permission to generate one.");
        setPermission('default');
      }
    } catch (err) {
      console.error("An error occurred while requesting permission or token: ", err);
      setPermission('denied');
    } finally {
        setTokenLoading(false);
    }
  }, [messaging, toast]);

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
