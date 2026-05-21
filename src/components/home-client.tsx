"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { EventChat } from "@/components/event-chat";
import { LoaderCircle } from "lucide-react";
import type { Event } from "@/lib/types";

export default function HomeClient() {
  const [selectedChatEvent, setSelectedChatEvent] = useState<Event | null>(null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "FAN EVENTI",
    "image": "https://faneventi.it/logo.png",
    "@id": "https://faneventi.it",
    "url": "https://faneventi.it",
    "telephone": "",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "",
      "addressLocality": "Fano",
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
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      "opens": "00:00",
      "closes": "23:59"
    },
    "sameAs": [
      "https://www.instagram.com/faneventi/"
    ]
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-transparent text-white overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-1 flex flex-col bg-transparent">
        <Hero />
        <div className="w-full relative z-10 px-4 md:px-6 pb-[env(safe-area-inset-bottom)] bg-transparent">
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
              <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
                <Image 
                  src={selectedChatEvent.image} 
                  alt="" 
                  fill 
                  className="object-cover opacity-30 blur-md scale-110"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/90" />
              </div>

              <div className="relative z-10 flex flex-col h-full p-6 pt-10 backdrop-blur-xl ios-edge-to-edge">
                <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
                  <EventChat 
                    event={selectedChatEvent} 
                    onClose={() => setSelectedChatEvent(null)}
                  />
                </Suspense>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
