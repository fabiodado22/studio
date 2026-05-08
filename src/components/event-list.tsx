
"use client";

import React, { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { parse, parseISO, addWeeks, isPast, addDays, isBefore, startOfDay, endOfDay } from 'date-fns';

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

  const sortedEvents = useMemo(() => {
    if (!events) return [];

    const now = new Date();
    const today = startOfDay(now);

    const getEndDateTime = (eventData: Omit<Event, 'id'>, date: Date): Date => {
        // Assume date is start of day
        const startTime = parse(eventData.startTime, 'HH:mm', date);
        let endTime = parse(eventData.endTime, 'HH:mm', date);
        if (isBefore(endTime, startTime)) {
            endTime = addDays(endTime, 1);
        }
        return endTime;
    };

    return [...events]
      .map(event => {
        // event.date should be YYYY-MM-DD
        let eventDate = parseISO(event.date);
        
        if (event.recurrence === 'weekly') {
          // Advance the date by weeks until the event's occurrence ends in the future
          while (isPast(getEndDateTime(event, eventDate))) {
            eventDate = addWeeks(eventDate, 1);
          }
        }
        
        return { 
          ...event, 
          date: event.date, // keep original string
          dateObj: eventDate 
        };
      })
      .filter(event => {
        // Show events that haven't ended yet
        const endDateTime = getEndDateTime(event, event.dateObj);
        return endDateTime.getTime() >= now.getTime();
      })
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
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
    <section id="events" className="w-full py-20">
      <div className="flex flex-col items-start mb-16">
          <h2 className="text-5xl md:text-6xl font-black font-headline text-white tracking-tighter uppercase leading-none">
            PROSSIMI EVENTI
          </h2>
      </div>
      
      {sortedEvents.length > 0 ? (
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:gap-16">
          {sortedEvents.map((event, index) => (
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
  );
}
