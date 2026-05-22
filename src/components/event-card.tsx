"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ArrowRight, MessageCircle, Images } from "lucide-react";
import type { Event } from "@/lib/types";
import { format, parseISO, isValid } from 'date-fns';
import { it } from 'date-fns/locale';
import { slugify } from "@/lib/utils";
import React, { useState, useEffect } from "react";
import { getDefaultEventImage } from "@/lib/placeholder-images";

interface EventCardProps {
  event: Event;
  onOpenChat?: (event: Event) => void;
}

export const EventCard = React.memo(({ event, onOpenChat }: EventCardProps) => {
    const router = useRouter();
    const [displayDate, setDisplayDate] = useState("");
    
    useEffect(() => {
      if (event.date) {
        try {
          let dateObj: Date;
          if (event.date.includes('-') && event.date.length === 10) {
            const [year, month, day] = event.date.split('-').map(Number);
            dateObj = new Date(year, month - 1, day);
          } else {
            dateObj = parseISO(event.date);
          }

          if (isValid(dateObj)) {
            setDisplayDate(format(dateObj, "dd MMM yyyy", { locale: it }).toUpperCase());
          } else {
            setDisplayDate("DA DEFINIRE");
          }
        } catch {
          setDisplayDate("DA DEFINIRE");
        }
      }
    }, [event.date]);

    const location = event.location ? event.location.split(',')[0].toUpperCase() : "LUOGO DA DEFINIRE";
    const eventSlug = `${slugify(event.name)}-${event.id}`;
    const eventImage = event.image || getDefaultEventImage().imageUrl;

    const handleNavigate = () => {
      router.push(`/events/${eventSlug}`);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNavigate();
      }
    };

  return (
    <div 
      onClick={handleNavigate}
      onKeyDown={handleKeyDown}
      className="block outline-none cursor-pointer group" 
      role="button"
      tabIndex={0}
      aria-label={`Dettagli per l'evento ${event.name}`}
    >
      <Card 
        className="relative flex flex-col h-full overflow-hidden transition-all duration-500 group-hover:-translate-y-2 glass-card rounded-[2rem] border-white/5 bg-transparent"
      >
        <div className="relative w-full aspect-[9/16] overflow-hidden">
          <Image
            src={eventImage}
            alt=""
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/10 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 w-full p-8 pt-12 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[10px] md:text-[11px] font-bold tracking-[0.25em] text-white/90 min-h-[1.25rem]">
            <span>{displayDate}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span>{location}</span>
          </div>
          
          <h3 className="text-2xl md:text-3xl font-black font-headline text-white tracking-tighter uppercase leading-none mb-4 drop-shadow-lg">
            {event.name}
          </h3>

          <div className="flex items-center justify-between mt-2 gap-2 overflow-x-auto no-scrollbar">
              <span className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-white uppercase group-hover:text-primary transition-colors shrink-0">
                Dettagli <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
              
              <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      router.push(`/gallery?eventId=${event.id}`);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[9px] font-bold tracking-[0.1em] text-white uppercase hover:bg-white/20 transition-all active:scale-95"
                  >
                      <Images className="h-3 w-3" aria-hidden="true" /> Foto
                  </button>

                  {event.chatMode && event.chatMode !== 'none' && (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenChat?.(event);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[9px] font-bold tracking-[0.1em] text-white uppercase hover:bg-white/20 transition-all active:scale-95"
                      >
                          <MessageCircle className="h-3 w-3" aria-hidden="true" /> Chat
                      </button>
                  )}
              </div>
          </div>
        </div>
      </Card>
    </div>
  );
});

EventCard.displayName = "EventCard";
