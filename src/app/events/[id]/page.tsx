import { Metadata } from 'next';
import EventClientPage from './event-client';
import { slugify } from '@/lib/utils';

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * Genera metadati dinamici per la pagina dell'evento.
 * Recupera i dati dell'evento tramite REST API di Firestore per garantire 
 * che i motori di ricerca vedano il titolo e la descrizione corretti.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id: slugId } = await params;
  const id = slugId.includes('-') ? slugId.split('-').pop()! : slugId;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    return {
      title: 'Dettagli Evento | FAN EVENTI',
      description: 'Scopri i dettagli dell\'evento e prenota il tuo posto.',
    };
  }

  try {
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events/${id}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) throw new Error('Event not found');

    const data = await response.json();
    const eventName = data.fields?.name?.stringValue || 'Evento';
    const eventDescription = data.fields?.description?.stringValue || 'Scopri i dettagli di questo evento a Fano.';
    const eventImage = data.fields?.image?.stringValue;

    return {
      title: `${eventName} | FAN EVENTI`,
      description: eventDescription,
      openGraph: {
        title: `${eventName} | FAN EVENTI`,
        description: eventDescription,
        images: eventImage ? [eventImage] : [],
      },
    };
  } catch (error) {
    return {
      title: 'Dettagli Evento | FAN EVENTI',
      description: 'Scopri i dettagli dell\'evento e prenota il tuo posto.',
    };
  }
}

export default async function EventPage({ params }: Props) {
  const resolvedParams = await params;
  return <EventClientPage params={resolvedParams} />;
}
