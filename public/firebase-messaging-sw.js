// This file must be in the public folder.

import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

// It is essential that you DO NOT use process.env here.
// The service worker file is compiled separately and does not have access to Node.js environment variables.
// These values are hard-coded during the build process.
const firebaseConfig = {
  apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
  authDomain: "studio-5337272166-17622.firebaseapp.com",
  projectId: "studio-5337272166-17622",
  storageBucket: "studio-5337272166-17622.firebasestorage.app",
  messagingSenderId: "215541102950",
  appId: "1:215541102950:web:33210b5eec3d130882f0a7"
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

onBackgroundMessage(messaging, (payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon || '/logo.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
