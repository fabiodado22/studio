import type { Event } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const placeholderImagesMap = new Map(PlaceHolderImages.map(p => [p.id, p]));

const aperitivoImage = placeholderImagesMap.get("aperitivo-night")!;
const concertImage = placeholderImagesMap.get("acoustic-concert")!;
const workshopImage = placeholderImagesMap.get("photo-workshop")!;

export const events: Event[] = [
  {
    id: "1",
    name: "Serata Aperitivo",
    date: "25 Ottobre 2024, 19:00",
    location: "Milano",
    description: "Un'elegante serata con aperitivo, cocktail e musica. Prenota il tuo tavolo per goderti la serata con i tuoi amici.",
    image: aperitivoImage.imageUrl,
    imageHint: aperitivoImage.imageHint,
  },
  {
    id: "2",
    name: "Concerto Acustico",
    date: "10 Novembre 2024, 21:00",
    location: "Roma",
    description: "Una serata intima con musica dal vivo. Posti a sedere limitati, assicurati il tuo biglietto.",
    image: concertImage.imageUrl,
    imageHint: concertImage.imageHint,
  },
  {
    id: "3",
    name: "Workshop di Fotografia",
    date: "1 Dicembre 2024, 10:00",
    location: "Firenze",
    description: "Impara le basi della fotografia con il nostro workshop interattivo. Attrezzatura fornita.",
    image: workshopImage.imageUrl,
    imageHint: workshopImage.imageHint,
  },
];
