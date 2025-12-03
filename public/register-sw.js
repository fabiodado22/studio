// This script is executed in the browser
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  // Wait until the window is fully loaded
  window.addEventListener('load', () => {
    // Then, register the service worker
    navigator.serviceWorker.register('/firebase-messaging-sw.js')
      .then(registration => {
        console.log('Service Worker registered with scope:', registration.scope);
      })
      .catch(err => {
        console.error('Service Worker registration failed:', err);
      });
  });
}
