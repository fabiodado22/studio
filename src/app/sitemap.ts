import { MetadataRoute } from 'next'
import { slugify } from '@/lib/utils'

/**
 * Genera la sitemap per Google Search Console.
 * Include le rotte statiche principali e recupera dinamicamente tutti gli eventi da Firestore
 * per permettere a Google di indicizzare ogni singola pagina evento con URL SEO-friendly.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://faneventi.it'
  const projectId = 'studio-5337272166-17622'

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contacts`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ]

  try {
    // Recuperiamo l'elenco degli eventi tramite la REST API di Firestore.
    // Includiamo i campi necessari per generare lo slug (nome).
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events?pageSize=100`,
      { next: { revalidate: 3600 } }
    )

    if (!response.ok) {
      return staticRoutes
    }

    const data = await response.json()
    
    const eventRoutes: MetadataRoute.Sitemap = (data.documents || []).map((doc: any) => {
      const pathParts = doc.name.split('/')
      const eventId = pathParts[pathParts.length - 1]
      
      // Estraiamo il nome dell'evento per creare lo slug SEO
      const eventName = doc.fields?.name?.stringValue || 'evento'
      const eventSlug = `${slugify(eventName)}-${eventId}`
      
      return {
        url: `${baseUrl}/events/${eventSlug}`,
        lastModified: doc.updateTime ? new Date(doc.updateTime) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }
    })

    return [...staticRoutes, ...eventRoutes]
  } catch (error) {
    console.error('Errore durante la generazione della sitemap dinamica:', error)
    return staticRoutes
  }
}
