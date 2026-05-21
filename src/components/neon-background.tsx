'use client';

import React from 'react';
import Image from 'next/image';

/**
 * Layer globale fisso per lo sfondo che utilizza l'immagine public/sfondo.webp.
 * Copre l'intero viewport Safari (edge-to-edge) agendo come base per tutta la pagina.
 */
export function NeonBackground() {
  return (
    <div className="ios-bg-layer">
      <Image
        src="/sfondo.webp"
        alt="Sfondo FAN EVENTI"
        fill
        className="object-cover"
        priority
        quality={100}
      />
      {/* Overlay scuro per garantire la leggibilità dei testi */}
      <div className="absolute inset-0 bg-black/40" />
    </div>
  );
}
