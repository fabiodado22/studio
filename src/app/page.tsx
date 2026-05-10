
import { Metadata } from 'next';
import HomeClient from '@/components/home-client';

export const metadata: Metadata = {
  title: 'FAN EVENTI | Il Punto di Riferimento per gli Eventi a Fano',
  description: 'Scopri i migliori eventi a Fano: serate, aperitivi, concerti e discoteche. Prenota il tuo posto e rimani aggiornato sulla movida fanese.',
};

export default function Home() {
  return <HomeClient />;
}
