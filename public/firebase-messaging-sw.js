// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here, other Firebase libraries
// are not available in the service worker.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');


// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
  authDomain: "studio-5337272166-17622.firebaseapp.com",
  projectId: "studio-5337272166-17622",
  storageBucket: "studio-5337272166-17622.firebasestorage.app",
  messagingSenderId: "215541102950",
  appId: "1:215541102950:web:33210b5eec3d130882f0a7",
  measurementId: "G-CCFJL0K527"
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();


/**
 * Logic to handle background messages.
 * This is the primary entry point for displaying notifications.
 */
messaging.onBackgroundMessage(function(payload) {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  // --- DEBUGGING & FIX ---
  // If the payload has a 'notification' field, Firebase's default handler will
  // likely create a notification automatically. By returning here, we prevent our
  // custom code from creating a *second* notification.
  // The long-term fix is to ensure your server sends a 'data' payload ONLY.
  if (payload.notification) {
    console.log('[firebase-messaging-sw.js] Payload has "notification" field. Letting Firebase handle it to avoid duplication.');
    return;
  }

  // If we only have a 'data' payload, we are in full control.
  // Customize the notification here.
  const notificationTitle = payload.data?.title || 'Nuova Notifica';
  const notificationOptions = {
    body: payload.data?.body || 'Hai un nuovo messaggio.',
    icon: payload.data?.icon || '/logo.png' // Use a default icon
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});


self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push Received.');
    console.log(`[Service Worker] Push had this data: "${event.data.text()}"`);

    // Fallback logic for displaying notification if onBackgroundMessage is not triggered
    // This can happen with different push services.

    try {
        const payload = event.data.json();
        
        // If the payload has a 'notification' object, it means Firebase might handle it.
        // We will only show a notification if there's a 'data' payload to avoid duplicates.
        if (payload.notification && !payload.data) {
             console.log('[Service Worker] Push event contained a "notification" payload, skipping manual showNotification to avoid duplication.');
             return;
        }

        const title = payload.data?.title || payload.notification?.title || 'Notifica';
        const options = {
            body: payload.data?.body || payload.notification?.body || 'Hai ricevuto un aggiornamento.',
            icon: payload.data?.icon || payload.notification?.icon || '/logo.png',
            data: { 
                url: payload.data?.FCM_MSG?.data?.url || '/' // Default to root if no URL is provided
            }
        };

        event.waitUntil(self.registration.showNotification(title, options));

    } catch (e) {
        console.error('[Service Worker] Error parsing push data, showing generic notification.', e);
        const title = 'Nuovo aggiornamento';
        const options = {
            body: 'Apri per vedere i dettagli.',
            icon: '/logo.png'
        };
        event.waitUntil(self.registration.showNotification(title, options));
    }
});


self.addEventListener('notificationclick', (event) => {
    console.log('[Service Worker] Notification click Received.');

    event.notification.close();

    const urlToOpen = event.notification.data?.url || '/';

    event.waitUntil(
        clients.matchAll({
            type: "window",
        }).then((clientList) => {
            for (const client of clientList) {
                if (client.url === urlToOpen && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});
