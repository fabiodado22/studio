
'use client';

import React, { use, Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Event } from '@/lib/types';
import { BookingForm } from '@/components/booking-form';
import { EventChat } from '@/components/event-chat';
import { PrivateChatView } from '@/components/private-chat';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ArrowLeft, Calendar, MapPin, Clock, LoaderCircle, MessageSquare, ChevronRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const firestore = useFirestore();
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedPrivateChat, setSelectedPrivateChat] = useState<{ otherUser: { id: string; name: string }, eventId: string } | null>(null);

  const eventRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'events', id);
  }, [firestore, id]);

  const { data: event, isLoading } = useDoc<Omit<Event, 'id'>>(eventRef);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <LoaderCircle className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex h-screen flex-col items-center justify-center text-white">
        <h1 className="text-4xl font-black mb-4">EVENTO NON TROVATO</h1>
        <Link href="/" className="text-primary hover:underline flex items-center gap-2">
          <ArrowLeft size={20} /> Torna alla home
        </Link>
      </div>
    );
  }

  const displayDate = format(parseISO(event.date), "EEEE d MMMM yyyy", { locale: it }).toUpperCase();

  const handleOpenPrivateChat = (otherUser: { id: string; name: string }) => {
    setSelectedPrivateChat({ otherUser, eventId: id });
    setIsChatOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-black relative">
      {/* Background Poster Immersivo - Overlay Alleggerito */}
      <div className="fixed inset-0 z-0">
        <Image 
          src={event.image} 
          alt="" 
          fill 
          className="object-cover opacity-60 blur-lg scale-110"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/90" />
      </div>

      <Header>
        <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </Header>

      <main className="flex-1 pt-32 pb-20 px-4 md:px-6 relative z-10">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            
            {/* Left Column: Poster Image */}
            <div className="relative aspect-[9/16] w-full rounded-[3rem] overflow-hidden glass-card border-white/10 shadow-2xl">
              <Image 
                src={event.image} 
                alt={event.name} 
                fill 
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>

            {/* Right Column: Info & Booking */}
            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.4em] text-primary uppercase mb-3">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  DETTAGLI EVENTO
                </div>
                <h1 className="text-5xl md:text-6xl font-black font-headline text-white tracking-tighter uppercase leading-none mb-6 drop-shadow-2xl">
                  {event.name}
                </h1>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-white/90">
                    <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">DATA</p>
                      <p className="text-sm font-bold tracking-wide">{displayDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-white/90">
                    <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">ORARIO</p>
                      <p className="text-sm font-bold tracking-wide">{event.startTime} — {event.endTime}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-white/90">
                    <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">LOCATION</p>
                      <p className="text-sm font-bold tracking-wide">{event.location}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-[2.5rem] p-8 border-white/5 backdrop-blur-xl bg-black/40">
                <h3 className="text-xl font-black font-headline text-white tracking-widest uppercase mb-4">DESCRIZIONE</h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  {event.description}
                </p>
              </div>

              {/* Chat Activation (if enabled) */}
              {event.chatMode && event.chatMode !== 'none' && (
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="w-full flex items-center justify-between p-6 rounded-3xl glass-card border-white/10 hover:bg-white/10 transition-all group backdrop-blur-xl bg-black/40"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-black tracking-widest text-white uppercase">CHAT DELL&apos;EVENTO</p>
                      <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Partecipa alla conversazione</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-primary transition-colors" />
                </button>
              )}

              {/* Booking Section */}
              <div className="glass-card rounded-[2.5rem] p-8 border-white/10 bg-black/60 backdrop-blur-2xl">
                 <div className="mb-6">
                    <h2 className="text-2xl font-black font-headline text-white tracking-widest uppercase">PRENOTA ORA</h2>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">
                      Assicurati il tuo posto per l'evento
                    </p>
                 </div>
                 <BookingForm event={event as Event} onClose={() => {}} />
              </div>

            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Chat Dialog */}
      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="flex flex-col h-[85vh] max-w-lg rounded-3xl glass-card border-white/5 bg-zinc-950/95 backdrop-blur-2xl">
            <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
              <EventChat event={event as Event} onOpenPrivateChat={handleOpenPrivateChat} />
            </Suspense>
        </DialogContent>
      </Dialog>
      
      {/* Private Chat Dialog */}
      <Dialog open={!!selectedPrivateChat} onOpenChange={(open) => !open && setSelectedPrivateChat(null)}>
        <DialogContent className="flex flex-col h-[85vh] max-w-lg rounded-3xl glass-card border-white/5 bg-zinc-950/95 backdrop-blur-2xl">
          {selectedPrivateChat && (
            <>
              <DialogHeader>
                <DialogTitle className="text-white">Chat con {selectedPrivateChat.otherUser.name}</DialogTitle>
                <DialogDescription className="text-white/60">
                  Questa è una conversazione privata.
                </DialogDescription>
              </DialogHeader>
              <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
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
