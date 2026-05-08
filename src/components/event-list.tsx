
"use client";

import React, { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { parse, parseISO, addWeeks, isPast, addDays, isBefore, startOfDay } from 'date-fns';

interface EventListProps {
  onBookNow: (event: Event) => void;
  onOpenChat: (event: Event) => void;
}

const MemoizedEventCard = React.memo(EventCard);

export function EventList({ onBookNow, onOpenChat }: EventListProps) {
  const firestore = useFirestore();

  const eventsCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'asc'));
  }, [firestore]);
  
  const { data: events, isLoading } = useCollection<Omit<Event, 'id'>>(eventsCollection);

  const { upcomingEvents, pastEvents } = useMemo(() => {
    if (!events) return { upcomingEvents: [], pastEvents: [] };

    const now = new Date();

    const getEndDateTime = (eventData: Omit<Event, 'id'>, date: Date): Date => {
        const startTime = parse(eventData.startTime, 'HH:mm', date);
        let endTime = parse(eventData.endTime, 'HH:mm', date);
        if (isBefore(endTime, startTime)) {
            endTime = addDays(endTime, 1);
        }
        return endTime;
    };

    const processedEvents = [...events].map(event => {
        let eventDate = parseISO(event.date);
        
        // Per gli eventi ricorrenti, calcoliamo la prossima occorrenza
        if (event.recurrence === 'weekly') {
          while (isPast(getEndDateTime(event, eventDate))) {
            eventDate = addWeeks(eventDate, 1);
          }
        }
        
        return { 
          ...event, 
          dateObj: eventDate,
          endDateTime: getEndDateTime(event, eventDate)
        };
    });

    const upcoming = processedEvents
      .filter(event => event.endDateTime.getTime() >= now.getTime())
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

    const concluded = processedEvents
      .filter(event => event.endDateTime.getTime() < now.getTime())
      .sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime()) // Più recenti prima
      .slice(0, 2);

    return { upcomingEvents: upcoming, pastEvents: concluded };
  }, [events]);


  if (isLoading) {
    return (
      <section id="events" className="w-full py-20">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <Skeleton key={i} className="aspect-[9/16] w-full rounded-3xl bg-white/5" />)}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-24 py-20">
      {/* Sezione Prossimi Eventi */}
      <section id="events" className="w-full">
        <div className="flex flex-col items-start mb-16">
            <h2 className="text-5xl md:text-6xl font-black font-headline text-white tracking-tighter uppercase leading-none">
              PROSSIMI EVENTI
            </h2>
        </div>
        
        {upcomingEvents.length > 0 ? (
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:gap-16">
            {upcomingEvents.map((event, index) => (
              <MemoizedEventCard 
                key={`${event.id}-${event.date}`} 
                event={event as Event} 
                onOpenChat={onOpenChat} 
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-white/40 py-32 glass-card rounded-[2.5rem]">
            <p className="text-lg tracking-widest uppercase">Nessun evento in programma</p>
          </div>
        )}
      </section>

      {/* Sezione Eventi Conclusi */}
      {pastEvents.length > 0 && (
        <section className="w-full opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
          <div className="flex flex-col items-start mb-16">
              <h2 className="text-4xl md:text-5xl font-black font-headline text-white/40 tracking-tighter uppercase leading-none">
                EVENTI CONCLUSI
              </h2>
          </div>
          
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:gap-16">
            {pastEvents.map((event) => (
              <div key={`${event.id}-${event.date}`} className="relative">
                <div className="absolute top-8 left-8 z-20 bg-black/80 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
                   CONCLUSO
                </div>
                <MemoizedEventCard 
                  event={event as Event} 
                  onOpenChat={onOpenChat} 
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
