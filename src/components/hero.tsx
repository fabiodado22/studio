"use client";

import Link from "next/link";
import React from "react";

export function Hero() {
  const scrollToEvents = () => {
    const eventsSection = document.getElementById('events');
    if (eventsSection) {
      eventsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-[100dvh] w-full flex flex-col overflow-hidden bg-transparent full-ios-screen">
      <div className="absolute inset-0 flex flex-col items-start justify-center px-6 md:px-16 lg:px-24 z-10 w-full container mx-auto pointer-events-none pt-[env(safe-area-inset-top)]">
        <div className="pointer-events-auto">
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-black font-headline text-white tracking-tighter uppercase leading-[0.85] mb-6 drop-shadow-2xl">
              FAN<br />EVENTI
            </h1>
            <p className="text-[10px] md:text-xs font-bold tracking-[0.5em] text-white/50 uppercase ml-1">
              MOVIDA • EVENTI • FANO
            </p>
        </div>
      </div>

      <div className="mt-auto w-full max-w-2xl mx-auto px-6 pb-12 md:pb-16 z-20 safe-pb pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div className="space-y-4">
          <button 
            onClick={scrollToEvents}
            className="w-full h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] md:text-sm tracking-[0.3em] uppercase backdrop-blur-xl transition-all shadow-xl active:scale-95"
          >
            PROSSIMI EVENTI
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <Link 
              href="/gallery"
              className="h-14 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] md:text-xs tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center backdrop-blur-md active:scale-95"
            >
              FOTO
            </Link>

            <Link 
              href="/contacts"
              className="h-14 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] md:text-xs tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center backdrop-blur-md active:scale-95"
            >
              CONTATTI
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
