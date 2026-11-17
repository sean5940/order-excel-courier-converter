import { describe, expect, it } from 'vitest'
import type { ReadResult } from '../../lib/excel/read'
import type { SavedPair } from '../../lib/mapping-store'
import { initialState, screenReducer, showsSavedNotice, type ScreenAction, type ScreenState } from './state'

function run(state: ScreenState, ...actions: ScreenAction[]): ScreenState {
  return actions.reduce(screenReducer, state)
}

function dataFile(headers: string[]): ScreenAction {
  const result: ReadResult = { ok: true, sheet: { fileName: 'orders.xlsx', headers, rows: [headers.map(() => '값')] } }
  return { type: 'data_read', result }
}

function templateFile(headers: string[]): ScreenAction {
  return { type: 'template_read', fileName: 'template.xlsx', result: { ok: true, headers } }
}

const ORDER = ['주문번호', '수취인명', '주문자명', '수취인연락처']
const COURIER_TEMPLATE = ['받는분성명', '받는분전화번호', '고객주문번호']

// 머리글로 추천하면 받는분성명에 수취인명이 들어간다. 저장본에는 주문자명을 적어 두어 어느 쪽이 쓰였는지 알 수 있다
const SAVED_PAIR: SavedPair = {
  id: 'smartstore:cj',
  market: 'smartstore',
  courier: 'cj',
  lastUsedAt: '2026-12-01T01:00:00.000Z',
  mappings: {
    to_courier: {
      mapping: {
        sourceHeaders: ORDER,
        targetHeaders: COURIER_TEMPLATE,
        pairs: [
          { target: '받는분성명', source: '주문자명' },
          { target: '받는분전화번호', source: '수취인연락처' },
          { target: '고객주문번호', source: '주문번호' },
        ],
      },
      savedAt: '2026-12-01T01:00:00.000Z',
    },
  },
}

// 저장한 짝이 하나 있는 브라우저에서 화면을 연 직후. 그 짝이 골라져 있다
const STORE_LOADED: ScreenAction = { type: 'store_loaded', store: [SAVED_PAIR] }

describe('주문 파일과 견본을 읽은 뒤의 열 맞춤', () => {
  it('저장한 짝이 골라진 채 주문 파일만 읽으면 그 짝의 열 맞춤이 알림으로 접혀 적용된다', () => {
    const state = run(initialState('to_courier'), STORE_LOADED, dataFile(ORDER))
    expect(showsSavedNotice(state)).toBe(true)
    expect(state.mapping?.pairs[0]).toEqual({ target: '받는분성명', source: '주문자명' })
  })

  it('새 짝 만들기를 고르고 저장한 짝과 같은 마켓·택배사로 두 파일을 읽으면 저장본 대신 머리글로 추천한 열 맞춤이 쓰인다', () => {
    const state = run(
      initialState('to_courier'),
      STORE_LOADED,
      { type: 'pair_selected', selection: { kind: 'new' } },
      templateFile(COURIER_TEMPLATE),
      dataFile(ORDER),
    )
    expect(state.fromSaved).toBe(false)
    expect(state.mapping?.pairs[0]).toEqual({ target: '받는분성명', source: '수취인명' })
  })

  it('저장한 열 맞춤의 원본 열이 빠진 주문 파일을 읽으면 빠진 열 이름을 담은 오류가 나고 열 맞춤이 없다', () => {
    const state = run(initialState('to_courier'), STORE_LOADED, dataFile(['주문번호', '수취인명', '수취인연락처']))
    expect(state.issue).toEqual({ kind: 'missing_columns', from: 'data', columns: ['주문자명'] })
    expect(state.mapping).toBeNull()
  })

  it('주문 파일이 엑셀이 아니라는 오류가 난 뒤 견본을 올려도 오류가 남는다', () => {
    const state = run(
      initialState('to_courier'),
      { type: 'data_read', result: { ok: false, error: { kind: 'not_excel' } } },
      templateFile(COURIER_TEMPLATE),
    )
    expect(state.issue).toEqual({ kind: 'not_excel', from: 'data' })
  })

  it('02 에서 회신 파일과 마켓 견본을 읽으면 주문번호·송장 열 밖의 견본 열은 원본이 비어 있다', () => {
    const state = run(
      initialState('to_market'),
      dataFile(['고객주문번호', '받는분성명', '운송장번호']),
      templateFile(['상품주문번호', '수취인명', '송장번호']),
    )
    expect(state.mapping?.pairs).toEqual([
      { target: '상품주문번호', source: '고객주문번호' },
      { target: '수취인명', source: null },
      { target: '송장번호', source: '운송장번호' },
    ])
  })
})
