// 스텁 — 뒤 구현 task 가 채운다
import type { Feature } from './catalog'

export const MONTHLY_PRICE_KRW = 9900                // UXDR-0002

export function featureFromQuery(_value: string | null): Feature {  // 모르는 값과 null 은 'multi_market'
  return 'multi_market'
}
