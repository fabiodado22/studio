
'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo animato con cerchi in stile neon dorato.
 * Intensificata la saturazione e l'opacità per un effetto più vibrante.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Cerchio Top-Right (Principale) */}
      <div className="absolute -top-[10%] -right-[5%] w-[65vw] h-[65vw] md:w-[45vw] md:h-[45vw] rounded-full border border-primary/40 shadow-[0_0_100px_rgba(212,175,55,0.3)] blur-[2px]" />
      
      {/* Cerchio Top-Left */}
      <div className="absolute top-[5%] -left-[15%] w-[50vw] h-[50vw] md:w-[35vw] md:h-[35vw] rounded-full border border-primary/30 shadow-[0_0_80px_rgba(212,175,55,0.2)] blur-[3px]" />

      {/* Cerchio Middle-Right */}
      <div className="absolute top-[40%] -right-[15%] w-[40vw] h-[40vw] rounded-full border border-primary/25 shadow-[0_0_60px_rgba(212,175,55,0.15)] blur-[4px]" />

      {/* Cerchio Bottom-Left */}
      <div className="absolute bottom-[5%] -left-[10%] w-[55vw] h-[55vw] rounded-full border border-primary/35 shadow-[0_0_90px_rgba(212,175,55,0.25)] blur-[2px]" />
      
      {/* Bagliori di profondità più saturi */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[180px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[150px]" />
      
      {/* Vignettatura per contrasto */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/80" />
    </div>
  );
}
