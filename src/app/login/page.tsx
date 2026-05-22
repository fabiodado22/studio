import { Metadata } from 'next';
import LoginClient from './login-client';

/**
 * Metadata for the login page.
 * Explicitly set to noindex to prevent crawlers from indexing the login area.
 */
export const metadata: Metadata = {
  title: 'Admin Login',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return <LoginClient />;
}
