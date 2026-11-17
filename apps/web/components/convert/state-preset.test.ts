import { describe, expect, it } from 'vitest'
import type { Direction } from '../../lib/catalog'
import type { SavedPair } from '../../lib/mapping-store'
import { initialState, screenReducer, showsPresetOffer, type ScreenAction, type ScreenState } from './state'

const ORDER = ['주문번호', '수취인명', '배송지주소']
const TEMPLATE = ['받는분성명', '받는분주소']

// direction 방향 열 맞춤 하나만 저장된 짝
function savedPair(market: SavedPair['market'], courier: SavedPair['courier'], direction: Direction = 'to_courier'): SavedPair {
  return {
    id: `${market}:${courier}`,
    market,
    courier,
    lastUsedAt: '2026-12-01T01:00:00.000Z',
    mappings: {
      [direction]: {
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

// 파일을 읽을 때마다 새 표 객체가 오므로 부를 때마다 새로 만든다
function orderRead(): ScreenAction {
  return { type: 'data_read', result: { ok: true, sheet: { fileName: 'orders.xlsx', headers: ORDER, rows: [['1', '김', '서울']] } } }
}

function run(actions: ScreenAction[], start: ScreenState = initialState('to_courier')): ScreenState {
  return actions.reduce(screenReducer, start)
}

// 저장한 짝이 없는 브라우저에서 스마트스토어·CJ대한통운으로 주문 엑셀만 올린 상태
function offered(): ScreenState {
  return run([{ type: 'store_loaded', store: [] }, orderRead()])
}

// 첫 방문에서 주문 엑셀과 견본을 올리고 변환을 마쳐 스마트스토어·CJ대한통운 짝이 저장된 상태
function finished(): ScreenState {
  return run([
    orderRead(),
    { type: 'template_read', fileName: 'cj.xlsx', result: { ok: true, headers: TEMPLATE } },
    { type: 'convert_started', total: 1 },
    { type: 'convert_finished', store: [savedPair('smartstore', 'cj')] },
  ])
}

describe('견본 매핑 안내를 보일지', () => {
  it('저장한 짝이 없는 브라우저에서 주문 엑셀을 읽으면 안내가 보인다', () => {
    expect(showsPresetOffer(offered())).toBe(true)
  })

  it('주문→택배 열 맞춤이 저장된 짝으로 주문 엑셀을 읽으면 안내가 없다', () => {
    const state = run([{ type: 'store_loaded', store: [savedPair('smartstore', 'cj')] }, orderRead()])

    expect(showsPresetOffer(state)).toBe(false)
  })

  it('송장→마켓 열 맞춤만 저장된 짝으로 주문 엑셀을 읽으면 안내가 보인다', () => {
    const state = run([{ type: 'store_loaded', store: [savedPair('smartstore', 'cj', 'to_market')] }, orderRead()])

    expect(showsPresetOffer(state)).toBe(true)
  })

  it('변환을 마쳐 그 짝의 열 맞춤이 저장돼도 안내가 남는다', () => {
    expect(showsPresetOffer(finished())).toBe(true)
  })

  it('변환을 마친 짝으로 다음 주문 엑셀을 읽으면 안내가 사라진다', () => {
    expect(showsPresetOffer(screenReducer(finished(), orderRead()))).toBe(false)
  })

  it('안내가 보이는 중에 저장한 짝을 고르면 안내가 사라진다', () => {
    const start = run([
      { type: 'store_loaded', store: [savedPair('coupang', 'hanjin')] },
      { type: 'pair_selected', selection: { kind: 'new' } },
      { type: 'market_changed', market: 'smartstore' },
      orderRead(),
    ])
    expect(showsPresetOffer(start)).toBe(true)

    const state = screenReducer(start, { type: 'pair_selected', selection: { kind: 'pair', id: 'coupang:hanjin' } })

    expect(showsPresetOffer(state)).toBe(false)
  })

  it('안내가 보이는 중에 엑셀이 아닌 견본 파일을 올리면 안내가 없다', () => {
    const state = screenReducer(offered(), { type: 'template_read', fileName: 'memo.txt', result: { ok: false, error: { kind: 'not_excel' } } })

    expect(showsPresetOffer(state)).toBe(false)
  })

  it('안내가 보이는 중에 암호가 걸린 주문 엑셀을 고르면 안내가 없다', () => {
    const state = screenReducer(offered(), { type: 'file_locked', fileName: 'locked.xlsx', kind: 'agile' })

    expect(showsPresetOffer(state)).toBe(false)
  })

  it('송장→마켓 화면에서는 저장한 짝이 없어도 회신 파일을 읽으면 안내가 없다', () => {
    const state = run([{ type: 'store_loaded', store: [] }, orderRead()], initialState('to_market'))

    expect(showsPresetOffer(state)).toBe(false)
  })
})

describe('견본 매핑 안내 패널을 처음 꼴로 다시 그리기', () => {
  it('같은 짝으로 주문 엑셀을 다시 읽으면 파일 읽은 횟수가 1 늘어 패널이 처음 꼴로 돌아간다', () => {
    const first = offered()

    expect(screenReducer(first, orderRead()).uploadSeq).toBe(first.uploadSeq + 1)
  })
})
