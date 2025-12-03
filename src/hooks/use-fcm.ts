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
        console.log("Foreground message received.", payload);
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
    try {
      const currentToken = await getToken(messaging, {
        vapidKey: "BGr_y_sC401f8Jeyw_321eBvx5j5dd_C_5ZqY1Y0C0o3X1n7Z4b7k2f7m1l5J8H3",
      });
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
      if (err.code === 'messaging/token-subscribe-failed' && err.message.includes('401')) {
        console.error("FCM Token Subscription Failed: This is likely due to the 'Firebase Cloud Messaging API' not being enabled in your Google Cloud project. Please enable it in the Google Cloud Console.");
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
