import { describe, expect, it } from 'vitest'
import type { Direction } from '../../lib/catalog'
import type { ColumnMapping } from '../../lib/excel/convert'
import type { SavedPair } from '../../lib/mapping-store'
import {
  initialState,
  newPairNoteOf,
  screenReducer,
  showsMarketCourier,
  showsPairSelect,
  showsSavedNotice,
  showsTemplateUpload,
  type PairSelection,
  type ScreenAction,
  type ScreenState,
} from './state'

function run(state: ScreenState, ...actions: ScreenAction[]): ScreenState {
  return actions.reduce(screenReducer, state)
}

function dataFile(headers: string[]): ScreenAction {
  return { type: 'data_read', result: { ok: true, sheet: { fileName: 'data.xlsx', headers, rows: [headers.map(() => '값')] } } }
}

function templateFile(headers: string[]): ScreenAction {
  return { type: 'template_read', fileName: 'template.xlsx', result: { ok: true, headers } }
}

const ORDER = ['주문번호', '수취인명', '배송지주소']
const COURIER_TEMPLATE = ['받는분성명', '받는분주소']
const ORDER_MAPPING: ColumnMapping = {
  sourceHeaders: ORDER,
  targetHeaders: COURIER_TEMPLATE,
  pairs: [
    { target: '받는분성명', source: '수취인명' },
    { target: '받는분주소', source: '배송지주소' },
  ],
}

// 두 짝 모두 주문→택배 방향 매핑만 있다
const COUPANG_HANJIN: SavedPair = {
  id: 'coupang:hanjin',
  market: 'coupang',
  courier: 'hanjin',
  lastUsedAt: '2026-12-02T01:00:00.000Z',
  mappings: { to_courier: { mapping: ORDER_MAPPING, savedAt: '2026-12-02T01:00:00.000Z' } },
}
const SMARTSTORE_CJ: SavedPair = {
  id: 'smartstore:cj',
  market: 'smartstore',
  courier: 'cj',
  lastUsedAt: '2026-12-01T01:00:00.000Z',
  mappings: { to_courier: { mapping: ORDER_MAPPING, savedAt: '2026-12-01T01:00:00.000Z' } },
}

describe('저장한 짝 고르기', () => {
  it('저장한 짝 목록을 받으면 맨 앞(마지막으로 쓴) 짝이 골라지고 마켓·택배사가 그 짝 것이 된다', () => {
    const state = run(initialState('to_courier'), { type: 'store_loaded', store: [COUPANG_HANJIN, SMARTSTORE_CJ] })
    expect(state.selection).toEqual({ kind: 'pair', id: 'coupang:hanjin' })
    expect([state.market, state.courier]).toEqual(['coupang', 'hanjin'])
  })

  it.each([
    { name: '저장한 짝이 없으면 짝 선택 상자가 없다', store: [], shown: false },
    { name: '저장한 짝이 하나면 짝 선택 상자가 보인다', store: [SMARTSTORE_CJ], shown: true },
  ])('$name', ({ store, shown }) => {
    expect(showsPairSelect(run(initialState('to_courier'), { type: 'store_loaded', store }))).toBe(shown)
  })

  it.each<{ name: string; selection: PairSelection; shown: boolean }>([
    { name: '저장한 짝을 고르면 마켓·택배사 선택 상자가 숨는다', selection: { kind: 'pair', id: 'smartstore:cj' }, shown: false },
    { name: '새 짝 만들기를 고르면 마켓·택배사 선택 상자가 다시 보인다', selection: { kind: 'new' }, shown: true },
  ])('$name', ({ selection, shown }) => {
    const state = run(initialState('to_courier'), { type: 'store_loaded', store: [SMARTSTORE_CJ] }, { type: 'pair_selected', selection })
    expect(showsMarketCourier(state)).toBe(shown)
  })

  it.each<{ name: string; direction: Direction; shown: boolean }>([
    { name: '주문→택배 매핑만 있는 짝을 주문 화면에서 고르면 견본 칸이 숨는다', direction: 'to_courier', shown: false },
    { name: '주문→택배 매핑만 있는 짝을 송장 화면에서 고르면 견본 칸이 보인다', direction: 'to_market', shown: true },
  ])('$name', ({ direction, shown }) => {
    expect(showsTemplateUpload(run(initialState(direction), { type: 'store_loaded', store: [SMARTSTORE_CJ] }))).toBe(shown)
  })

  it('이 방향 매핑이 없는 짝을 고른 채 회신 파일과 마켓 견본을 읽으면 머리글로 추천한 열 맞춤이 쓰인다', () => {
    const state = run(
      initialState('to_market'),
      { type: 'store_loaded', store: [SMARTSTORE_CJ] },
      dataFile(['고객주문번호', '받는분성명', '운송장번호']),
      templateFile(['상품주문번호', '송장번호']),
    )
    expect(state.fromSaved).toBe(false)
    expect(state.mapping?.pairs).toEqual([
      { target: '상품주문번호', source: '고객주문번호' },
      { target: '송장번호', source: '운송장번호' },
    ])
  })

  it('견본을 올린 뒤 짝 선택을 바꾸면 올린 견본이 비워진다', () => {
    const state = run(
      initialState('to_courier'),
      { type: 'store_loaded', store: [SMARTSTORE_CJ] },
      { type: 'pair_selected', selection: { kind: 'new' } },
      templateFile(COURIER_TEMPLATE),
      { type: 'pair_selected', selection: { kind: 'pair', id: 'smartstore:cj' } },
    )
    expect(state.template).toBeNull()
  })
})

