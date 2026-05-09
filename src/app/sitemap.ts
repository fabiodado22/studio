import { MetadataRoute } from 'next'

/**
 * Genera la sitemap per Google Search Console.
 * Include le rotte statiche principali del sito.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://faneventi.it'

  return [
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
}
