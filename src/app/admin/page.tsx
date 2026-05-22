import { Metadata } from 'next';
import AdminClient from './admin-client';

/**
 * Metadata for the admin page.
 * Strictly set to noindex to prevent search engines from indexing management areas.
 */
export const metadata: Metadata = {
  title: 'Gestione Eventi',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminClient />;
}
