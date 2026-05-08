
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
import { LoaderCircle, PlusCircle, LogOut, Trash2, Eraser, Trophy, Images } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import Script from 'next/script';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

// Caricamento dinamico dei componenti pesanti per ridurre il bundle iniziale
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
      displayDate: `${format(parseISO(event.date), "PPP", { locale: it })}, ${event.startTime} - ${event.endTime}`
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
      <div className="flex min-h-screen flex-col bg-background">
        <Header>
            {auth && (
                 <Button variant="ghost" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            )}
        </Header>
        <main className="w-4/5 mx-auto flex-1 py-8">
          <TooltipProvider>
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Gestione Eventi</h2>
                <Button onClick={() => { setEditingEvent(undefined); setFormOpen(true); }} disabled={!isMapsScriptLoaded}>
                  {!isMapsScriptLoaded ? <LoaderCircle className="animate-spin mr-2" /> : <PlusCircle className="mr-2" />}
                  Aggiungi Evento
                </Button>
            </div>

            {isLoadingEvents ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[1,2,3].map(i => <Card key={i} className="h-48 animate-pulse bg-muted" />)}
            </div>
            ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {formattedEvents?.map(event => (
                <Card key={event.id}>
                    <CardHeader>
                    <CardTitle>{event.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                    <p className="text-sm text-muted-foreground">{event.displayDate}</p>
                    <p className="text-sm text-muted-foreground">{event.location}</p>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                      <div className="flex w-full flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => setViewingBookingsEvent(event as Event)} className="flex-grow">
                              Prenotazioni
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setViewingAlbumEvent(event as Event)} className="flex-grow">
                              <Images className="mr-2 h-4 w-4" />
                              Album
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { setEditingEvent(event as Event); setFormOpen(true); }} disabled={!isMapsScriptLoaded} className="flex-grow">Modifica</Button>
                           {event.chatMode && event.chatMode !== 'none' && (
                            <Button variant="outline" size="sm" onClick={() => setViewingLeaderboardEvent(event as Event)} className="flex-grow">
                                <Trophy className="mr-2 h-4 w-4" />
                                Classifica
                            </Button>
                            )}
                      </div>
                      <div className="w-full border-t pt-2 flex flex-col gap-2">
                          <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className='w-full justify-start text-muted-foreground'><Trash2 className="mr-2 h-4 w-4" /> Svuota Prenotazioni</Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                  <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                                  <AlertDialogDescription>Cancellazione permanente di tutte le prenotazioni.</AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                  <AlertDialogCancel>Annulla</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleClearBookings(event.id)}>Svuota</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                          <AlertDialog>
                              <AlertDialogTrigger asChild>
                                   <Button variant="ghost" size="sm" className='w-full justify-start text-muted-foreground'><Eraser className="mr-2 h-4 w-4" /> Resetta Chat</Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                  <AlertDialogTitle>Resetta Chat?</AlertDialogTitle>
                                  <AlertDialogDescription>I messaggi verranno eliminati per tutti.</AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                  <AlertDialogCancel>Annulla</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleResetChat(event.id)}>Resetta</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                          </AlertDialog>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <Button variant="destructive" size="sm" className='w-full justify-start'><Trash2 className="mr-2 h-4 w-4" /> Elimina Evento</Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                  <AlertDialogTitle>Elimina Evento?</AlertDialogTitle>
                                  <AlertDialogDescription>L'evento sarà rimosso permanentemente.</AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                  <AlertDialogCancel>Annulla</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteEvent(event.id)}>Elimina</AlertDialogAction>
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
        
        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogContent className="h-full">
            <DialogHeader>
              <DialogTitle>{editingEvent ? "Modifica Evento" : "Aggiungi Nuovo Evento"}</DialogTitle>
              <DialogDescription>Compila i dettagli dell'evento.</DialogDescription>
            </DialogHeader>
            <EventForm 
              event={editingEvent} 
              onSaveSuccess={handleSaveSuccess}
              onCancel={() => { setFormOpen(false); setEditingEvent(undefined); }}
            />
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
        <Footer />
      </div>
    </>
  );
}
