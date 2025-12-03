// Importa le funzioni necessarie dai pacchetti Firebase
import { initializeApp } from "firebase/app";
import { getMessaging, onBackgroundMessage } from "firebase/messaging/sw";

// Importa la configurazione di Firebase dal tuo progetto.
// Assicurati che il percorso sia corretto. Dato che siamo in /public, il percorso è relativo.
import { firebaseConfig } from '../src/firebase/config';

// Inizializza l'app Firebase nel service worker
const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

/**
 * Gestisce i messaggi push in arrivo quando l'app è in background.
 */
onBackgroundMessage(messaging, (payload) => {
  console.log('[firebase-messaging-sw.js] Received background message: ', payload);

  // --- LOGICA CHIAVE PER EVITARE NOTIFICHE DOPPIE ---
  // Se il payload contiene già un oggetto 'notification', significa che Firebase
  // mostrerà automaticamente una notifica. In questo caso, NON facciamo nulla
  // per evitare di mostrare un duplicato.
  if (payload.notification) {
    console.log('[firebase-messaging-sw.js] Notification payload already exists. Letting Firebase handle it.');
    return;
  }

  // Se il payload NON ha 'notification', ma ha 'data', allora creiamo
  // la nostra notifica personalizzata. Questo ti dà il pieno controllo.
  if (payload.data) {
    const notificationTitle = payload.data.title || 'Nuova Notifica';
    const notificationOptions = {
      body: payload.data.body,
      icon: payload.data.icon || '/logo.png', // Usa l'icona specificata o un'icona di default
    };

    console.log(`[firebase-messaging-sw.js] Showing custom notification with title: "${notificationTitle}"`);
    self.registration.showNotification(notificationTitle, notificationOptions);
  }
});
