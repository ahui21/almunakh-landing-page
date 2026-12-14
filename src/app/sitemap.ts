import { MetadataRoute } from 'next'

// Update lastModified only when the page content really changes: Google ignores dates it cannot trust.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://almunakh.com/', lastModified: '2026-12-14' }]
}
