
import { Metadata } from 'next';
import LoginClient from './login-client';
import { FirebaseClientProvider } from '@/firebase';

/**
 * Metadata for the login page.
 */
export const metadata: Metadata = {
  title: 'Admin Login',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <FirebaseClientProvider>
      <LoginClient />
    </FirebaseClientProvider>
  );
}
