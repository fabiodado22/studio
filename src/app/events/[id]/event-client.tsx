
"use client";

import React, { Suspense, useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Event } from '@/lib/types';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, MapPin, Clock, LoaderCircle, MessageSquare, Images, Info } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { it } from 'date-fns/locale';
import { getDefaultEventImage } from "@/lib/placeholder-images";

const BookingForm = dynamic(() => import('@/components/booking-form').then(mod => mod.BookingForm), {
  loading: () => <div className="space-y-4 animate-pulse"><div className="h-10 bg-white/5 rounded-xl"/><div className="h-10 bg-white/5 rounded-xl"/></div>
});

const EventChat = dynamic(() => import('@/components/event-chat').then(mod => mod.EventChat), {
  loading: () => <div className="flex h-full items-center justify-center"><LoaderCircle className="animate-spin" /></div>
});

interface EventClientPageProps {
  params: { id: string };
  initialEvent?: Event;
}

export default function EventClientPage({ params, initialEvent }: EventClientPageProps) {
  const { id: slugId } = params;
  const id = slugId.includes('-') ? slugId.split('-').pop()! : slugId;
  const firestore = useFirestore();
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState("");

  const eventRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'events', id);
  }, [firestore, id]);

  const { data: fetchedEvent, isLoading } = useDoc<Omit<Event, 'id'>>(initialEvent ? null : eventRef);
  
  const event = useMemo(() => initialEvent || fetchedEvent, [initialEvent, fetchedEvent]);

  useEffect(() => {
    if (event?.date) {
      try {
        let dateObj: Date;
        if (event.date.includes('-') && event.date.length === 10) {
          const [year, month, day] = event.date.split('-').map(Number);
          dateObj = new Date(year, month - 1, day);
        } else {
          dateObj = parseISO(event.date);
        }

        if (isValid(dateObj)) {
          setDisplayDate(format(dateObj, "EEEE d MMMM yyyy", { locale: it }).toUpperCase());
        } else {
          setDisplayDate("DATA DA DEFINIRE");
        }
      } catch {
        setDisplayDate("DATA DA DEFINIRE");
      }
    }
  }, [event?.date]);

  if (isLoading && !initialEvent) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center">
        <LoaderCircle className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center text-white">
        <h1 className="text-4xl font-black mb-4 uppercase">EVENTO NON TROVATO</h1>
        <Link href="/" className="text-primary hover:underline flex items-center gap-2 font-bold uppercase tracking-widest text-sm">
          <ArrowLeft size={16} /> Torna alla home
        </Link>
      </div>
    );
  }

  const eventImage = event.image || getDefaultEventImage().imageUrl;

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-transparent overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none bg-black" aria-hidden="true">
        <Image 
          src={eventImage} 
          alt="" 
          fill 
          className="object-cover opacity-80 blur-md scale-110"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/95" />
      </div>

      <div className="relative z-10 flex flex-col flex-1">
        <Header>
          <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
             <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </Header>

        <main className="flex-1 pt-32 pb-20 px-4 md:px-6">
          <article className="container mx-auto max-w-5xl">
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
                        <p className="text-sm font-bold tracking-wide min-h-[1.25rem]">{displayDate}</p>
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
                  <Button asChild className="flex-1 h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl transition-all shadow-xl">
                    <Link href={`/gallery?eventId=${id}`}>
                      <Images className="mr-2 h-4 w-4" /> FOTO
                    </Link>
                  </Button>
                  
                  {event.chatMode && event.chatMode !== 'none' && (
                    <Button 
                      onClick={() => setIsChatOpen(true)}
                      className="flex-1 h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl transition-all shadow-xl"
                    >
                      <MessageSquare className="mr-2 h-4 w-4" /> Chat Evento
                    </Button>
                  )}
                </div>

              </div>

              <section className="glass-card rounded-[2.5rem] p-8 border-white/10 bg-black/60 backdrop-blur-2xl lg:sticky lg:top-32">
                 <div className="mb-6">
                    <h2 className="text-2xl font-black font-headline text-white tracking-widest uppercase">PRENOTA ORA</h2>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-white/40 uppercase mt-1">
                      Assicurati il tuo posto per l'evento
                    </p>
                 </div>
                 <BookingForm event={{ ...event, id } as Event} onClose={() => {}} />
              </section>
            </div>
          </article>
        </main>
        <Footer />
      </div>

      <Dialog open={isChatOpen} onOpenChange={setIsChatOpen}>
        <DialogContent className="flex flex-col h-full w-full max-w-none rounded-none border-none bg-zinc-950 p-0 overflow-hidden [&>button]:hidden">
          <DialogTitle className="sr-only">Chat dell'evento {event.name}</DialogTitle>
          <DialogDescription className="sr-only">Partecipa alla conversazione in tempo reale.</DialogDescription>
          <div className="fixed inset-0 z-0 pointer-events-none bg-black" aria-hidden="true">
            <Image src={eventImage} alt="" fill className="object-cover opacity-40 blur-md scale-110" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/95" />
          </div>
          <div className="relative z-10 flex flex-col h-full p-6 pt-10 backdrop-blur-xl">
            <Suspense fallback={<LoaderCircle className="animate-spin mx-auto text-primary" />}>
              <EventChat event={{ ...event, id } as Event} onClose={() => setIsChatOpen(false)} />
            </Suspense>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
