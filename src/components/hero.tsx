
"use client";

import { MapPin, Wine } from "lucide-react";
import Link from "next/link";

export function Hero() {
  const scrollToEvents = () => {
    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center pt-24 pb-12 overflow-hidden hero-glow">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="container px-6 flex flex-col items-center max-w-lg mx-auto">
        {/* Top Info List */}
        <div className="w-full flex flex-col gap-2 text-sm md:text-base text-white/90 font-medium mb-12">
          <div className="flex items-center gap-2">
            <span>Events • Clubs • Experiences</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-500" />
            <span>Pesaro / Riviera</span>
          </div>
          <div className="flex items-center gap-2">
            <Wine className="w-4 h-4 text-primary" />
            <span>Tables & Guest List</span>
          </div>
        </div>

        {/* Glass Cards Section */}
        <div className="w-full space-y-4 mb-10">
          <div className="glass-card w-full p-8 rounded-[1.5rem] relative group">
            <h3 className="text-2xl font-black text-white tracking-widest mb-1">EVENTS</h3>
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase">CLUBS & ESPERIENZE</p>
          </div>
          
          <div className="glass-card w-full p-8 rounded-[1.5rem] relative group">
            <h3 className="text-2xl font-black text-white tracking-widest mb-1">PESARO</h3>
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase">RIVIERA MOOD</p>
          </div>

          <div className="glass-card w-full p-8 rounded-[1.5rem] relative group">
            <h3 className="text-2xl font-black text-white tracking-widest mb-1">VIP</h3>
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase">TABLES / GUEST LIST</p>
          </div>
        </div>

        {/* Buttons Section */}
        <div className="w-full space-y-4 mb-20">
          <button 
            onClick={scrollToEvents}
            className="w-full py-5 rounded-full bg-white text-black font-black text-sm tracking-[0.2em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            PROSSIMI EVENTI
          </button>
          
          <Link 
            href="/gallery"
            className="block w-full py-5 rounded-full bg-white/5 border border-white/20 text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center"
          >
            GALLERY
          </Link>

          <Link 
            href="/contacts"
            className="block w-full py-5 rounded-full bg-white/5 border border-white/20 text-white font-black text-sm tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center"
          >
            CONTATTI
          </Link>
        </div>
      </div>
    </section>
  );
}
