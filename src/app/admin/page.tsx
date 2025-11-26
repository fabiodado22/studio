'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, addDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Event } from '@/lib/types';
import { LoaderCircle, PlusCircle } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';

const eventSchema = z.object({
  name: z.string().min(1, "Il nome è obbligatorio"),
  date: z.string().min(1, "La data è obbligatoria"),
  location: z.string().min(1, "La location è obbligatoria"),
  description: z.string().min(1, "La descrizione è obbligatoria"),
  image: z.string().url("L'URL dell'immagine non è valido"),
  imageHint: z.string().optional(),
});

type EventFormData = z.infer<typeof eventSchema>;

function EventForm({ event, onSave, onCancel }: { event?: Event, onSave: (data: EventFormData, id?: string) => void, onCancel: () => void }) {
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: event || {
      name: '',
      date: '',
      location: '',
      description: '',
      image: '',
      imageHint: '',
    },
  });

  const onSubmit = (data: EventFormData) => {
    onSave(data, event?.id);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome Evento</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Data e Ora</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Es. 25 Ottobre 2024, 19:00" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrizione</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL Immagine</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
            control={form.control}
            name="imageHint"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Suggerimento AI per Immagine (max 2 parole)</FormLabel>
                <FormControl>
                    <Input {...field} placeholder="es. cocktail bar" />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onCancel}>Annulla</Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <LoaderCircle className="animate-spin mr-2" />}
            Salva Evento
          </Button>
        </div>
      </form>
    </Form>
  );
}


export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [isFormOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>(undefined);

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
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error("Logout failed", error);
      toast({ title: "Logout fallito", description: "Riprova.", variant: "destructive" });
    }
  };

  const handleSaveEvent = async (data: EventFormData, id?: string) => {
    if (!firestore || !user) return;
    try {
      if (id) {
        // Update
        const eventRef = doc(firestore, 'events', id);
        await updateDoc(eventRef, data);
        toast({ title: "Evento aggiornato con successo!" });
      } else {
        // Create
        await addDoc(collection(firestore, 'events'), { ...data, creatorId: user.uid, createdAt: serverTimestamp() });
        toast({ title: "Evento creato con successo!" });
      }
      setFormOpen(false);
      setEditingEvent(undefined);
    } catch (error) {
      console.error("Error saving event:", error);
      toast({ title: "Errore nel salvataggio", description: "Riprova.", variant: "destructive" });
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!firestore) return;
    if (confirm("Sei sicuro di voler eliminare questo evento?")) {
      try {
        const eventRef = doc(firestore, 'events', id);
        await deleteDoc(eventRef);
        toast({ title: "Evento eliminato" });
      } catch (error) {
        console.error("Error deleting event:", error);
        toast({ title: "Errore nell'eliminazione", description: "Riprova.", variant: "destructive" });
      }
    }
  };
  
  const openAddForm = () => {
    setEditingEvent(undefined);
    setFormOpen(true);
  }

  const openEditForm = (event: Event) => {
    setEditingEvent(event);
    setFormOpen(true);
  }

  if (isUserLoading || !user) {
    return <div className="flex h-screen w-full items-center justify-center"><LoaderCircle className="animate-spin text-primary" size={48} /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
        <div className="container flex h-14 items-center justify-between">
          <h1 className="text-xl font-bold text-primary">Admin</h1>
          <Button onClick={handleLogout} variant="outline">Logout</Button>
        </div>
      </header>

      <main className="container py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold">Gestione Eventi</h2>
            <Button onClick={openAddForm}>
              <PlusCircle className="mr-2" />
              Aggiungi Evento
            </Button>
        </div>

        {isLoadingEvents ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card><CardHeader><CardTitle>Caricamento...</CardTitle></CardHeader></Card>
            <Card><CardHeader><CardTitle>Caricamento...</CardTitle></CardHeader></Card>
            <Card><CardHeader><CardTitle>Caricamento...</CardTitle></CardHeader></Card>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events?.map(event => (
              <Card key={event.id}>
                <CardHeader>
                  <CardTitle>{event.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{event.date}</p>
                  <p className="text-sm text-muted-foreground">{event.location}</p>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => openEditForm(event as Event)}>Modifica</Button>
                  <Button variant="destructive" onClick={() => handleDeleteEvent(event.id)}>Elimina</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
      
      <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingEvent ? "Modifica Evento" : "Aggiungi Nuovo Evento"}</DialogTitle>
          </DialogHeader>
          <EventForm 
            event={editingEvent} 
            onSave={handleSaveEvent}
            onCancel={() => {
              setFormOpen(false);
              setEditingEvent(undefined);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
