
import { Metadata } from 'next';
import ContactsClient from './contacts-client';

export const metadata: Metadata = {
  title: 'Contatti | FAN EVENTI',
  description: 'Contatta il team di FAN EVENTI per collaborazioni, informazioni sugli eventi o per organizzare la tua serata a Fano.',
};

export default function ContactsPage() {
  return <ContactsClient />;
}
