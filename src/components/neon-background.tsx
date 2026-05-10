
'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '20%',
      left: '80%',
      size: 'w-[180px] h-[180px] md:w-[350px] md:h-[350px]',
      blur: 'blur-[70px] md:blur-[120px]',
      opacity: 'opacity-[0.4]',
    },
    {
      id: 2,
      top: '60%',
      left: '20%',
      size: 'w-[220px] h-[220px] md:w-[400px] md:h-[400px]',
      blur: 'blur-[90px] md:blur-[150px]',
      opacity: 'opacity-[0.4]',
    },
    {
      id: 3,
      top: '90%',
      left: '70%',
      size: 'w-[150px] h-[150px] md:w-[300px] md:h-[300px]',
      blur: 'blur-[60px] md:blur-[100px]',
      opacity: 'opacity-[0.3]',
    },
  ];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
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
      {/* Overlay leggero per uniformare il nero */}
      <div className="absolute inset-0 bg-black/5" />
    </div>
  );
}
