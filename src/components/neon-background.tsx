
'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo animato con cerchi in stile neon dorato.
 * Utilizza gradienti e ombre per replicare l'effetto visivo dell'immagine di riferimento.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Cerchio Top-Left */}
      <div className="absolute -top-[15%] -left-[10%] w-[70vw] h-[70vw] md:w-[50vw] md:h-[50vw] rounded-full border border-primary/20 shadow-[0_0_80px_rgba(212,175,55,0.2)] blur-[1px]" />
      
      {/* Cerchio Left-Middle */}
      <div className="absolute top-[20%] -left-[25%] w-[45vw] h-[45vw] rounded-full border border-primary/10 shadow-[0_0_60px_rgba(212,175,55,0.15)] blur-[3px]" />

      {/* Cerchio Right-Middle */}
      <div className="absolute top-[35%] -right-[20%] w-[55vw] h-[55vw] rounded-full border border-primary/25 shadow-[0_0_100px_rgba(212,175,55,0.25)] blur-[2px]" />

      {/* Cerchio Bottom-Left */}
      <div className="absolute -bottom-[10%] -left-[15%] w-[50vw] h-[50vw] rounded-full border border-primary/15 shadow-[0_0_70px_rgba(212,175,55,0.2)] blur-[2px]" />
      
      {/* Bagliori soffusi di profondità */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[130px]" />
      
      {/* Vignettatura scura per profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
    </div>
  );
}
