import { afterEach, describe, expect, it, vi } from 'vitest'
import { PAGE_COPY, SERVICE_NAME, SITE_PATHS, pageMetadata, pageUrl, siteUrl } from './seo'
import type { SeoPage } from './seo'

const PAGES: SeoPage[] = ['home', 'reverse', 'pricing']
const SEARCH_PHRASE = '스마트스토어 주문 엑셀 비밀번호'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('siteUrl', () => {
  it('환경값이 없으면 기본 운영 주소를 쓴다', () => {
    vi.stubEnv('SDLC_SITE_URL', '')
    vi.stubEnv('SITE_BASE_URL', '')
    expect(siteUrl()).toBe('https://songjang-excel.web.app')
  })

  it('SDLC_SITE_URL 이 SITE_BASE_URL 보다 먼저다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://a.example')
    vi.stubEnv('SITE_BASE_URL', 'https://b.example')
    expect(siteUrl()).toBe('https://a.example')
  })

  it('SDLC_SITE_URL 이 비면 SITE_BASE_URL 을 쓴다', () => {
    vi.stubEnv('SDLC_SITE_URL', '')
    vi.stubEnv('SITE_BASE_URL', 'https://b.example')
    expect(siteUrl()).toBe('https://b.example')
  })

  it('끝의 / 를 걷어 페이지 주소에 / 가 겹치지 않는다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://a.example//')
    expect(siteUrl()).toBe('https://a.example')
    expect(pageUrl('home')).toBe('https://a.example/')
    expect(pageUrl('pricing')).toBe('https://a.example/pricing/')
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
    expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: '/og.png' })])
  })
})
