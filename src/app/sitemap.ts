import { MetadataRoute } from 'next'

/**
 * Genera la sitemap per Google Search Console.
 * Include le rotte statiche principali e recupera dinamicamente tutti gli eventi da Firestore
 * per permettere a Google di indicizzare ogni singola pagina evento.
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
    // Questo approccio è ideale per la sitemap lato server in Next.js.
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events?pageSize=100`,
      { next: { revalidate: 3600 } } // Cache di un'ora per non sovraccaricare le API
    )

    if (!response.ok) {
      return staticRoutes
    }

    const data = await response.json()
    
    // Estraiamo l'ID dell'evento dal nome completo del documento fornito dall'API
    const eventRoutes: MetadataRoute.Sitemap = (data.documents || []).map((doc: any) => {
      const pathParts = doc.name.split('/')
      const eventId = pathParts[pathParts.length - 1]
      
      return {
        url: `${baseUrl}/events/${eventId}`,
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
