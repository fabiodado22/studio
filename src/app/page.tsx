
import { Metadata } from 'next';
import HomeClient from '@/components/home-client';

export const metadata: Metadata = {
  title: 'Il Punto di Riferimento per gli Eventi a Fano',
  description: 'Scopri i migliori eventi a Fano: serate, aperitivi, concerti e discoteche. Prenota il tuo posto e rimani aggiornato sulla movida fanese.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    url: 'https://faneventi.it',
    title: 'FAN EVENTI | Il Punto di Riferimento per gli Eventi a Fano',
    description: 'Scopri i migliori eventi a Fano: serate, aperitivi, concerti e discoteche.',
  }
};

export default function Home() {
  return <HomeClient />;
}
