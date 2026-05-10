'use client';

import React, { useEffect, useState } from 'react';

interface Glow {
  id: number;
  top: string;
  left: string;
  size: string;
  blur: string;
  opacity: number;
}

/**
 * Componente che genera uno sfondo con bagliori dorati posizionati casualmente.
 * Utilizza useEffect per evitare errori di hydration tra server e client.
 */
export function NeonBackground() {
  const [glows, setGlows] = useState<Glow[]>([]);

  useEffect(() => {
    // Generiamo 8 bagliori con parametri casuali
    const generatedGlows: Glow[] = Array.from({ length: 8 }).map((_, i) => {
      const size = Math.floor(Math.random() * 250) + 100; // Tra 100px e 350px
      return {
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: `${size}px`,
        blur: `${Math.floor(Math.random() * 50) + 50}px`, // Tra 50px e 100px di sfocatura
        opacity: (Math.random() * 0.3) + 0.1, // Intensità variabile tra 0.1 e 0.4
      };
    });
    setGlows(generatedGlows);
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {glows.map((glow) => (
        <div
          key={glow.id}
          className="absolute rounded-full bg-[#FFD700]"
          style={{
            top: glow.top,
            left: glow.left,
            width: glow.size,
            height: glow.size,
            filter: `blur(${glow.blur})`,
            opacity: glow.opacity,
            transform: 'translate(-50%, -50%)', // Centra il bagliore sulla coordinata
          }}
        />
      ))}
      
      {/* Overlay di vignettatura per profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90" />
      
      {/* Grana leggera per texture */}
      <div className="absolute inset-0 opacity-[0.02] bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]" />
    </div>
  );
}
