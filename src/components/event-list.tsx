import { events } from "@/lib/events";
import { EventCard } from "./event-card";
import type { Event } from "@/lib/types";

interface EventListProps {
  onBookNow: (event: Event) => void;
}

export function EventList({ onBookNow }: EventListProps) {
  return (
    <section id="events" className="w-full py-12 md:py-24 lg:py-32 bg-background/50">
      <div className="container px-4 md:px-6">
        <div className="grid gap-6 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBookNow={onBookNow} />
          ))}
        </div>
      </div>
    </section>
  );
}
