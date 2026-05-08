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
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-500 hover:shadow-[0_0_30px_rgba(212,175,55,0.1)] hover:-translate-y-2 glass-card rounded-2xl border-white/5">
      <div className="relative w-full aspect-[9/16] overflow-hidden group">
        <Image
          src={event.image}
          alt={event.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          priority={priority}
          // @ts-ignore
          fetchPriority={priority ? "high" : "auto"}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
      </div>
      <CardHeader>
        <CardTitle className="font-headline text-2xl text-white tracking-tight">{event.name}</CardTitle>
        <CardDescription className="pt-2 text-white/60 line-clamp-2">{event.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex items-center gap-2 text-sm text-white/50">
          <CalendarDays className="h-4 w-4 text-primary" />
          <span>{displayDate}</span>
        </div>
        <Link href={mapsUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
            <MapPin className="h-4 w-4 text-red-500" />
            <span className="underline-offset-4 group-hover:underline">{event.location}</span>
            <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button onClick={() => onBookNow(event)} className={cn("w-full bg-white text-black font-bold hover:bg-white/90 rounded-xl uppercase text-xs tracking-widest", { "w-1/2": isChatEnabled })}>
          Prenota
        </Button>
        {isChatEnabled && (
            <Button variant="outline" onClick={() => onOpenChat(event)} className="w-1/2 border-white/10 hover:bg-white/5 rounded-xl uppercase text-xs tracking-widest text-white">
                <MessageSquare className="mr-2 h-4 w-4" />
                Chat
            </Button>
        )}
      </CardFooter>
    </Card>
  );
}