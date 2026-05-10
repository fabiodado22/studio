
'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo animato con cerchi in stile neon dorato.
 * Utilizza colori ad alta saturazione per un effetto visivo vibrante.
 */
export function NeonBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {/* Cerchio Top-Right (Principale) - Giallo Oro Saturo */}
      <div className="absolute -top-[10%] -right-[5%] w-[70vw] h-[70vw] md:w-[55vw] md:h-[55vw] rounded-full border-[2px] border-[#FFD700] shadow-[0_0_150px_rgba(255,215,0,0.5),_inset_0_0_50px_rgba(255,215,0,0.2)] blur-[1px] opacity-80" />
      
      {/* Cerchio Top-Left */}
      <div className="absolute top-[5%] -left-[15%] w-[55vw] h-[55vw] md:w-[45vw] md:h-[45vw] rounded-full border-[1.5px] border-[#FFD700]/70 shadow-[0_0_120px_rgba(255,215,0,0.4)] blur-[2px] opacity-60" />

      {/* Cerchio Middle-Right */}
      <div className="absolute top-[40%] -right-[20%] w-[50vw] h-[50vw] rounded-full border-[1px] border-[#FFD700]/50 shadow-[0_0_100px_rgba(255,215,0,0.3)] blur-[4px] opacity-40" />

      {/* Cerchio Bottom-Left */}
      <div className="absolute bottom-[5%] -left-[10%] w-[65vw] h-[65vw] rounded-full border-[2px] border-[#FFD700]/80 shadow-[0_0_140px_rgba(255,215,0,0.45)] blur-[1.5px] opacity-70" />
      
      {/* Bagliori di profondità (Glow ambientale) */}
      <div className="absolute top-1/4 left-1/3 w-[800px] h-[800px] bg-[#FFD700]/10 rounded-full blur-[220px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-[#FFD700]/15 rounded-full blur-[200px]" />
      
      {/* Overlay di vignettatura per aumentare il contrasto con il nero */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90" />
    </div>
  );
}
