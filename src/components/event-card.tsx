"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ArrowRight, MessageCircle, Images } from "lucide-react";
import type { Event } from "@/lib/types";
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { slugify } from "@/lib/utils";

interface EventCardProps {
  event: Event;
  priority?: boolean;
  onOpenChat?: (event: Event) => void;
}

export function EventCard({ event, priority, onOpenChat }: EventCardProps) {
    const router = useRouter();
    const displayDate = format(parseISO(event.date), "dd MMM yyyy", { locale: it }).toUpperCase();
    const location = event.location.split(',')[0].toUpperCase();
    
    // Generiamo uno slug SEO-friendly
    const eventSlug = `${slugify(event.name)}-${event.id}`;

  return (
    <Link href={`/events/${eventSlug}`} className="block" aria-label={`Dettagli per l'evento ${event.name}`}>
      <Card 
        className="group relative flex flex-col h-full overflow-hidden transition-all duration-700 hover:-translate-y-2 glass-card rounded-[2rem] border-white/5 cursor-pointer"
      >
        {/* Immagine Poster - SEO: Alt tag con il nome dell'evento */}
        <div className="relative w-full aspect-[9/16] overflow-hidden">
          <Image
            src={event.image}
            alt={`Locandina evento ${event.name}`}
            fill
            className="object-cover transition-transform duration-1000 group-hover:scale-110"
            priority={priority}
            // @ts-ignore
            fetchPriority={priority ? "high" : "auto"}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {/* Overlay sfumato */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
        </div>

        {/* Footer Card */}
        <div className="absolute bottom-0 left-0 w-full p-8 pt-12 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[10px] md:text-[11px] font-bold tracking-[0.25em] text-white/90">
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
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[9px] font-bold tracking-[0.1em] text-white uppercase hover:bg-white/20 transition-all"
                    aria-label={`Vedi gallery per l'evento ${event.name}`}
                  >
                      <Images className="h-3 w-3" aria-hidden="true" /> Gallery
                  </button>

                  {event.chatMode && event.chatMode !== 'none' && (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onOpenChat?.(event);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[9px] font-bold tracking-[0.1em] text-white uppercase hover:bg-white/20 transition-all"
                        aria-label={`Apri chat per l'evento ${event.name}`}
                      >
                          <MessageCircle className="h-3 w-3" aria-hidden="true" /> Chat
                      </button>
                  )}
              </div>
          </div>
        </div>

        {/* Hover Light Effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none bg-gradient-to-br from-primary/10 via-transparent to-transparent" aria-hidden="true" />
      </Card>
    </Link>
  );
}
