import { Metadata } from 'next';
import AdminClient from './admin-client';
import { FirebaseFullProvider } from '@/firebase/client-provider';

/**
 * Metadata for the admin page.
 */
export const metadata: Metadata = {
  title: 'Gestione Eventi',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <FirebaseFullProvider>
      <AdminClient />
    </FirebaseFullProvider>
  );
}
