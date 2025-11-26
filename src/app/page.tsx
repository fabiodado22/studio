"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { BookingForm } from "@/components/booking-form";
import type { Event } from "@/lib/types";

export default function Home() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const handleBookNow = (event: Event) => {
    setSelectedEvent(event);
  };

  const handleCloseForm = () => {
    setSelectedEvent(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <div className="container">
            <Hero />
            <EventList onBookNow={handleBookNow} />
        </div>
      </main>
      <Footer />
      <Sheet open={!!selectedEvent} onOpenChange={(open) => !open && handleCloseForm()}>
        <SheetContent className="overflow-y-auto">
          {selectedEvent && (
            <>
              <SheetHeader>
                <SheetTitle className="font-headline text-2xl">Prenota: {selectedEvent.name}</SheetTitle>
                <SheetDescription>
                  Completa il modulo per riservare il tuo posto.
                </SheetDescription>
              </SheetHeader>
              <div className="py-4">
                <BookingForm event={selectedEvent} onClose={handleCloseForm} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
