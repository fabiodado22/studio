'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Componente per lo sfondo neon animato.
 * Posizionato in modo fisso per coprire l'intero viewport, inclusi i bordi di Safari iOS.
 */
export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '15%',
      left: '85%',
      size: 'w-[300px] h-[300px] md:w-[450px] md:h-[450px]',
      blur: 'blur-[80px] md:blur-[120px]',
      opacity: 'opacity-[0.25]', // Intensità aumentata
    },
    {
      id: 2,
      top: '65%',
      left: '15%',
      size: 'w-[350px] h-[350px] md:w-[500px] md:h-[500px]',
      blur: 'blur-[90px] md:blur-[140px]',
      opacity: 'opacity-[0.2]', // Intensità aumentata
    },
    {
      id: 3,
      top: '90%',
      left: '80%',
      size: 'w-[250px] h-[250px] md:w-[350px] md:h-[350px]',
      blur: 'blur-[70px] md:blur-[100px]',
      opacity: 'opacity-[0.15]', // Intensità aumentata
    },
  ];

  return (
    <div className="ios-background-cover overflow-hidden bg-black">
      {glows.map((glow) => (
        <div
          key={glow.id}
          className={cn(
            "absolute rounded-full bg-primary",
            glow.size,
            glow.blur,
            glow.opacity
          )}
          style={{
            top: glow.top,
            left: glow.left,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      {/* Overlay scuro per uniformare i gradienti e migliorare la leggibilità del testo */}
      <div className="absolute inset-0 bg-black/10" />
    </div>
  );
}
