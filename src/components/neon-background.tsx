
'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo con punti luce dorati a forte diffusione.
 * Crea un'atmosfera premium e profonda senza linee nette.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Glow principale - Top Right */}
      <div className="absolute -top-[10%] -right-[10%] w-[80vw] h-[80vw] bg-[#FFD700]/20 rounded-full blur-[120px] md:blur-[180px]" />
      
      {/* Glow secondario - Bottom Left */}
      <div className="absolute -bottom-[20%] -left-[10%] w-[70vw] h-[70vw] bg-[#FFD700]/15 rounded-full blur-[100px] md:blur-[150px]" />

      {/* Punto luce centrale diffuso per dare corpo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-[#FFD700]/5 rounded-full blur-[140px]" />

      {/* Accenti di luce più piccoli e saturi */}
      <div className="absolute top-[15%] left-[10%] w-32 h-32 bg-[#FFD700]/40 rounded-full blur-[60px]" />
      <div className="absolute bottom-[25%] right-[15%] w-40 h-40 bg-[#FFD700]/30 rounded-full blur-[80px]" />
      
      {/* Overlay di vignettatura per enfatizzare il contrasto */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />
      
      {/* Grana o rumore leggero opzionale (tramite gradiente) per dare texture */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
