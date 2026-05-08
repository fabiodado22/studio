
"use client";

import Link from "next/link";

export function Hero() {
  const scrollToEvents = () => {
    const eventsSection = document.getElementById('events');
    if (eventsSection) {
      eventsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative h-screen w-full flex flex-col overflow-hidden bg-transparent">
      {/* Contenitore Centrale: Titolo e Sottotitolo perfettamente centrati verticalmente nel VH 100 */}
      <div className="absolute inset-0 flex flex-col items-start justify-center px-6 md:px-16 lg:px-24 z-10 w-full container mx-auto pointer-events-none">
        <div className="pointer-events-auto">
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-black font-headline text-white tracking-tighter uppercase leading-[0.8] mb-6">
            FAN<br />EVENTI
            </h1>
            <p className="text-[10px] md:text-xs font-bold tracking-[0.4em] text-white/40 uppercase ml-1">
            MOVIDA • EVENTI • FANO
            </p>
        </div>
      </div>

      {/* Contenitore Inferiore: Pulsanti d'azione posizionati in basso */}
      <div className="mt-auto w-full max-w-2xl mx-auto px-6 pb-12 md:pb-16 z-20">
        <div className="space-y-4">
          <button 
            onClick={scrollToEvents}
            className="w-full h-14 rounded-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-black text-[10px] md:text-sm tracking-[0.3em] uppercase backdrop-blur-xl transition-all shadow-xl"
          >
            PROSSIMI EVENTI
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <Link 
              href="/gallery"
              className="h-14 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] md:text-xs tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center backdrop-blur-md"
            >
              GALLERY
            </Link>

            <Link 
              href="/contacts"
              className="h-14 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] md:text-xs tracking-[0.2em] uppercase hover:bg-white/10 transition-all text-center backdrop-blur-md"
            >
              CONTATTI
            </Link>
          </div>
        </div>
      </div>

      {/* Elementi di sfondo visivi per profondità */}
      <div className="absolute inset-0 pointer-events-none opacity-30" aria-hidden="true">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[160px]" />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-primary/5 rounded-full blur-[120px]" />
      </div>
    </section>
  );
}
