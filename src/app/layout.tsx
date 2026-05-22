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
  metadataBase: new URL('https://faneventi.it'),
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
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FAN EVENTI Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAN EVENTI | Il Meglio della Movida a Fano',
    description: 'Tutti gli eventi di Fano in un unico posto. Scopri e prenota la tua serata.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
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
        
        <div className="ios-bg-layer" aria-hidden="true">
          <Image
            src="/sfondo.webp"
            alt=""
            fill
            className="object-cover object-bottom"
            priority
            quality={85}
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
