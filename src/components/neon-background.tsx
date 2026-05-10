
'use client';

import React, { useEffect, useState } from 'react';

interface Glow {
  id: number;
  top: string;
  left: string;
  size: string;
  blur: string;
  opacity: number;
  floatSpeed: string;
  pulseSpeed: string;
}

/**
 * Componente che genera uno sfondo con bagliori dorati pulsanti e in movimento.
 * L'animazione è fluida e i bagliori non si spengono mai del tutto.
 */
export function NeonBackground() {
  const [glows, setGlows] = useState<Glow[]>([]);

  useEffect(() => {
    // Generiamo 10 bagliori con parametri casuali per posizione e velocità
    const generatedGlows: Glow[] = Array.from({ length: 10 }).map((_, i) => {
      const size = Math.floor(Math.random() * 150) + 80; // Tra 80px e 230px
      const blurValue = Math.floor(Math.random() * 40) + 60; // Tra 60px e 100px
      
      return {
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: `${size}px`,
        blur: `${blurValue}px`,
        opacity: (Math.random() * 0.2) + 0.15, // Opacità base tra 0.15 e 0.35
        floatSpeed: `${Math.floor(Math.random() * 15) + 15}s`, // Tra 15s e 30s
        pulseSpeed: `${Math.floor(Math.random() * 5) + 5}s`,   // Tra 5s e 10s
      };
    });
    setGlows(generatedGlows);
  }, []);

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
            // Passiamo le variabili CSS per l'animazione personalizzata
            // @ts-ignore
            '--float-speed': glow.floatSpeed,
            '--pulse-speed': glow.pulseSpeed,
            '--blur-radius': glow.blur,
            filter: `blur(${glow.blur})`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Overlay di vignettatura per profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />
      
      {/* Grana leggera per texture cinematografica */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
