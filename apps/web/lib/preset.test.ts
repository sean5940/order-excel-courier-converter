import { describe, expect, it } from 'vitest'
import type { ColumnMapping } from './excel/convert'
import type { MappingStoreV2, SavedPair } from './mapping-store'
import { isOfferDay, needsPresetOffer, OFFER_DAY_KEY, presetButtonLabel, recordOffer } from './preset'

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

const MAPPING: ColumnMapping = {
  sourceHeaders: ['주문번호', '수취인명'],
  targetHeaders: ['고객주문번호', '받는분성명'],
  pairs: [
    { target: '고객주문번호', source: '주문번호' },
    { target: '받는분성명', source: '수취인명' },
  ],
}

const STORED = { mapping: MAPPING, savedAt: '2026-11-16T00:00:00.000Z' }

function storeOf(mappings: SavedPair['mappings']): MappingStoreV2 {
  return {
    version: 2,
    pairs: [{ id: 'smartstore:cj', market: 'smartstore', courier: 'cj', lastUsedAt: '2026-11-16T00:00:00.000Z', mappings }],
  }
}

describe('needsPresetOffer', () => {
  it('주문에서 택배 열 맞춤이 저장된 짝이면 거짓이다', () => {
    expect(needsPresetOffer(storeOf({ to_courier: STORED }), 'smartstore', 'cj')).toBe(false)
  })

  it('저장된 짝이 없으면 참이다', () => {
    expect(needsPresetOffer({ version: 2, pairs: [] }, 'smartstore', 'cj')).toBe(true)
  })

  it('송장에서 마켓 열 맞춤만 저장된 짝이면 참이다', () => {
    expect(needsPresetOffer(storeOf({ to_market: STORED }), 'smartstore', 'cj')).toBe(true)
  })

  it('저장소를 읽지 못해 null 이면 참이다', () => {
    expect(needsPresetOffer(null, 'smartstore', 'cj')).toBe(true)
  })
})

describe('presetButtonLabel', () => {
  it('기타 마켓과 기타 택배사면 기타 이름 그대로 버튼 글자를 만든다', () => {
    expect(presetButtonLabel('other', 'other')).toBe('기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)')
  })

  it('이름이 있는 마켓과 택배사면 그 이름으로 버튼 글자를 만든다', () => {
    expect(presetButtonLabel('smartstore', 'cj')).toBe('스마트스토어 → CJ대한통운 견본 매핑 받기(준비 중)')
  })
})

describe('recordOffer 와 isOfferDay', () => {
  it('UTC 로는 전날이어도 서울 날짜로 적는다', () => {
    const storage = fakeStorage()

    recordOffer(new Date('2026-12-01T15:30:00Z'), storage)

    expect(storage.getItem(OFFER_DAY_KEY)).toBe('2026-12-02')
  })

  it('서울 23시 59분 59초는 같은 날이고 서울 0시는 다른 날이다', () => {
    const storage = fakeStorage({ [OFFER_DAY_KEY]: '2026-12-02' })

    expect(isOfferDay(new Date('2026-12-02T14:59:59Z'), storage)).toBe(true)
    expect(isOfferDay(new Date('2026-12-02T15:00:00Z'), storage)).toBe(false)
  })

  it('안내를 본 적이 없으면 거짓이다', () => {
    expect(isOfferDay(new Date('2026-12-02T00:00:00Z'), fakeStorage())).toBe(false)
  })

  it('저장소가 막혀 있으면 적을 때도 읽을 때도 던지지 않고 읽으면 거짓이다', () => {
    const now = new Date('2026-12-02T00:00:00Z')

    expect(() => recordOffer(now, throwingStorage())).not.toThrow()
    expect(isOfferDay(now, throwingStorage())).toBe(false)
  })
})
