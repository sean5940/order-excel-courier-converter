import { describe, expect, it } from 'vitest'
import type { ReadResult } from '../../lib/excel/read'
import type { SavedMapping } from '../../lib/mapping-store'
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
const SAVED: SavedMapping = {
  version: 1,
  direction: 'to_courier',
  market: 'smartstore',
  courier: 'cj',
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
}

describe('주문 파일과 견본을 읽은 뒤의 열 맞춤', () => {
  it('견본 없이 저장본과 같은 마켓·택배사로 주문 파일을 읽으면 저장한 열 맞춤이 알림으로 접혀 적용된다', () => {
    const state = run(initialState('to_courier'), { type: 'saved_loaded', saved: SAVED }, dataFile(ORDER))
    expect(showsSavedNotice(state)).toBe(true)
    expect(state.mapping?.pairs[0]).toEqual({ target: '받는분성명', source: '주문자명' })
  })

  it('저장본과 같은 머리글의 견본을 먼저 올리고 주문 파일을 읽어도 저장한 열 맞춤이 적용된다', () => {
    const state = run(
      initialState('to_courier'),
      { type: 'saved_loaded', saved: SAVED },
      templateFile(['받는분성명', '받는분전화번호', '고객주문번호']),
      dataFile(ORDER),
    )
    expect(state.mapping?.pairs[0]).toEqual({ target: '받는분성명', source: '주문자명' })
  })

  it('저장본과 다른 머리글의 견본을 먼저 올리고 주문 파일을 읽으면 저장본 대신 머리글로 추천한 열 맞춤이 쓰인다', () => {
    const state = run(
      initialState('to_courier'),
      { type: 'saved_loaded', saved: SAVED },
      templateFile(['받는분성명', '받는분주소']),
      dataFile(ORDER),
    )
    expect(state.fromSaved).toBe(false)
    expect(state.mapping?.pairs[0]).toEqual({ target: '받는분성명', source: '수취인명' })
  })

  it('저장한 열 맞춤의 원본 열이 빠진 주문 파일을 읽으면 빠진 열 이름을 담은 오류가 나고 열 맞춤이 없다', () => {
    const state = run(
      initialState('to_courier'),
      { type: 'saved_loaded', saved: SAVED },
      dataFile(['주문번호', '수취인명', '수취인연락처']),
    )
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
