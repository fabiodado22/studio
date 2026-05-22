import { Metadata } from 'next';
import LoginClient from './login-client';
import { FirebaseFullProvider } from '@/firebase/client-provider';

/**
 * Forza il rendering dinamico per la pagina di login.
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <FirebaseFullProvider>
      <LoginClient />
    </FirebaseFullProvider>
  );
}
