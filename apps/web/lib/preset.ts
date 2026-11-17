import type { Courier, Market } from './catalog'
import type { MappingStoreV2 } from './mapping-store'

// 스텁. 판정과 버튼 글자는 TASK-1 이 채운다
export function needsPresetOffer(_store: MappingStoreV2 | null, _market: Market, _courier: Courier): boolean { return false }
export function presetButtonLabel(_market: Market, _courier: Courier): string { return '' }
export const OFFER_DAY_KEY = 'oecc.offer_day.v1'
export function recordOffer(_now: Date, _storage?: Storage): void {}
export function isOfferDay(_now: Date, _storage?: Storage): boolean { return false }
