
"use client";

import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { parse, parseISO, addWeeks, isPast, addDays, isBefore, startOfDay, format } from 'date-fns';

interface EventListProps {
  onBookNow?: (event: Event) => void;
  onOpenChat: (event: Event) => void;
}

export function EventList({ onOpenChat }: EventListProps) {
  const firestore = useFirestore();
  const [upcomingEvents, setUpcomingEvents] = useState<any[]>([]);
  const [pastEvents, setPastEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      if (!firestore) return;
      setIsLoading(true);
      try {
        const eventsQuery = query(collection(firestore, 'events'), orderBy('date', 'asc'));
        const snapshot = await getDocs(eventsQuery);
        const eventsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Event[];

        const now = new Date();
        const today = startOfDay(now);

        const getEndDateTime = (eventData: Event, date: Date): Date => {
            const startTime = parse(eventData.startTime, 'HH:mm', date);
            let endTime = parse(eventData.endTime, 'HH:mm', date);
            if (isBefore(endTime, startTime)) {
                endTime = addDays(endTime, 1);
            }
            return endTime;
        };

        const processedEvents = eventsData.map(event => {
            let eventDate = parseISO(event.date);
            
            if (event.recurrence === 'weekly') {
              let safetyCounter = 0;
              while (isPast(getEndDateTime(event, eventDate)) && eventDate < addWeeks(today, 52) && safetyCounter < 52) {
                eventDate = addWeeks(eventDate, 1);
                safetyCounter++;
              }
            }
            
            return { 
              ...event, 
              date: format(eventDate, 'yyyy-MM-dd'),
              dateObj: eventDate,
              endDateTime: getEndDateTime(event, eventDate)
            };
        });

        const upcoming = processedEvents
          .filter(event => event.endDateTime >= now)
          .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

        const concluded = processedEvents
          .filter(event => event.endDateTime < now)
          .sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime())
          .slice(0, 3);

        setUpcomingEvents(upcoming);
        setPastEvents(concluded);
      } catch (e) {
        console.error("Error fetching events:", e);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchEvents();
  }, [firestore]);


  if (isLoading) {
    return (
      <section className="w-full pt-10 pb-20 bg-transparent">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <Skeleton key={i} className="aspect-[9/16] w-full rounded-3xl bg-white/5 border-none" />)}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-24 pb-20 border-none bg-transparent">
      <section id="events" className="w-full pt-10 bg-transparent">
        <div className="flex flex-col items-start mb-16">
            <h2 className="text-5xl md:text-6xl font-black font-headline text-white tracking-tighter uppercase leading-none">
              PROSSIMI EVENTI
            </h2>
        </div>
        
        {upcomingEvents.length > 0 ? (
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:gap-16">
            {upcomingEvents.map((event, index) => (
              <EventCard 
                key={`${event.id}-${event.date}`} 
                event={event as Event} 
                onOpenChat={onOpenChat} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-white/30 py-32 glass-card rounded-[2.5rem] bg-transparent border-dashed">
            <p className="text-sm font-bold tracking-[0.4em] uppercase">Resta sintonizzato per i prossimi eventi</p>
          </div>
        )}
      </section>

      {pastEvents.length > 0 && (
        <section className="w-full opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700 bg-transparent">
          <div className="flex flex-col items-start mb-16">
              <h2 className="text-4xl md:text-5xl font-black font-headline text-white/40 tracking-tighter uppercase leading-none">
                EVENTI CONCLUSI
              </h2>
          </div>
          
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:gap-16">
            {pastEvents.map((event) => (
              <div key={`${event.id}-${event.date}`} className="relative bg-transparent">
                <div className="absolute top-8 left-8 z-20 bg-black/80 text-white text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
                   PASSATO
                </div>
                <EventCard 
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
