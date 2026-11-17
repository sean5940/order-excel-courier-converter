import { PRESET_COURIER_LABELS, PRESET_MARKET_LABELS, type Courier, type Market } from './catalog'
import { seoulDateString } from './excel/convert'
import { getStoredMapping, pairId, type MappingStoreV2 } from './mapping-store'

// localStorage 가 막힌 브라우저에서는 접근만 해도 던진다
function defaultStorage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined
  } catch {
    return undefined
  }
}

export function needsPresetOffer(store: MappingStoreV2 | null, market: Market, courier: Courier): boolean {
  return store === null || getStoredMapping(store, pairId(market, courier), 'to_courier') === null
}

export function presetButtonLabel(market: Market, courier: Courier): string {
  return `${PRESET_MARKET_LABELS[market]} → ${PRESET_COURIER_LABELS[courier]} 견본 매핑 받기(준비 중)`
}

export const OFFER_DAY_KEY = 'oecc.offer_day.v1'

export function recordOffer(now: Date, storage?: Storage): void {   // 안내를 본 날(Asia/Seoul 날짜)만 적는다
  try {
    (storage ?? defaultStorage())?.setItem(OFFER_DAY_KEY, seoulDateString(now))
  } catch {
    // 저장이 막혀도 변환은 계속된다
  }
}

export function isOfferDay(now: Date, storage?: Storage): boolean {
  try {
    return (storage ?? defaultStorage())?.getItem(OFFER_DAY_KEY) === seoulDateString(now)
  } catch {
    return false
  }
}
