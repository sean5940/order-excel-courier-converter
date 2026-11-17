import { describe, expect, it } from 'vitest'
import type { ColumnMapping } from '../../lib/excel/convert'
import {
  deletePairMapping,
  getStoredMapping,
  loadStore,
  MAPPING_STORE_KEY,
  mappingStorageKey,
  pairId,
  updatePairMapping,
  type MappingStoreV2,
  type SavedMapping,
  type SavedPair,
} from '../../lib/mapping-store'
import {
  editedPairs,
  editRows,
  initialState,
  listRows,
  reducer,
  showsTransfer,
  viewOf,
  type MappingsState,
  type OpenRow,
  type RowKey,
} from './state'

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  } as unknown as Storage
}

// 읽기는 되고 쓰기만 막힌 저장 공간
function readOnlyStorage(initial: Record<string, string>): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: () => {
      throw new Error('quota')
    },
  } as unknown as Storage
}

function throwingStorage(): Storage {
  return {
    getItem: () => {
      throw new Error('blocked')
    },
    setItem: () => {
      throw new Error('blocked')
    },
  } as unknown as Storage
}

const TO_COURIER: ColumnMapping = {
  sourceHeaders: ['주문번호', '수취인명', '수취인연락처', '수취인연락처2'],
  targetHeaders: ['고객주문번호', '받는분성명', '받는분전화번호'],
  pairs: [
    { target: '고객주문번호', source: '주문번호' },
    { target: '받는분성명', source: '수취인명' },
    { target: '받는분전화번호', source: '수취인연락처' },
  ],
}

const TO_MARKET: ColumnMapping = {
  sourceHeaders: ['고객주문번호', '운송장번호', '상품명'],
  targetHeaders: ['주문번호', '상품명', '송장번호', '배송방법'],
  pairs: [
    { target: '주문번호', source: '고객주문번호' },
    { target: '상품명', source: '상품명' },
    { target: '송장번호', source: '운송장번호' },
    { target: '배송방법', source: null },
  ],
}

function pairOf(over: Partial<SavedPair> = {}): SavedPair {
  const market = over.market ?? 'smartstore'
  const courier = over.courier ?? 'cj'
  return {
    id: pairId(market, courier),
    market,
    courier,
    lastUsedAt: '2026-11-10T00:00:00.000Z',
    mappings: { to_courier: { mapping: TO_COURIER, savedAt: '2026-11-10T00:00:00.000Z' } },
    ...over,
  }
}

function storeItem(...pairs: SavedPair[]): Record<string, string> {
  const store: MappingStoreV2 = { version: 2, pairs }
  return { [MAPPING_STORE_KEY]: JSON.stringify(store) }
}

function storageWith(...pairs: SavedPair[]): Storage {
  return fakeStorage(storeItem(...pairs))
}

function opened(storage: Storage): MappingsState {
  return reducer(initialState, { type: 'loaded', result: loadStore(storage) })
}

function rowsOf(state: MappingsState) {
  if (state.view !== 'ready') throw new Error('목록 상태가 아니다')
  return listRows(state.pairs)
}

describe('저장한 열 맞춤 목록', () => {
  it('이전 증분에서 저장한 열 맞춤 하나를 처음 열면 그 짝·그 방향 한 줄로 보인다', () => {
    const v1: SavedMapping = {
      version: 1,
      direction: 'to_courier',
      market: 'smartstore',
      courier: 'cj',
      mapping: TO_COURIER,
      savedAt: '2026-11-10T09:00:00.000Z',
    }
    const state = opened(fakeStorage({ [mappingStorageKey('to_courier')]: JSON.stringify(v1) }))

    expect(viewOf(state)).toBe('list')
    expect(rowsOf(state).map((row) => [row.pairName, row.directionLabel])).toEqual([['스마트스토어와 CJ대한통운', '주문을 택배 양식으로']])
  })

  it('두 방향을 저장한 짝은 두 줄이고 늦게 저장한 방향이 위에 온다', () => {
    const pair = pairOf({
      mappings: {
        to_courier: { mapping: TO_COURIER, savedAt: '2026-11-10T00:00:00.000Z' },
        to_market: { mapping: TO_MARKET, savedAt: '2026-11-12T00:00:00.000Z' },
      },
    })

    expect(rowsOf(opened(storageWith(pair))).map((row) => row.directionLabel)).toEqual(['송장을 마켓 양식으로', '주문을 택배 양식으로'])
  })

  it('짝이 둘이면 마지막으로 쓴 짝의 줄이 위에 온다', () => {
    const older = pairOf({ market: 'smartstore', courier: 'cj', lastUsedAt: '2026-11-01T00:00:00.000Z' })
    const newer = pairOf({ market: 'coupang', courier: 'hanjin', lastUsedAt: '2026-11-15T00:00:00.000Z' })

    expect(rowsOf(opened(storageWith(older, newer))).map((row) => row.pairName)).toEqual(['쿠팡과 한진', '스마트스토어와 CJ대한통운'])
  })

  it('송장을 마켓 양식으로 줄은 주문번호·송장 두 열만 세고 주문을 택배 양식으로 줄은 모든 대상 열을 센다', () => {
    const pair = pairOf({
      mappings: {
        to_courier: { mapping: TO_COURIER, savedAt: '2026-11-12T00:00:00.000Z' },
        to_market: { mapping: TO_MARKET, savedAt: '2026-11-10T00:00:00.000Z' },
      },
    })

    expect(rowsOf(opened(storageWith(pair))).map((row) => row.columnCount)).toEqual([3, 2])
  })

  it('저장한 열 맞춤이 하나도 없으면 빈 상태다', () => {
    expect(viewOf(opened(fakeStorage()))).toBe('empty')
  })

  it('저장 공간을 읽지 못하면 목록 없이 오류 상태다', () => {
    const state = opened(throwingStorage())

    expect(viewOf(state)).toBe('error')
    expect(state).toEqual({ view: 'error' })
  })
})

