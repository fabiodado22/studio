
"use client";

import { MapPin, Ticket } from "lucide-react";
import Link from "next/link";

export function Hero() {
  const scrollToEvents = () => {
    const eventsSection = document.getElementById('events');
    if (eventsSection) {
      eventsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-[70vh] md:min-h-[80vh] flex flex-col items-center justify-center pt-32 pb-12 overflow-hidden">
      <div className="container px-6 flex flex-col items-center lg:items-start max-w-6xl mx-auto z-10">
        
        {/* Main Title Section */}
        <div className="w-full text-left lg:text-left mb-10">
          <h1 className="text-7xl md:text-8xl font-black font-headline text-white tracking-tighter uppercase leading-[0.85] mb-4">
            FAN<br />EVENTI
          </h1>
          <div className="flex items-center gap-2 ml-1">
            <p className="text-[10px] md:text-xs font-bold tracking-[0.4em] text-white/60 uppercase">
              MOVIDA • EVENTI • FANO
            </p>
          </div>
        </div>

        {/* Info List with Icons */}
        <div className="w-full flex flex-col gap-3 text-sm md:text-base text-white/90 font-medium mb-10">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 md:w-5 md:h-5 text-red-500 fill-red-500/20" aria-hidden="true" />
            <span className="tracking-wide">Fano / Marche</span>
          </div>
          <div className="flex items-center gap-3">
            <Ticket className="w-4 h-4 md:w-5 md:h-5 text-primary fill-primary/20" aria-hidden="true" />
            <span className="tracking-wide">Prenotazione Eventi</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-2xl space-y-4 lg:space-y-0 lg:flex lg:gap-4 mb-16">
          <button 
            onClick={scrollToEvents}
            className="w-full lg:flex-1 py-5 md:py-4 rounded-full bg-white text-black font-black text-sm tracking-[0.2em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_10px_30px_rgba(255,255,255,0.15)]"
          >
            PROSSIMI EVENTI
          </button>
          
          <div className="grid grid-cols-2 gap-4 lg:flex lg:flex-1">
            <Link 
              href="/gallery"
              className="py-5 md:py-4 rounded-full bg-white/5 border border-white/20 text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center flex-1"
            >
              GALLERY
            </Link>

            <Link 
              href="/contacts"
              className="py-5 md:py-4 rounded-full bg-white/5 border border-white/20 text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center flex-1"
            >
              CONTATTI
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
