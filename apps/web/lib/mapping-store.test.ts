import { describe, expect, it } from 'vitest'
import type { ColumnMapping } from './excel/convert'
import {
  FIRST_CONVERT_KEY,
  loadMapping,
  mappingStorageKey,
  matchSaved,
  recordConvert,
  saveMapping,
  type SavedMapping,
} from './mapping-store'

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
  } as unknown as Storage
}

const MAPPING: ColumnMapping = {
  sourceHeaders: ['주문번호', '수취인명'],
  targetHeaders: ['고객주문번호', '받는분성명'],
  pairs: [
    { target: '고객주문번호', source: '주문번호' },
    { target: '받는분성명', source: '수취인명' },
  ],
}

const SAVED: SavedMapping = {
  version: 1,
  direction: 'to_courier',
  market: 'smartstore',
  courier: 'cj',
  mapping: MAPPING,
  savedAt: '2026-11-16T00:00:00.000Z',
}

describe('saveMapping·loadMapping', () => {
  it('저장한 열 맞춤을 같은 방향으로 불러오면 저장한 값 그대로 돌아온다', () => {
    const storage = fakeStorage()

    saveMapping(SAVED, storage)

    expect(loadMapping('to_courier', storage)).toEqual(SAVED)
  })

  it('다른 방향으로 불러오면 null 이다', () => {
    const storage = fakeStorage()
    saveMapping(SAVED, storage)

    expect(loadMapping('to_market', storage)).toBeNull()
  })

  it('저장값이 깨진 JSON 이면 null 이다', () => {
    const storage = fakeStorage({ [mappingStorageKey('to_courier')]: '{"version":1,' })

    expect(loadMapping('to_courier', storage)).toBeNull()
  })

  it('저장값의 version 이 2 이면 null 이다', () => {
    const storage = fakeStorage({ [mappingStorageKey('to_courier')]: JSON.stringify({ ...SAVED, version: 2 }) })

    expect(loadMapping('to_courier', storage)).toBeNull()
  })

  it('저장값에서 짝 목록이 배열이 아니면 null 이다', () => {
    const broken = { ...SAVED, mapping: { ...MAPPING, pairs: 'x' } }
    const storage = fakeStorage({ [mappingStorageKey('to_courier')]: JSON.stringify(broken) })

    expect(loadMapping('to_courier', storage)).toBeNull()
  })
})

describe('matchSaved', () => {
  it('저장본이 다른 택배사로 만든 것이면 none 이다', () => {
    expect(matchSaved(SAVED, 'smartstore', 'hanjin', ['주문번호', '수취인명'])).toEqual({ kind: 'none' })
  })

  it('올린 파일 머리글에 저장한 원본 열이 빠져 있으면 빠진 열 이름과 함께 missing 이다', () => {
    expect(matchSaved(SAVED, 'smartstore', 'cj', ['주문번호'])).toEqual({ kind: 'missing', columns: ['수취인명'] })
  })

  it('같은 마켓·택배사이고 저장한 원본 열이 모두 있으면 지금 머리글로 바꾼 저장본 열 맞춤을 적용한다', () => {
    const sourceHeaders = ['수취인명', '주문번호', '메모']

    expect(matchSaved(SAVED, 'smartstore', 'cj', sourceHeaders)).toEqual({
      kind: 'applied',
      mapping: { ...MAPPING, sourceHeaders },
    })
  })
})

describe('recordConvert', () => {
  it('첫 변환이면 서울 날짜를 적고 false 를 돌려준다', () => {
    const storage = fakeStorage()

    const result = recordConvert(new Date('2026-12-01T03:00:00+09:00'), storage)

    expect(result).toEqual({ isRepeatWithin7Days: false })
    expect(storage.getItem(FIRST_CONVERT_KEY)).toBe('2026-12-01')
  })

  it('첫 변환과 같은 날 다시 변환하면 false 이다', () => {
    const storage = fakeStorage({ [FIRST_CONVERT_KEY]: '2026-12-01' })

    expect(recordConvert(new Date('2026-12-01T23:00:00+09:00'), storage)).toEqual({ isRepeatWithin7Days: false })
  })

  it('UTC 로는 같은 날이어도 서울로 다음 날 0시를 넘겼으면 true 이다', () => {
    const storage = fakeStorage({ [FIRST_CONVERT_KEY]: '2026-12-01' })

    expect(recordConvert(new Date('2026-12-01T15:30:00Z'), storage)).toEqual({ isRepeatWithin7Days: true })
  })

  it('첫 변환 7일 뒤에 다시 변환하면 true 이다', () => {
    const storage = fakeStorage({ [FIRST_CONVERT_KEY]: '2026-12-01' })

    expect(recordConvert(new Date('2026-12-08T12:00:00+09:00'), storage)).toEqual({ isRepeatWithin7Days: true })
  })

  it('첫 변환 8일 뒤에 다시 변환하면 false 이다', () => {
    const storage = fakeStorage({ [FIRST_CONVERT_KEY]: '2026-12-01' })

    expect(recordConvert(new Date('2026-12-09T12:00:00+09:00'), storage)).toEqual({ isRepeatWithin7Days: false })
  })

  it('저장된 첫 변환 날짜가 형식에 맞지 않으면 오늘로 다시 적고 false 이다', () => {
    const storage = fakeStorage({ [FIRST_CONVERT_KEY]: 'yesterday' })

    const result = recordConvert(new Date('2026-12-05T12:00:00+09:00'), storage)

    expect(result).toEqual({ isRepeatWithin7Days: false })
    expect(storage.getItem(FIRST_CONVERT_KEY)).toBe('2026-12-05')
  })
})
