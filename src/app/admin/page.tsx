
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, updateDoc, deleteDoc, serverTimestamp, writeBatch, getDocs } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from "firebase/storage";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Event } from '@/lib/types';
import { LoaderCircle, Trash2, Eraser, Trophy, Images, Calendar, MapPin, Plus, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import Script from 'next/script';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Logo } from '@/components/icons';
import Link from 'next/link';

const EventForm = dynamic(() => import('@/components/admin/event-form').then(mod => mod.EventForm), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

const BookingsModal = dynamic(() => import('@/components/admin/bookings-modal').then(mod => mod.BookingsModal), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

const ChatLeaderboardModal = dynamic(() => import('@/components/admin/leaderboard-modal').then(mod => mod.ChatLeaderboardModal), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

const AlbumManagementModal = dynamic(() => import('@/components/admin/album-management-modal').then(mod => mod.AlbumManagementModal), {
  loading: () => <div className="flex justify-center p-8"><LoaderCircle className="animate-spin text-primary" /></div>,
  ssr: false
});

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  const storage = getStorage();
  
  const [isFormOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>(undefined);
  const [viewingBookingsEvent, setViewingBookingsEvent] = useState<Event | undefined>(undefined);
  const [viewingLeaderboardEvent, setViewingLeaderboardEvent] = useState<Event | undefined>(undefined);
  const [viewingAlbumEvent, setViewingAlbumEvent] = useState<Event | undefined>(undefined);
  const [isMapsScriptLoaded, setMapsScriptLoaded] = useState(false);

  const eventsCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'events');
  }, [firestore]);

  const { data: events, isLoading: isLoadingEvents } = useCollection<Omit<Event, 'id'>>(eventsCollection);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    if (auth) {
        await auth.signOut();
        router.push('/login');
    }
  };

  const handleSaveSuccess = () => {
    setFormOpen(false);
    setEditingEvent(undefined);
  };

  const handleDeleteEvent = async (id: string) => {
    if (!firestore) return;
    const eventToDelete = events?.find(e => e.id === id);
    try {
      const eventRef = doc(firestore, 'events', id);
      
      if (eventToDelete?.image) {
          try {
              const imageRef = ref(storage, eventToDelete.image);
              await deleteObject(imageRef);
          } catch (error: any) {
               if (error.code !== 'storage/object-not-found') {
                  console.warn("Could not delete event image:", error);
              }
          }
      }
      
      await handleClearBookings(id, true);
      await handleResetChat(id, true);

      await deleteDoc(eventRef);
      toast({ title: "Evento eliminato" });
    } catch (error) {
      console.error("Error deleting event:", error);
      toast({ title: "Errore nell'eliminazione", variant: "destructive" });
    }
  };
  
  const handleClearBookings = async (eventId: string, silent = false) => {
      if (!firestore) return;
      try {
          const bookingsCol = collection(firestore, 'events', eventId, 'bookings');
          const bookingsSnapshot = await getDocs(bookingsCol);
          const batch = writeBatch(firestore);
          bookingsSnapshot.forEach(doc => {
              batch.delete(doc.ref);
          });
          await batch.commit();
          if (!silent) toast({ title: "Prenotazioni cancellate con successo!" });
      } catch (error) {
          console.error("Error clearing bookings:", error);
          if (!silent) toast({ title: "Errore nella cancellazione", variant: "destructive" });
      }
  };

  const handleResetChat = async (eventId: string, silent = false) => {
      if (!firestore) return;
      try {
          const messagesCol = collection(firestore, 'events', eventId, 'messages');
          const messagesSnapshot = await getDocs(messagesCol);
          const batch = writeBatch(firestore);
          messagesSnapshot.forEach(doc => {
              batch.delete(doc.ref);
          });
          await batch.commit();

          const eventRef = doc(firestore, 'events', eventId);
          await updateDoc(eventRef, { chatResetAt: serverTimestamp() });
          
          if (!silent) toast({ title: "Chat resettata con successo!" });
      } catch (error) {
          console.error("Error resetting chat:", error);
          if (!silent) toast({ title: "Errore nel reset della chat", variant: "destructive" });
      }
  };

  const formattedEvents = useMemo(() => {
    if (!events) return [];
    return events.map(event => ({
      ...event,
      displayDate: `${format(parseISO(event.date), "d MMMM yyyy", { locale: it })}, ${event.startTime} - ${event.endTime}`
    }));
  }, [events]);

  if (isUserLoading || !user) {
    return <div className="flex h-screen w-full items-center justify-center"><LoaderCircle className="animate-spin text-primary" size={48} /></div>;
  }

  return (
    <>
      <Script
        src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
        strategy="lazyOnload"
        onLoad={() => setMapsScriptLoaded(true)}
      />
      <div className="flex min-h-screen flex-col bg-zinc-950 text-white pb-20">
        {/* Header Admin */}
        <header className="sticky top-0 z-40 w-full bg-zinc-950 border-b border-white/5 backdrop-blur-md">
          <div className="container mx-auto h-24 px-4 md:px-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Logo className="w-12 h-12" />
              </Link>
              <h1 className="text-2xl font-black uppercase tracking-tighter font-headline">Gestione Eventi</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full text-white/40 hover:text-white transition-colors">
                <LogOut className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto flex-1 py-10 px-4 md:px-6 max-w-6xl">
          <TooltipProvider>
            {isLoadingEvents ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1,2,3].map(i => <Card key={i} className="h-96 animate-pulse bg-white/5 rounded-[2.5rem] border-none" />)}
            </div>
            ) : (
            <div className="space-y-12">
                {/* Pulsante Aggiungi Evento */}
                <div className="pb-4 flex justify-center lg:justify-start">
                    <Button 
                        onClick={() => { setEditingEvent(undefined); setFormOpen(true); }} 
                        disabled={!isMapsScriptLoaded}
                        className="w-full lg:w-80 h-16 rounded-full bg-primary text-black font-black uppercase tracking-[0.3em] text-xs hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl"
                    >
                        {!isMapsScriptLoaded ? <LoaderCircle className="animate-spin" /> : <Plus className="mr-3 h-5 w-5" />}
                        Aggiungi Nuovo Evento
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {formattedEvents?.map(event => (
                <Card key={event.id} className="glass-card rounded-[2.5rem] border-white/5 flex flex-col overflow-hidden bg-zinc-900/40 shadow-2xl h-full">
                    <CardHeader className="pt-10 px-8 pb-4">
                        <CardTitle className="text-2xl font-black font-headline uppercase tracking-tighter leading-none min-h-[3rem]">{event.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-8 space-y-3 flex-1">
                        <div className="flex items-center gap-3 text-white/50 text-[10px] font-bold uppercase tracking-[0.2em]">
                            <Calendar className="h-4 w-4" />
                            {event.displayDate}
                        </div>
                        <div className="flex items-start gap-3 text-white/50 text-[10px] font-bold uppercase tracking-[0.2em] leading-relaxed">
                            <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                            <span>{event.location}</span>
                        </div>
                    </CardContent>
                    
                    <CardFooter className="flex flex-col gap-6 pt-6 pb-10 px-8">
                      {/* Grid Pulsanti Gestione */}
                      <div className="grid grid-cols-2 gap-3 w-full">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setViewingBookingsEvent(event as Event)} 
                            className="h-14 rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-[0.15em] hover:bg-white/10"
                          >
                              Prenotazioni
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setViewingAlbumEvent(event as Event)} 
                            className="h-14 rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-[0.15em] hover:bg-white/10"
                          >
                              <Images className="mr-2 h-4 w-4" />
                              Album
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => { setEditingEvent(event as Event); setFormOpen(true); }} 
                            disabled={!isMapsScriptLoaded} 
                            className="h-14 rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-[0.15em] hover:bg-white/10"
                          >
                              Modifica
                          </Button>
                           <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setViewingLeaderboardEvent(event as Event)} 
                            disabled={!event.chatMode || event.chatMode === 'none'}
                            className="h-14 rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-[0.15em] hover:bg-white/10"
                          >
                              <Trophy className="mr-2 h-4 w-4" />
                              Classifica
                          </Button>
                      </div>

                      {/* Azioni di Manutenzione */}
                      <div className="w-full flex flex-col gap-2 mt-2">
                          <div className="grid grid-cols-2 gap-2">
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="sm" className='w-full justify-center h-10 px-2 text-[10px] font-bold text-white/40 hover:text-white uppercase tracking-[0.1em]'><Eraser className="mr-2 h-4 w-4" /> Prenotazioni</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-zinc-950 border-white/10 rounded-[2rem]">
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                                    <AlertDialogDescription>Questa azione cancellerà tutte le prenotazioni per questo evento.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel className="rounded-full">Annulla</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleClearBookings(event.id)} className="bg-destructive text-white rounded-full">Svuota</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                     <Button variant="ghost" size="sm" className='w-full justify-center h-10 px-2 text-[10px] font-bold text-white/40 hover:text-white uppercase tracking-[0.1em]'><Eraser className="mr-2 h-4 w-4" /> Reset Chat</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-zinc-950 border-white/10 rounded-[2rem]">
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Resetta Chat?</AlertDialogTitle>
                                    <AlertDialogDescription>Tutti i messaggi verranno eliminati permanentemente.</AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel className="rounded-full">Annulla</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleResetChat(event.id)} className="bg-destructive text-white rounded-full">Resetta</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                          </div>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="destructive" 
                                    size="sm" 
                                    className='w-full mt-4 h-16 rounded-full font-black text-xs uppercase tracking-[0.3em] bg-red-900/60 hover:bg-red-800 transition-all border border-red-500/20'
                                  >
                                    <Trash2 className="mr-3 h-5 w-5" /> Elimina Evento
                                  </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-zinc-950 border-white/10 rounded-[2rem]">
                                  <AlertDialogHeader>
                                  <AlertDialogTitle>Elimina Evento?</AlertDialogTitle>
                                  <AlertDialogDescription>L'evento e tutti i dati associati saranno rimossi permanentemente.</AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                  <AlertDialogCancel className="rounded-full">Annulla</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteEvent(event.id)} className="bg-destructive text-white rounded-full">Elimina</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                      </div>
                    </CardFooter>
                </Card>
                ))}
                </div>
            </div>
            )}
          </TooltipProvider>
        </main>
        
        {/* Modali Admin */}
        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogContent className="h-full bg-zinc-950 border-none max-w-4xl mx-auto">
            <DialogHeader className="pt-6 px-4">
              <DialogTitle className="text-3xl font-black uppercase tracking-tighter">{editingEvent ? "Modifica Evento" : "Nuovo Evento"}</DialogTitle>
              <DialogDescription className="text-lg">Compila i campi per {editingEvent ? "aggiornare" : "pubblicare"} l'evento.</DialogDescription>
            </DialogHeader>
            <div className="px-4 pb-12 overflow-y-auto">
              <EventForm 
                event={editingEvent} 
                onSaveSuccess={handleSaveSuccess}
                onCancel={() => { setFormOpen(false); setEditingEvent(undefined); }}
              />
            </div>
          </DialogContent>
        </Dialog>

        {viewingBookingsEvent && (
            <BookingsModal
                event={viewingBookingsEvent}
                onClose={() => setViewingBookingsEvent(undefined)}
            />
        )}
        
        {viewingLeaderboardEvent && (
            <ChatLeaderboardModal
                event={viewingLeaderboardEvent}
                onClose={() => setViewingLeaderboardEvent(undefined)}
            />
        )}

        {viewingAlbumEvent && (
            <AlbumManagementModal
                event={viewingAlbumEvent}
                onClose={() => setViewingAlbumEvent(undefined)}
            />
        )}
      </div>
    </>
  );
}
