'use client';

import React from 'react';

export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '10%',
      left: '85%',
      size: '300px',
      blur: '80px',
      opacity: 0.8,
    },
    {
      id: 2,
      top: '80%',
      left: '15%',
      size: '400px',
      blur: '100px',
      opacity: 0.9,
    },
  ];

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
            opacity: glow.opacity,
            filter: `blur(${glow.blur})`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Overlay di profondità */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />
    </div>
  );
}