describe('새 짝 만들기로 연 열 맞추기 패널의 안내', () => {
  const twoFiles: ScreenAction[] = [dataFile(ORDER), templateFile(COURIER_TEMPLATE)]
  const newPair: ScreenAction = { type: 'pair_selected', selection: { kind: 'new' } }

  it.each<{ name: string; actions: ScreenAction[]; note: 'new' | 'same' | null }>([
    {
      name: '저장한 짝이 있는 브라우저에서 저장하지 않은 마켓·택배사로 두 파일을 올리면 새 짝으로 저장된다는 안내가 보인다',
      actions: [
        { type: 'store_loaded', store: [SMARTSTORE_CJ] },
        newPair,
        { type: 'market_changed', market: 'coupang' },
        { type: 'courier_changed', courier: 'hanjin' },
        ...twoFiles,
      ],
      note: 'new',
    },
    {
      name: '저장한 짝과 같은 마켓·택배사로 두 파일을 올리면 그 짝의 열 맞춤을 바꾼다는 안내가 보인다',
      actions: [{ type: 'store_loaded', store: [SMARTSTORE_CJ] }, newPair, ...twoFiles],
      note: 'same',
    },
    { name: '저장한 짝이 없는 첫 방문에서 두 파일을 올리면 안내가 없다', actions: twoFiles, note: null },
  ])('$name', ({ actions, note }) => {
    expect(newPairNoteOf(run(initialState('to_courier'), ...actions))).toBe(note)
  })
})

describe('빠진 열 오류에서 열 맞춤 새로 정하기', () => {
  // 저장한 열 맞춤의 「배송지주소」 대신 「휴대폰」·「주소」 가 있는 주문 파일
  const MISSING = ['주문번호', '수취인명', '휴대폰', '주소']
  const missingError: ScreenAction[] = [{ type: 'store_loaded', store: [SMARTSTORE_CJ] }, dataFile(MISSING)]

  it('열 맞춤 새로 정하기를 누르면 짝에 저장한 견본 머리글과 올린 파일 머리글로 열 맞춤이 열린다', () => {
    const state = run(initialState('to_courier'), ...missingError, { type: 'remap_started' })
    expect(state.issue).toBeNull()
    expect(state.mapping?.targetHeaders).toEqual(COURIER_TEMPLATE)
    expect(state.mapping?.sourceHeaders).toEqual(MISSING)
  })

  it('열 맞춤 새로 정하기를 누르면 저장 알림이 아니라 열 맞추기 패널이 보인다', () => {
    const state = run(initialState('to_courier'), ...missingError, { type: 'remap_started' })
    expect(showsSavedNotice(state)).toBe(false)
  })

  it('빠진 열 오류 뒤 새 짝 만들기를 고르고 견본을 올리면 오류가 걷히고 열 맞춤이 열린다', () => {
    const state = run(
      initialState('to_courier'),
      ...missingError,
      { type: 'pair_selected', selection: { kind: 'new' } },
      templateFile(COURIER_TEMPLATE),
    )
    expect(state.issue).toBeNull()
    expect(state.mapping?.sourceHeaders).toEqual(MISSING)
  })
})

describe('변환을 마친 뒤의 짝 선택', () => {
  // 짝이 없는 브라우저에서 쿠팡·한진을 골라 두 파일을 읽은 상태
  const ready: ScreenAction[] = [
    { type: 'market_changed', market: 'coupang' },
    { type: 'courier_changed', courier: 'hanjin' },
    dataFile(ORDER),
    templateFile(COURIER_TEMPLATE),
    { type: 'convert_started', total: 1 },
  ]

  it('새 짝으로 변환을 마치면 방금 저장한 짝이 골라진 저장 알림 꼴로 바뀐다', () => {
    const state = run(initialState('to_courier'), ...ready, { type: 'convert_finished', store: [COUPANG_HANJIN] })
    expect(state.selection).toEqual({ kind: 'pair', id: 'coupang:hanjin' })
    expect(showsSavedNotice(state)).toBe(true)
  })

  it('저장이 막혀 짝 목록 없이 변환을 마치면 새 짝 선택이 그대로다', () => {
    const state = run(initialState('to_courier'), ...ready, { type: 'convert_finished', store: null })
    expect(state.selection).toEqual({ kind: 'new' })
  })
})
