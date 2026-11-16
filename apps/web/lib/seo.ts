// 스텁 — 뒤 구현 task 가 채운다
import type { Metadata } from 'next'

export type SeoPage = 'home' | 'reverse' | 'pricing'

export function pageMetadata(_page: SeoPage): Metadata {
  return {}
}