describe('열 맞춤 파일 패널 보임', () => {
  it('저장 공간을 읽지 못하면 열 맞춤 파일 패널이 숨는다', () => {
    expect(showsTransfer(opened(throwingStorage()))).toBe(false)
  })

  it('저장본을 읽기 전에는 열 맞춤 파일 패널이 숨는다', () => {
    expect(showsTransfer(initialState)).toBe(false)
  })

  it('저장한 열 맞춤이 하나도 없어도 열 맞춤 파일 패널이 보인다', () => {
    expect(showsTransfer(opened(fakeStorage()))).toBe(true)
  })
})

const SMARTSTORE_CJ = pairId('smartstore', 'cj')
const COURIER_ROW: RowKey = { pairId: SMARTSTORE_CJ, direction: 'to_courier' }
const MARKET_ROW: RowKey = { pairId: SMARTSTORE_CJ, direction: 'to_market' }

const BOTH_DIRECTIONS = pairOf({
  mappings: {
    to_courier: { mapping: TO_COURIER, savedAt: '2026-11-12T00:00:00.000Z' },
    to_market: { mapping: TO_MARKET, savedAt: '2026-11-10T00:00:00.000Z' },
  },
})

function deleted(state: MappingsState, key: RowKey, storage: Storage): MappingsState {
  const confirming = reducer(state, { type: 'delete_opened', key })
  return reducer(confirming, { type: 'delete_done', result: deletePairMapping(key.pairId, key.direction, storage) })
}

describe('줄 안 지우기', () => {
  it('지우기 확인을 열었다가 그대로 두기를 누르면 확인이 닫히고 목록은 그대로다', () => {
    const before = opened(storageWith(BOTH_DIRECTIONS))
    const confirming = reducer(before, { type: 'delete_opened', key: COURIER_ROW })

    expect(reducer(confirming, { type: 'delete_closed' })).toEqual(before)
  })

  it('두 방향을 저장한 짝에서 한 방향을 지우면 그 줄만 사라지고 다른 방향 줄은 남는다', () => {
    const storage = storageWith(BOTH_DIRECTIONS)

    expect(rowsOf(deleted(opened(storage), COURIER_ROW, storage)).map((row) => row.directionLabel)).toEqual(['송장을 마켓 양식으로'])
  })

  it('마지막 줄을 지우면 빈 상태가 된다', () => {
    const storage = storageWith(pairOf())

    expect(viewOf(deleted(opened(storage), COURIER_ROW, storage))).toBe('empty')
  })

  it('저장 공간 쓰기가 막혀 지우지 못하면 확인을 연 채 오류를 표시하고 목록은 그대로다', () => {
    const storage = readOnlyStorage(storeItem(BOTH_DIRECTIONS))
    const before = opened(storage)
    const after = deleted(before, COURIER_ROW, storage)

    expect(after).toEqual({ ...before, open: { kind: 'delete', key: COURIER_ROW, failed: true } })
  })

  it('한 줄의 확인을 연 채 다른 줄의 지우기를 누르면 앞 줄 확인이 닫히고 새 줄만 열린다', () => {
    const first = reducer(opened(storageWith(BOTH_DIRECTIONS)), { type: 'delete_opened', key: COURIER_ROW })
    const second = reducer(first, { type: 'delete_opened', key: MARKET_ROW })

    expect(second.view === 'ready' && second.open).toEqual({ kind: 'delete', key: MARKET_ROW, failed: false })
  })
})

function editing(storage: Storage, key: RowKey): MappingsState {
  return reducer(opened(storage), { type: 'edit_opened', key })
}

function openOf(state: MappingsState): OpenRow | null {
  if (state.view !== 'ready') throw new Error('목록 상태가 아니다')
  return state.open
}

