import { COURIERS, MARKETS, type Courier, type Direction, type Market } from './catalog'
import { findMissingColumns, seoulDateString, type ColumnMapping, type MappingPair } from './excel/convert'
import type { MappingFileV1 } from './mapping-file'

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

// 저장본 v2: 마켓·택배사 짝마다 방향별 열 맞춤을 한 키에 담는다
export const MAPPING_STORE_KEY = 'oecc.mappings.v2'
export type StoredMapping = { mapping: ColumnMapping; savedAt: string }
export type SavedPair = { id: string; market: Market; courier: Courier; lastUsedAt: string;
  mappings: Partial<Record<Direction, StoredMapping>> }
export type MappingStoreV2 = { version: 2; pairs: SavedPair[] }
export type StoreFailure = { ok: false; reason: 'storage_unavailable' }

export function pairId(market: Market, courier: Courier): string {
  return `${market}:${courier}`
}

const DIRECTIONS: Direction[] = ['to_courier', 'to_market']

function isColumnMapping(value: unknown): value is ColumnMapping {
  if (typeof value !== 'object' || value === null) return false
  const mapping = value as Partial<ColumnMapping>
  return isStringArray(mapping.sourceHeaders) && isStringArray(mapping.targetHeaders) && Array.isArray(mapping.pairs)
    && mapping.pairs.every((pair) => typeof pair?.target === 'string' && (pair.source === null || typeof pair.source === 'string'))
}

function isStoredMapping(value: unknown): value is StoredMapping {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Partial<StoredMapping>
  return typeof entry.savedAt === 'string' && isColumnMapping(entry.mapping)
}

function isSavedPair(value: unknown): value is SavedPair {
  if (typeof value !== 'object' || value === null) return false
  const pair = value as Partial<SavedPair>
  if (!(MARKETS as readonly unknown[]).includes(pair.market) || !(COURIERS as readonly unknown[]).includes(pair.courier)) return false
  if (pair.id !== pairId(pair.market as Market, pair.courier as Courier) || typeof pair.lastUsedAt !== 'string') return false
  const mappings = pair.mappings
  if (typeof mappings !== 'object' || mappings === null) return false
  return DIRECTIONS.every((direction) => mappings[direction] === undefined || isStoredMapping(mappings[direction]))
}

function isStoreShape(value: unknown): value is MappingStoreV2 {
  if (typeof value !== 'object' || value === null) return false
  const store = value as Partial<MappingStoreV2>
  return store.version === 2 && Array.isArray(store.pairs) && store.pairs.every(isSavedPair)
}

function emptyStore(): MappingStoreV2 {
  return { version: 2, pairs: [] }
}

function parseStore(text: string): MappingStoreV2 {   // 깨진 JSON·어긋난 모양은 빈 저장본
  try {
    const parsed: unknown = JSON.parse(text)
    return isStoreShape(parsed) ? parsed : emptyStore()
  } catch {
    return emptyStore()
  }
}

// v1 두 키를 짝 기준으로 합친다. 같은 마켓·택배사면 두 방향이 한 짝이 된다. v1 은 지우지 않는다
function migrateV1(storage: Storage): MappingStoreV2 | null {
  const pairs = new Map<string, SavedPair>()
  for (const saved of DIRECTIONS.map((direction) => loadMapping(direction, storage))) {
    if (saved === null) continue
    const id = pairId(saved.market, saved.courier)
    const pair = pairs.get(id) ?? { id, market: saved.market, courier: saved.courier, lastUsedAt: saved.savedAt, mappings: {} }
    pair.mappings[saved.direction] = { mapping: saved.mapping, savedAt: saved.savedAt }
    if (saved.savedAt > pair.lastUsedAt) pair.lastUsedAt = saved.savedAt
    pairs.set(id, pair)
  }
  return pairs.size === 0 ? null : { version: 2, pairs: [...pairs.values()] }
}

