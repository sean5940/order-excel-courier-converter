import { COURIERS, MARKETS } from './catalog'
import type { Courier, Direction, Feature, Market, PreregisterFeature } from './catalog'

export const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature',
  'place', 'pair_count', 'result'] as const
export type MappingSource = 'saved' | 'new'
export type ExportPlace = 'result' | 'mappings'
export type ImportResult = 'ok' | 'invalid'
export type AnalyticsEvent =
  | { name: 'upload_view'; params: { direction: Direction } }
  | { name: 'convert_complete'; params: { direction: Direction; market: Market; courier: Courier; row_count: number; mapping_source: MappingSource } }
  | { name: 'repeat_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'locked_feature_impression'; params: { feature: Feature } }
  | { name: 'price_view'; params: { feature: Feature } }
  | { name: 'preregister_submit'; params: { feature: PreregisterFeature } }
  | { name: 'file_locked'; params: { direction: Direction; market: Market } }
  | { name: 'file_unlocked'; params: { direction: Direction; market: Market } }
  | { name: 'locked_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'pair_add'; params: { market: Market; courier: Courier } }
  | { name: 'multi_market_preregister'; params: { feature: 'multi_market' } }
  | { name: 'mapping_export_offer'; params: { place: ExportPlace; pair_count: number } }
  | { name: 'mapping_export'; params: { pair_count: number } }
  | { name: 'mapping_import'; params: { result: ImportResult; pair_count: number } }
  | { name: 'mapping_import_ok'; params: { pair_count: number } }
  | { name: 'import_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'preset_offer'; params: { market: Market; courier: Courier } }
  | { name: 'preset_request'; params: { market: Market; courier: Courier } }
  | { name: 'preset_preregister'; params: { feature: 'preset_mapping' } }
  | { name: 'offer_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const PENDING_LIMIT = 50

const ENUM_VALUES: Record<string, readonly string[]> = {
  direction: ['to_courier', 'to_market'],
  market: MARKETS,
  courier: COURIERS,
  mapping_source: ['saved', 'new'],
  feature: ['multi_market', 'bundle', 'preset_mapping'],
  place: ['result', 'mappings'],
  result: ['ok', 'invalid'],
}

let gate: 'unknown' | 'granted' | 'denied' = 'unknown'
let pending: AnalyticsEvent[] = []

// 호출 때마다 읽는다. 시험에서 환경값을 바꿔 가며 쓸 수 있고, Next 는 빌드 때 이 리터럴을 값으로 바꾼다.
export function measurementId(): string {
  return process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? ''
}

export function sanitizeParams(params: Record<string, unknown>): Record<string, string | number> {
  const clean: Record<string, string | number> = {}
  for (const key of ALLOWED_PARAM_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(params, key)) continue
    const value = params[key]
    if (key === 'row_count' || key === 'pair_count') {
      if (typeof value === 'number' && Number.isInteger(value) && value >= 0) clean[key] = value
    } else if (typeof value === 'string' && ENUM_VALUES[key].includes(value)) {
      clean[key] = value
    }
  }
  return clean
}

function send(event: AnalyticsEvent): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', event.name, sanitizeParams(event.params))
}

export function track(event: AnalyticsEvent): void {
  if (measurementId() === '') return
  if (gate === 'denied') return
  if (gate === 'granted') {
    send(event)
    return
  }
  if (pending.length < PENDING_LIMIT) pending.push(event)
}

export function setAnalyticsGate(next: 'granted' | 'denied'): void {
  gate = next
  const queued = pending
  pending = []
  if (next === 'granted') queued.forEach(send)
}
