'use client';

import React from 'react';

export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '10%',
      left: '85%',
      size: '350px',
      blur: '90px',
      opacity: 0.8,
    },
    {
      id: 2,
      top: '85%',
      left: '15%',
      size: '450px',
      blur: '110px',
      opacity: 0.8,
    },
  ];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      {glows.map((glow) => (
        <div
          key={glow.id}
          className="absolute rounded-full bg-primary"
          style={{
            top: glow.top,
            left: glow.left,
            width: glow.size,
            height: glow.size,
            opacity: glow.opacity,
            filter: `blur(${glow.blur})`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Overlay di profondità per un blending morbido */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
    </div>
  );
}
