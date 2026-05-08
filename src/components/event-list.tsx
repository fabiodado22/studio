"use client";

import React, { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { parse, parseISO, addWeeks, isPast, addDays, isBefore } from 'date-fns';

interface EventListProps {
  onBookNow: (event: Event) => void;
  onOpenChat: (event: Event) => void;
}

// Memoizzazione della lista per evitare re-render costosi
const MemoizedEventCard = React.memo(EventCard);

export function EventList({ onBookNow, onOpenChat }: EventListProps) {
  const firestore = useFirestore();

  const eventsCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'asc'));
  }, [firestore]);
  
  const { data: events, isLoading } = useCollection<Omit<Event, 'id'>>(eventsCollection);

  const sortedEvents = useMemo(() => {
    if (!events) return [];

    const now = new Date();

    const getEndDateTime = (eventData: Omit<Event, 'id'>, date: Date): Date => {
        const startTime = parse(eventData.startTime, 'HH:mm', date);
        let endTime = parse(eventData.endTime, 'HH:mm', date);
        if (isBefore(endTime, startTime)) {
            endTime = addDays(endTime, 1);
        }
        return endTime;
    };

    return [...events]
      .map(event => {
        let eventDate = parseISO(event.date);
        
        if (event.recurrence === 'weekly') {
          while (isPast(getEndDateTime(event, eventDate))) {
            eventDate = addWeeks(eventDate, 1);
          }
        }
        
        return { 
          ...event, 
          date: eventDate.toISOString(),
          dateObj: eventDate 
        };
      })
      .filter(event => {
        const endDateTime = getEndDateTime(event, event.dateObj);
        return endDateTime.getTime() >= now.getTime();
      })
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
  }, [events]);


  if (isLoading) {
    return (
      <section id="events" className="w-full py-20">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <Skeleton key={i} className="aspect-[9/16] w-full rounded-2xl bg-white/5" />)}
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="w-full py-20">
      <div className="flex flex-col items-center mb-16 text-center">
          <div className="w-1.5 h-1.5 rounded-full bg-primary mb-4 shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
          <h2 className="text-3xl font-black font-headline text-white tracking-tight uppercase mb-2">Prossimi Eventi</h2>
          <p className="text-sm text-white/40 tracking-[0.2em] uppercase">Non mancare agli appuntamenti della Riviera</p>
      </div>
      {sortedEvents.length > 0 ? (
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((event, index) => (
            <MemoizedEventCard 
              key={`${event.id}-${event.date}`} 
              event={event as Event} 
              onBookNow={onBookNow} 
              onOpenChat={onOpenChat} 
              priority={index === 0}
            />
          ))}
        </div>
      ) : (
        <div className="text-center text-white/40 py-20 glass-card rounded-3xl">
          <p>Nessun evento futuro in programma al momento.</p>
        </div>
      )}
    </section>
  );
}