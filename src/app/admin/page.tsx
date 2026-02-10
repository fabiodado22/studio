'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, addDoc, updateDoc, deleteDoc, serverTimestamp, Query, writeBatch, getDocs } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Event, Recurrence, Booking, ChatMode, ChatMessage } from '@/lib/types';
import { CalendarIcon, LoaderCircle, PlusCircle, Upload, MapPin, User, Instagram, Phone, LogOut, MessageSquare, Trash2, Eraser, Trophy, Heart } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format, parseISO, isValid } from 'date-fns';
import { it } from 'date-fns/locale';
import Image from 'next/image';
import LocationSearchInput from '@/components/location-search-input';
import Script from 'next/script';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';


const MAX_FILE_SIZE = 4.5 * 1024 * 1024; // 4.5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const eventSchema = z.object({
  name: z.string().min(1, "Il nome è obbligatorio"),
  date: z.date({ required_error: "La data è obbligatoria." }),
  startTime: z.string().min(1, "L'orario di inizio è obbligatorio"),
  endTime: z.string().min(1, "L'orario di fine è obbligatorio"),
  location: z.string().min(1, "La location è obbligatoria"),
  description: z.string().min(1, "La descrizione è obbligatoria"),
  image: z.any()
    .refine((files) => files?.length === 1 || typeof files === 'string', "L'immagine è obbligatoria.")
    .refine((files) => {
        if (typeof files === 'string') return true;
        return files?.[0]?.size <= MAX_FILE_SIZE;
    }, `La dimensione massima è 5MB.`)
    .refine((files) => {
        if (typeof files === 'string') return true;
        return ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type);
    }, "Sono accettati solo i formati .jpg, .jpeg, .png e .webp."),
  requiresGuests: z.boolean().default(false),
  requiresTime: z.boolean().default(false),
  recurrence: z.custom<Recurrence>().optional(),
  chatMode: z.custom<ChatMode>().optional(),
});

type EventFormData = z.infer<typeof eventSchema>;

function EventForm({ event, onSave, onCancel }: { event?: Event, onSave: (data: EventFormData, id?: string) => Promise<void>, onCancel: () => void }) {
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: event ? {
        ...event,
        date: parseISO(event.date),
        startTime: event.startTime,
        endTime: event.endTime,
        requiresGuests: event.requiresGuests ?? false,
        requiresTime: event.requiresTime ?? false,
        recurrence: event.recurrence ?? 'none',
        chatMode: event.chatMode ?? 'none',
    } : {
      name: '',
      date: new Date(),
      startTime: '21:00',
      endTime: '03:00',
      location: '',
      description: '',
      image: undefined,
      requiresGuests: false,
      requiresTime: false,
      recurrence: 'none',
      chatMode: 'none',
    },
  });

  const [imagePreview, setImagePreview] = useState<string | null>(event?.image ?? null);
  const imageField = form.watch('image');

  useEffect(() => {
    if (imageField && typeof imageField !== 'string' && imageField.length > 0) {
      const file = imageField[0];
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);

      return () => {
        URL.revokeObjectURL(previewUrl);
      };
    } else if (typeof imageField === 'string') {
        setImagePreview(imageField);
    }
  }, [imageField]);


  const imageRef = form.register("image");

  const onSubmit = (data: EventFormData) => {
    onSave(data, event?.id);
  };
  
  const handleLocationSelect = ({ address }: { address: string }) => {
    form.setValue('location', address);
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
            <FormItem className="flex flex-col">
            <FormLabel>Data</FormLabel>
            <Popover>
                <PopoverTrigger asChild>
                <FormControl>
                    <Button
                    variant={"outline"}
                    className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                    )}
                    >
                    {field.value && isValid(field.value) ? (
                        format(field.value, "PPP", { locale: it })
                    ) : (
                        <span>Scegli una data</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                    defaultMonth={field.value || new Date()}
                    captionLayout="dropdown-buttons"
                    fromYear={new Date().getFullYear() - 5}
                    toYear={new Date().getFullYear() + 5}
                />
                </PopoverContent>
            </Popover>
            <FormMessage />
            </FormItem>
        )}
        />
        <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Orario di Inizio</FormLabel>
                        <FormControl>
                            <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Orario di Fine</FormLabel>
                        <FormControl>
                            <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <FormField
            control={form.control}
            name="recurrence"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Ricorrenza</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seleziona una ricorrenza" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="none">Nessuna ricorrenza</SelectItem>
                        <SelectItem value="weekly">Ogni settimana (stesso giorno)</SelectItem>
                    </SelectContent>
                </Select>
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
                    <div className="relative">
                       <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <LocationSearchInput onSelect={handleLocationSelect} defaultValue={field.value}/>
                    </div>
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
                <FormLabel>Locandina Evento (9:16)</FormLabel>
                <FormControl>
                    <div className="relative">
                        <Input type="file" accept="image/*" {...imageRef} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                        {imagePreview ? (
                            <div className="relative w-full aspect-[9/16] rounded-md overflow-hidden border border-input">
                                <Image src={imagePreview} alt="Anteprima" fill className="object-cover" />
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <span className="text-white text-sm font-semibold">Cambia immagine</span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center w-full aspect-[9/16] px-4 py-2 text-center border-2 border-dashed rounded-md border-input">
                               <div className="text-sm text-muted-foreground flex flex-col items-center gap-1">
                                    <Upload className="w-6 h-6" />
                                    <span>Trascina un'immagine o clicca per caricarla</span>
                                    <span className="text-xs">Rapporto 9:16 consigliato</span>
                               </div>
                            </div>
                        )}
                    </div>
                </FormControl>
                <FormMessage />
            </FormItem>
            )}
        />
        <div className="space-y-4">
            <FormField
                control={form.control}
                name="chatMode"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel>Modalità Chat</FormLabel>
                             <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleziona modalità chat" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="none">Disattivata</SelectItem>
                                    <SelectItem value="table">Chat per Tavolo</SelectItem>
                                    <SelectItem value="person">Chat per Persona</SelectItem>
                                    <SelectItem value="anonymous">Chat Anonima</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="requiresGuests"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel>Richiedi numero ospiti</FormLabel>
                        </div>
                        <FormControl>
                            <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="requiresTime"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel>Richiedi orario</FormLabel>
                        </div>
                        <FormControl>
                            <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                    </FormItem>
                )}
            />
        </div>
        <div className="flex justify-end gap-2 pt-4">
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

