
import { Metadata } from 'next';
import ContactsClient from './contacts-client';
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'Contatti',
  description: 'Contatta il team di FAN EVENTI per collaborazioni, informazioni sugli eventi o per organizzare la tua serata a Fano.',
  alternates: {
    canonical: '/contacts',
  },
  openGraph: {
    url: 'https://faneventi.it/contacts',
    title: 'Contatti | FAN EVENTI',
    description: 'Contatta il team di FAN EVENTI per collaborazioni o informazioni.',
  }
};

export default function ContactsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://faneventi.it"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Contatti",
        "item": "https://faneventi.it/contacts"
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FirebaseClientProvider>
        <ContactsClient />
      </FirebaseClientProvider>
    </>
  );
}
