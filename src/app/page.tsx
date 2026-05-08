
"use client";

import { useState, Suspense } from "react";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { EventChat } from "@/components/event-chat";
import { PrivateChatView } from "@/components/private-chat";
import { LoaderCircle } from "lucide-react";
import type { Event } from "@/lib/types";

export default function Home() {
  const [selectedChatEvent, setSelectedChatEvent] = useState<Event | null>(null);
  const [selectedPrivateChat, setSelectedPrivateChat] = useState<{ otherUser: { id: string; name: string }, eventId: string } | null>(null);

  const handleOpenPrivateChat = (otherUser: { id: string; name: string }) => {
    if (selectedChatEvent) {
      setSelectedPrivateChat({ otherUser, eventId: selectedChatEvent.id });
      setSelectedChatEvent(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      <Header />
      <main className="flex-1">
        <Hero />
        <div className="container mx-auto px-4 md:px-6">
            <EventList 
              onBookNow={() => {}} 
              onOpenChat={(event) => setSelectedChatEvent(event)} 
            />
        </div>
      </main>
      <Footer />

      {/* Chat Dialog - Full Screen */}
      <Dialog open={!!selectedChatEvent} onOpenChange={(open) => !open && setSelectedChatEvent(null)}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950/95 backdrop-blur-2xl p-0">
          <DialogTitle className="sr-only">Chat dell'evento</DialogTitle>
          <DialogDescription className="sr-only">Entra nella conversazione dell'evento selezionato.</DialogDescription>
          <div className="flex flex-col h-full p-6 pt-12">
            {selectedChatEvent && (
              <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
                <EventChat event={selectedChatEvent} onOpenPrivateChat={handleOpenPrivateChat} />
              </Suspense>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Private Chat Dialog - Full Screen */}
      <Dialog open={!!selectedPrivateChat} onOpenChange={(open) => !open && setSelectedPrivateChat(null)}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950/95 backdrop-blur-2xl p-0">
          {selectedPrivateChat && (
            <>
              <DialogTitle className="sr-only">Chat privata con {selectedPrivateChat.otherUser.name}</DialogTitle>
              <DialogDescription className="sr-only">Conversazione riservata tra due utenti.</DialogDescription>
              <div className="flex flex-col h-full p-6 pt-12">
                <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
                  <PrivateChatView
                    eventId={selectedPrivateChat.eventId}
                    otherUser={selectedPrivateChat.otherUser}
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
