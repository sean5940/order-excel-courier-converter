// 저장한 열 맞춤 화면의 순수 상태. node 에서 시험하려고 React·window 를 import 하지 않는다
import { pairLabel, type Direction } from '../../lib/catalog'
import { marketVisibleTargets, type ColumnMapping, type MappingPair } from '../../lib/excel/convert'
import { listPairs, type deletePairMapping, type loadStore, type SavedPair, type updatePairMapping } from '../../lib/mapping-store'
import { COMMON_COPY } from '../convert/copy'
import { columnLetter } from '../convert/state'
import { directionLabel } from './copy'

export type RowKey = { pairId: string; direction: Direction }

// 펼친 줄은 화면에 하나뿐이다. failed 는 저장 공간이 막혀 쓰지 못한 뒤라는 뜻이다.
// 고치기의 sources 는 저장된 매핑의 pairs 와 같은 순서로 고른 원본 열이다
export type OpenRow =
  | { kind: 'delete'; key: RowKey; failed: boolean }
  | { kind: 'edit'; key: RowKey; sources: (string | null)[]; failed: boolean }

export type MappingsState =
  | { view: 'loading' }
  | { view: 'error' }
  | { view: 'ready'; pairs: SavedPair[]; open: OpenRow | null }

export type MappingsAction =
  | { type: 'loaded'; result: ReturnType<typeof loadStore> }
  | { type: 'delete_opened'; key: RowKey }
  | { type: 'delete_closed' }
  | { type: 'delete_done'; result: ReturnType<typeof deletePairMapping> }
  | { type: 'edit_opened'; key: RowKey }
  | { type: 'edit_changed'; index: number; source: string | null }
  | { type: 'edit_closed' }
  | { type: 'edit_saved'; result: ReturnType<typeof updatePairMapping> }

export const initialState: MappingsState = { view: 'loading' }

export function sameKey(a: RowKey, b: RowKey): boolean {
  return a.pairId === b.pairId && a.direction === b.direction
}

export function reducer(state: MappingsState, action: MappingsAction): MappingsState {
  if (action.type === 'loaded') {
    return action.result.ok ? { view: 'ready', pairs: listPairs(action.result.store), open: null } : { view: 'error' }
  }
  if (state.view !== 'ready') return state
  switch (action.type) {
    case 'delete_opened':
      return { ...state, open: { kind: 'delete', key: action.key, failed: false } }
    case 'delete_closed':
    case 'edit_closed':
      return { ...state, open: null }
    case 'delete_done':
    case 'edit_saved':
      if (action.result.ok) return { ...state, pairs: listPairs(action.result.store), open: null }
      // 다른 탭에서 먼저 지워진 줄이면 접는다. 화면이 저장본을 다시 읽는다
      if (action.result.reason === 'not_found') return { ...state, open: null }
      return state.open === null ? state : { ...state, open: { ...state.open, failed: true } }
    case 'edit_opened': {
      const stored = state.pairs.find((pair) => pair.id === action.key.pairId)?.mappings[action.key.direction]
      if (stored === undefined) return state
      return { ...state, open: { kind: 'edit', key: action.key, sources: stored.mapping.pairs.map((pair) => pair.source), failed: false } }
    }
    case 'edit_changed':
      if (state.open?.kind !== 'edit') return state
      return {
        ...state,
        open: { ...state.open, sources: state.open.sources.map((source, index) => (index === action.index ? action.source : source)) },
      }
  }
}

export function viewOf(state: MappingsState): 'loading' | 'error' | 'empty' | 'list' {
  if (state.view !== 'ready') return state.view
  return state.pairs.length === 0 ? 'empty' : 'list'
}

// 열 맞춤 파일 패널은 목록을 읽은 뒤(빈 목록 포함)에만 보인다. 저장 공간이 막혔으면 숨긴다
export function showsTransfer(state: MappingsState): boolean {
  return state.view === 'ready'
}

// 화면에 보일 열. 송장을 마켓 양식으로 방향은 변환 화면 02 처럼 주문번호·송장 열만 보인다
export function visibleIndexes(direction: Direction, mapping: ColumnMapping): number[] {
  const visible = direction === 'to_market' ? new Set(marketVisibleTargets(mapping.targetHeaders)) : null
  return mapping.pairs.flatMap((pair, index) => (visible === null || visible.has(pair.target) ? [index] : []))
}

export type MappingListRow = {
  key: RowKey
  rowId: string
  pairName: string
  directionLabel: string
  columnCount: number
  mapping: ColumnMapping
}

// 짝은 받은 순서(마지막으로 쓴 순서) 그대로, 한 짝 안에서는 늦게 저장한 방향이 먼저다
export function listRows(pairs: SavedPair[]): MappingListRow[] {
  return pairs.flatMap((pair) => {
    const directions = (['to_courier', 'to_market'] as const).flatMap((direction) => {
      const stored = pair.mappings[direction]
      return stored === undefined ? [] : [{ direction, stored }]
    })
    directions.sort((a, b) => (a.stored.savedAt < b.stored.savedAt ? 1 : a.stored.savedAt > b.stored.savedAt ? -1 : 0))
    return directions.map(({ direction, stored }) => ({
      key: { pairId: pair.id, direction },
      rowId: `${pair.id}/${direction}`,
      pairName: pairLabel(pair.market, pair.courier),
      directionLabel: directionLabel(direction),
      columnCount: visibleIndexes(direction, stored.mapping).length,
      mapping: stored.mapping,
    }))
  })
}

export type EditRow = { index: number; target: string; source: string | null; options: { value: string; label: string }[] }

// 고치기 패널의 행. 선택지는 비워 두기와 그 매핑에 저장된 원본 머리글(열 문자 + 공백 + 머리글)이다
export function editRows(mapping: ColumnMapping, direction: Direction, sources: (string | null)[]): EditRow[] {
  const options = [
    { value: '', label: COMMON_COPY.blankOption },
    ...mapping.sourceHeaders.map((header, column) => ({ value: header, label: `${columnLetter(column)} ${header}` })),
  ]
  return visibleIndexes(direction, mapping).map((index) => ({
    index,
    target: mapping.pairs[index].target,
    source: sources[index],
    options,
  }))
}

// 저장할 pairs. 보이지 않는 열도 포함해 target 은 그대로 두고 source 만 고른 값으로 바꾼다
export function editedPairs(mapping: ColumnMapping, sources: (string | null)[]): MappingPair[] {
  return mapping.pairs.map((pair, index) => ({ target: pair.target, source: sources[index] }))
}
