import { describe, expect, it } from 'vitest'
import { initialState, screenReducer, type ScreenAction, type ScreenState } from './state'

function run(state: ScreenState, ...actions: ScreenAction[]): ScreenState {
  return actions.reduce(screenReducer, state)
}

const ORDER = ['주문번호', '수취인명', '배송지주소']

function dataFile(fileName: string): ScreenAction {
  return { type: 'data_read', result: { ok: true, sheet: { fileName, headers: ORDER, rows: [['1', '2', '3']] } } }
}

// 첫 방문에서 주문 엑셀과 택배사 견본을 읽어 열 맞추기 패널이 열린 상태
const mappingOpen: ScreenAction[] = [
  dataFile('주문.xlsx'),
  { type: 'template_read', fileName: '견본.xlsx', result: { ok: true, headers: ['받는분성명', '받는분주소'] } },
]

describe('암호 파일 고르기', () => {
  it('열 맞추기 패널이 열린 상태에서 암호 파일을 고르면 앞서 읽은 원본 파일과 열 맞춤이 비워진다', () => {
    const state = run(initialState('to_courier'), ...mappingOpen, { type: 'file_locked', fileName: '잠긴주문.xlsx', kind: 'agile' })
    expect(state.data).toBeNull()
    expect(state.mapping).toBeNull()
  })

  it('풀 수 없는 방식의 암호 파일을 고르면 풀 수 없는 방식 안내가 보인다', () => {
    const state = run(initialState('to_courier'), { type: 'file_locked', fileName: '옛방식.xlsx', kind: 'unsupported' })
    expect(state.issue).toEqual({ kind: 'encrypted_unsupported', from: 'data' })
  })

  it('암호 파일을 고른 뒤 암호 없는 파일을 읽으면 잠긴 파일이 풀려나고 열 맞춤이 열린다', () => {
    const state = run(
      initialState('to_courier'),
      ...mappingOpen,
      { type: 'file_locked', fileName: '잠긴주문.xlsx', kind: 'unsupported' },
      dataFile('다른주문.xlsx'),
    )
    expect(state.locked).toBeNull()
    expect(state.mapping).not.toBeNull()
  })
})

describe('암호 패널로 파일 열기', () => {
  const agile: ScreenAction = { type: 'file_locked', fileName: '잠긴주문.xlsx', kind: 'agile' }

  it('풀 수 있는 방식의 암호 파일을 고르면 안내 패널 없이 암호 패널이 열린다', () => {
    const state = run(initialState('to_courier'), agile)
    expect(state.issue).toBeNull()
    expect(state.locked).toEqual({ fileName: '잠긴주문.xlsx', kind: 'agile', status: 'idle' })
  })

  it('파일 열기를 누르면 암호 패널이 여는 중으로 바뀐다', () => {
    const state = run(initialState('to_courier'), agile, { type: 'unlock_started' })
    expect(state.locked?.status).toBe('opening')
  })

  it('틀린 암호로 열면 고른 파일을 둔 채 틀린 암호 안내로 바뀐다', () => {
    const state = run(initialState('to_courier'), agile, { type: 'unlock_started' }, { type: 'unlock_failed', reason: 'wrong_password' })
    expect(state.locked).toEqual({ fileName: '잠긴주문.xlsx', kind: 'agile', status: 'wrong' })
  })

  it('암호를 넣은 뒤에야 풀 수 없는 방식으로 밝혀지면 풀 수 없는 방식 안내로 바뀐다', () => {
    const state = run(initialState('to_courier'), agile, { type: 'unlock_started' }, { type: 'unlock_failed', reason: 'unsupported' })
    expect(state.issue).toEqual({ kind: 'encrypted_unsupported', from: 'data' })
    expect(state.locked?.kind).toBe('unsupported')
  })
})
