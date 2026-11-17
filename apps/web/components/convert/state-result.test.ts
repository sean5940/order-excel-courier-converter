import { describe, expect, it } from 'vitest'
import type { SavedPair } from '../../lib/mapping-store'
import { initialState, screenReducer, showsExportActions, type ScreenAction, type ScreenState } from './state'

const ORDER = ['주문번호', '수취인명', '배송지주소']
const TEMPLATE = ['받는분성명', '받는분주소']

function savedPair(market: SavedPair['market'], courier: SavedPair['courier']): SavedPair {
  return {
    id: `${market}:${courier}`,
    market,
    courier,
    lastUsedAt: '2026-12-01T01:00:00.000Z',
    mappings: {
      to_courier: {
        mapping: {
          sourceHeaders: ORDER,
          targetHeaders: TEMPLATE,
          pairs: [
            { target: '받는분성명', source: '수취인명' },
            { target: '받는분주소', source: '배송지주소' },
          ],
        },
        savedAt: '2026-12-01T01:00:00.000Z',
      },
    },
  }
}

const ORDER_READ: ScreenAction = {
  type: 'data_read',
  result: { ok: true, sheet: { fileName: 'orders.xlsx', headers: ORDER, rows: [['1', '김', '서울']] } },
}

// 첫 방문에서 주문 파일과 견본을 올리고 변환을 마친 상태
function finished(store: SavedPair[] | null): ScreenState {
  return [
    ORDER_READ,
    { type: 'template_read', fileName: 'cj.xlsx', result: { ok: true, headers: TEMPLATE } } as ScreenAction,
    { type: 'convert_started', total: 1 } as ScreenAction,
    { type: 'convert_finished', store } as ScreenAction,
  ].reduce(screenReducer, initialState('to_courier'))
}

describe('변환 결과 패널', () => {
  it('변환을 마치고 열 맞춤이 저장되면 결과 패널에 내려받기 안내와 버튼이 보인다', () => {
    const state = finished([savedPair('smartstore', 'cj'), savedPair('coupang', 'hanjin')])

    expect(state.result).toEqual({ pairCount: 2 })
    expect(showsExportActions(state.result)).toBe(true)
  })

  it('저장 공간이 막혀 열 맞춤을 저장하지 못하면 결과 패널은 제목만 보인다', () => {
    const state = finished(null)

    expect(state.result).not.toBeNull()
    expect(showsExportActions(state.result)).toBe(false)
  })

  it('변환을 마친 뒤 다른 주문 파일을 올리면 결과 패널이 사라진다', () => {
    expect(screenReducer(finished([savedPair('smartstore', 'cj')]), ORDER_READ).result).toBeNull()
  })

  it('변환을 마친 뒤 저장한 짝을 다른 짝으로 바꾸면 결과 패널이 사라진다', () => {
    const state = screenReducer(finished([savedPair('smartstore', 'cj')]), { type: 'pair_selected', selection: { kind: 'new' } })

    expect(state.result).toBeNull()
  })

  it('변환을 마친 뒤 다시 변환을 시작하면 진행 중에는 결과 패널이 없다', () => {
    expect(screenReducer(finished([savedPair('smartstore', 'cj')]), { type: 'convert_started', total: 1 }).result).toBeNull()
  })
})