function BookingsModal({ event, onClose }: { event: Event, onClose: () => void }) {
    const firestore = useFirestore();

    const bookingsCollectionQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'events', event.id, 'bookings');
    }, [firestore, event.id]);

    const { data: bookings, isLoading: isLoadingBookings } = useCollection<Omit<Booking, 'id'>>(bookingsCollectionQuery as Query<Omit<Booking, 'id'>> | null);

    const groupedBookings = useMemo(() => {
        if (!bookings) return {};
        
        const groups = bookings
            .filter(booking => booking.eventDate) // Ensure eventDate exists
            .reduce((acc, booking) => {
                const date = booking.eventDate; 
                if (!acc[date]) {
                    acc[date] = [];
                }
                acc[date].push(booking);
                return acc;
            }, {} as Record<string, Booking[]>);

        // Sort groups by date descending
        return Object.entries(groups)
            .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
            .reduce((acc, [date, bookings]) => {
                acc[date] = bookings;
                return acc;
            }, {} as Record<string, Booking[]>);
            
    }, [bookings]);

    return (
        <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="h-full">
                <DialogHeader>
                    <DialogTitle>Prenotazioni per: {event.name}</DialogTitle>
                    <DialogDescription>
                        Elenco di tutte le prenotazioni ricevute, divise per data.
                    </DialogDescription>
                </DialogHeader>
                {isLoadingBookings ? (
                    <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                ) : bookings && Object.keys(groupedBookings).length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                       {Object.entries(groupedBookings).map(([date, dateBookings]) => (
                            <AccordionItem value={date} key={date}>
                                <AccordionTrigger>
                                    {format(parseISO(date), 'PPP', { locale: it })} ({dateBookings.length} prenotazioni)
                                </AccordionTrigger>
                                <AccordionContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead><Instagram className="h-4 w-4" /> Instagram</TableHead>
                                                <TableHead><Phone className="h-4 w-4" /> Telefono</TableHead>
                                                <TableHead><CalendarIcon className="h-4 w-4" /> Data di Nascita</TableHead>
                                                {event.requiresGuests && <TableHead><User className="h-4 w-4" /> Ospiti</TableHead>}
                                                {event.requiresTime && <TableHead><LoaderCircle className="h-4 w-4" /> Orario</TableHead>}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {dateBookings.map(booking => (
                                                <TableRow key={booking.id}>
                                                    <TableCell>{booking.instagramUsername}</TableCell>
                                                    <TableCell>{booking.phoneNumber}</TableCell>
                                                    <TableCell>{booking.dateOfBirth}</TableCell>
                                                    {event.requiresGuests && <TableCell>{booking.numberOfGuests}</TableCell>}
                                                    {event.requiresTime && <TableCell>{booking.desiredTime}</TableCell>}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </AccordionContent>
                            </AccordionItem>
                       ))}
                    </Accordion>
                ) : (
                    <p className="text-center text-muted-foreground py-8">Nessuna prenotazione trovata.</p>
                )}
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Chiudi</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ChatLeaderboardModal({ event, onClose }: { event: Event, onClose: () => void }) {
    const firestore = useFirestore();

    const messagesCollectionQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'events', event.id, 'messages');
    }, [firestore, event.id]);

    const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<ChatMessage, 'id'>>(messagesCollectionQuery as Query<Omit<ChatMessage, 'id'>> | null);

    const sortedMessages = useMemo(() => {
        if (!messages) return [];
        return messages
            .filter(msg => msg.likes && msg.likes.length > 0)
            .sort((a, b) => (b.likes?.length ?? 0) - (a.likes?.length ?? 0));
    }, [messages]);

    return (
        <Dialog open={!!event} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="h-full">
                <DialogHeader>
                    <DialogTitle>Classifica Chat: {event.name}</DialogTitle>
                    <DialogDescription>
                        I messaggi con più "mi piace" per questo evento.
                    </DialogDescription>
                </DialogHeader>
                {isLoadingMessages ? (
                    <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                ) : sortedMessages.length > 0 ? (
                    <ScrollArea className="flex-1 my-4 pr-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px]">#</TableHead>
                                    <TableHead>Messaggio</TableHead>
                                    <TableHead>Autore</TableHead>
                                    <TableHead className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Heart className="h-4 w-4" />
                                            <span>Likes</span>
                                        </div>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sortedMessages.map((message, index) => (
                                    <TableRow key={message.id}>
                                        <TableCell className="font-bold">{index + 1}</TableCell>
                                        <TableCell className="break-words max-w-xs">{message.text}</TableCell>
                                        <TableCell>{message.displayName}</TableCell>
                                        <TableCell className="text-right font-bold">{message.likes?.length ?? 0}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                ) : (
                    <p className="text-center text-muted-foreground py-8">Nessun messaggio ha ricevuto "mi piace" in questa chat.</p>
                )}
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Chiudi</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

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

  const uploadImage = async (file: File): Promise<string> => {
    const storageRef = ref(storage, `events/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  };
  
  const handleSaveEvent = async (data: EventFormData, id?: string) => {
    if (!firestore || !user) return;
    try {
      let imageUrl: string | undefined = id ? editingEvent?.image : undefined;
      const oldImageUrl = editingEvent?.image;
      
      if (data.image && typeof data.image !== 'string' && data.image.length > 0) {
        const file = data.image[0];
        imageUrl = await uploadImage(file);
      } else if (typeof data.image === 'string') {
        imageUrl = data.image;
      }

      const eventData: Partial<Omit<Event, 'id'>> & { creatorId: string } = {
          name: data.name,
          date: data.date.toISOString(),
          startTime: data.startTime,
          endTime: data.endTime,
          location: data.location,
          description: data.description,
          image: imageUrl,
          requiresGuests: data.requiresGuests,
          requiresTime: data.requiresTime,
          recurrence: data.recurrence ?? 'none',
          chatMode: data.chatMode ?? 'none',
          creatorId: user.uid,
      };
      
      if (id) {
        const eventRef = doc(firestore, 'events', id);
        await updateDoc(eventRef, { ...eventData, updatedAt: serverTimestamp()});
        toast({ title: "Evento aggiornato con successo!" });
        if (oldImageUrl && imageUrl !== oldImageUrl) {
            try {
                const oldImageRef = ref(storage, oldImageUrl);
                await deleteObject(oldImageRef);
            } catch (error: any) {
                if (error.code !== 'storage/object-not-found') {
                    console.warn("Could not delete old image:", error);
                }
            }
        }
      } else {
        await addDoc(collection(firestore, 'events'), { ...eventData, createdAt: serverTimestamp()});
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
      // Also delete subcollections
      await handleClearBookings(id, true);
      await handleResetChat(id, true);

      await deleteDoc(eventRef);
      toast({ title: "Evento eliminato" });
    } catch (error) {
      console.error("Error deleting event:", error);
      toast({ title: "Errore nell'eliminazione", description: "Riprova.", variant: "destructive" });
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
            if (!silent) toast({ title: "Errore nella cancellazione delle prenotazioni", variant: "destructive" });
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

            // Set a timestamp to signal clients to clear local storage
            const eventRef = doc(firestore, 'events', eventId);
            await updateDoc(eventRef, { chatResetAt: serverTimestamp() });
            
            if (!silent) toast({ title: "Chat resettata con successo!" });
        } catch (error) {
            console.error("Error resetting chat:", error);
            if (!silent) toast({ title: "Errore nel reset della chat", variant: "destructive" });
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
        onLoad={() => setMapsScriptLoaded(true)}
      />
      <div className="flex min-h-screen flex-col bg-background">
        <Header showInstallButton={false}>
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
                <Button onClick={openAddForm} disabled={!isMapsScriptLoaded}>
                  {!isMapsScriptLoaded ? <LoaderCircle className="animate-spin mr-2" /> : <PlusCircle className="mr-2" />}
                  Aggiungi Evento
                </Button>
            </div>

            {isLoadingEvents ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <Card><CardHeader><CardTitle>Caricamento...</CardTitle></CardHeader></Card>
                <Card><CardHeader><CardTitle>Caricamento...</CardTitle></CardHeader></Card>
                <Card><CardHeader><CardTitle>Caricamento...</CardTitle></CardHeader></Card>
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
                          <Button variant="outline" size="sm" onClick={() => openEditForm(event as Event)} disabled={!isMapsScriptLoaded} className="flex-grow">Modifica</Button>
                           {event.chatMode && event.chatMode !== 'none' && (
                            <Button variant="outline" size="sm" onClick={() => setViewingLeaderboardEvent(event as Event)} className="flex-grow">
                                <Trophy className="mr-2 h-4 w-4" />
                                Classifica
                            </Button>
                            )}
                      </div>
                      <div className="w-full border-t pt-2 flex flex-col gap-2">
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                          <Button variant="ghost" size="sm" className='w-full justify-start'><Trash2 className="mr-2 h-4 w-4" /> Svuota Prenotazioni</Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                          <AlertDialogHeader>
                                          <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                              Questa azione cancellerà TUTTE le prenotazioni per l'evento {event.name}. L'azione non è reversibile.
                                          </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                          <AlertDialogCancel>Annulla</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => handleClearBookings(event.id)}>
                                              Svuota Prenotazioni
                                          </AlertDialogAction>
                                          </AlertDialogFooter>
                                      </AlertDialogContent>
                                  </AlertDialog>
                              </TooltipTrigger>
                              <TooltipContent>Svuota tutte le prenotazioni per questo evento</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                           <Button variant="ghost" size="sm" className='w-full justify-start'><Eraser className="mr-2 h-4 w-4" /> Resetta Chat</Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                          <AlertDialogHeader>
                                          <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                              Questa azione cancellerà TUTTI i messaggi nella chat per l'evento {event.name} e richiederà a tutti gli utenti di reinserire il proprio nome. L'azione non è reversibile.
                                          </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                          <AlertDialogCancel>Annulla</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => handleResetChat(event.id)}>
                                              Resetta Chat
                                          </AlertDialogAction>
                                          </AlertDialogFooter>
                                      </AlertDialogContent>
                                  </AlertDialog>
                              </TooltipTrigger>
                              <TooltipContent>Resetta la chat per questo evento</TooltipContent>
                          </Tooltip>
                           <Tooltip>
                              <TooltipTrigger asChild>
                                  <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                          <Button variant="destructive" size="sm" className='w-full justify-start'><Trash2 className="mr-2 h-4 w-4" /> Elimina Evento</Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                          <AlertDialogHeader>
                                          <AlertDialogTitle>Sei sicuro?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                              Questa azione non può essere annullata. Questo eliminerà permanentemente l'evento e tutte le sue prenotazioni e chat.
                                          </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                          <AlertDialogCancel>Annulla</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => handleDeleteEvent(event.id)}>
                                              Elimina
                                          </AlertDialogAction>
                                          </AlertDialogFooter>
                                      </AlertDialogContent>
                                  </AlertDialog>
                              </TooltipTrigger>
                              <TooltipContent>Elimina definitivamente questo evento</TooltipContent>
                          </Tooltip>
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
              <DialogDescription>
                  {editingEvent ? "Modifica i dettagli del tuo evento." : "Crea un nuovo evento da mostrare al pubblico."}
              </DialogDescription>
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
        <Footer />
      </div>
    </>
  );
}
