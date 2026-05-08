
"use client";

import { useState, Suspense } from "react";
import dynamic from 'next/dynamic';
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Event } from "@/lib/types";
import { LoaderCircle } from "lucide-react";

// Caricamento dinamico dei componenti pesanti dei dialoghi
const BookingForm = dynamic(() => import("@/components/booking-form").then(mod => mod.BookingForm), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

const EventChat = dynamic(() => import("@/components/event-chat").then(mod => mod.EventChat), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

const PrivateChatView = dynamic(() => import("@/components/private-chat").then(mod => mod.PrivateChatView), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

export default function Home() {
  const [selectedEventForBooking, setSelectedEventForBooking] = useState<Event | null>(null);
  const [selectedEventForChat, setSelectedEventForChat] = useState<Event | null>(null);
  const [selectedPrivateChat, setSelectedPrivateChat] = useState<{ otherUser: { id: string; name: string }, eventId: string } | null>(null);

  const handleBookNow = (event: Event) => {
    setSelectedEventForBooking(event);
  };

  const handleOpenChat = (event: Event) => {
    setSelectedEventForChat(event);
  }

  const handleOpenPrivateChat = (otherUser: { id: string; name: string }) => {
    if (selectedEventForChat) {
        setSelectedPrivateChat({ otherUser, eventId: selectedEventForChat.id });
        setSelectedEventForChat(null); // Chiude la chat pubblica
    }
  };

  const handleCloseForms = () => {
    setSelectedEventForBooking(null);
    setSelectedEventForChat(null);
    setSelectedPrivateChat(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      <Header />
      <main className="flex-1">
        <Hero />
        <div className="container mx-auto px-4 md:px-6">
            <EventList onBookNow={handleBookNow} onOpenChat={handleOpenChat} />
        </div>
      </main>
      <Footer />

      {/* Booking Dialog */}
      <Dialog open={!!selectedEventForBooking} onOpenChange={(open) => !open && handleCloseForms()}>
        <DialogContent className="max-w-lg rounded-3xl glass-card border-white/5">
          {selectedEventForBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="font-headline text-2xl text-white">Completa il modulo</DialogTitle>
                <DialogDescription className="text-white/60">
                  Prenota il tuo posto per {selectedEventForBooking.name}.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <Suspense fallback={<LoaderCircle className="animate-spin mx-auto" />}>
                   <BookingForm event={selectedEventForBooking} onClose={handleCloseForms} />
                </Suspense>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Chat Dialog */}
      <Dialog open={!!selectedEventForChat} onOpenChange={(open) => !open && handleCloseForms()}>
        <DialogContent className="flex flex-col h-[80vh] max-w-lg rounded-3xl glass-card border-white/5">
          {selectedEventForChat && (
              <Suspense fallback={<LoaderCircle className="animate-spin mx-auto" />}>
                <EventChat event={selectedEventForChat} onOpenPrivateChat={handleOpenPrivateChat} />
              </Suspense>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Private Chat Dialog */}
      <Dialog open={!!selectedPrivateChat} onOpenChange={(open) => !open && handleCloseForms()}>
        <DialogContent className="flex flex-col h-[80vh] max-w-lg rounded-3xl glass-card border-white/5">
          {selectedPrivateChat && (
            <>
              <DialogHeader>
                <DialogTitle className="text-white">Chat con {selectedPrivateChat.otherUser.name}</DialogTitle>
                <DialogDescription className="text-white/60">
                  Questa è una conversazione privata.
                </DialogDescription>
              </DialogHeader>
              <Suspense fallback={<LoaderCircle className="animate-spin mx-auto" />}>
                <PrivateChatView
                  eventId={selectedPrivateChat.eventId}
                  otherUser={selectedPrivateChat.otherUser}
                />
              </Suspense>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
