// 스텁 — 뒤 구현 task 가 채운다
import type { Courier, Direction, Market } from './catalog'
import type { ColumnMapping } from './excel/convert'

export type SavedMapping = { version: 1; direction: Direction; market: Market; courier: Courier;
  mapping: ColumnMapping; savedAt: string }

export function mappingStorageKey(direction: Direction): string {                         // 'oecc.mapping.v1.' + direction
  return 'oecc.mapping.v1.' + direction
}

export function loadMapping(_direction: Direction, _storage?: Storage): SavedMapping | null {  // 깨진 JSON·다른 version 은 null
  return null
}

export function saveMapping(_entry: SavedMapping, _storage?: Storage): void {               // 그 방향의 이전 값을 덮어쓴다
  // 아직 저장하지 않는다
}

export type SavedMatch =
  | { kind: 'none' }
  | { kind: 'applied'; mapping: ColumnMapping }
  | { kind: 'missing'; columns: string[] }

export function matchSaved(_saved: SavedMapping | null, _market: Market, _courier: Courier,
  _sourceHeaders: string[]): SavedMatch {
  return { kind: 'none' }
}

export const FIRST_CONVERT_KEY = 'oecc.first_convert.v1'

export function recordConvert(_now: Date, _storage?: Storage): { isRepeatWithin7Days: boolean } {
  // 첫 변환 날(Asia/Seoul 날짜)을 한 번 적고, now 가 그 다음 날부터 7일 안이면 true
  return { isRepeatWithin7Days: false }
}
