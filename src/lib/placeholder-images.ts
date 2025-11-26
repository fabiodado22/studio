import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;

// This function can be used to get a placeholder image URL, if needed.
// For example, when creating a new event without a specific image.
export function getDefaultEventImage(): ImagePlaceholder {
    const defaultImage = PlaceHolderImages.find(p => p.id === "default-event");
    if (defaultImage) {
        return defaultImage;
    }
    // Fallback if the default is somehow not found
    return {
        id: 'fallback',
        description: 'A generic event placeholder',
        imageUrl: 'https://picsum.photos/seed/default/600/400',
        imageHint: 'event placeholder'
    };
}
