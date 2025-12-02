// This file must be in the public folder.

// Imports a required script from the Firebase SDK.
importScripts("https://www.gstatic.com/firebasejs/10.12.3/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.3/firebase-messaging-compat.js");

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
  authDomain: "studio-5337272166-17622.firebaseapp.com",
  projectId: "studio-5337272166-17622",
  storageBucket: "studio-5337272166-17622.firebasestorage.app",
  messagingSenderId: "215541102950",
  appId: "1:215541102950:web:33210b5eec3d130882f0a7"
};


// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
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
