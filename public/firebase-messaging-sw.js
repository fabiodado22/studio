
// Scripts for firebase and firebase messaging
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker
// "Default" Firebase configuration (prevents errors)
const firebaseConfig = {
    apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
    authDomain: "studio-5337272166-17622.firebaseapp.com",
    projectId: "studio-5337272166-17622",
    storageBucket: "studio-5337272166-17622.firebasestorage.app",
    messagingSenderId: "215541102950",
    appId: "1:215541102950:web:33210b5eec3d130882f0a7",
    measurementId: "G-CCFJL0K527"
};

firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    '[firebase-messaging-sw.js] Received background message ',
    payload
  );
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
