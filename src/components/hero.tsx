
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
    <section className="relative min-h-screen flex flex-col items-center justify-end pt-32 pb-24 overflow-hidden">
      <div className="container px-6 flex flex-col items-center lg:items-start max-w-6xl mx-auto z-10">
        
        {/* Main Title Section */}
        <div className="w-full text-left lg:text-left mb-8">
          <h1 className="text-7xl md:text-8xl font-black font-headline text-white tracking-tighter uppercase leading-[0.8] mb-6">
            FAN<br />EVENTI
          </h1>
          <div className="flex items-center gap-2 ml-1">
            <p className="text-[10px] md:text-xs font-bold tracking-[0.4em] text-white/60 uppercase">
              MOVIDA • EVENTI • FANO
            </p>
          </div>
        </div>

        {/* Info List with Icons */}
        <div className="w-full flex flex-col gap-4 text-sm md:text-base text-white/90 font-medium mb-12">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-red-500 fill-red-500/20" aria-hidden="true" />
            <span className="tracking-widest uppercase text-xs font-bold">Fano / Marche</span>
          </div>
          <div className="flex items-center gap-3">
            <Ticket className="w-5 h-5 text-primary fill-primary/20" aria-hidden="true" />
            <span className="tracking-widest uppercase text-xs font-bold">Prenotazione Eventi</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-2xl space-y-4 lg:space-y-0 lg:flex lg:flex-col lg:gap-4 mb-8">
          <button 
            onClick={scrollToEvents}
            className="w-full py-6 md:py-5 rounded-full bg-white text-black font-black text-sm tracking-[0.3em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_10px_40px_rgba(255,255,255,0.2)]"
          >
            PROSSIMI EVENTI
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <Link 
              href="/gallery"
              className="py-5 md:py-4 rounded-full bg-white/5 border border-white/20 text-white font-black text-xs tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center backdrop-blur-md"
            >
              GALLERY
            </Link>

            <Link 
              href="/contacts"
              className="py-5 md:py-4 rounded-full bg-white/5 border border-white/20 text-white font-black text-xs tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center backdrop-blur-md"
            >
              CONTATTI
            </Link>
          </div>
        </div>
      </div>

      {/* Background visual element like the image (optional glow) */}
      <div className="absolute inset-0 pointer-events-none opacity-20" aria-hidden="true">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/30 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" />
      </div>
    </section>
  );
}
