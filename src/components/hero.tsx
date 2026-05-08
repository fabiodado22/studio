"use client";

import { MapPin, Wine } from "lucide-react";

export function Hero() {
  const scrollToEvents = () => {
    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-24 pb-12 overflow-hidden hero-glow">
      {/* Background with blurred shapes for depth */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-pink-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="container px-4 md:px-6 flex flex-col items-center max-w-2xl mx-auto">
        {/* Top Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 bg-white/5 backdrop-blur-md text-[10px] md:text-xs font-medium tracking-[0.2em] uppercase text-white/70 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
          NIGHTLIFE • EVENTS • GUEST LIST
        </div>

        {/* Main Heading */}
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white mb-6 text-center leading-[0.9]">
          FAN<br />EVENTI
        </h1>

        {/* Subtitles */}
        <div className="text-center space-y-4 mb-10">
          <p className="text-base md:text-lg font-medium text-white/80">
            FAN EVENTI <span className="mx-1 text-primary">✦</span> Night Culture
          </p>
          <p className="text-base md:text-lg">
            We <span className="text-gradient font-bold">create nights you remember</span>
          </p>
        </div>

        {/* Icons List */}
        <div className="flex flex-col gap-3 items-center text-sm md:text-base text-white/60 mb-12">
          <div className="flex items-center gap-2">
            <span>Events • Clubs • Experiences</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-red-500" />
            <span>Fano / Riviera</span>
          </div>
          <div className="flex items-center gap-2">
            <Wine className="w-4 h-4 text-primary" />
            <span>Tables & Guest List</span>
          </div>
        </div>

        {/* Glowing Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent mb-12 relative">
           <div className="absolute inset-0 bg-primary/20 blur-sm" />
        </div>

        {/* Glass Cards */}
        <div className="w-full space-y-4 mb-12">
          {[
            { title: "EVENTI", sub: "CLUBS & ESPERIENZE" },
            { title: "FANO", sub: "RIVIERA MOOD" },
            { title: "RESERVATIONS", sub: "TABLES / GUEST LIST" },
          ].map((card, i) => (
            <div key={i} className="glass-card w-full p-6 rounded-2xl relative group overflow-hidden">
               <div className="relative z-10">
                  <h3 className="text-xl font-bold text-white mb-1">{card.title}</h3>
                  <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase">{card.sub}</p>
               </div>
               {/* Hover glow effect */}
               <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <button 
          onClick={scrollToEvents}
          className="w-full py-5 rounded-full bg-white text-black font-black text-xs md:text-sm tracking-[0.2em] uppercase hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
        >
          Prossimi Eventi
        </button>
      </div>
    </section>
  );
}