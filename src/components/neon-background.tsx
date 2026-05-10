
'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo con punti luce dorati a forte diffusione.
 * Crea un'atmosfera premium e profonda senza linee nette.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Glow principale - Top Right (Potenziato) */}
      <div className="absolute -top-[10%] -right-[10%] w-[90vw] h-[90vw] bg-[#FFD700]/30 rounded-full blur-[120px] md:blur-[200px]" />
      
      {/* Glow secondario - Bottom Left (Potenziato) */}
      <div className="absolute -bottom-[20%] -left-[10%] w-[80vw] h-[80vw] bg-[#FFD700]/25 rounded-full blur-[100px] md:blur-[180px]" />

      {/* Punto luce centrale diffuso per dare corpo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] bg-[#FFD700]/10 rounded-full blur-[160px]" />

      {/* Accenti di luce più piccoli e molto saturi */}
      <div className="absolute top-[20%] left-[15%] w-48 h-48 bg-[#FFD700]/60 rounded-full blur-[80px]" />
      <div className="absolute bottom-[30%] right-[20%] w-56 h-56 bg-[#FFD700]/50 rounded-full blur-[100px]" />
      <div className="absolute top-[60%] left-[40%] w-32 h-32 bg-[#FFD700]/40 rounded-full blur-[60px]" />
      
      {/* Overlay di vignettatura per enfatizzare il contrasto */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/90" />
      
      {/* Grana o rumore leggero opzionale (tramite gradiente) per dare texture */}
      <div className="absolute inset-0 opacity-[0.04] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
