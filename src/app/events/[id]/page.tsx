import { Metadata } from 'next';
import EventClientPage from './event-client';
import { slugify } from '@/lib/utils';
import { parse, addDays, isBefore } from 'date-fns';

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * Generates SEO metadata for a specific event page.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id: slugId } = await params;
  const id = slugId.includes('-') ? slugId.split('-').pop()! : slugId;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    return { title: 'Dettagli Evento' };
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
    const eventSlug = `${slugify(eventName)}-${id}`;

    return {
      title: eventName,
      description: eventDescription,
      alternates: {
        canonical: `/events/${eventSlug}`,
      },
      openGraph: {
        url: `https://faneventi.it/events/${eventSlug}`,
        title: eventName,
        description: eventDescription,
        images: eventImage ? [{ url: eventImage, alt: eventName }] : [],
        type: 'article',
      },
      twitter: {
        card: 'summary_large_image',
        title: eventName,
        description: eventDescription,
        images: eventImage ? [eventImage] : [],
      }
    };
  } catch (error) {
    return { title: 'Dettagli Evento' };
  }
}

export default async function EventPage({ params }: Props) {
  const resolvedParams = await params;
  const { id: slugId } = resolvedParams;
  const id = slugId.includes('-') ? slugId.split('-').pop()! : slugId;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  let eventData = null;
  if (projectId) {
    try {
      const response = await fetch(
        `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events/${id}`,
        { next: { revalidate: 3600 } }
      );
      if (response.ok) {
        eventData = await response.json();
      }
    } catch (e) {}
  }

  const eventName = eventData?.fields?.name?.stringValue || 'Evento';
  const eventDesc = eventData?.fields?.description?.stringValue || '';
  const eventImage = eventData?.fields?.image?.stringValue || '';
  const eventDate = eventData?.fields?.date?.stringValue || '';
  const eventStartTime = eventData?.fields?.startTime?.stringValue || '21:00';
  const eventEndTime = eventData?.fields?.endTime?.stringValue || '03:00';
  const eventLocation = eventData?.fields?.location?.stringValue || 'Fano, PU';
  const eventSlug = `${slugify(eventName)}-${id}`;

  // Logic to calculate endDate correctly for JSON-LD
  // We assume the event is on the given eventDate. 
  // If endTime is earlier than startTime, it means it ends the next day.
  const startDateObj = parse(`${eventDate} ${eventStartTime}`, 'yyyy-MM-dd HH:mm', new Date());
  let endDateObj = parse(`${eventDate} ${eventEndTime}`, 'yyyy-MM-dd HH:mm', new Date());
  
  if (isBefore(endDateObj, startDateObj)) {
    endDateObj = addDays(endDateObj, 1);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": eventName,
    "description": eventDesc,
    "startDate": startDateObj.toISOString(),
    "endDate": endDateObj.toISOString(),
    "image": eventImage,
    "url": `https://faneventi.it/events/${eventSlug}`,
    "location": {
      "@type": "Place",
      "name": eventLocation,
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

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://faneventi.it"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": eventName,
        "item": `https://faneventi.it/events/${eventSlug}`
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <EventClientPage params={resolvedParams} />
    </>
  );
}
