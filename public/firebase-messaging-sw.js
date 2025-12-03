// DO NOT USE import/export, service workers are not modules.
// Use importScripts() instead.

// Import the Firebase SDK for the service worker.
// This is a special build of the Firebase SDK that is designed to work in a service worker environment.
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

// Your web app's Firebase configuration
// This needs to be present in the service worker file as well.
const firebaseConfig = {
  apiKey: "AIzaSyCCQxM5ii9aJOGwI-JKNovlJULV6-4_kzk",
  authDomain: "studio-5337272166-17622.firebaseapp.com",
  projectId: "studio-5337272166-17622",
  storageBucket: "studio-5337272166-17622.firebasestorage.app",
  messagingSenderId: "215541102950",
  appId: "1:215541102950:web:33210b5eec3d130882f0a7",
  measurementId: "G-CCFJL0K527"
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging(app);

// onBackgroundMessage is used to handle messages received when the app is in the background.
// The service worker will be woken up to handle the message.
messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  
  // Customize the notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/logo.png",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
