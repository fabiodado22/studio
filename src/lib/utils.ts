import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converte una stringa in uno slug ottimizzato per l'URL.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Sostituisce spazi con -
    .replace(/[^\w-]+/g, '')  // Rimuove caratteri non alfanumerici
    .replace(/--+/g, '-')     // Sostituisce multiple - con una singola
    .replace(/^-+/, '')       // Rimuove - all'inizio
    .replace(/-+$/, '');      // Rimuove - alla fine
}
