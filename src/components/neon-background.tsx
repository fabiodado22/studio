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
      size: 'w-[400px] h-[400px] md:w-[600px] md:h-[600px]',
      blur: 'blur-[100px] md:blur-[150px]',
      opacity: 'opacity-[0.15]',
    },
    {
      id: 2,
      top: '65%',
      left: '15%',
      size: 'w-[450px] h-[450px] md:w-[700px] md:h-[700px]',
      blur: 'blur-[110px] md:blur-[180px]',
      opacity: 'opacity-[0.15]',
    },
    {
      id: 3,
      top: '90%',
      left: '80%',
      size: 'w-[300px] h-[300px] md:w-[500px] md:h-[500px]',
      blur: 'blur-[90px] md:blur-[140px]',
      opacity: 'opacity-[0.1]',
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
      <div className="absolute inset-0 bg-black/20" />
    </div>
  );
}
