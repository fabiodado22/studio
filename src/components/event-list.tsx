"use client";

import { useMemo } from 'react';
import { collection } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';

interface EventListProps {
  onBookNow: (event: Event) => void;
}

const monthMap: { [key: string]: number } = {
    'gen': 0, 'feb': 1, 'mar': 2, 'apr': 3, 'mag': 4, 'giu': 5,
    'lug': 6, 'ago': 7, 'set': 8, 'ott': 9, 'nov': 10, 'dic': 11
};

function parseDate(dateString: string): Date | null {
    // E.g., "25 lug 2024, 19:00"
    try {
        const parts = dateString.split(',');
        const datePart = parts[0].trim();
        const timePart = parts.length > 1 ? parts[1].trim() : '00:00';

        const dateComponents = datePart.split(' ');
        const day = parseInt(dateComponents[0], 10);
        const monthStr = dateComponents[1].toLowerCase();
        const year = parseInt(dateComponents[2], 10);
        
        const month = monthMap[monthStr];
        if (month === undefined) return null;

        const [hours, minutes] = timePart.split(':').map(Number);

        return new Date(year, month, day, hours, minutes);
    } catch (e) {
        console.error("Failed to parse date:", dateString, e);
        return null;
    }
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
    
    return [...events].sort((a, b) => {
        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);

        if (dateA && dateB) {
            // Sorts from farthest to nearest date (descending order)
            return dateB.getTime() - dateA.getTime();
        }
        if (dateA) return -1; // a is valid, b is not, so a comes first
        if (dateB) return 1;  // b is valid, a is not, so b comes first
        return 0; // Both invalid, original order is preserved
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
        <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          {sortedEvents.map((event) => (
            <EventCard key={event.id} event={event as Event} onBookNow={onBookNow} />
          ))}
        </div>
      </div>
    </section>
  );
}
