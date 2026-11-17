import { afterEach, describe, expect, it, vi } from 'vitest'
import { siteUrl } from './site'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('siteUrl', () => {
  it('환경값이 없으면 로컬 주소를 쓴다', () => {
    vi.stubEnv('SDLC_SITE_URL', '')
    vi.stubEnv('SITE_BASE_URL', '')
    expect(siteUrl()).toBe('http://localhost:3000')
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

  it('끝의 / 가 여러 개여도 모두 걷는다', () => {
    vi.stubEnv('SDLC_SITE_URL', 'https://a.example//')
    expect(siteUrl()).toBe('https://a.example')
  })
})
