"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import type { Event } from "@/lib/types";
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';

interface EventCardProps {
  event: Event;
  onBookNow: (event: Event) => void;
  onOpenChat: (event: Event) => void;
  priority?: boolean;
}

export function EventCard({ event, onBookNow, onOpenChat, priority }: EventCardProps) {
    const displayDate = format(parseISO(event.date), "dd MMM yyyy", { locale: it }).toUpperCase();
    const location = event.location.split(',')[0].toUpperCase();

  return (
    <Card 
      onClick={() => onBookNow(event)}
      className="group relative flex flex-col h-full overflow-hidden transition-all duration-700 hover:-translate-y-2 glass-card rounded-[2rem] border-white/5 cursor-pointer"
    >
      {/* Immagine Poster - Aspect Ratio 9:16 */}
      <div className="relative w-full aspect-[9/16] overflow-hidden">
        <Image
          src={event.image}
          alt={event.name}
          fill
          className="object-cover transition-transform duration-1000 group-hover:scale-110"
          priority={priority}
          // @ts-ignore
          fetchPriority={priority ? "high" : "auto"}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {/* Overlay sfumato più scuro per migliorare la leggibilità dei testi in basso */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
      </div>

      {/* Footer Card */}
      <div className="absolute bottom-0 left-0 w-full p-8 pt-12 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-[10px] md:text-[11px] font-bold tracking-[0.25em] text-white/90">
          <span>{displayDate}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          <span>{location}</span>
        </div>
        
        <h3 className="text-2xl md:text-3xl font-black font-headline text-white tracking-tighter uppercase leading-none mb-4 drop-shadow-lg">
          {event.name}
        </h3>

        <div className="flex items-center justify-between mt-2">
            <button className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-white uppercase hover:text-primary transition-colors">
              Dettagli <ArrowRight className="h-3 w-3" />
            </button>
            
            {event.chatMode && event.chatMode !== 'none' && (
                <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={(e) => { e.stopPropagation(); onOpenChat(event); }}
                    className="h-8 px-4 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold tracking-[0.1em] text-white hover:bg-white/20 uppercase"
                >
                    Chat
                </Button>
            )}
        </div>
      </div>

      {/* Hover Light Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none bg-gradient-to-br from-primary/10 via-transparent to-transparent" />
    </Card>
  );
}