// Import the Firebase app and messaging libraries.
// These are imported using importScripts because this file is a service worker and not a module.
importScripts("https://www.gstatic.com/firebasejs/10.12.3/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.3/firebase-messaging-compat.js");
importScripts("/firebase-config.js");


// Initialize the Firebase app in the service worker
firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

// This service worker is intentionally left simple to allow Firebase
// to handle background notifications automatically.
console.log("Firebase messaging service worker is set up");
