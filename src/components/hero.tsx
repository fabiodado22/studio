"use client";

import { MapPin, Wine } from "lucide-react";
import Link from "next/link";

export function Hero() {
  const scrollToEvents = () => {
    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center pt-32 pb-12 overflow-hidden">
      {/* Background Decorative Glows - Targeted Circular Glows */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] -left-[10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-40" />
        <div className="absolute top-[40%] -right-[15%] w-[600px] h-[600px] bg-primary/15 rounded-full blur-[140px] opacity-30" />
        <div className="absolute bottom-[10%] left-[20%] w-[700px] h-[700px] bg-primary/10 rounded-full blur-[160px] opacity-20" />
      </div>

      <div className="container px-6 flex flex-col items-center max-w-lg mx-auto">
        {/* Nightlife Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/5 backdrop-blur-md mb-12">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
          <span className="text-[10px] font-bold tracking-[0.3em] text-white/80 uppercase">
            NIGHTLIFE • EVENTS • GUEST LIST
          </span>
        </div>

        {/* Main Title Section */}
        <div className="w-full text-left mb-8">
          <h1 className="text-7xl md:text-8xl font-black font-headline text-white tracking-tighter uppercase leading-[0.85] mb-6">
            HAVANA<br />STAFF
          </h1>
          
          <div className="flex flex-col gap-1 mb-10">
            <div className="flex items-center gap-2 text-sm font-bold text-white/90 uppercase tracking-widest">
              <span>HAVANA STAFF</span>
              <span className="text-primary text-xs">✦</span>
              <span>Night Culture</span>
            </div>
            <p className="text-sm font-medium text-white/70">
              We <span className="text-primary">create nights</span> <span className="text-white">you remember</span>
            </p>
          </div>
        </div>

        {/* Info List with Icons */}
        <div className="w-full flex flex-col gap-3 text-sm md:text-base text-white/90 font-medium mb-12">
          <div className="flex items-center gap-3">
            <span className="text-white/40">Events • Clubs • Experiences</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-red-500 fill-red-500/20" />
            <span className="tracking-wide">Pesaro / Riviera</span>
          </div>
          <div className="flex items-center gap-3">
            <Wine className="w-4 h-4 text-primary fill-primary/20" />
            <span className="tracking-wide">Tables & Guest List</span>
          </div>
        </div>

        {/* Interactive Glass Cards */}
        <div className="w-full space-y-4 mb-10">
          <div className="glass-card w-full p-8 rounded-[1.5rem] relative group border-white/5 hover:bg-white/10 transition-all cursor-pointer">
            <h3 className="text-2xl font-black text-white tracking-widest mb-1">EVENTS</h3>
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase font-bold">CLUBS & ESPERIENZE</p>
          </div>
          
          <div className="glass-card w-full p-8 rounded-[1.5rem] relative group border-white/5 hover:bg-white/10 transition-all cursor-pointer">
            <h3 className="text-2xl font-black text-white tracking-widest mb-1 text-white/90">PESARO</h3>
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase font-bold">RIVIERA MOOD</p>
          </div>

          <div className="glass-card w-full p-8 rounded-[1.5rem] relative group border-white/5 hover:bg-white/10 transition-all cursor-pointer">
            <h3 className="text-2xl font-black text-white tracking-widest mb-1 text-white/90">VIP</h3>
            <p className="text-[10px] tracking-[0.3em] text-white/40 uppercase font-bold">TABLES / GUEST LIST</p>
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