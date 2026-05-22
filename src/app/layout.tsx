import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import GoogleAnalytics from '@/components/analytics';
import Image from 'next/image';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

export const metadata: Metadata = {
  title: {
    default: 'FAN EVENTI | Il Punto di Riferimento per gli Eventi a Fano',
    template: '%s | FAN EVENTI'
  },
  description: 'Scopri i migliori eventi a Fano. Prenota il tuo posto per serate, aperitivi e concerti. La tua guida definitiva alla movida di Fano e dintorni.',
  keywords: [
    'eventi a Fano', 
    'Fano eventi', 
    'cosa fare a Fano', 
    'movida Fano', 
    'prenotazione eventi Fano', 
    'aperitivi Fano', 
    'discoteche Fano',
    'eventi Marche',
    'serate Fano'
  ],
  metadataBase: new URL('https://faneventi.it'),
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'FAN EVENTI | Eventi a Fano e Dintorni',
    description: 'Rimani aggiornato su tutti i migliori eventi a Fano. Prenotazioni facili per le tue serate.',
    url: 'https://faneventi.it',
    siteName: 'FAN EVENTI',
    locale: 'it_IT',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 800,
        height: 600,
        alt: 'FAN EVENTI Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAN EVENTI | Il Meglio della Movida a Fano',
    description: 'Tutti gli eventi di Fano in un unico posto. Scopri e prenota la tua serata.',
    images: ['/logo.png'],
  },
  verification: {
    google: 'G-CCFJL0K527',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className={`${inter.variable} ${spaceGrotesk.variable} dark`} style={{ colorScheme: 'dark' }} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://firebasestorage.googleapis.com" />
      </head>
      <body className="font-body antialiased relative overflow-x-hidden min-h-[100dvh] bg-transparent">
        <GoogleAnalytics GA_MEASUREMENT_ID="G-CCFJL0K527" />
        
        {/* Layer dello Sfondo Globale con Image per performance */}
        <div className="ios-bg-layer" aria-hidden="true">
          <Image
            src="/sfondo.webp"
            alt=""
            fill
            className="object-cover object-bottom"
            priority
            quality={100}
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>

        <div className="relative z-[1] flex flex-col min-h-[100dvh]">
          <FirebaseClientProvider>
            {children}
          </FirebaseClientProvider>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
