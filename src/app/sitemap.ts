import { MetadataRoute } from 'next'
import { slugify } from '@/lib/utils'

/**
 * Genera la sitemap per Google Search Console seguendo lo standard sitemaps.org.
 * Include le rotte statiche e tutti gli eventi recuperati dinamicamente dal backend.
 * Supporta fino a 1000 eventi in una singola richiesta.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://faneventi.it'
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  
  // Data di rilascio stabile per le rotte statiche per evitare lastModified dinamico inutile
  const releaseDate = new Date('2024-01-01');

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: releaseDate,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: releaseDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contacts`,
      lastModified: releaseDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ]

  if (!projectId) {
    return staticRoutes;
  }

  try {
    // Recupero dinamico degli eventi via REST API per l'indicizzazione.
    // Usiamo pageSize=1000 per coprire un volume elevato di eventi senza paginazione complessa.
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events?pageSize=1000&orderBy=date%20desc`,
      { next: { revalidate: 3600 } }
    )

    if (!response.ok) return staticRoutes

    const data = await response.json()
    
    // Filtriamo solo eventi che hanno almeno un nome e una data valida
    const eventRoutes: MetadataRoute.Sitemap = (data.documents || [])
      .filter((doc: any) => doc.fields?.name?.stringValue && doc.fields?.date?.stringValue)
      .map((doc: any) => {
        const pathParts = doc.name.split('/')
        const eventId = pathParts[pathParts.length - 1]
        const eventName = doc.fields?.name?.stringValue
        const eventSlug = `${slugify(eventName)}-${eventId}`
        
        return {
          url: `${baseUrl}/events/${eventSlug}`,
          lastModified: doc.updateTime ? new Date(doc.updateTime) : releaseDate,
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }
      })

    return [...staticRoutes, ...eventRoutes]
  } catch (error) {
    console.error('Errore sitemap:', error)
    return staticRoutes
  }
}
