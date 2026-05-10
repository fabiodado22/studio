
import { Metadata } from 'next';
import GalleryClient from './gallery-client';

export const metadata: Metadata = {
  title: 'Gallery Foto | FAN EVENTI',
  description: 'Rivivi i momenti migliori degli eventi a Fano. Sfoglia gli album fotografici delle serate, dei concerti e dei party firmati FAN EVENTI.',
};

export default function GalleryPage() {
  return <GalleryClient />;
}
