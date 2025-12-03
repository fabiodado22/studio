/* eslint-disable no-undef */

// Questo file DEVE essere nella cartella /public

// Importa gli script di Firebase (necessario per il service worker)
self.importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
self.importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// Configurazione di Firebase
// ATTENZIONE: Queste chiavi sono pubbliche e sicure da esporre nel codice client.
// La sicurezza è garantita dalle Firebase Security Rules.
const firebaseConfig = {
  apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
  authDomain: "studio-5337272166-17622.firebaseapp.com",
  projectId: "studio-5337272166-17622",
  storageBucket: "studio-5337272166-17622.firebasestorage.app",
  messagingSenderId: "215541102950",
  appId: "1:215541102950:web:33210b5eec3d130882f0a7",
  measurementId: "G-CCFJL0K527"
};

// Inizializza l'app Firebase
firebase.initializeApp(firebaseConfig);

// Recupera l'istanza di Firebase Messaging per gestire i messaggi in background.
const messaging = firebase.messaging();

// Gestore per i messaggi ricevuti quando l'app è in background o chiusa.
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  // Personalizza la notifica che verrà mostrata all'utente.
  const notificationTitle = payload.notification.title || 'Nuova Notifica';
  const notificationOptions = {
    body: payload.notification.body || '',
    icon: '/logo.png' // Assicurati che questo file esista in /public
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
