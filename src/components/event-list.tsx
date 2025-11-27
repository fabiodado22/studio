"use client";

import { useMemo } from 'react';
import { collection } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { parseISO } from 'date-fns';

interface EventListProps {
  onBookNow: (event: Event) => void;
}

export function EventList({ onBookNow }: EventListProps) {
  const firestore = useFirestore();

  const eventsCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'events');
  }, [firestore]);
  
  const { data: events, isLoading } = useCollection<Omit<Event, 'id'>>(eventsCollection);

  const sortedEvents = useMemo(() => {
    if (!events) return [];
    
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Consider events from the start of today

    return [...events]
      .map(event => ({ ...event, dateObj: parseISO(event.date) }))
      .filter(event => event.dateObj.getTime() >= now.getTime()) // Filtra eventi passati
      .sort((a, b) => {
        // Ordina dal più vicino al più lontano (ordine cronologico crescente)
        return a.dateObj.getTime() - b.dateObj.getTime();
      });
  }, [events]);

  if (isLoading) {
    return (
      <section id="events" className="w-full py-12 md:py-24 lg:py-32 bg-background/50">
        <div className="px-4 md:px-6">
          <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-[450px] w-full" />
            <Skeleton className="h-[450px] w-full" />
            <Skeleton className="h-[450px] w-full" />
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
              <EventCard key={event.id} event={event as Event} onBookNow={onBookNow} />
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
