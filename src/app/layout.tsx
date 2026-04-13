
import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import Script from 'next/script';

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
  title: 'FAN EVENTI | Eventi a Fano e Dintorni',
  description: 'Scopri i migliori eventi a Fano. Prenota il tuo posto per serate, aperitivi e concerti. La tua guida definitiva alla movida di Fano. Trova cosa fare a Fano stasera.',
  keywords: ['eventi a Fano', 'Fano eventi', 'cosa fare a Fano', 'movida Fano', 'prenotazione tavoli Fano', 'aperitivi Fano', 'eventi Marche'],
  metadataBase: new URL('https://faneventi.it'),
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'FAN EVENTI | Il Punto di Riferimento per gli Eventi a Fano',
    description: 'Rimani aggiornato su tutti gli eventi a Fano. Prenotazioni facili e veloci per tavoli e serate.',
    url: 'https://faneventi.it',
    siteName: 'FAN EVENTI',
    locale: 'it_IT',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAN EVENTI | Eventi a Fano',
    description: 'Tutti gli eventi di Fano in un unico posto. Scopri la movida fanese.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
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
      <body className="font-body antialiased">
        <Script 
          src="https://www.googletagmanager.com/gtag/js?id=G-CCFJL0K527"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-CCFJL0K527');
          `}
        </Script>
        <FirebaseClientProvider>
          {children}
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
