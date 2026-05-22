import { Metadata } from 'next';
import AdminClient from './admin-client';
import { FirebaseFullProvider } from '@/firebase/client-provider';

/**
 * Forza il rendering dinamico per la dashboard admin.
 * Essendo una pagina protetta, non può essere generata staticamente.
 */
export const dynamic = 'force-dynamic';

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
