import type { Courier, Direction, Market } from './catalog'
import { findMissingColumns, seoulDateString, type ColumnMapping, type MappingPair } from './excel/convert'

export type SavedMapping = { version: 1; direction: Direction; market: Market; courier: Courier;
  mapping: ColumnMapping; savedAt: string }

export function mappingStorageKey(direction: Direction): string {                         // 'oecc.mapping.v1.' + direction
  return 'oecc.mapping.v1.' + direction
}

// localStorage 가 막힌 브라우저에서는 접근만 해도 던진다
function defaultStorage(): Storage | undefined {
  try {
    return typeof window !== 'undefined' ? window.localStorage : undefined
  } catch {
    return undefined
  }
}

function isStringArray(value: unknown): boolean {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isSavedShape(value: unknown, direction: Direction): value is SavedMapping {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<SavedMapping>
  if (entry.version !== 1 || entry.direction !== direction) return false
  if (typeof entry.market !== 'string' || typeof entry.courier !== 'string' || typeof entry.savedAt !== 'string') return false
  const mapping = entry.mapping
  if (typeof mapping !== 'object' || mapping === null) return false
  return isStringArray(mapping.sourceHeaders) && isStringArray(mapping.targetHeaders) && Array.isArray(mapping.pairs)
    && mapping.pairs.every((pair) => typeof pair?.target === 'string' && (pair.source === null || typeof pair.source === 'string'))
}

export function loadMapping(direction: Direction, storage?: Storage): SavedMapping | null {  // 깨진 JSON·다른 version 은 null
  try {
    const text = (storage ?? defaultStorage())?.getItem(mappingStorageKey(direction))
    if (!text) return null
    const parsed: unknown = JSON.parse(text)
    return isSavedShape(parsed, direction) ? parsed : null
  } catch {
    return null
  }
}

export function saveMapping(entry: SavedMapping, storage?: Storage): void {               // 그 방향의 이전 값을 덮어쓴다
  try {
    (storage ?? defaultStorage())?.setItem(mappingStorageKey(entry.direction), JSON.stringify(entry))
  } catch {
    // 저장이 막혀도 변환은 계속된다
  }
}

export type SavedMatch =
  | { kind: 'none' }
  | { kind: 'applied'; mapping: ColumnMapping }
  | { kind: 'missing'; columns: string[] }

export function matchSaved(saved: SavedMapping | null, market: Market, courier: Courier,
  sourceHeaders: string[]): SavedMatch {
  if (saved === null || saved.market !== market || saved.courier !== courier) return { kind: 'none' }
  const columns = findMissingColumns(saved.mapping, sourceHeaders)
  if (columns.length > 0) return { kind: 'missing', columns }
  return { kind: 'applied', mapping: { ...saved.mapping, sourceHeaders } }
}

export const FIRST_CONVERT_KEY = 'oecc.first_convert.v1'

const DAY_MS = 24 * 60 * 60 * 1000

// YYYY-MM-DD 가 아니거나 없는 날짜면 NaN
function dayNumber(date: string | null | undefined): number {
  const match = date ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / DAY_MS : NaN
}

export function recordConvert(now: Date, storage?: Storage): { isRepeatWithin7Days: boolean } {
  // 첫 변환 날(Asia/Seoul 날짜)을 한 번 적고, now 가 그 다음 날부터 7일 안이면 true
  const today = seoulDateString(now)
  const store = storage ?? defaultStorage()
  try {
    const firstDay = dayNumber(store?.getItem(FIRST_CONVERT_KEY))
    if (Number.isNaN(firstDay)) {
      store?.setItem(FIRST_CONVERT_KEY, today)
      return { isRepeatWithin7Days: false }
    }
    const elapsed = dayNumber(today) - firstDay
    return { isRepeatWithin7Days: elapsed >= 1 && elapsed <= 7 }
  } catch {
    return { isRepeatWithin7Days: false }
  }
}

// 아래는 저장본 v2 스텁이다. 옮기기·저장·고치기·지우기 본문은 TASK-1 이 채운다.
export const MAPPING_STORE_KEY = 'oecc.mappings.v2'
export type StoredMapping = { mapping: ColumnMapping; savedAt: string }
export type SavedPair = { id: string; market: Market; courier: Courier; lastUsedAt: string;
  mappings: Partial<Record<Direction, StoredMapping>> }
export type MappingStoreV2 = { version: 2; pairs: SavedPair[] }
export type StoreFailure = { ok: false; reason: 'storage_unavailable' }

export function pairId(_market: Market, _courier: Courier): string {
  return ''
}

export function loadStore(_storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure {
  return { ok: true, store: { version: 2, pairs: [] } }
}

export function listPairs(_store: MappingStoreV2): SavedPair[] {
  return []
}

export function getStoredMapping(_store: MappingStoreV2, _id: string, _direction: Direction): StoredMapping | null {
  return null
}

export function savePairMapping(_market: Market, _courier: Courier, _direction: Direction, _mapping: ColumnMapping,
  _now: Date, _storage?: Storage): { ok: true; store: MappingStoreV2; pairAdded: boolean } | StoreFailure {
  return { ok: false, reason: 'storage_unavailable' }
}

export function updatePairMapping(_id: string, _direction: Direction, _pairs: MappingPair[],
  _storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure | { ok: false; reason: 'not_found' } {
  return { ok: false, reason: 'storage_unavailable' }
}

export function deletePairMapping(_id: string, _direction: Direction,
  _storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure {
  return { ok: false, reason: 'storage_unavailable' }
}

export type StoredMatch =
  | { kind: 'none' }
  | { kind: 'applied'; mapping: ColumnMapping }
  | { kind: 'missing'; columns: string[] }

export function matchStored(_stored: StoredMapping | null, _sourceHeaders: string[]): StoredMatch {
  return { kind: 'none' }
}

export const LOCKED_DAY_KEY = 'oecc.locked_day.v1'

export function recordLocked(_now: Date, _storage?: Storage): void {}

export function isLockedDay(_now: Date, _storage?: Storage): boolean {
  return false
}
