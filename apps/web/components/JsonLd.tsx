import type { JSX } from 'react'
import { PAGE_COPY, SERVICE_NAME, pageUrl } from '../lib/seo'
import type { SeoPage } from '../lib/seo'

// 변환 화면 두 곳만 WebApplication 을 싣는다. 승인된 화면에 FAQ 가 없어 FAQPage 는 두지 않는다.
export function JsonLd({ page }: { page: SeoPage }): JSX.Element {
  if (page === 'pricing') return <></>
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SERVICE_NAME,
    url: pageUrl(page),
    description: PAGE_COPY[page].description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: 'ko',
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' },
  }
  // 문자열 안의 < 를 바꿔 </script> 로 태그가 끊기지 않게 한다
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
