"use client";

import { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LoaderCircle } from "lucide-react";
import type { Event } from "@/lib/types";
import { FirebaseFullProvider } from "@/firebase/client-provider";

const EventChat = dynamic(() => import('@/components/event-chat').then(mod => mod.EventChat), {
  loading: () => <div className="flex h-full items-center justify-center"><LoaderCircle className="animate-spin text-primary" /></div>
});

export default function HomeClient() {
  const [selectedChatEvent, setSelectedChatEvent] = useState<Event | null>(null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "FAN EVENTI",
    "image": "https://faneventi.it/logo.webp",
    "@id": "https://faneventi.it",
    "url": "https://faneventi.it",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Fano",
      "addressRegion": "PU",
      "postalCode": "61032",
      "addressCountry": "IT"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 43.8443,
      "longitude": 13.0195
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
      ],
      "opens": "00:00",
      "closes": "23:59"
    },
    "sameAs": [
      "https://www.instagram.com/faneventi/"
    ]
  };

  return (
    <div className="ios-page text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-1 flex flex-col">
        <Hero />
        <div className="w-full relative z-10 px-4 md:px-6 ios-bottom-safe">
          <div className="container mx-auto">
              <EventList 
                onBookNow={() => {}} 
                onOpenChat={(event) => setSelectedChatEvent(event)} 
              />
          </div>
        </div>
      </main>
      <Footer />

      {/* Chat Dialog - Full Screen */}
      <Dialog open={!!selectedChatEvent} onOpenChange={(open) => !open && setSelectedChatEvent(null)}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950 p-0 overflow-hidden [&>button]:hidden">
          <DialogTitle className="sr-only">Chat dell'evento</DialogTitle>
          <DialogDescription className="sr-only">Entra nella conversazione dell'evento selezionato.</DialogDescription>
          
          {selectedChatEvent && (
            <>
              <div className="fixed inset-0 z-0 pointer-events-none bg-black" aria-hidden="true">
                <Image 
                  src={selectedChatEvent.image} 
                  alt="" 
                  fill 
                  className="object-cover opacity-40 blur-md scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/95" />
              </div>

              <div className="relative z-10 flex flex-col h-full p-6 pt-10 backdrop-blur-xl">
                <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
                  <FirebaseFullProvider>
                    <EventChat 
                      event={selectedChatEvent} 
                      onClose={() => setSelectedChatEvent(null)}
                    />
                  </FirebaseFullProvider>
                </Suspense>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}