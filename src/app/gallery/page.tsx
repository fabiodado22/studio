
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Query } from 'firebase/firestore';
import { Event, EventPhoto } from '@/lib/types';
import { ArrowLeft, LoaderCircle, ImageIcon, X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function GalleryPage() {
  const firestore = useFirestore();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename || 'fan-eventi-photo.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed", error);
      // Fallback: apri in una nuova scheda se il download blob fallisce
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

  // Gestione tasti freccia per il lightbox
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
              <span>FAN EVENTI</span>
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
                        onClick={() => {
                          setSelectedEventId(event.id);
                          setLightboxIndex(null);
                        }}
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
                            <div 
                              key={photo.id} 
                              onClick={() => setLightboxIndex(i)}
                              className="relative aspect-[3/4] rounded-3xl overflow-hidden glass-card border-white/5 cursor-pointer group"
                            >
                                <Image 
                                    src={photo.url} 
                                    alt={`Gallery photo ${i}`} 
                                    fill 
                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                                    <Download className="w-5 h-5 text-white" />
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

      {/* Lightbox Modal */}
      <Dialog open={lightboxIndex !== null} onOpenChange={(open) => !open && setLightboxIndex(null)}>
        <DialogContent className="p-0 border-none bg-black/95 max-w-none w-full h-full flex flex-col items-center justify-center">
          <DialogTitle className="sr-only">Visualizzazione Immagine</DialogTitle>
          <DialogDescription className="sr-only">Galleria fotografica dell'evento {activeEvent?.name}</DialogDescription>
          {lightboxIndex !== null && photos && (
            <div className="relative w-full h-full flex items-center justify-center p-4">
              {/* Top Controls */}
              <div className="absolute top-6 left-0 w-full px-6 flex items-center justify-between z-50">
                <div className="text-white/60 text-[10px] font-bold tracking-[0.2em] uppercase">
                  {activeEvent?.name} • {lightboxIndex + 1} / {photos.length}
                </div>
                <div className="flex items-center gap-4">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDownload(photos[lightboxIndex].url, `fan-eventi-${activeEvent?.name}-${lightboxIndex}.jpg`)}
                    className="text-white hover:bg-white/10 rounded-full"
                  >
                    <Download className="w-6 h-6" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setLightboxIndex(null)}
                    className="text-white hover:bg-white/10 rounded-full"
                  >
                    <X className="w-6 h-6" />
                  </Button>
                </div>
              </div>

              {/* Main Image */}
              <div className="relative w-full h-full max-w-4xl flex items-center justify-center">
                <Image 
                  src={photos[lightboxIndex].url} 
                  alt="Lightbox view" 
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              {/* Navigation Arrows */}
              {lightboxIndex > 0 && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={(e) => { e.stopPropagation(); prevPhoto(); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 rounded-full w-12 h-12"
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>
              )}
              {lightboxIndex < photos.length - 1 && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={(e) => { e.stopPropagation(); nextPhoto(); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 rounded-full w-12 h-12"
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
