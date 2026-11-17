import { track } from './analytics'
import { COURIERS, MARKETS, type Courier, type Direction, type Market } from './catalog'
import { downloadBytes } from './download'
import { seoulDateString, type ColumnMapping } from './excel/convert'
import { listPairs, loadStore, type MappingStoreV2 } from './mapping-store'

export const MAPPING_FILE_FORMAT = 'oecc-column-mappings'
export const MAPPING_FILE_VERSION = 1
export const MAPPING_FILE_MAX_BYTES = 1_048_576
export type MappingFilePair = { market: Market; courier: Courier; mappings: Partial<Record<Direction, ColumnMapping>> }
export type MappingFileV1 = { format: typeof MAPPING_FILE_FORMAT; version: 1; pairs: MappingFilePair[] }

const DIRECTIONS: Direction[] = ['to_courier', 'to_market']

// 저장본 객체를 펼쳐 넣지 않고 파일에 허용한 칸만 이름으로 골라 옮긴다. 저장본에 칸이 늘어도 파일로 새지 않는다
function pickMapping(mapping: ColumnMapping): ColumnMapping {
  return {
    sourceHeaders: [...mapping.sourceHeaders],
    targetHeaders: [...mapping.targetHeaders],
    pairs: mapping.pairs.map(({ target, source }) => ({ target, source })),
  }
}

export function buildMappingFile(store: MappingStoreV2): MappingFileV1 {
  return {
    format: MAPPING_FILE_FORMAT,
    version: MAPPING_FILE_VERSION,
    pairs: listPairs(store).map((pair): MappingFilePair => {
      const mappings: MappingFilePair['mappings'] = {}
      for (const direction of DIRECTIONS) {
        const stored = pair.mappings[direction]
        if (stored !== undefined) mappings[direction] = pickMapping(stored.mapping)
      }
      return { market: pair.market, courier: pair.courier, mappings }
    }),
  }
}

export function serializeMappingFile(file: MappingFileV1): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(file, null, 2))
}

export function mappingFileName(now: Date): string {
  return '열맞춤_' + seoulDateString(now).replace(/-/g, '') + '.json'
}

export type ParseMappingFileResult = { ok: true; file: MappingFileV1 } | { ok: false; reason: 'invalid' }

const MAX_PAIRS = MARKETS.length * COURIERS.length
const MAX_HEADERS = 1000
const MAX_HEADER_LENGTH = 256

function invalid(): ParseMappingFileResult {
  return { ok: false, reason: 'invalid' }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// 칸 이름을 정확히 맞춘다. __proto__ 처럼 모르는 칸이나 셀 값을 담을 수 있는 칸이 끼면 걸린다. expected 는 정렬해 넘긴다
function hasExactKeys(value: Record<string, unknown>, expected: string[]): boolean {
  const actual = Object.keys(value).sort()
  return actual.length === expected.length && expected.every((key, index) => actual[index] === key)
}

function readHeaders(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_HEADERS) return null
  const headers: string[] = []
  for (const item of value as unknown[]) {
    if (typeof item !== 'string' || item.length > MAX_HEADER_LENGTH) return null
    headers.push(item)
  }
  return headers
}

function readColumnMapping(value: unknown): ColumnMapping | null {
  if (!isRecord(value) || !hasExactKeys(value, ['pairs', 'sourceHeaders', 'targetHeaders'])) return null
  const sourceHeaders = readHeaders(value.sourceHeaders)
  const targetHeaders = readHeaders(value.targetHeaders)
  if (sourceHeaders === null || targetHeaders === null) return null
  if (!Array.isArray(value.pairs) || value.pairs.length !== targetHeaders.length) return null
  const pairs: ColumnMapping['pairs'] = []
  for (const [index, item] of (value.pairs as unknown[]).entries()) {
    if (!isRecord(item) || !hasExactKeys(item, ['source', 'target'])) return null
    const { source, target } = item
    if (target !== targetHeaders[index]) return null
    if (source !== null && (typeof source !== 'string' || !sourceHeaders.includes(source))) return null
    pairs.push({ target: targetHeaders[index], source })
  }
  return { sourceHeaders, targetHeaders, pairs }
}

function readFilePair(value: unknown): MappingFilePair | null {
  if (!isRecord(value) || !hasExactKeys(value, ['courier', 'mappings', 'market'])) return null
  const { market, courier, mappings } = value
  if (!(MARKETS as readonly unknown[]).includes(market) || !(COURIERS as readonly unknown[]).includes(courier)) return null
  if (!isRecord(mappings)) return null
  const directions = Object.keys(mappings)
  if (directions.length === 0 || !directions.every((key) => (DIRECTIONS as string[]).includes(key))) return null
  const read: MappingFilePair['mappings'] = {}
  for (const direction of DIRECTIONS) {
    if (!(direction in mappings)) continue
    const mapping = readColumnMapping(mappings[direction])
    if (mapping === null) return null
    read[direction] = mapping
  }
  return { market: market as Market, courier: courier as Courier, mappings: read }
}

function readMappingFileValue(value: unknown): MappingFileV1 | null {
  if (!isRecord(value) || !hasExactKeys(value, ['format', 'pairs', 'version'])) return null
  if (value.format !== MAPPING_FILE_FORMAT || value.version !== MAPPING_FILE_VERSION) return null
  if (!Array.isArray(value.pairs) || value.pairs.length < 1 || value.pairs.length > MAX_PAIRS) return null
  const pairs: MappingFilePair[] = []
  const seen = new Set<string>()
  for (const item of value.pairs as unknown[]) {
    const pair = readFilePair(item)
    if (pair === null) return null
    const id = `${pair.market}:${pair.courier}`
    if (seen.has(id)) return null
    seen.add(id)
    pairs.push(pair)
  }
  return { format: MAPPING_FILE_FORMAT, version: MAPPING_FILE_VERSION, pairs }
}

// 어느 단계에서 던져도 invalid 로 돌려 호출부가 예외를 따로 다루지 않게 한다
export function parseMappingFile(bytes: ArrayBuffer): ParseMappingFileResult {
  try {
    if (bytes.byteLength === 0 || bytes.byteLength > MAPPING_FILE_MAX_BYTES) return invalid()
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    const file = readMappingFileValue(JSON.parse(text))
    return file === null ? invalid() : { ok: true, file }
  } catch {
    return invalid()
  }
}

export async function readMappingFile(file: File): Promise<ParseMappingFileResult> {
  if (file.size === 0 || file.size > MAPPING_FILE_MAX_BYTES) return invalid()
  try {
    return parseMappingFile(await file.arrayBuffer())
  } catch {
    return invalid()
  }
}
export type ExportResult = { ok: true; pairCount: number } | { ok: false; reason: 'storage_unavailable' | 'empty' }

export function exportAllMappings(now: Date, storage?: Storage): ExportResult {
  // 누른 순간 저장본을 다시 읽는다. 다른 탭에서 바뀌었을 수 있다
  const loaded = loadStore(storage)
  if (!loaded.ok) return loaded
  const file = buildMappingFile(loaded.store)
  const pairCount = file.pairs.length
  if (pairCount === 0) return { ok: false, reason: 'empty' }
  downloadBytes(serializeMappingFile(file), mappingFileName(now))
  track({ name: 'mapping_export', params: { pair_count: pairCount } })
  return { ok: true, pairCount }
}
