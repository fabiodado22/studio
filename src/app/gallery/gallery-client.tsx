'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useFirestore } from '@/firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { Event, EventPhoto } from '@/lib/types';
import { ArrowLeft, LoaderCircle, ImageIcon, Download, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getDefaultEventImage } from '@/lib/placeholder-images';

function GalleryContent() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId');
  
  const [events, setEvents] = useState<Event[]>([]);
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(initialEventId);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    async function fetchEvents() {
      if (!firestore) return;
      try {
        const q = query(collection(firestore, 'events'), orderBy('date', 'desc'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Event[];
        setEvents(data);
        if (!selectedEventId && data.length > 0) {
          setSelectedEventId(data[0].id);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoadingEvents(false);
      }
    }
    fetchEvents();
  }, [firestore, selectedEventId]);

  useEffect(() => {
    async function fetchPhotos() {
      if (!firestore || !selectedEventId) return;
      setIsLoadingPhotos(true);
      try {
        // Carichiamo tutte le foto dell'album per permettere lo scrolling completo
        // La logica di "caricamento lento" viene gestita a livello di rendering delle immagini (next/image lazy loading)
        const q = query(
          collection(firestore, 'events', selectedEventId, 'photos'), 
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as EventPhoto[];
        setPhotos(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoadingPhotos(false);
      }
    }
    fetchPhotos();
  }, [firestore, selectedEventId]);

  const activeEvent = useMemo(() => {
    if (events.length === 0) return null;
    return events.find(e => e.id === selectedEventId) || events[0];
  }, [events, selectedEventId]);

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename || 'fan-eventi-foto.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed", error);
      window.open(url, '_blank');
    }
  };

  const nextPhoto = () => {
    if (lightboxIndex !== null && photos && lightboxIndex < photos.length - 1) {
      setLightboxIndex(lightboxIndex + 1);
    }
  };

  const prevPhoto = () => {
    if (lightboxIndex !== null && lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
      if (e.key === 'Escape') setLightboxIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photos]);

  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-transparent overflow-x-hidden">
      <Header>
        <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </Header>

      <main className="flex-1 pt-32 pb-[calc(env(safe-area-inset-bottom)+5rem)] px-4 md:px-6 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <h1 className="text-7xl md:text-9xl font-black font-headline text-white tracking-tighter uppercase leading-none text-center mb-12">
            FOTO
          </h1>

          <div className="glass-card rounded-[2.5rem] p-8 md:p-12 mb-12 border-white/5">
            <h2 className="text-4xl md:text-6xl font-black font-headline text-white tracking-tighter uppercase mb-8">
              ALBUM
            </h2>

            {isLoadingEvents ? (
                <div className="flex justify-center py-4"><LoaderCircle className="animate-spin" /></div>
            ) : events.length > 0 ? (
                <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {events.map((event) => (
                    <div 
                        key={event.id} 
                        onClick={() => {
                          setSelectedEventId(event.id);
                          setLightboxIndex(null);
                        }}
                        className={cn(
                            "flex-shrink-0 flex items-center gap-4 glass-card border-white/5 p-3 pr-8 rounded-2xl cursor-pointer transition-all",
                            activeEvent?.id === event.id ? "bg-white/15 border-white/20" : "bg-white/5 hover:bg-white/10"
                        )}
                    >
                    <div className="relative h-20 w-32 rounded-xl overflow-hidden shadow-xl">
                        <Image 
                          src={event.image || getDefaultEventImage().imageUrl} 
                          alt={event.name} 
                          fill 
                          className="object-cover"
                          sizes="128px"
                        />
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-white tracking-widest uppercase mb-1">{event.name}</h4>
                        <p className="text-[10px] font-bold text-white/40 tracking-widest uppercase">VEDI FOTO</p>
                    </div>
                    </div>
                ))}
                </div>
            ) : (
                <p className="text-center py-4 text-white/40 italic">Nessun album disponibile</p>
            )}
          </div>

          {activeEvent && (
            <div className="space-y-8">
                <div className="flex justify-between items-end border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-3xl md:text-4xl font-black font-headline text-white tracking-widest uppercase">{activeEvent.name}</h3>
                    </div>
                    <span className="text-xs font-bold text-white/40 tracking-widest uppercase mb-1">
                        {isLoadingPhotos ? "..." : `${photos.length} IMMAGINI`}
                    </span>
                </div>

                {isLoadingPhotos ? (
                    <div className="flex justify-center py-20"><LoaderCircle className="animate-spin text-white/20" size={40} /></div>
                ) : photos.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {photos.map((photo, i) => (
                            <div 
                              key={photo.id} 
                              onClick={() => setLightboxIndex(i)}
                              className="relative aspect-[3/4] rounded-3xl overflow-hidden glass-card border-white/5 cursor-pointer group"
                            >
                                <Image 
                                    src={photo.url} 
                                    alt="" 
                                    fill 
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                                    loading="lazy" // Logica di caricamento lento nativa
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 transform scale-90 group-hover:scale-100 transition-transform">
                                    <Download className="w-6 h-6 text-white" />
                                  </div>
                                </div>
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

      <Dialog open={lightboxIndex !== null} onOpenChange={(open) => !open && setLightboxIndex(null)}>
        <DialogContent className="p-0 border-none bg-black max-w-none w-full h-[100dvh] flex flex-col items-center justify-center [&>button]:hidden z-[100]">
          <DialogTitle className="sr-only">Visualizzazione Immagine</DialogTitle>
          <DialogDescription className="sr-only">Galleria fotografica dell'evento {activeEvent?.name}</DialogDescription>
          
          {lightboxIndex !== null && photos && (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <div className="absolute top-0 left-0 w-full p-6 flex items-center justify-between z-[110] bg-gradient-to-b from-black/80 to-transparent">
                <div className="flex flex-col gap-0.5 px-4 py-2 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                  <div className="text-white text-[10px] md:text-xs font-black tracking-[0.2em] uppercase leading-tight">
                    {activeEvent?.name}
                  </div>
                  <div className="text-white/60 text-[9px] font-bold tracking-[0.1em] uppercase">
                    {lightboxIndex + 1} / {photos.length}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDownload(photos[lightboxIndex].url, `fan-eventi-${activeEvent?.name}-${lightboxIndex}.jpg`)}
                    className="text-white bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-full h-12 w-12 transition-all"
                  >
                    <Download className="w-6 h-6" />
                  </Button>
                  <DialogClose asChild>
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-white bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-full h-12 w-12 transition-all"
                    >
                        <X className="w-6 h-6" />
                    </Button>
                  </DialogClose>
                </div>
              </div>

              <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden">
                <div className="relative w-full h-full max-h-[100dvh]">
                  <Image 
                    src={photos[lightboxIndex].url} 
                    alt="" 
                    fill
                    className="object-contain"
                    sizes="100vw"
                    priority={true} // Carica subito l'immagine selezionata nella lightbox
                  />
                </div>

                {lightboxIndex > 0 && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={(e) => { e.stopPropagation(); prevPhoto(); }}
                    className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-full w-14 h-14 md:w-16 md:h-16 z-[120] transition-all"
                  >
                    <ChevronLeft className="w-10 h-10 md:w-12 md:h-12" />
                  </Button>
                )}
                {lightboxIndex < photos.length - 1 && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={(e) => { e.stopPropagation(); nextPhoto(); }}
                    className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-full w-14 h-14 md:w-16 md:h-16 z-[120] transition-all"
                  >
                    <ChevronRight className="w-10 h-10 md:w-12 md:h-12" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}

export default function GalleryClient() {
  return (
    <Suspense fallback={<div className="flex h-[100dvh] items-center justify-center"><LoaderCircle className="animate-spin text-primary" /></div>}>
      <GalleryContent />
    </Suspense>
  );
}