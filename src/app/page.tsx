"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BookingForm } from "@/components/booking-form";
import type { Event } from "@/lib/types";
import { InstallPwaButton } from "@/components/install-pwa-button";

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
      <Header>
        <InstallPwaButton />
      </Header>
      <main className="flex-1">
        <div className="container mx-auto">
            <Hero />
            <EventList onBookNow={handleBookNow} />
        </div>
      </main>
      <Footer />
      <Dialog open={!!selectedEvent} onOpenChange={(open) => !open && handleCloseForm()}>
        <DialogContent>
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle className="font-headline text-2xl">Completa il modulo</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <BookingForm event={selectedEvent} onClose={handleCloseForm} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
