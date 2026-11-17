import type { Courier, Direction, Market } from './catalog'
import type { ColumnMapping } from './excel/convert'
import type { MappingStoreV2 } from './mapping-store'

export const MAPPING_FILE_FORMAT = 'oecc-column-mappings'
export const MAPPING_FILE_VERSION = 1
export const MAPPING_FILE_MAX_BYTES = 1_048_576
export type MappingFilePair = { market: Market; courier: Courier; mappings: Partial<Record<Direction, ColumnMapping>> }
export type MappingFileV1 = { format: typeof MAPPING_FILE_FORMAT; version: 1; pairs: MappingFilePair[] }
export function buildMappingFile(_store: MappingStoreV2): MappingFileV1 { return { format: MAPPING_FILE_FORMAT, version: 1, pairs: [] } }
export function serializeMappingFile(_file: MappingFileV1): Uint8Array { return new Uint8Array() }
export function mappingFileName(_now: Date): string { return '' }
export type ParseMappingFileResult = { ok: true; file: MappingFileV1 } | { ok: false; reason: 'invalid' }
export function parseMappingFile(_bytes: ArrayBuffer): ParseMappingFileResult { return { ok: false, reason: 'invalid' } }
export async function readMappingFile(_file: File): Promise<ParseMappingFileResult> { return { ok: false, reason: 'invalid' } }
export type ExportResult = { ok: true; pairCount: number } | { ok: false; reason: 'storage_unavailable' | 'empty' }
export function exportAllMappings(_now: Date, _storage?: Storage): ExportResult { return { ok: false, reason: 'empty' } }
