"use client";

import { useState, useEffect, useCallback } from "react";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { useFirebase } from "@/firebase";
import { useToast } from "./use-toast";

async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (const registration of registrations) {
                // Non cancellare il service worker, ma controlla solo se quello giusto è registrato
                if (registration.scope.endsWith('/')) {
                     console.log('Service worker già registrato:', registration);
                     return registration;
                }
            }
            // Se non trovato, registra
            const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
            console.log('Service Worker registrato con successo:', registration);
            return registration;
        } catch (error) {
            console.error('Registrazione del Service Worker fallita:', error);
            return null;
        }
    }
    return null;
}


export function useFcm() {
  const { toast } = useToast();
  const { messaging } = useFirebase();

  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isTokenLoading, setTokenLoading] = useState(true);

  // Imposta lo stato iniziale dei permessi al mount del componente
  useEffect(() => {
    console.log("useFcm hook initialized. Messaging service available:", !!messaging);
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }
    setTokenLoading(false);
  }, [messaging]);

  // Gestisce la ricezione dei messaggi quando l'app è in primo piano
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

  // Funzione per richiedere e ottenere il token
  const retrieveToken = useCallback(async () => {
    if (!messaging) {
      console.warn("Firebase Messaging service is not available.");
      setTokenLoading(false);
      return;
    }
    
    setTokenLoading(true);
    console.log("Requesting FCM token...");
    try {
      const swRegistration = await registerServiceWorker();
       if (!swRegistration) {
           throw new Error("Registrazione del Service Worker fallita.");
       }

      console.log("Service Worker pronto, procedo a ottenere il token.");

      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        throw new Error("VAPID key is missing. Please add NEXT_PUBLIC_FIREBASE_VAPID_KEY to your .env file.");
      }
      
      const currentToken = await getToken(messaging, { vapidKey, serviceWorkerRegistration: swRegistration });
      
      if (currentToken) {
        console.log("FCM Token:", currentToken); // Stampa il token
        setPermission('granted');
      } else {
        console.log("No registration token available. Request permission to generate one.");
        setPermission('default');
      }
    } catch (err) {
      console.error("An error occurred while requesting permission or token: ", err);
      toast({
        title: "Errore Notifiche",
        description: (err as Error).message || "Impossibile ottenere il token per le notifiche.",
        variant: "destructive",
      });
      setPermission('denied');
    } finally {
        setTokenLoading(false);
    }
  }, [messaging, toast]);

  // Funzione per richiedere il permesso di notifica all'utente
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

  // Effetto per recuperare il token automaticamente se il permesso è già stato concesso
  useEffect(() => {
    if (permission === 'granted') {
      retrieveToken();
    }
  }, [permission, retrieveToken]);

  return { permission, isTokenLoading, requestPermission };
}
