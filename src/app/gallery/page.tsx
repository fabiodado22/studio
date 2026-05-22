import { Metadata } from 'next';
import GalleryClient from './gallery-client';
import { FirebaseLiteProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Gallery Foto',
  description: 'Rivivi i momenti migliori degli eventi a Fano. Sfoglia gli album fotografici delle serate, dei concerti e dei party firmati FAN EVENTI.',
  alternates: {
    canonical: '/gallery',
  },
  openGraph: {
    url: 'https://faneventi.it/gallery',
    title: 'Gallery Foto | FAN EVENTI',
    description: 'Sfoglia gli album fotografici delle serate firmate FAN EVENTI.',
  }
};

export default function GalleryPage() {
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
        "name": "Gallery Foto",
        "item": "https://faneventi.it/gallery"
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FirebaseLiteProvider>
        <GalleryClient />
      </FirebaseLiteProvider>
    </>
  );
}
