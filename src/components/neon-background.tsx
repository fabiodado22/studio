'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo con punti luce dorati distanziati.
 * Crea un'atmosfera premium e profonda con bagliori saturi posizionati strategicamente.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Glow principale - In alto a destra, molto esterno */}
      <div className="absolute -top-[15%] -right-[15%] w-[100vw] h-[100vw] bg-[#FFD700]/25 rounded-full blur-[150px] md:blur-[250px]" />
      
      {/* Glow secondario - In basso a sinistra, molto esterno */}
      <div className="absolute -bottom-[25%] -left-[15%] w-[90vw] h-[90vw] bg-[#FFD700]/20 rounded-full blur-[120px] md:blur-[220px]" />

      {/* Punto luce di accento - In alto a sinistra */}
      <div className="absolute top-[10%] left-[5%] w-64 h-64 bg-[#FFD700]/50 rounded-full blur-[100px]" />
      
      {/* Punto luce di accento - In basso a destra */}
      <div className="absolute bottom-[10%] right-[5%] w-72 h-72 bg-[#FFD700]/40 rounded-full blur-[120px]" />

      {/* Punto luce di accento - Centro-laterale sinistro */}
      <div className="absolute top-[50%] -left-[10%] w-48 h-48 bg-[#FFD700]/30 rounded-full blur-[80px]" />
      
      {/* Overlay di vignettatura per enfatizzare il contrasto e la profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/95" />
      
      {/* Grana leggera per dare texture allo sfondo nero */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
