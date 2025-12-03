// This script is executed in the browser
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    // Unregister all service workers
    navigator.serviceWorker.getRegistrations().then(function(registrations) {
        for(let registration of registrations) {
            registration.unregister();
            console.log('Old Service Worker unregistered:', registration);
        }
    }).catch(function(err) {
        console.log('Service Worker unregistration failed: ', err);
    });
}
