// This file is intentionally left with only the basic Firebase setup.
// The default Firebase behavior will handle background notifications automatically
// when the payload contains a "notification" object.
// Custom logic has been removed to prevent duplicate notifications.
import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging/sw";
import { firebaseConfig } from "../src/firebase/config";

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// No onBackgroundMessage handler is needed if we rely on the default behavior.
