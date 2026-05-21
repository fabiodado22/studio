'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '15%',
      left: '85%',
      size: 'w-[250px] h-[250px] md:w-[450px] md:h-[450px]',
      blur: 'blur-[90px] md:blur-[140px]',
      opacity: 'opacity-[0.7]',
    },
    {
      id: 2,
      top: '65%',
      left: '15%',
      size: 'w-[300px] h-[300px] md:w-[500px] md:h-[500px]',
      blur: 'blur-[100px] md:blur-[160px]',
      opacity: 'opacity-[0.7]',
    },
    {
      id: 3,
      top: '85%',
      left: '75%',
      size: 'w-[200px] h-[200px] md:w-[350px] md:h-[350px]',
      blur: 'blur-[80px] md:blur-[120px]',
      opacity: 'opacity-[0.6]',
    },
  ];

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-black ios-background-cover">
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
      {/* Overlay leggero per ammorbidire ulteriormente i gradienti */}
      <div className="absolute inset-0 bg-black/10" />
    </div>
  );
}
