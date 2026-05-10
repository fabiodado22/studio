import { MetadataRoute } from 'next'

/**
 * Configura il file robots.txt per istruire i crawler dei motori di ricerca.
 * Impedisce l'indicizzazione delle pagine di amministrazione e login per sicurezza e SEO.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/login'],
    },
    sitemap: 'https://faneventi.it/sitemap.xml',
  }
}
