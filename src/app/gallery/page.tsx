
'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowLeft } from 'lucide-react';

export default function GalleryPage() {
  const albums = [
    { id: '1', name: 'PETER PAN', photosCount: 28, cover: PlaceHolderImages.find(img => img.id === 'gallery-peter-pan')?.imageUrl },
    { id: '2', name: 'VILLA DELLE ROSE', photosCount: 15, cover: PlaceHolderImages.find(img => img.id === 'aperitivo-night')?.imageUrl },
    { id: '3', name: 'COCONUTS', photosCount: 10, cover: PlaceHolderImages.find(img => img.id === 'gallery-crowd')?.imageUrl },
  ];

  const currentPhotos = [
    PlaceHolderImages.find(img => img.id === 'gallery-peter-pan')?.imageUrl,
    PlaceHolderImages.find(img => img.id === 'gallery-dj')?.imageUrl,
    PlaceHolderImages.find(img => img.id === 'gallery-crowd')?.imageUrl,
    PlaceHolderImages.find(img => img.id === 'aperitivo-night')?.imageUrl,
  ].filter(Boolean);

  return (
    <div className="flex flex-col min-h-screen bg-background hero-glow">
      <Header>
        <Link href="/" className="text-white/60 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
           <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </Header>

      <main className="flex-1 pt-32 pb-20 px-4 md:px-6">
        <div className="container mx-auto max-w-lg">
          {/* Main Title */}
          <h1 className="text-7xl md:text-8xl font-black font-headline text-white tracking-tighter uppercase leading-none text-center mb-12">
            GALLERY
          </h1>

          {/* Photo Album Card */}
          <div className="glass-card rounded-[2.5rem] p-8 mb-12">
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.3em] text-white/40 uppercase mb-2">
              <span>HAVANA STAFF</span>
              <span className="text-primary">✦</span>
              <span>ALBUM</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-black font-headline text-white tracking-tighter uppercase mb-2">
              PHOTO ALBUM
            </h2>
            <div className="accent-line mb-6" />

            <p className="text-white/60 text-sm md:text-base leading-relaxed mb-8">
              Album veloci, puliti e pensati per mobile. Tocca una foto per aprirla senza uscire dalla pagina.
            </p>

            <div className="flex gap-3 mb-10">
              <span className="px-4 py-2 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold tracking-widest text-white/80 uppercase">
                3 ALBUM
              </span>
              <span className="px-4 py-2 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold tracking-widest text-white/80 uppercase">
                53 FOTO
              </span>
            </div>

            {/* Album Selection Horizontal Scroll */}
            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
              {albums.map((album) => (
                <div key={album.id} className="flex-shrink-0 flex items-center gap-4 glass-card border-white/5 bg-white/5 p-2 pr-6 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                  <div className="relative h-16 w-24 rounded-xl overflow-hidden">
                    <Image 
                      src={album.cover || ''} 
                      alt={album.name} 
                      fill 
                      className="object-cover"
                      data-ai-hint="club party"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white tracking-widest uppercase mb-1">{album.name}</h4>
                    <p className="text-[10px] font-bold text-white/40 tracking-widest uppercase">{album.photosCount} FOTO</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Current Album View */}
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <h3 className="text-2xl font-black font-headline text-white tracking-widest uppercase">PETER PAN</h3>
              <span className="text-[10px] font-bold text-white/40 tracking-widest uppercase mb-1">28 FOTO</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {currentPhotos.map((photo, i) => (
                <div key={i} className="relative aspect-[3/4] rounded-3xl overflow-hidden glass-card border-white/5">
                  <Image 
                    src={photo || ''} 
                    alt={`Gallery ${i}`} 
                    fill 
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    data-ai-hint="club scene"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
