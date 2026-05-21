'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Layer globale fisso per lo sfondo. 
 * Copre l'intero viewport Safari (edge-to-edge) agendo come base per tutta la pagina.
 */
export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '15%',
      left: '85%',
      size: 'w-[140px] h-[140px] md:w-[200px] md:h-[200px]',
      blur: 'blur-[60px] md:blur-[80px]',
      opacity: 'opacity-[0.6]',
    },
    {
      id: 2,
      top: '65%',
      left: '15%',
      size: 'w-[180px] h-[180px] md:w-[240px] md:h-[240px]',
      blur: 'blur-[70px] md:blur-[100px]',
      opacity: 'opacity-[0.5]',
    },
    {
      id: 3,
      top: '90%',
      left: '80%',
      size: 'w-[120px] h-[120px] md:w-[160px] md:h-[160px]',
      blur: 'blur-[50px] md:blur-[70px]',
      opacity: 'opacity-[0.45]',
    },
  ];

  return (
    <div className="ios-bg-layer">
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
