
'use client';

import React, { use, Suspense, useState, useEffect } from 'react';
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
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, MapPin, Clock, LoaderCircle, MessageSquare, Images, Info } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const firestore = useFirestore();
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedPrivateChat, setSelectedPrivateChat] = useState<{ otherUser: { id: string; name: string }, eventId: string, eventImage: string } | null>(null);

  const eventRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'events', id);
  }, [firestore, id]);

  const { data: event, isLoading } = useDoc<Omit<Event, 'id'>>(eventRef);

  useEffect(() => {
    if (event?.name) {
      document.title = `${event.name} | FAN EVENTI`;
    }
  }, [event]);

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
        <h1 className="text-4xl font-black mb-4 uppercase">EVENTO NON TROVATO</h1>
        <Link href="/" className="text-primary hover:underline flex items-center gap-2 font-bold uppercase tracking-widest text-sm">
          <ArrowLeft size={16} /> Torna alla home
        </Link>
      </div>
    );
  }

  const displayDate = format(parseISO(event.date), "EEEE d MMMM yyyy", { locale: it }).toUpperCase();

  const handleOpenPrivateChat = (otherUser: { id: string; name: string }) => {
    setSelectedPrivateChat({ otherUser, eventId: id, eventImage: event.image });
    setIsChatOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-black relative overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Image 
          src={event.image} 
          alt="" 
          fill 
          className="object-cover opacity-60 blur-md scale-110"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/90" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <Header>
          <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
             <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </Header>

        <main className="flex-1 pt-32 pb-20 px-4 md:px-6">
          <div className="container mx-auto max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              
              <div className="space-y-8">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.4em] text-primary uppercase mb-3">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    DETTAGLI EVENTO
                  </div>
                  <h1 className="text-5xl md:text-6xl font-black font-headline text-white tracking-tighter uppercase leading-none mb-8 drop-shadow-2xl">
                    {event.name}
                  </h1>
                  
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 text-white/90">
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shrink-0">
                        <Calendar className="w-5 h-5 text-primary" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">DATA</p>
                        <p className="text-sm font-bold tracking-wide">{displayDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-white/90">
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shrink-0">
                        <Clock className="w-5 h-5 text-primary" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">ORARIO</p>
                        <p className="text-sm font-bold tracking-wide">{event.startTime} — {event.endTime}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-white/90">
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shrink-0">
                        <MapPin className="w-5 h-5 text-primary" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">LOCATION</p>
                        <p className="text-sm font-bold tracking-wide">{event.location}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4 text-white/90">
                      <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shrink-0">
                        <Info className="w-5 h-5 text-primary" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-widest text-white/40 uppercase">DESCRIZIONE</p>
                        <p className="text-sm font-bold tracking-wide leading-relaxed max-w-sm">{event.description}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-row gap-4 mt-8">
                  <Button asChild className="flex-1 h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl">
                    <Link href={`/gallery?eventId=${id}`}>
                      <Images className="mr-2 h-4 w-4" /> Album Foto
                    </Link>
                  </Button>
                  
                  {event.chatMode && event.chatMode !== 'none' && (
                    <Button 
                      onClick={() => setIsChatOpen(true)}
                      className="flex-1 h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl"
                    >
                      <MessageSquare className="mr-2 h-4 w-4" /> Chat Evento
                    </Button>
                  )}
                </div>

              </div>

              <div className="glass-card rounded-[2.5rem] p-8 border-white/10 bg-black/60 backdrop-blur-2xl lg:sticky lg:top-32">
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
        </main>
        <Footer />
      </div>

      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950 p-0 overflow-hidden">
          <DialogTitle className="sr-only">Chat dell'evento {event.name}</DialogTitle>
          <DialogDescription className="sr-only">Partecipa alla conversazione in tempo reale con gli altri partecipanti.</DialogDescription>
          
          <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
            <Image 
              src={event.image} 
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
              onClick={() => setIsChatOpen(false)}
              className="h-12 w-12 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white backdrop-blur-xl shadow-xl"
            >
              <ArrowLeft className="h-6 w-6" />
            </Button>
          </div>
          
          <div className="relative z-10 flex flex-col h-full p-6 pt-20 backdrop-blur-xl">
            <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
              <EventChat event={event as Event} onOpenPrivateChat={handleOpenPrivateChat} />
            </Suspense>
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={!!selectedPrivateChat} onOpenChange={(open) => !open && setSelectedPrivateChat(null)}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950 p-0 overflow-hidden">
          <div className="flex flex-col h-full">
            {selectedPrivateChat && (
              <>
                <DialogTitle className="sr-only">Chat con {selectedPrivateChat.otherUser.name}</DialogTitle>
                <DialogDescription className="sr-only">
                  Questa è una conversazione privata.
                </DialogDescription>
                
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
                  <DialogHeader className="mb-4">
                    <DialogTitle className="text-white">Chat con {selectedPrivateChat.otherUser.name}</DialogTitle>
                    <DialogDescription className="text-white/60">
                      Conversazione riservata.
                    </DialogDescription>
                  </DialogHeader>
                  <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
                    <PrivateChatView
                      eventId={selectedPrivateChat.eventId}
                      otherUser={selectedPrivateChat.otherUser}
                    />
                  </Suspense>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
