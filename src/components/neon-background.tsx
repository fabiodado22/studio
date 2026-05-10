
'use client';

import React from 'react';

/**
 * Componente che genera uno sfondo con due bagliori dorati fissi.
 * Uno è posizionato in alto a destra, l'altro in basso a sinistra.
 * Entrambi hanno un'animazione fluida di movimento e pulsazione.
 */
export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '15%',
      left: '85%',
      size: '250px',
      blur: '100px',
      opacity: 0.3,
      floatSpeed: '25s',
      pulseSpeed: '8s',
    },
    {
      id: 2,
      top: '85%',
      left: '15%',
      size: '300px',
      blur: '120px',
      opacity: 0.25,
      floatSpeed: '30s',
      pulseSpeed: '12s',
    },
  ];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {glows.map((glow) => (
        <div
          key={glow.id}
          className="absolute rounded-full bg-[#FFD700] animate-neon-glow"
          style={{
            top: glow.top,
            left: glow.left,
            width: glow.size,
            height: glow.size,
            opacity: glow.opacity,
            // Variabili CSS per l'animazione definita in globals.css
            // @ts-ignore
            '--float-speed': glow.floatSpeed,
            '--pulse-speed': glow.pulseSpeed,
            '--blur-radius': glow.blur,
            filter: `blur(${glow.blur})`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Overlay di profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />
      
      {/* Grana cinematografica */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
