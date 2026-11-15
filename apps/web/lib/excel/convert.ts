// 스텁 — 뒤 구현 task 가 채운다
import type { Direction } from '../catalog'
import type { SheetData } from './read'

export type MappingPair = { target: string; source: string | null }   // target 은 견본 머리글, source 는 원본 머리글(null 이면 빈 칸)
export type ColumnMapping = { sourceHeaders: string[]; targetHeaders: string[]; pairs: MappingPair[] }

export function suggestMapping(sourceHeaders: string[], targetHeaders: string[]): ColumnMapping {
  return { sourceHeaders, targetHeaders, pairs: [] }
}

export function findMissingColumns(_mapping: ColumnMapping, _sourceHeaders: string[]): string[] {
  return []
}

export function convertRows(_sheet: SheetData, _mapping: ColumnMapping): string[][] {      // 첫 행은 targetHeaders, 이후 원본 행 순서 그대로
  return []
}

export async function convertInChunks(_sheet: SheetData, _mapping: ColumnMapping,
  _onProgress: (done: number, total: number) => void, _chunkSize?: number /* 기본 500 */): Promise<string[][]> {
  return []
}

export function writeWorkbook(_aoa: string[][]): Uint8Array {                              // .xlsx, 모든 셀 t:'s' 서식 '@'
  return new Uint8Array(0)
}

export function resultFileName(_direction: Direction, _now: Date): string {                 // 예: 택배사업로드_20261116.xlsx, 마켓발송_20261116.xlsx
  return ''
}
