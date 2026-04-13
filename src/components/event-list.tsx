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
      <section id="events" className="w-full py-12 md:py-24 lg:py-32 bg-background/50">
        <div className="px-4 md:px-6">
          <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-[500px] w-full" />)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="w-full py-12 md:py-24 lg:py-32 bg-background/50">
      <div className="px-4 md:px-6">
        <div className="flex flex-col items-center mb-12 text-center">
            <h2 className="text-3xl font-bold font-headline text-primary mb-4">Eventi in Programma a Fano</h2>
            <div className="h-1.5 w-24 bg-accent rounded-full"></div>
        </div>
        {sortedEvents.length > 0 ? (
          <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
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
          <div className="text-center text-muted-foreground py-16">
            <p>Nessun evento futuro in programma al momento.</p>
          </div>
        )}
      </div>
    </section>
  );
}
