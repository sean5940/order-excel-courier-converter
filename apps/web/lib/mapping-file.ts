import { track } from './analytics'
import type { Courier, Direction, Market } from './catalog'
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
export function parseMappingFile(_bytes: ArrayBuffer): ParseMappingFileResult { return { ok: false, reason: 'invalid' } }
export async function readMappingFile(_file: File): Promise<ParseMappingFileResult> { return { ok: false, reason: 'invalid' } }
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
