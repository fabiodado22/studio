import { MetadataRoute } from 'next'
import { slugify } from '@/lib/utils'

/**
 * Generates the sitemap for Google Search Console following sitemaps.org standard.
 * Includes static routes and all events dynamically fetched from the backend.
 * Supports up to 1000 events in a single request.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://faneventi.it'
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  
  // Stable release date for static routes to avoid unnecessary dynamic lastModified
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
    // Dynamic event fetching via REST API for indexing.
    // We use pageSize=1000 to cover a high volume of events without complex pagination.
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events?pageSize=1000&orderBy=date%20desc`,
      { next: { revalidate: 3600 } }
    )

    if (!response.ok) return staticRoutes

    const data = await response.json()
    
    // Filter only events that have at least a name and a valid date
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
    console.error('Sitemap error:', error)
    return staticRoutes
  }
}
