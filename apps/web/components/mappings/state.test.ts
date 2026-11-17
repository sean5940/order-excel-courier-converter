import { describe, expect, it } from 'vitest'
import type { ColumnMapping } from '../../lib/excel/convert'
import {
  loadStore,
  MAPPING_STORE_KEY,
  mappingStorageKey,
  pairId,
  type MappingStoreV2,
  type SavedMapping,
  type SavedPair,
} from '../../lib/mapping-store'
import { initialState, listRows, reducer, viewOf, type MappingsState } from './state'

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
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
  sourceHeaders: ['주문번호', '수취인명', '수취인연락처'],
  targetHeaders: ['고객주문번호', '받는분성명', '받는분전화번호'],
  pairs: [
    { target: '고객주문번호', source: '주문번호' },
    { target: '받는분성명', source: '수취인명' },
    { target: '받는분전화번호', source: '수취인연락처' },
  ],
}

const TO_MARKET: ColumnMapping = {
  sourceHeaders: ['고객주문번호', '운송장번호', '택배사'],
  targetHeaders: ['주문번호', '상품명', '송장번호', '배송방법'],
  pairs: [
    { target: '주문번호', source: '고객주문번호' },
    { target: '상품명', source: null },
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

function storageWith(...pairs: SavedPair[]): Storage {
  const store: MappingStoreV2 = { version: 2, pairs }
  return fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(store) })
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
