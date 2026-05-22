
import { Metadata } from 'next';
import EventClientPage from './event-client';
import { slugify } from '@/lib/utils';
import { parse, addDays, isBefore, isValid } from 'date-fns';
import { FirebaseClientProvider } from '@/firebase';
import { Event } from '@/lib/types';

interface Props {
  params: Promise<{ id: string }>;
}

async function getEventData(id: string): Promise<Event | null> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) return null;

  try {
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events/${id}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) return null;

    const data = await response.json();
    const fields = data.fields;
    
    return {
      id: id,
      name: fields.name?.stringValue || '',
      date: fields.date?.stringValue || '',
      startTime: fields.startTime?.stringValue || '',
      endTime: fields.endTime?.stringValue || '',
      location: fields.location?.stringValue || '',
      description: fields.description?.stringValue || '',
      image: fields.image?.stringValue || '',
      requiresGuests: fields.requiresGuests?.booleanValue || false,
      requiresTime: fields.requiresTime?.booleanValue || false,
      chatMode: fields.chatMode?.stringValue || 'none',
      recurrence: fields.recurrence?.stringValue || 'none',
    } as Event;
  } catch (error) {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id: slugId } = await params;
  const id = slugId.includes('-') ? slugId.split('-').pop()! : slugId;
  const event = await getEventData(id);

  if (!event) {
    return { title: 'Evento Non Trovato' };
  }

  const eventSlug = `${slugify(event.name)}-${id}`;

  return {
    title: event.name,
    description: event.description,
    alternates: {
      canonical: `/events/${eventSlug}`,
    },
    openGraph: {
      url: `https://faneventi.it/events/${eventSlug}`,
      title: event.name,
      description: event.description,
      images: event.image ? [{ url: event.image, alt: event.name }] : [],
      type: 'article',
    },
  };
}

export default async function EventPage({ params }: Props) {
  const resolvedParams = await params;
  const { id: slugId } = resolvedParams;
  const id = slugId.includes('-') ? slugId.split('-').pop()! : slugId;
  
  const event = await getEventData(id);

  if (!event) {
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center text-white">
        <h1 className="text-4xl font-black mb-4 uppercase">EVENTO NON TROVATO</h1>
      </div>
    );
  }

  // Logic to calculate endDate correctly for JSON-LD with safety checks
  const startDateStr = `${event.date} ${event.startTime}`;
  const endDateStr = `${event.date} ${event.endTime}`;
  
  const startDateObj = parse(startDateStr, 'yyyy-MM-dd HH:mm', new Date());
  let endDateObj = parse(endDateStr, 'yyyy-MM-dd HH:mm', new Date());

  const hasValidStart = isValid(startDateObj);
  const hasValidEnd = isValid(endDateObj);

  if (hasValidStart && hasValidEnd && isBefore(endDateObj, startDateObj)) {
    endDateObj = addDays(endDateObj, 1);
  }

  const eventSlug = `${slugify(event.name)}-${id}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": event.name,
    "description": event.description,
    "startDate": hasValidStart ? startDateObj.toISOString() : undefined,
    "endDate": hasValidEnd ? endDateObj.toISOString() : undefined,
    "image": event.image,
    "url": `https://faneventi.it/events/${eventSlug}`,
    "location": {
      "@type": "Place",
      "name": event.location,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Fano",
        "addressRegion": "PU",
        "addressCountry": "IT"
      }
    },
    "organizer": {
      "@type": "Organization",
      "name": "FAN EVENTI",
      "url": "https://faneventi.it"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FirebaseClientProvider>
        <EventClientPage params={resolvedParams} initialEvent={event} />
      </FirebaseClientProvider>
    </>
  );
}
