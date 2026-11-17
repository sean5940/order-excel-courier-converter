// 저장한 열 맞춤 화면의 순수 상태. node 에서 시험하려고 React·window 를 import 하지 않는다
import { pairLabel, type Direction } from '../../lib/catalog'
import { marketVisibleTargets, type ColumnMapping } from '../../lib/excel/convert'
import { listPairs, type loadStore, type SavedPair } from '../../lib/mapping-store'
import { directionLabel } from './copy'

export type RowKey = { pairId: string; direction: Direction }

export type MappingsState =
  | { view: 'loading' }
  | { view: 'error' }
  | { view: 'ready'; pairs: SavedPair[]; open: null }

export type MappingsAction = { type: 'loaded'; result: ReturnType<typeof loadStore> }

export const initialState: MappingsState = { view: 'loading' }

export function reducer(state: MappingsState, action: MappingsAction): MappingsState {
  switch (action.type) {
    case 'loaded':
      return action.result.ok ? { view: 'ready', pairs: listPairs(action.result.store), open: null } : { view: 'error' }
  }
}

export function viewOf(state: MappingsState): 'loading' | 'error' | 'empty' | 'list' {
  if (state.view !== 'ready') return state.view
  return state.pairs.length === 0 ? 'empty' : 'list'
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
    }))
  })
}