function saved(state: MappingsState, mapping: ColumnMapping, storage: Storage): MappingsState {
  const open = openOf(state)
  if (open?.kind !== 'edit') throw new Error('고치기 패널이 열려 있지 않다')
  const result = updatePairMapping(open.key.pairId, open.key.direction, editedPairs(mapping, open.sources), storage)
  return reducer(state, { type: 'edit_saved', result })
}

function storedPairs(storage: Storage, key: RowKey) {
  const loaded = loadStore(storage)
  if (!loaded.ok) throw new Error('저장본을 읽지 못했다')
  return getStoredMapping(loaded.store, key.pairId, key.direction)?.mapping.pairs
}

describe('줄 안 고치기', () => {
  it('고치기를 열면 행마다 저장된 원본 열이 골라져 있다', () => {
    const state = editing(storageWith(BOTH_DIRECTIONS), MARKET_ROW)

    expect(openOf(state)).toEqual({ kind: 'edit', key: MARKET_ROW, sources: ['고객주문번호', '상품명', '운송장번호', null], failed: false })
  })

  it('한 행의 원본 열을 바꾸면 그 행만 바뀐다', () => {
    const state = reducer(editing(storageWith(BOTH_DIRECTIONS), COURIER_ROW), { type: 'edit_changed', index: 2, source: '수취인연락처2' })

    expect(openOf(state)).toMatchObject({ sources: ['주문번호', '수취인명', '수취인연락처2'] })
  })

  it('송장을 마켓 양식으로 고치기 패널에는 주문번호·송장 두 행만 보인다', () => {
    const open = openOf(editing(storageWith(BOTH_DIRECTIONS), MARKET_ROW))
    if (open?.kind !== 'edit') throw new Error('고치기 패널이 열려 있지 않다')

    expect(editRows(TO_MARKET, 'to_market', open.sources).map((row) => row.target)).toEqual(['주문번호', '송장번호'])
  })

  it('고친 매핑을 저장하면 다시 읽은 저장본에서 그 열의 원본 열이 바뀌어 있다', () => {
    const storage = storageWith(BOTH_DIRECTIONS)
    const changed = reducer(editing(storage, COURIER_ROW), { type: 'edit_changed', index: 2, source: '수취인연락처2' })
    saved(changed, TO_COURIER, storage)

    expect(storedPairs(storage, COURIER_ROW)?.[2]).toEqual({ target: '받는분전화번호', source: '수취인연락처2' })
  })

  it('고친 매핑을 저장하면 고치기 패널이 접힌다', () => {
    const storage = storageWith(BOTH_DIRECTIONS)
    const changed = reducer(editing(storage, COURIER_ROW), { type: 'edit_changed', index: 2, source: '수취인연락처2' })

    expect(openOf(saved(changed, TO_COURIER, storage))).toBeNull()
  })

  it('송장을 마켓 양식으로 매핑을 고쳐 저장해도 패널에 보이지 않던 열의 원본 열은 그대로 남는다', () => {
    const storage = storageWith(BOTH_DIRECTIONS)
    const changed = reducer(editing(storage, MARKET_ROW), { type: 'edit_changed', index: 2, source: '상품명' })
    saved(changed, TO_MARKET, storage)

    expect(storedPairs(storage, MARKET_ROW)).toEqual([
      { target: '주문번호', source: '고객주문번호' },
      { target: '상품명', source: '상품명' },
      { target: '송장번호', source: '상품명' },
      { target: '배송방법', source: null },
    ])
  })

  it('저장 공간 쓰기가 막혀 저장하지 못하면 패널을 연 채 오류를 표시하고 고른 원본 열은 그대로다', () => {
    const storage = readOnlyStorage(storeItem(BOTH_DIRECTIONS))
    const changed = reducer(editing(storage, COURIER_ROW), { type: 'edit_changed', index: 2, source: '수취인연락처2' })

    expect(openOf(saved(changed, TO_COURIER, storage))).toEqual({
      kind: 'edit',
      key: COURIER_ROW,
      sources: ['주문번호', '수취인명', '수취인연락처2'],
      failed: true,
    })
  })

  it('다른 탭에서 먼저 지운 줄을 저장하면 고치기 패널이 접힌다', () => {
    const storage = storageWith(BOTH_DIRECTIONS)
    const state = editing(storage, COURIER_ROW)
    deletePairMapping(COURIER_ROW.pairId, COURIER_ROW.direction, storage)

    expect(openOf(saved(state, TO_COURIER, storage))).toBeNull()
  })

  it('지우기 확인을 연 줄에서 고치기를 누르면 확인이 닫히고 고치기 패널이 열린다', () => {
    const confirming = reducer(opened(storageWith(BOTH_DIRECTIONS)), { type: 'delete_opened', key: COURIER_ROW })

    expect(openOf(reducer(confirming, { type: 'edit_opened', key: COURIER_ROW }))?.kind).toBe('edit')
  })
})
