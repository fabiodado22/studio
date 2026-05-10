'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo con piccoli punti luce dorati molto distanziati.
 * Crea un'atmosfera premium con bagliori saturi posizionati strategicamente negli angoli.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Punto luce - Alto a Destra */}
      <div className="absolute top-[5%] right-[5%] w-48 h-48 bg-[#FFD700]/40 rounded-full blur-[80px]" />
      
      {/* Punto luce - Basso a Sinistra */}
      <div className="absolute bottom-[10%] left-[8%] w-56 h-56 bg-[#FFD700]/30 rounded-full blur-[100px]" />

      {/* Punto luce di accento - Alto a Sinistra */}
      <div className="absolute top-[15%] left-[5%] w-32 h-32 bg-[#FFD700]/50 rounded-full blur-[60px]" />
      
      {/* Punto luce di accento - Basso a Destra */}
      <div className="absolute bottom-[20%] right-[10%] w-40 h-40 bg-[#FFD700]/35 rounded-full blur-[90px]" />

      {/* Punto luce - Laterale Sinistro centrale */}
      <div className="absolute top-[50%] -left-[2%] w-36 h-36 bg-[#FFD700]/25 rounded-full blur-[70px]" />
      
      {/* Overlay di vignettatura per enfatizzare il contrasto e la profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/95" />
      
      {/* Grana leggera per dare texture allo sfondo nero */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
