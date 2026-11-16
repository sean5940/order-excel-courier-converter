import { describe, expect, it } from 'vitest'
import type { SavedMapping } from '../../lib/mapping-store'
import { initialState, mappingSourceOf, screenReducer, showsSavedNotice, type ScreenAction, type ScreenState } from './state'

const ORDER = ['주문번호', '수취인명', '배송지주소', '상품명']

const SAVED: SavedMapping = {
  version: 1,
  direction: 'to_courier',
  market: 'smartstore',
  courier: 'cj',
  mapping: {
    sourceHeaders: ORDER,
    targetHeaders: ['받는분성명', '받는분주소'],
    pairs: [
      { target: '받는분성명', source: '수취인명' },
      { target: '받는분주소', source: '배송지주소' },
    ],
  },
  savedAt: '2026-12-01T01:00:00.000Z',
}

// 저장본이 있는 브라우저에서 같은 머리글의 주문 파일을 읽어 저장한 열 맞춤이 적용된 상태
function savedApplied(...actions: ScreenAction[]): ScreenState {
  return [
    { type: 'saved_loaded', saved: SAVED } as ScreenAction,
    { type: 'data_read', result: { ok: true, sheet: { fileName: 'orders.xlsx', headers: ORDER, rows: [['1', '2', '3', '4']] } } } as ScreenAction,
    ...actions,
  ].reduce(screenReducer, initialState('to_courier'))
}

describe('저장한 열 맞춤을 펼치거나 고친 뒤', () => {
  it('열 맞춤 고치기를 눌러 펼치기만 하고 짝을 그대로 두면 변환 출처가 saved 다', () => {
    expect(mappingSourceOf(savedApplied({ type: 'edit_opened' }))).toBe('saved')
  })

  it('펼친 저장 열 맞춤에서 짝 하나를 다른 원본 열로 바꾸면 변환 출처가 new 다', () => {
    const state = savedApplied({ type: 'edit_opened' }, { type: 'pair_changed', index: 1, source: '상품명' })
    expect(mappingSourceOf(state)).toBe('new')
  })

  it('저장 열 맞춤이 적용된 뒤 마켓을 바꾸면 저장 알림 대신 열 맞추기 패널이 보인다', () => {
    expect(showsSavedNotice(savedApplied({ type: 'market_changed', market: 'coupang' }))).toBe(false)
  })
})
