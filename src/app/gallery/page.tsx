
'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Query } from 'firebase/firestore';
import { Event, EventPhoto } from '@/lib/types';
import { ArrowLeft, LoaderCircle, ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GalleryPage() {
  const firestore = useFirestore();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Recupera tutti gli eventi per mostrare gli album
  const eventsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'desc'));
  }, [firestore]);

  const { data: events, isLoading: isLoadingEvents } = useCollection<Omit<Event, 'id'>>(eventsQuery);

  // Seleziona automaticamente il primo evento se non ce n'è uno selezionato
  const activeEvent = useMemo(() => {
    if (!events || events.length === 0) return null;
    if (selectedEventId) return events.find(e => e.id === selectedEventId) || events[0];
    return events[0];
  }, [events, selectedEventId]);

  // Recupera le foto per l'evento selezionato
  const photosQuery = useMemoFirebase(() => {
    if (!firestore || !activeEvent) return null;
    return query(collection(firestore, 'events', activeEvent.id, 'photos'), orderBy('createdAt', 'desc'));
  }, [firestore, activeEvent]);

  const { data: photos, isLoading: isLoadingPhotos } = useCollection<Omit<EventPhoto, 'id'>>(photosQuery as Query<Omit<EventPhoto, 'id'>> | null);

  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      <Header>
        <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </Header>

      <main className="flex-1 pt-32 pb-20 px-4 md:px-6">
        <div className="container mx-auto max-w-lg">
          {/* Main Title */}
          <h1 className="text-7xl md:text-8xl font-black font-headline text-white tracking-tighter uppercase leading-none text-center mb-12">
            GALLERY
          </h1>

          {/* Photo Album Selection Card */}
          <div className="glass-card rounded-[2.5rem] p-8 mb-12 border-white/5">
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-white/40 uppercase mb-2">
              <span>HAVANA STAFF</span>
              <span className="text-primary">✦</span>
              <span>ALBUM</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black font-headline text-white tracking-tighter uppercase mb-2">
              PHOTO ALBUM
            </h2>
            <div className="accent-line mb-6" />

            <p className="text-white/60 text-sm md:text-base leading-relaxed mb-8">
              Scegli un evento per visualizzare le foto ufficiali. Caricate direttamente dallo staff.
            </p>

            {isLoadingEvents ? (
                <div className="flex justify-center py-4"><LoaderCircle className="animate-spin" /></div>
            ) : events && events.length > 0 ? (
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {events.map((event) => (
                    <div 
                        key={event.id} 
                        onClick={() => setSelectedEventId(event.id)}
                        className={cn(
                            "flex-shrink-0 flex items-center gap-4 glass-card border-white/5 p-2 pr-6 rounded-2xl cursor-pointer transition-all",
                            activeEvent?.id === event.id ? "bg-white/15 border-white/20" : "bg-white/5 hover:bg-white/10"
                        )}
                    >
                    <div className="relative h-16 w-24 rounded-xl overflow-hidden">
                        <Image 
                        src={event.image || ''} 
                        alt={event.name} 
                        fill 
                        className="object-cover"
                        />
                    </div>
                    <div>
                        <h4 className="text-xs font-black text-white tracking-widest uppercase mb-1">{event.name}</h4>
                        <p className="text-[10px] font-bold text-white/40 tracking-widest uppercase">VEDI FOTO</p>
                    </div>
                    </div>
                ))}
                </div>
            ) : (
                <p className="text-center py-4 text-white/40 italic">Nessun album disponibile</p>
            )}
          </div>

          {/* Current Album View */}
          {activeEvent && (
            <div className="space-y-6">
                <div className="flex justify-between items-end">
                    <h3 className="text-2xl font-black font-headline text-white tracking-widest uppercase">{activeEvent.name}</h3>
                    <span className="text-[10px] font-bold text-white/40 tracking-widest uppercase mb-1">
                        {isLoadingPhotos ? "..." : `${photos?.length || 0} FOTO`}
                    </span>
                </div>

                {isLoadingPhotos ? (
                    <div className="flex justify-center py-20"><LoaderCircle className="animate-spin text-white/20" size={40} /></div>
                ) : photos && photos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                        {photos.map((photo, i) => (
                            <div key={photo.id} className="relative aspect-[3/4] rounded-3xl overflow-hidden glass-card border-white/5">
                                <Image 
                                    src={photo.url} 
                                    alt={`Gallery photo ${i}`} 
                                    fill 
                                    className="object-cover hover:scale-105 transition-transform duration-500"
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-32 glass-card rounded-[2rem] border-white/5">
                        <ImageIcon className="h-10 w-10 mx-auto mb-4 text-white/10" />
                        <p className="text-sm font-bold tracking-widest text-white/20 uppercase">Album in fase di caricamento...</p>
                    </div>
                )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
