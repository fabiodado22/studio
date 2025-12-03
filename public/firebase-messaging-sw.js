// IMPORTANT: This file needs to be in the public directory.

// Inizializza l'app Firebase nel service worker con le credenziali del progetto
importScripts('https://www.gstatic.com/firebasejs/9.2.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.2.0/firebase-messaging-compat.js');

// La configurazione di Firebase del tuo progetto web
const firebaseConfig = {
  apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
  authDomain: "studio-5337272166-17622.firebaseapp.com",
  projectId: "studio-5337272166-17622",
  storageBucket: "studio-5337272166-17622.firebasestorage.app",
  messagingSenderId: "215541102950",
  appId: "1:215541102950:web:33210b5eec3d130882f0a7"
};


// Inizializza l'app Firebase
firebase.initializeApp(firebaseConfig);

// Recupera un'istanza di Firebase Messaging per poter gestire i messaggi in background.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  // Personalizza la notifica qui
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo.png' // Assicurati che il tuo logo sia in public/logo.png
  };

  self.registration.showNotification(notificationTitle,
    notificationOptions);
});
