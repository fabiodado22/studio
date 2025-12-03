"use client";

import { useMemo } from 'react';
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
        const eventDate = new Date(event.dateObj);
        const endDateTime = getEndDateTime(event, eventDate);
        return endDateTime.getTime() >= now.getTime();
      })
      .sort((a, b) => {
        return a.dateObj.getTime() - b.dateObj.getTime();
      });
  }, [events]);


  if (isLoading) {
    return (
      <section id="events" className="w-full py-12 md:py-24 lg:py-32 bg-background/50">
        <div className="px-4 md:px-6">
          <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-[500px] w-full" />
            <Skeleton className="h-[500px] w-full" />
            <Skeleton className="h-[500px] w-full" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="w-full py-12 md:py-24 lg:py-32 bg-background/50">
      <div className="px-4 md:px-6">
        {sortedEvents.length > 0 ? (
          <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            {sortedEvents.map((event) => (
              <EventCard key={`${event.id}-${event.date}`} event={event as Event} onBookNow={onBookNow} onOpenChat={onOpenChat} />
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-16">
            <p>Nessun evento futuro in programma al momento. Torna a trovarci!</p>
          </div>
        )}
      </div>
    </section>
  );
}
