
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/firebase-messaging-sw.js')
      .then((registration) => {
        console.log('Firebase service worker registered successfully:', registration);
      })
      .catch((error) => {
        console.error('Error registering Firebase service worker:', error);
      });
  });
}
