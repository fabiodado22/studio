"use client";

import { useState, useEffect } from "react";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { useFirebase } from "@/firebase";
import { useToast } from "./use-toast";

export function useFcm() {
  const { toast } = useToast();
  const { firebaseApp, areServicesAvailable } = useFirebase();

  const [permission, setPermission] = useState<NotificationPermission | "prompt">("prompt");
  const [isTokenLoading, setTokenLoading] = useState(false);

  // Set initial permission status
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Listen for foreground messages
  useEffect(() => {
    if (areServicesAvailable && permission === "granted") {
      const messaging = getMessaging(firebaseApp);
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground message received.", payload);
        toast({
          title: payload.notification?.title,
          description: payload.notification?.body,
        });
      });
      return () => unsubscribe();
    }
  }, [areServicesAvailable, firebaseApp, permission, toast]);


  const retrieveToken = async () => {
    if (!areServicesAvailable) return;
    setTokenLoading(true);
    try {
      const messaging = getMessaging(firebaseApp);
      // Corrected: Pass the VAPID key to getToken
      const currentToken = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      });
      if (currentToken) {
        console.log("FCM Token:", currentToken);
        // You would typically send this token to your server to store it
        setPermission('granted');
      } else {
        console.log("No registration token available. Request permission to generate one.");
        setPermission('prompt');
      }
    } catch (err) {
      console.error("An error occurred while retrieving token. ", err);
      if((err as Error).message.includes('permission-denied') || (err as Error).message.includes('permission-blocked')) {
        setPermission('denied');
      } else {
        setPermission('prompt');
      }
    } finally {
        setTokenLoading(false);
    }
  };

  const requestPermission = async () => {
    if ('Notification' in window) {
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
  }

  // Effect to retrieve token if permission is already granted
  useEffect(() => {
    if (areServicesAvailable && permission === 'granted') {
      retrieveToken();
    }
  }, [permission, areServicesAvailable]);


  return { permission, isTokenLoading, requestPermission };
}
