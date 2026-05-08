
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
import { LoaderCircle, PlusCircle, LogOut, Trash2, Eraser, Trophy, Images, Calendar, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import Script from 'next/script';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Logo } from '@/components/icons';
import Link from 'next/link';

// Caricamento dinamico dei componenti pesanti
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
      <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
        {/* Navigation Bar Admin */}
        <header className="sticky top-0 z-40 w-full bg-black/50 backdrop-blur-xl border-b border-white/5">
          <div className="container mx-auto h-20 px-4 md:px-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Logo className="w-10 h-10" />
              </Link>
              <h1 className="text-xl font-black uppercase tracking-tighter">Gestione Eventi</h1>
            </div>
            <div className="flex items-center gap-2">
               <Button 
                onClick={() => { setEditingEvent(undefined); setFormOpen(true); }} 
                disabled={!isMapsScriptLoaded}
                className="bg-primary text-black font-bold uppercase tracking-widest text-xs h-10 rounded-full"
              >
                {!isMapsScriptLoaded ? <LoaderCircle className="animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                <span className="hidden sm:inline">Aggiungi Evento</span>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-full text-white/60 hover:text-white">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto flex-1 py-10 px-4 md:px-6">
          <TooltipProvider>
            {isLoadingEvents ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1,2,3].map(i => <Card key={i} className="h-64 animate-pulse bg-white/5 rounded-[2.5rem] border-none" />)}
            </div>
            ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {formattedEvents?.map(event => (
                <Card key={event.id} className="glass-card rounded-[2.5rem] border-white/5 flex flex-col overflow-hidden bg-black/40">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-2xl font-black font-headline uppercase tracking-tighter">{event.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 space-y-3">
                        <div className="flex items-center gap-2 text-white/50 text-xs font-bold uppercase tracking-widest">
                            <Calendar className="h-3 w-3" />
                            {event.displayDate}
                        </div>
                        <div className="flex items-center gap-2 text-white/50 text-xs font-bold uppercase tracking-widest">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 pt-4 border-t border-white/5">
                      {/* Grid Pulsanti Gestione */}
                      <div className="grid grid-cols-2 gap-2 w-full">
                          <Button variant="outline" size="sm" onClick={() => setViewingBookingsEvent(event as Event)} className="rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-widest">
                              Prenotazioni
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setViewingAlbumEvent(event as Event)} className="rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-widest">
                              <Images className="mr-2 h-3 w-3" />
                              Album
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { setEditingEvent(event as Event); setFormOpen(true); }} disabled={!isMapsScriptLoaded} className="rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-widest">
                              Modifica
                          </Button>
                           <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setViewingLeaderboardEvent(event as Event)} 
                            disabled={!event.chatMode || event.chatMode === 'none'}
                            className="rounded-full border-white/10 bg-white/5 text-[10px] font-black uppercase tracking-widest"
                          >
                              <Trophy className="mr-2 h-3 w-3" />
                              Classifica
                          </Button>
                      </div>

                      {/* Azioni di Manutenzione */}
                      <div className="w-full flex flex-col gap-1">
                          <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className='w-full justify-start text-[10px] font-bold text-white/40 hover:text-white uppercase tracking-widest'><Eraser className="mr-3 h-4 w-4" /> Svuota Prenotazioni</Button>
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
                                   <Button variant="ghost" size="sm" className='w-full justify-start text-[10px] font-bold text-white/40 hover:text-white uppercase tracking-widest'><Eraser className="mr-3 h-4 w-4" /> Resetta Chat</Button>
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
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm" className='w-full mt-2 h-12 rounded-full font-black text-xs uppercase tracking-[0.2em] bg-red-900/80 hover:bg-red-800 transition-colors'><Trash2 className="mr-2 h-4 w-4" /> Elimina Evento</Button>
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
            )}
          </TooltipProvider>
        </main>
        
        {/* Modali Admin */}
        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogContent className="h-full bg-zinc-950 border-none">
            <DialogHeader className="pt-6 px-4">
              <DialogTitle className="text-2xl font-black uppercase tracking-tighter">{editingEvent ? "Modifica Evento" : "Aggiungi Nuovo Evento"}</DialogTitle>
              <DialogDescription>Inserisci i dettagli dell'evento e carica la locandina.</DialogDescription>
            </DialogHeader>
            <div className="px-4 pb-8 overflow-y-auto">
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
