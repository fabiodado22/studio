
'use client';

import React from 'react';

export function NeonBackground() {
  const glows = [
    {
      id: 1,
      top: '20%',
      left: '80%',
      size: '350px',
      blur: '120px',
      opacity: '0.4',
    },
    {
      id: 2,
      top: '60%',
      left: '20%',
      size: '400px',
      blur: '150px',
      opacity: '0.4',
    },
    {
      id: 3,
      top: '90%',
      left: '70%',
      size: '300px',
      blur: '100px',
      opacity: '0.3',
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
            filter: `blur(${glow.blur})`,
            opacity: glow.opacity,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      {/* Gradiente molto leggero per non scurire troppo il fondo */}
      <div className="absolute inset-0 bg-black/10" />
    </div>
  );
}
