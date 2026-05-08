
"use client";

import { MapPin, Wine } from "lucide-react";
import Link from "next/link";

export function Hero() {
  const scrollToEvents = () => {
    const eventsSection = document.getElementById('events');
    if (eventsSection) {
      eventsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-[80vh] flex flex-col items-center pt-32 pb-12 overflow-hidden">
      <div className="container px-6 flex flex-col items-center max-w-lg mx-auto z-10">
        
        {/* Main Title Section - SEO: H1 descrittivo per la Home */}
        <div className="w-full text-left mb-12">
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
        <div className="w-full flex flex-col gap-3 text-sm md:text-base text-white/90 font-medium mb-12">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-red-500 fill-red-500/20" aria-hidden="true" />
            <span className="tracking-wide">Fano / Marche</span>
          </div>
          <div className="flex items-center gap-3">
            <Wine className="w-4 h-4 text-primary fill-primary/20" aria-hidden="true" />
            <span className="tracking-wide">Prenotazione Eventi</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-4 mb-20">
          <button 
            onClick={scrollToEvents}
            className="w-full py-5 rounded-full bg-white text-black font-black text-sm tracking-[0.2em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_10px_30px_rgba(255,255,255,0.15)]"
          >
            PROSSIMI EVENTI
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <Link 
              href="/gallery"
              className="py-5 rounded-full bg-white/5 border border-white/20 text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center"
            >
              GALLERY
            </Link>

            <Link 
              href="/contacts"
              className="py-5 rounded-full bg-white/5 border border-white/20 text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center"
            >
              CONTATTI
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
