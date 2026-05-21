'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Componente per lo sfondo neon globale.
 * Utilizza posizionamento fisso per coprire l'intero viewport dinamico di Safari.
 */
export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '15%',
      left: '85%',
      size: 'w-[180px] h-[180px] md:w-[250px] md:h-[250px]',
      blur: 'blur-[60px] md:blur-[80px]',
      opacity: 'opacity-[0.4]',
    },
    {
      id: 2,
      top: '65%',
      left: '15%',
      size: 'w-[220px] h-[220px] md:w-[300px] md:h-[300px]',
      blur: 'blur-[70px] md:blur-[100px]',
      opacity: 'opacity-[0.35]',
    },
    {
      id: 3,
      top: '90%',
      left: '80%',
      size: 'w-[150px] h-[150px] md:w-[200px] md:h-[200px]',
      blur: 'blur-[50px] md:blur-[70px]',
      opacity: 'opacity-[0.3]',
    },
  ];

  return (
    <div className="ios-background-cover overflow-hidden bg-black -z-10">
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
      <div className="absolute inset-0 bg-black/5" />
    </div>
  );
}
