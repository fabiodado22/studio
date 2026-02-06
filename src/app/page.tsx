"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BookingForm } from "@/components/booking-form";
import { EventChat } from "@/components/event-chat";
import { PrivateChatView } from "@/components/private-chat";
import type { Event } from "@/lib/types";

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
        setSelectedEventForChat(null); // Close the public chat
    }
  };

  const handleCloseForms = () => {
    setSelectedEventForBooking(null);
    setSelectedEventForChat(null);
    setSelectedPrivateChat(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto">
            <Hero />
            <EventList onBookNow={handleBookNow} onOpenChat={handleOpenChat} />
        </div>
      </main>
      <Footer />

      {/* Booking Dialog */}
      <Dialog open={!!selectedEventForBooking} onOpenChange={(open) => !open && handleCloseForms()}>
        <DialogContent>
          {selectedEventForBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="font-headline text-2xl">Completa il modulo</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <BookingForm event={selectedEventForBooking} onClose={handleCloseForms} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Chat Dialog */}
      <Dialog open={!!selectedEventForChat} onOpenChange={(open) => !open && handleCloseForms()}>
        <DialogContent className="flex flex-col">
          {selectedEventForChat && (
              <EventChat event={selectedEventForChat} onOpenPrivateChat={handleOpenPrivateChat} />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Private Chat Dialog */}
      <Dialog open={!!selectedPrivateChat} onOpenChange={(open) => !open && handleCloseForms()}>
        <DialogContent className="flex flex-col">
          {selectedPrivateChat && (
            <>
              <DialogHeader>
                <DialogTitle>Chat con {selectedPrivateChat.otherUser.name}</DialogTitle>
                <DialogDescription>
                  Questa è una conversazione privata.
                </DialogDescription>
              </DialogHeader>
              <PrivateChatView
                eventId={selectedPrivateChat.eventId}
                otherUser={selectedPrivateChat.otherUser}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
