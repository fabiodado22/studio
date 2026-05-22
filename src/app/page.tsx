import { Metadata } from 'next';
import HomeClient from '@/components/home-client';
import { FirebaseLiteProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Il Punto di Riferimento per gli Eventi a Fano',
  description: 'Scopri i migliori eventi a Fano: serate, aperitivi, concerti e discoteche. Prenota il tuo posto e rimani aggiornato sulla movida fanese.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    url: 'https://faneventi.it',
    title: 'FAN EVENTI | Eventi a Fano e Dintorni',
    description: 'Scopri i migliori eventi a Fano: serate, aperitivi, concerti e discoteche.',
  }
};

export default function Home() {
  return (
    <FirebaseLiteProvider>
      <HomeClient />
    </FirebaseLiteProvider>
  );
}
