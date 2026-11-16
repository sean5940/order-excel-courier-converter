import type { MetadataRoute } from 'next'
import { SITE_PATHS, pageUrl } from '../lib/seo'
import type { SeoPage } from '../lib/seo'

export const dynamic = 'force-static'

// lastModified 는 빌드마다 바뀌어 넣지 않는다
export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(SITE_PATHS) as SeoPage[]).map((page) => ({ url: pageUrl(page) }))
}