export function loadStore(storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure {
  const target = storage ?? defaultStorage()
  if (!target) return { ok: false, reason: 'storage_unavailable' }
  try {
    const text = target.getItem(MAPPING_STORE_KEY)
    if (text !== null) return { ok: true, store: parseStore(text) }
    const migrated = migrateV1(target)
    if (migrated === null) return { ok: true, store: emptyStore() }
    // v2 쓰기가 막혀도 옮긴 저장본은 돌려준다. 다음 읽기에서 다시 옮긴다
    try {
      target.setItem(MAPPING_STORE_KEY, JSON.stringify(migrated))
    } catch {
      // 위 설명대로 무시한다
    }
    return { ok: true, store: migrated }
  } catch {
    return { ok: false, reason: 'storage_unavailable' }
  }
}

export function listPairs(store: MappingStoreV2): SavedPair[] {   // 매핑이 하나 이상인 짝을 최근에 쓴 순서로
  return store.pairs
    .filter((pair) => DIRECTIONS.some((direction) => pair.mappings[direction] !== undefined))
    .sort((a, b) => (a.lastUsedAt < b.lastUsedAt ? 1 : a.lastUsedAt > b.lastUsedAt ? -1 : 0))
}

export function getStoredMapping(store: MappingStoreV2, id: string, direction: Direction): StoredMapping | null {
  return store.pairs.find((pair) => pair.id === id)?.mappings[direction] ?? null
}

function writeStore(store: MappingStoreV2, storage?: Storage): boolean {
  try {
    const target = storage ?? defaultStorage()
    if (!target) return false
    target.setItem(MAPPING_STORE_KEY, JSON.stringify(store))
    return true
  } catch {
    return false
  }
}

export function savePairMapping(market: Market, courier: Courier, direction: Direction, mapping: ColumnMapping,
  now: Date, storage?: Storage): { ok: true; store: MappingStoreV2; pairAdded: boolean } | StoreFailure {
  const loaded = loadStore(storage)
  if (!loaded.ok) return loaded
  const id = pairId(market, courier)
  const existing = loaded.store.pairs.find((pair) => pair.id === id)
  const pairAdded = listPairs(loaded.store).length >= 1 && existing === undefined   // 첫 짝은 새 짝 안내 대상이 아니다
  const stamp = now.toISOString()
  const next: SavedPair = {
    id, market, courier, lastUsedAt: stamp,
    mappings: { ...existing?.mappings, [direction]: { mapping, savedAt: stamp } },
  }
  const store: MappingStoreV2 = {
    version: 2,
    pairs: existing ? loaded.store.pairs.map((pair) => (pair.id === id ? next : pair)) : [...loaded.store.pairs, next],
  }
  if (!writeStore(store, storage)) return { ok: false, reason: 'storage_unavailable' }
  return { ok: true, store, pairAdded }
}

export function updatePairMapping(id: string, direction: Direction, pairs: MappingPair[],
  storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure | { ok: false; reason: 'not_found' } {
  const loaded = loadStore(storage)
  if (!loaded.ok) return loaded
  const stored = getStoredMapping(loaded.store, id, direction)
  if (stored === null) return { ok: false, reason: 'not_found' }
  // 저장된 원본 열 밖의 source 는 그 줄만 비운다. 열 짝만 바꾸고 저장 시각은 그대로 둬 목록 순서가 안 바뀐다
  const fixed = pairs.map((pair): MappingPair =>
    (pair.source !== null && !stored.mapping.sourceHeaders.includes(pair.source) ? { ...pair, source: null } : pair))
  const updated: StoredMapping = { mapping: { ...stored.mapping, pairs: fixed }, savedAt: stored.savedAt }
  const store: MappingStoreV2 = {
    version: 2,
    pairs: loaded.store.pairs.map((pair) => (pair.id === id ? { ...pair, mappings: { ...pair.mappings, [direction]: updated } } : pair)),
  }
  if (!writeStore(store, storage)) return { ok: false, reason: 'storage_unavailable' }
  return { ok: true, store }
}

export function deletePairMapping(id: string, direction: Direction,
  storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure {
  const loaded = loadStore(storage)
  if (!loaded.ok) return loaded
  // 마지막 짝을 지워도 v2 를 써서, 다음 읽기가 v1 을 다시 옮기지 않게 한다
  const pairs = loaded.store.pairs.flatMap((pair): SavedPair[] => {
    if (pair.id !== id) return [pair]
    const rest = { ...pair.mappings }
    delete rest[direction]
    return Object.keys(rest).length === 0 ? [] : [{ ...pair, mappings: rest }]
  })
  const store: MappingStoreV2 = { version: 2, pairs }
  if (!writeStore(store, storage)) return { ok: false, reason: 'storage_unavailable' }
  return { ok: true, store }
}

export type StoredMatch =
  | { kind: 'none' }
  | { kind: 'applied'; mapping: ColumnMapping }
  | { kind: 'missing'; columns: string[] }

export function matchStored(stored: StoredMapping | null, sourceHeaders: string[]): StoredMatch {
  if (stored === null) return { kind: 'none' }
  const columns = findMissingColumns(stored.mapping, sourceHeaders)
  if (columns.length > 0) return { kind: 'missing', columns }
  return { kind: 'applied', mapping: { ...stored.mapping, sourceHeaders } }
}

export const LOCKED_DAY_KEY = 'oecc.locked_day.v1'

export function recordLocked(now: Date, storage?: Storage): void {   // 암호 파일을 올린 날(Asia/Seoul 날짜)만 적는다
  try {
    (storage ?? defaultStorage())?.setItem(LOCKED_DAY_KEY, seoulDateString(now))
  } catch {
    // 저장이 막혀도 변환은 계속된다
  }
}

export function isLockedDay(now: Date, storage?: Storage): boolean {
  try {
    return (storage ?? defaultStorage())?.getItem(LOCKED_DAY_KEY) === seoulDateString(now)
  } catch {
    return false
  }
}

export function savedPairCount(store: MappingStoreV2): number {
  return listPairs(store).length
}
export type ImportSummary = { pairCount: number; added: number; replaced: number }

// 파일 객체를 그대로 넣지 않고 열 맞춤 세 칸을 새 객체로 옮겨 담는다
function copyMapping(mapping: ColumnMapping): ColumnMapping {
  return {
    sourceHeaders: [...mapping.sourceHeaders],
    targetHeaders: [...mapping.targetHeaders],
    pairs: mapping.pairs.map(({ target, source }) => ({ target, source })),
  }
}

export function importPairs(file: MappingFileV1, now: Date,
  storage?: Storage): { ok: true; store: MappingStoreV2; summary: ImportSummary } | StoreFailure {
  const loaded = loadStore(storage)
  if (!loaded.ok) return loaded
  const stamp = now.toISOString()
  const pairs = [...loaded.store.pairs]
  let added = 0
  let replaced = 0
  for (const incoming of file.pairs) {
    const id = pairId(incoming.market, incoming.courier)
    const imported: SavedPair['mappings'] = {}
    for (const direction of DIRECTIONS) {
      const mapping = incoming.mappings[direction]
      if (mapping !== undefined) imported[direction] = { mapping: copyMapping(mapping), savedAt: stamp }
    }
    const index = pairs.findIndex((pair) => pair.id === id)
    const existing = index === -1 ? undefined : pairs[index]
    if (existing !== undefined && DIRECTIONS.some((direction) => existing.mappings[direction] !== undefined)) {
      // 같은 짝은 파일에 든 방향만 바꾸고 마지막 사용 시각을 둬 목록의 원래 자리를 지킨다
      pairs[index] = { ...existing, mappings: { ...existing.mappings, ...imported } }
      replaced += 1
      continue
    }
    const next: SavedPair = { id, market: incoming.market, courier: incoming.courier, lastUsedAt: stamp, mappings: imported }
    // 방향이 하나도 없는 빈 짝은 화면에 안 보이던 짝이라 새 짝으로 센다
    if (index === -1) pairs.push(next)
    else pairs[index] = next
    added += 1
  }
  const store: MappingStoreV2 = { version: 2, pairs }
  if (!writeStore(store, storage)) return { ok: false, reason: 'storage_unavailable' }
  return { ok: true, store, summary: { pairCount: added + replaced, added, replaced } }
}
export const IMPORT_DAY_KEY = 'oecc.import_day.v1'
export function recordImport(now: Date, storage?: Storage): void {   // 열 맞춤 파일을 들여온 날(Asia/Seoul 날짜)만 적는다
  try {
    (storage ?? defaultStorage())?.setItem(IMPORT_DAY_KEY, seoulDateString(now))
  } catch {
    // 저장이 막혀도 들여오기 결과는 화면에 나온다
  }
}

export function isImportDay(now: Date, storage?: Storage): boolean {
  try {
    return (storage ?? defaultStorage())?.getItem(IMPORT_DAY_KEY) === seoulDateString(now)
  } catch {
    return false
  }
}
