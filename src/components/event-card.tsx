
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalendarDays, MapPin, ArrowUpRight, MessageSquare } from "lucide-react";
import type { Event } from "@/lib/types";
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: Event;
  onBookNow: (event: Event) => void;
  onOpenChat: (event: Event) => void;
  priority?: boolean;
}

export function EventCard({ event, onBookNow, onOpenChat, priority }: EventCardProps) {
    const mapsQuery = encodeURIComponent(event.location);
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
    const displayDate = `${format(parseISO(event.date), "PPP", { locale: it })}, ${event.startTime} - ${event.endTime}`;
    const isChatEnabled = event.chatMode && event.chatMode !== 'none';

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <div className="relative w-full aspect-[9/16]">
        <Image
          src={event.image}
          alt={event.name}
          fill
          className="object-cover"
          priority={priority}
          // @ts-ignore - fetchPriority is supported in recent React versions but might not be in the current types
          fetchPriority={priority ? "high" : "auto"}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">{event.name}</CardTitle>
        <CardDescription className="pt-2">{event.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          <span>{displayDate}</span>
        </div>
        <Link href={mapsUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <MapPin className="h-4 w-4" />
            <span className="underline-offset-4 group-hover:underline">{event.location}</span>
            <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={() => onBookNow(event)} className={cn("w-full bg-primary text-primary-foreground hover:bg-primary/90", { "w-1/2": isChatEnabled })}>
          Prenota ora
        </Button>
        {isChatEnabled && (
            <Button variant="secondary" onClick={() => onOpenChat(event)} className="w-1/2">
                <MessageSquare className="mr-2 h-4 w-4" />
                Chat
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}
