import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://cotizaflow.com', lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: 'https://cotizaflow.com/studio', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: 'https://cotizaflow.com/privacy', lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: 'https://cotizaflow.com/terms', lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: 'https://cotizaflow.com/about', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
  ]
}
