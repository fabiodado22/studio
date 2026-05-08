
"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { EventList } from "@/components/event-list";
import { Footer } from "@/components/footer";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { EventChat } from "@/components/event-chat";
import { PrivateChatView } from "@/components/private-chat";
import { LoaderCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Event } from "@/lib/types";

export default function Home() {
  const [selectedChatEvent, setSelectedChatEvent] = useState<Event | null>(null);
  const [selectedPrivateChat, setSelectedPrivateChat] = useState<{ 
    otherUser: { id: string; name: string }, 
    eventId: string,
    eventImage: string 
  } | null>(null);

  const handleOpenPrivateChat = (otherUser: { id: string; name: string }) => {
    if (selectedChatEvent) {
      setSelectedPrivateChat({ 
        otherUser, 
        eventId: selectedChatEvent.id,
        eventImage: selectedChatEvent.image
      });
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
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950 p-0 overflow-hidden">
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

              {/* Back Button */}
              <div className="absolute top-6 left-6 z-50">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedChatEvent(null)}
                  className="h-12 w-12 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white backdrop-blur-xl shadow-xl"
                >
                  <ArrowLeft className="h-6 w-6" />
                </Button>
              </div>

              <div className="relative z-10 flex flex-col h-full p-6 pt-20 backdrop-blur-xl">
                <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
                  <EventChat event={selectedChatEvent} onOpenPrivateChat={handleOpenPrivateChat} />
                </Suspense>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Private Chat Dialog - Full Screen */}
      <Dialog open={!!selectedPrivateChat} onOpenChange={(open) => !open && setSelectedPrivateChat(null)}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950 p-0 overflow-hidden">
          {selectedPrivateChat && (
            <>
              <DialogTitle className="sr-only">Chat privata con {selectedPrivateChat.otherUser.name}</DialogTitle>
              <DialogDescription className="sr-only">Conversazione riservata tra due utenti.</DialogDescription>
              
              <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
                <Image 
                  src={selectedPrivateChat.eventImage} 
                  alt="" 
                  fill 
                  className="object-cover opacity-30 blur-md scale-110"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/90" />
              </div>

              {/* Back Button */}
              <div className="absolute top-6 left-6 z-50">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedPrivateChat(null)}
                  className="h-12 w-12 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white backdrop-blur-xl shadow-xl"
                >
                  <ArrowLeft className="h-6 w-6" />
                </Button>
              </div>
              
              <div className="relative z-10 flex flex-col h-full p-6 pt-20 backdrop-blur-xl">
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
