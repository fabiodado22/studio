"use client";

import { useMemo, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format, parse, addMinutes, isBefore, parseISO } from "date-fns";
import { it } from "date-fns/locale";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Event } from "@/lib/types";
import { CalendarIcon, Instagram, Phone, Users, Clock, LoaderCircle } from "lucide-react";
import { useFirebase, useUser } from "@/firebase";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BookingFormProps {
  event: Event;
  onClose: () => void;
}

const createFormSchema = (requiresGuests: boolean, requiresTime: boolean) =>
  z.object({
    instagram: z.string({ required_error: "Il nome utente Instagram è obbligatorio." })
      .min(2, "Il nome utente è troppo corto."),
    phone: z.string({ required_error: "Il numero di telefono è obbligatorio." })
      .min(9, "Inserisci un numero di telefono valido."),
    dob: z.date({ required_error: "La data di nascita è obbligatoria." }),
    guests: z.coerce.number().optional(),
    time: z.string().optional(),
  }).refine(data => !requiresGuests || (data.guests !== undefined && data.guests > 0), {
    message: "Specifica il numero di ospiti.",
    path: ["guests"],
  }).refine(data => !requiresTime || (data.time !== undefined && data.time.trim() !== ''), {
    message: "Specifica un orario.",
    path: ["time"],
  });

function FormSkeleton() {
    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-12 w-full" />
        </div>
    );
}

const generateTimeSlots = (start: string, end: string) => {
    const slots = [];
    const today = new Date();
    let currentTime = parse(start, 'HH:mm', today);
    const endTime = parse(end, 'HH:mm', today);
    
    const isOvernight = isBefore(endTime, currentTime);
    const finalEndTime = isOvernight ? addMinutes(endTime, 24 * 60) : endTime;
    
    while (isBefore(currentTime, finalEndTime) || currentTime.getTime() === finalEndTime.getTime()) {
        slots.push(format(currentTime, 'HH:mm'));
        currentTime = addMinutes(currentTime, 15);
    }
    
    return slots;
};

export function BookingForm({ event, onClose }: BookingFormProps) {
  const { toast } = useToast();
  const { firestore, auth } = useFirebase();
  const { user, isUserLoading } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sixteenYearsAgo, setSixteenYearsAgo] = useState<Date | null>(null);

  useEffect(() => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 16);
    setSixteenYearsAgo(date);
  }, []);

  useEffect(() => {
      if (!isUserLoading && !user && auth) {
          signInAnonymously(auth).catch((error) => {
              console.error("Anonymous sign-in failed:", error);
          });
      }
  }, [user, isUserLoading, auth]);

  const requiresGuests = event.requiresGuests ?? false;
  const requiresTime = event.requiresTime ?? false;
  
  const formSchema = useMemo(() => createFormSchema(requiresGuests, requiresTime), [requiresGuests, requiresTime]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      instagram: "",
      phone: "",
      time: event.startTime,
    },
  });

  const timeSlots = useMemo(() => {
      if (!requiresTime) return [];
      return generateTimeSlots(event.startTime, event.endTime);
  }, [requiresTime, event.startTime, event.endTime]);

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    if (!firestore || !user) {
      toast({
        variant: "destructive",
        title: "Errore",
        description: "Utente non autenticato. Riprova.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const bookingData: any = {
          eventId: event.id,
          userId: user.uid,
          instagramUsername: data.instagram.startsWith('@') ? data.instagram.substring(1) : data.instagram,
          phoneNumber: data.phone,
          dateOfBirth: format(data.dob, "yyyy-MM-dd"),
          eventDate: format(parseISO(event.date), "yyyy-MM-dd"),
          createdAt: serverTimestamp(),
      };

      if (requiresGuests) {
          bookingData.numberOfGuests = data.guests;
      }
      if (requiresTime) {
          bookingData.desiredTime = data.time;
      }
      
      const bookingsColRef = collection(firestore, `events/${event.id}/bookings`);
      await addDoc(bookingsColRef, bookingData);

      toast({
          title: "Prenotazione ricevuta!",
          description: "Ti contatteremo a breve su WhatsApp o Instagram.",
      });
      onClose();
    } catch (error) {
      console.error("Error saving booking:", error);
      toast({
        variant: "destructive",
        title: "Errore",
        description: "Impossibile completare la prenotazione. Riprova.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  if (isUserLoading || !sixteenYearsAgo) {
      return <FormSkeleton />;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="instagram"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[9px] font-bold tracking-[0.2em] text-white/50 uppercase ml-1">Instagram</FormLabel>
              <div className="relative">
                <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <FormControl>
                  <Input placeholder="tuonome" {...field} className="h-12 rounded-xl bg-black/40 border-transparent focus:border-white/20 text-white pl-12" />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[9px] font-bold tracking-[0.2em] text-white/50 uppercase ml-1">Telefono</FormLabel>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                <FormControl>
                  <Input type="tel" placeholder="333 123 4567" {...field} className="h-12 rounded-xl bg-black/40 border-transparent focus:border-white/20 text-white pl-12" />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dob"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="text-[9px] font-bold tracking-[0.2em] text-white/50 uppercase ml-1">Data di nascita</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "h-12 rounded-xl bg-black/40 border-transparent hover:bg-black/50 hover:text-white focus:border-white/20 text-white px-4 text-left font-normal",
                        !field.value && "text-white/40"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: it })
                      ) : (
                        <span>Scegli una data</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-40" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-zinc-950 border-white/20 shadow-2xl" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    defaultMonth={field.value || sixteenYearsAgo}
                    disabled={(date) =>
                      date > sixteenYearsAgo || date < new Date("1900-01-01")
                    }
                    initialFocus
                    captionLayout="dropdown-buttons"
                    fromYear={1950}
                    toYear={sixteenYearsAgo.getFullYear()}
                    locale={it}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {requiresGuests && (
          <FormField
            control={form.control}
            name="guests"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[9px] font-bold tracking-[0.2em] text-white/50 uppercase ml-1">Numero ospiti</FormLabel>
                 <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                  <FormControl>
                    <Input type="number" min="1" placeholder="Es. 4" {...field} value={field.value ?? ''} className="h-12 rounded-xl bg-black/40 border-transparent focus:border-white/20 text-white pl-12" />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        
        {requiresTime && (
           <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[9px] font-bold tracking-[0.2em] text-white/50 uppercase ml-1">Orario</FormLabel>
                <div className="relative">
                 <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 z-10" />
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12 rounded-xl bg-black/40 border-transparent focus:border-white/20 text-white pl-12">
                        <SelectValue placeholder="Seleziona un orario" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-zinc-950 border-white/10">
                      {timeSlots.map(slot => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button 
          type="submit" 
          disabled={isSubmitting} 
          className="w-full h-14 mt-2 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] tracking-[0.2em] uppercase backdrop-blur-xl transition-all shadow-xl"
        >
            {isSubmitting ? (
              <LoaderCircle className="h-5 w-5 animate-spin" />
            ) : (
              "CONFERMA PRENOTAZIONE"
            )}
        </Button>
      </form>
    </Form>
  );
}