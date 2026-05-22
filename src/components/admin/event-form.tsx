
'use client';

import React, { useEffect, useState } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Event, Recurrence, ChatMode } from '@/lib/types';
import { CalendarIcon, LoaderCircle, Upload, MapPin } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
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

const MAX_FILE_SIZE = 4.5 * 1024 * 1024;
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
    .refine((files) => typeof files === 'string' || files?.[0]?.size <= MAX_FILE_SIZE, `Max 4.5MB.`)
    .refine((files) => typeof files === 'string' || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type), "Formati validi: .jpg, .png, .webp."),
  requiresGuests: z.boolean().default(false),
  requiresTime: z.boolean().default(false),
  recurrence: z.custom<Recurrence>().optional(),
  chatMode: z.custom<ChatMode>().optional(),
});

type EventFormData = z.infer<typeof eventSchema>;

export function EventForm({ event, onSaveSuccess, onCancel }: { event?: Event, onSaveSuccess: () => void, onCancel: () => void }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const storage = getStorage();
  const { toast } = useToast();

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
      return () => URL.revokeObjectURL(previewUrl);
    } else if (typeof imageField === 'string') {
        setImagePreview(imageField);
    }
  }, [imageField]);

  const onSubmit = async (data: EventFormData) => {
    if (!firestore || !user) return;
    try {
      let imageUrl: string | undefined = event?.image;
      
      if (data.image && typeof data.image !== 'string' && data.image.length > 0) {
        const file = data.image[0];
        const storageRef = ref(storage, `events/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        imageUrl = await getDownloadURL(storageRef);
      }

      const eventData = {
          name: data.name,
          date: format(data.date, "yyyy-MM-dd"),
          startTime: data.startTime,
          endTime: data.endTime,
          location: data.location,
          description: data.description,
          image: imageUrl || '',
          requiresGuests: data.requiresGuests,
          requiresTime: data.requiresTime,
          recurrence: data.recurrence ?? 'none',
          chatMode: data.chatMode ?? 'none',
          creatorId: user.uid,
      };
      
      if (event?.id) {
        await updateDoc(doc(firestore, 'events', event.id), { ...eventData, updatedAt: serverTimestamp()});
        toast({ title: "Evento aggiornato!" });
      } else {
        await addDoc(collection(firestore, 'events'), { ...eventData, createdAt: serverTimestamp()});
        toast({ title: "Evento creato!" });
      }
      onSaveSuccess();
    } catch (error) {
      console.error("Error saving event:", error);
      toast({ title: "Errore nel salvataggio", variant: "destructive" });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pb-20">
        <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem><FormLabel>Nome Evento</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        
        <FormField control={form.control} name="date" render={({ field }) => (
            <FormItem className="flex flex-col"><FormLabel>Data</FormLabel>
            <Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                {field.value && isValid(field.value) ? format(field.value, "PPP", { locale: it }) : <span>Scegli una data</span>}
                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>
        )} />
        
        <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="startTime" render={({ field }) => (
                <FormItem><FormLabel>Inizio</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="endTime" render={({ field }) => (
                <FormItem><FormLabel>Fine</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
        </div>
        
        <FormField control={form.control} name="location" render={({ field }) => (
            <FormItem><FormLabel>Location</FormLabel><FormControl><div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><LocationSearchInput onSelect={({address}) => form.setValue('location', address)} defaultValue={field.value}/></div></FormControl><FormMessage /></FormItem>
        )} />

        <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
              <FormLabel>Descrizione</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Descrivi l'evento..." className="min-h-[100px]" />
              </FormControl>
              <FormMessage />
            </FormItem>
        )} />

        <div className="space-y-4 rounded-xl border border-white/10 p-4 bg-white/5">
            <h4 className="text-xs font-black uppercase tracking-widest text-white/40">Impostazioni Prenotazione</h4>
            
            <FormField control={form.control} name="requiresGuests" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel className="text-sm">Richiedi Numero Ospiti</FormLabel>
                    <FormDescription className="text-[10px]">Chiede all'utente quanti sono</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
            )} />

            <FormField control={form.control} name="requiresTime" render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel className="text-sm">Richiedi Orario Arrivo</FormLabel>
                    <FormDescription className="text-[10px]">Permette di scegliere l'ora</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
            )} />

            <FormField control={form.control} name="recurrence" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Ricorrenza</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">Singolo Evento</SelectItem>
                      <SelectItem value="weekly">Settimanale</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
            )} />

            <FormField control={form.control} name="chatMode" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs">Modalità Chat</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">Disattivata</SelectItem>
                      <SelectItem value="person">Nome Persona</SelectItem>
                      <SelectItem value="table">Nome Tavolo</SelectItem>
                      <SelectItem value="anonymous">Anonima</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
            )} />
        </div>

        <FormField control={form.control} name="image" render={({ field }) => (
            <FormItem><FormLabel>Locandina</FormLabel><FormControl><div className="relative">
                <Input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" onChange={(e) => field.onChange(e.target.files)} />
                {imagePreview ? <div className="relative w-full aspect-[9/16] rounded-md overflow-hidden border"><Image src={imagePreview} alt="Preview" fill className="object-cover" /></div> : <div className="flex items-center justify-center w-full aspect-[9/16] border-2 border-dashed rounded-md"><Upload className="w-6 h-6 text-muted-foreground" /></div>}
            </div></FormControl><FormMessage /></FormItem>
        )} />

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="ghost" onClick={onCancel} className="h-14 rounded-full px-8 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white">
            Annulla
          </Button>
          <Button 
            type="submit" 
            disabled={form.formState.isSubmitting}
            className="h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl transition-all shadow-xl px-12"
          >
            {form.formState.isSubmitting && <LoaderCircle className="animate-spin mr-2" />}
            Salva
          </Button>
        </div>
      </form>
    </Form>
  );
}
