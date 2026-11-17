import { afterEach, describe, expect, it, vi } from 'vitest'
import { OG_IMAGE } from './og'
import { PAGE_COPY, SERVICE_NAME, SITE_PATHS, pageMetadata, pageUrl } from './seo'
import type { SeoPage } from './seo'

const PAGES: SeoPage[] = ['home', 'reverse', 'pricing']
const SEARCH_PHRASE = '스마트스토어 주문 엑셀 비밀번호'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('pageUrl', () => {
  it('끝의 / 를 걷어 페이지 주소에 / 가 겹치지 않는다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://a.example//')
    expect(pageUrl('home')).toBe('https://a.example/')
    expect(pageUrl('pricing')).toBe('https://a.example/pricing/')
  })

  it('SDLC_SITE_URL 만 값이 있으면 그 주소에 페이지 경로를 붙인다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://a.example')
    vi.stubEnv('SITE_BASE_URL', '')
    expect(pageUrl('reverse')).toBe('https://a.example/reverse/')
  })
})

describe('pageMetadata', () => {
  it('모든 페이지 제목에 서비스 이름이 들고 제목과 설명이 페이지마다 다르다', () => {
    const titles = PAGES.map((page) => PAGE_COPY[page].title)
    const descriptions = PAGES.map((page) => PAGE_COPY[page].description)
    for (const title of titles) expect(title).toContain(SERVICE_NAME)
    expect(new Set(titles).size).toBe(PAGES.length)
    expect(new Set(descriptions).size).toBe(PAGES.length)
  })

  it('홈 제목과 설명에 스마트스토어 주문 엑셀 비밀번호 검색어가 한 덩어리로 들어 있다', () => {
    const { title, description } = pageMetadata('home')

    expect(title).toContain(SEARCH_PHRASE)
    expect(description).toContain(SEARCH_PHRASE)
    expect(PAGE_COPY.home.title).toContain(SEARCH_PHRASE)
    expect(PAGE_COPY.home.description).toContain(SEARCH_PHRASE)
  })

  it('역방향 변환과 출시 알림 페이지 제목·설명에는 그 검색어가 들어 있지 않다', () => {
    for (const page of ['reverse', 'pricing'] as const) {
      expect(PAGE_COPY[page].title).not.toContain(SEARCH_PHRASE)
      expect(PAGE_COPY[page].description).not.toContain(SEARCH_PHRASE)
    }
  })

  it('사이트맵 원천인 페이지 경로에 저장한 열 맞춤 화면이 들어 있지 않다', () => {
    expect(Object.values(SITE_PATHS).filter((path) => path.includes('mappings'))).toEqual([])
  })

  it('Open Graph 주소와 canonical 이 그 페이지 주소다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://a.example')
    const meta = pageMetadata('reverse')
    expect(meta.alternates?.canonical).toBe('https://a.example/reverse/')
    expect(meta.openGraph?.url).toBe('https://a.example/reverse/')
    expect(meta.openGraph?.images).toEqual([OG_IMAGE])
  })

  it('세 색인 페이지 모두 같은 공유 이미지와 큰 이미지 카드를 단다', () => {
    for (const page of PAGES) {
      const meta = pageMetadata(page)
      expect(meta.openGraph?.images).toEqual([OG_IMAGE])
      expect(meta.twitter).toEqual(expect.objectContaining({ card: 'summary_large_image', images: [OG_IMAGE.url] }))
    }
  })

  it('페이지 metadata 가 metadataBase 를 따로 정하지 않는다', () => {
    for (const page of PAGES) {
      expect(pageMetadata(page).metadataBase).toBeUndefined()
    }
  })
})
