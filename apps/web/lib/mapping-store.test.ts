import { describe, expect, it } from 'vitest'
import type { ColumnMapping } from './excel/convert'
import type { MappingFileV1, MappingFilePair } from './mapping-file'
import {
  deletePairMapping,
  FIRST_CONVERT_KEY,
  IMPORT_DAY_KEY,
  importPairs,
  isImportDay,
  isLockedDay,
  listPairs,
  loadMapping,
  loadStore,
  LOCKED_DAY_KEY,
  MAPPING_STORE_KEY,
  mappingStorageKey,
  matchStored,
  pairId,
  recordConvert,
  recordImport,
  recordLocked,
  savePairMapping,
  type MappingStoreV2,
  type SavedMapping,
  type SavedPair,
  type StoredMapping,
  updatePairMapping,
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

describe('loadMapping', () => {
  it('저장한 열 맞춤을 같은 방향으로 불러오면 저장한 값 그대로 돌아온다', () => {
    const storage = fakeStorage({ [mappingStorageKey('to_courier')]: JSON.stringify(SAVED) })

    expect(loadMapping('to_courier', storage)).toEqual(SAVED)
  })

  it('다른 방향으로 불러오면 null 이다', () => {
    const storage = fakeStorage({ [mappingStorageKey('to_courier')]: JSON.stringify(SAVED) })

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

function v1Item(direction: SavedMapping['direction'], over: Partial<SavedMapping> = {}): Record<string, string> {
  return { [mappingStorageKey(direction)]: JSON.stringify({ ...SAVED, direction, ...over }) }
}

function pairOf(over: Partial<SavedPair> = {}): SavedPair {
  const market = over.market ?? 'coupang'
  const courier = over.courier ?? 'hanjin'
  return {
    id: pairId(market, courier),
    market,
    courier,
    lastUsedAt: '2026-11-10T00:00:00.000Z',
    mappings: { to_courier: { mapping: MAPPING, savedAt: '2026-11-10T00:00:00.000Z' } },
    ...over,
  }
}

function storeOf(...pairs: SavedPair[]): MappingStoreV2 {
  return { version: 2, pairs }
}

function loaded(storage: Storage): MappingStoreV2 {
  const result = loadStore(storage)
  if (!result.ok) throw new Error('저장본을 읽지 못했다')
  return result.store
}

describe('loadStore 의 v1 옮기기', () => {
  it('v1 두 방향이 같은 마켓·택배사이면 한 짝에 두 방향이 모두 담기고 lastUsedAt 은 늦은 저장 시각이다', () => {
    const storage = fakeStorage({
      ...v1Item('to_courier', { savedAt: '2026-11-16T00:00:00.000Z' }),
      ...v1Item('to_market', { savedAt: '2026-11-17T09:00:00.000Z' }),
    })

    const { pairs } = loaded(storage)

    expect(pairs).toHaveLength(1)
    expect(pairs[0]).toMatchObject({ id: 'smartstore:cj', market: 'smartstore', courier: 'cj', lastUsedAt: '2026-11-17T09:00:00.000Z' })
    expect(pairs[0].mappings.to_courier).toEqual({ mapping: MAPPING, savedAt: '2026-11-16T00:00:00.000Z' })
    expect(pairs[0].mappings.to_market).toEqual({ mapping: MAPPING, savedAt: '2026-11-17T09:00:00.000Z' })
  })

  it('v1 두 방향이 서로 다른 택배사이면 짝 두 개로 나뉜다', () => {
    const storage = fakeStorage({ ...v1Item('to_courier'), ...v1Item('to_market', { courier: 'hanjin' }) })

    const ids = loaded(storage).pairs.map((pair) => pair.id)

    expect(ids.sort()).toEqual(['smartstore:cj', 'smartstore:hanjin'])
  })

  it('v1 을 옮기고 나서도 v1 키 두 개는 그대로 남고 v2 키에 옮긴 저장본이 적힌다', () => {
    const initial = { ...v1Item('to_courier'), ...v1Item('to_market') }
    const storage = fakeStorage(initial)

    const store = loaded(storage)

    expect(storage.getItem(mappingStorageKey('to_courier'))).toBe(initial[mappingStorageKey('to_courier')])
    expect(storage.getItem(mappingStorageKey('to_market'))).toBe(initial[mappingStorageKey('to_market')])
    expect(JSON.parse(storage.getItem(MAPPING_STORE_KEY) ?? 'null')).toEqual(store)
  })

  it('v2 가 이미 있으면 v1 이 있어도 다시 옮기지 않고 v2 를 그대로 돌려준다', () => {
    const v2 = storeOf(pairOf())
    const storage = fakeStorage({ ...v1Item('to_courier'), [MAPPING_STORE_KEY]: JSON.stringify(v2) })

    expect(loaded(storage)).toEqual(v2)
  })

  it('v1 이 하나도 없으면 빈 저장본을 돌려주고 v2 키는 쓰지 않는다', () => {
    const storage = fakeStorage()

    expect(loaded(storage)).toEqual(storeOf())
    expect(storage.getItem(MAPPING_STORE_KEY)).toBeNull()
  })

  it('v2 값이 깨진 JSON 이면 v1 이 있어도 옮기지 않고 빈 저장본이다', () => {
    const storage = fakeStorage({ ...v1Item('to_courier'), [MAPPING_STORE_KEY]: '{"version":2,' })

    expect(loaded(storage)).toEqual(storeOf())
  })

  it('v2 의 짝 id 가 마켓·택배사와 맞지 않으면 빈 저장본이다', () => {
    const wrong = storeOf(pairOf({ id: 'coupang:cj' }))
    const storage = fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(wrong) })

    expect(loaded(storage)).toEqual(storeOf())
  })

  it('localStorage 읽기가 예외를 던지면 storage_unavailable 을 돌려준다', () => {
    expect(loadStore(throwingStorage())).toEqual({ ok: false, reason: 'storage_unavailable' })
  })
})

describe('listPairs', () => {
  it('매핑이 하나도 없는 짝은 빼고 lastUsedAt 이 늦은 짝부터 돌려준다', () => {
    const old = pairOf({ market: 'coupang', courier: 'cj', lastUsedAt: '2026-11-01T00:00:00.000Z' })
    const recent = pairOf({ market: 'gmarket', courier: 'cj', lastUsedAt: '2026-11-15T00:00:00.000Z' })
    const empty = pairOf({ market: 'auction', courier: 'cj', lastUsedAt: '2026-11-17T00:00:00.000Z', mappings: {} })

    expect(listPairs(storeOf(old, empty, recent)).map((pair) => pair.id)).toEqual(['gmarket:cj', 'coupang:cj'])
  })
})

describe('savePairMapping', () => {
  const NOW = new Date('2026-12-01T03:00:00+09:00')
  const OTHER: ColumnMapping = { ...MAPPING, pairs: [{ target: '고객주문번호', source: null }, { target: '받는분성명', source: '수취인명' }] }

  function seeded(...pairs: SavedPair[]): Storage {
    return fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(storeOf(...pairs)) })
  }

  it.each([
    ['저장한 짝이 하나도 없을 때 첫 짝을 저장하면', () => fakeStorage(), 'smartstore', 'cj', 'to_courier'],
    ['같은 짝의 같은 방향을 다시 저장하면', () => seeded(pairOf({ market: 'smartstore', courier: 'cj' })), 'smartstore', 'cj', 'to_courier'],
    ['같은 짝의 다른 방향을 저장하면', () => seeded(pairOf({ market: 'smartstore', courier: 'cj' })), 'smartstore', 'cj', 'to_market'],
  ] as const)('%s pairAdded 는 false 이다', (_title, makeStorage, market, courier, direction) => {
    const result = savePairMapping(market, courier, direction, MAPPING, NOW, makeStorage())

    expect(result).toMatchObject({ ok: true, pairAdded: false })
  })

  it('저장한 짝이 이미 있는 상태에서 다른 짝을 저장하면 pairAdded 는 true 이다', () => {
    const storage = seeded(pairOf({ market: 'coupang', courier: 'hanjin' }))

    const result = savePairMapping('smartstore', 'cj', 'to_courier', MAPPING, NOW, storage)

    expect(result).toMatchObject({ ok: true, pairAdded: true })
  })

  it('저장하면 그 짝의 lastUsedAt 과 열 맞춤 저장 시각이 now 이고 다시 읽어도 같다', () => {
    const storage = fakeStorage()

    const result = savePairMapping('smartstore', 'cj', 'to_courier', MAPPING, NOW, storage)

    const stamp = NOW.toISOString()
    expect(loaded(storage).pairs).toEqual([
      { id: 'smartstore:cj', market: 'smartstore', courier: 'cj', lastUsedAt: stamp, mappings: { to_courier: { mapping: MAPPING, savedAt: stamp } } },
    ])
    expect(result.ok && result.store).toEqual(loaded(storage))
  })

  it('같은 짝의 다른 방향을 저장해도 먼저 저장한 방향은 그대로 남고 같은 방향은 새 값으로 바뀐다', () => {
    const storage = fakeStorage()
    savePairMapping('smartstore', 'cj', 'to_courier', MAPPING, new Date('2026-11-20T00:00:00Z'), storage)

    savePairMapping('smartstore', 'cj', 'to_market', MAPPING, NOW, storage)
    savePairMapping('smartstore', 'cj', 'to_courier', OTHER, NOW, storage)

    const pair = loaded(storage).pairs[0]
    expect(pair.mappings.to_courier?.mapping).toEqual(OTHER)
    expect(pair.mappings.to_market?.mapping).toEqual(MAPPING)
  })

  it('localStorage 쓰기가 예외를 던지면 storage_unavailable 을 돌려준다', () => {
    const base = fakeStorage()
    const storage = { getItem: base.getItem, setItem: () => { throw new Error('quota') } } as unknown as Storage

    expect(savePairMapping('smartstore', 'cj', 'to_courier', MAPPING, NOW, storage)).toEqual({ ok: false, reason: 'storage_unavailable' })
  })
})

describe('updatePairMapping', () => {
  const ID = 'coupang:hanjin'

  function seeded(): Storage {
    return fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(storeOf(pairOf())) })
  }

  it('저장된 원본 열을 고르면 그 방향의 열 맞춤 짝이 바뀌어 저장된다', () => {
    const storage = seeded()
    const edited = [{ target: '고객주문번호', source: '수취인명' }, { target: '받는분성명', source: null }]

    const result = updatePairMapping(ID, 'to_courier', edited, storage)

    expect(result.ok).toBe(true)
    expect(loaded(storage).pairs[0].mappings.to_courier?.mapping.pairs).toEqual(edited)
  })

  it('저장된 원본 열 밖의 source 는 그 줄만 null 로 바뀌고 나머지 줄은 그대로다', () => {
    const storage = seeded()
    const edited = [{ target: '고객주문번호', source: '없는열' }, { target: '받는분성명', source: '수취인명' }]

    updatePairMapping(ID, 'to_courier', edited, storage)

    expect(loaded(storage).pairs[0].mappings.to_courier?.mapping.pairs).toEqual([
      { target: '고객주문번호', source: null },
      { target: '받는분성명', source: '수취인명' },
    ])
  })

  it('저장한 적 없는 짝이면 not_found 이고 저장본은 바뀌지 않는다', () => {
    const storage = seeded()
    const before = storage.getItem(MAPPING_STORE_KEY)

    expect(updatePairMapping('auction:cj', 'to_courier', [], storage)).toEqual({ ok: false, reason: 'not_found' })
    expect(storage.getItem(MAPPING_STORE_KEY)).toBe(before)
  })

  it('짝은 있어도 저장하지 않은 방향이면 not_found 이다', () => {
    expect(updatePairMapping(ID, 'to_market', [], seeded())).toEqual({ ok: false, reason: 'not_found' })
  })

  it('열 맞춤을 고쳐도 짝의 마지막 사용 시각과 그 방향의 저장 시각은 그대로다', () => {
    const storage = seeded()
    const edited = [{ target: '고객주문번호', source: '수취인명' }, { target: '받는분성명', source: null }]

    updatePairMapping(ID, 'to_courier', edited, storage)

    const [pair] = loaded(storage).pairs
    expect(pair.lastUsedAt).toBe('2026-11-10T00:00:00.000Z')
    expect(pair.mappings.to_courier?.savedAt).toBe('2026-11-10T00:00:00.000Z')
  })
})

describe('recordImport·isImportDay', () => {
  it('UTC 로는 전날이어도 서울 날짜로 적는다', () => {
    const storage = fakeStorage()

    recordImport(new Date('2026-12-01T15:30:00Z'), storage)

    expect(storage.getItem(IMPORT_DAY_KEY)).toBe('2026-12-02')
  })

  it('들여온 날 서울 자정 1초 전이면 true 이다', () => {
    const storage = fakeStorage()
    recordImport(new Date('2026-11-30T14:59:59Z'), storage)

    expect(isImportDay(new Date('2026-11-30T14:59:59Z'), storage)).toBe(true)
  })

  it('들여온 날 다음 날 서울 자정이 되면 false 이다', () => {
    const storage = fakeStorage()
    recordImport(new Date('2026-11-30T14:59:59Z'), storage)

    expect(isImportDay(new Date('2026-11-30T15:00:00Z'), storage)).toBe(false)
  })

  it('날짜를 적은 적이 없으면 false 이다', () => {
    expect(isImportDay(new Date('2026-12-02T00:00:00Z'), fakeStorage())).toBe(false)
  })

  it('저장소가 막혀 있으면 적을 때도 읽을 때도 던지지 않고 읽으면 false 이다', () => {
    const storage = throwingStorage()

    expect(() => recordImport(new Date('2026-12-02T00:00:00Z'), storage)).not.toThrow()
    expect(isImportDay(new Date('2026-12-02T00:00:00Z'), storage)).toBe(false)
  })
})

describe('deletePairMapping', () => {
  const BOTH = pairOf({
    market: 'smartstore',
    courier: 'cj',
    mappings: { to_courier: { mapping: MAPPING, savedAt: 'a' }, to_market: { mapping: MAPPING, savedAt: 'b' } },
  })
  const OTHER_PAIR = pairOf({ market: 'coupang', courier: 'hanjin' })

  it('두 방향이 있는 짝에서 한 방향을 지우면 다른 방향과 다른 짝은 남는다', () => {
    const storage = fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(storeOf(BOTH, OTHER_PAIR)) })

    deletePairMapping('smartstore:cj', 'to_courier', storage)

    const { pairs } = loaded(storage)
    expect(pairs.map((pair) => pair.id)).toEqual(['smartstore:cj', 'coupang:hanjin'])
    expect(pairs[0].mappings).toEqual({ to_market: { mapping: MAPPING, savedAt: 'b' } })
  })

  it('남은 방향까지 지우면 그 짝이 저장본에서 사라진다', () => {
    const storage = fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(storeOf(OTHER_PAIR, BOTH)) })

    deletePairMapping('smartstore:cj', 'to_courier', storage)
    const result = deletePairMapping('smartstore:cj', 'to_market', storage)

    expect(result.ok && result.store.pairs.map((pair) => pair.id)).toEqual(['coupang:hanjin'])
  })

  it('마지막 짝을 지운 뒤 다시 읽어도 v1 이 되살아나지 않는다', () => {
    const storage = fakeStorage({ ...v1Item('to_courier') })
    const first = loaded(storage)
    expect(first.pairs).toHaveLength(1)

    deletePairMapping('smartstore:cj', 'to_courier', storage)

    expect(loaded(storage)).toEqual(storeOf())
  })
})

describe('matchStored', () => {
  const STORED: StoredMapping = { mapping: MAPPING, savedAt: '2026-11-16T00:00:00.000Z' }

  it('저장한 열 맞춤이 없으면 none 이다', () => {
    expect(matchStored(null, ['주문번호', '수취인명'])).toEqual({ kind: 'none' })
  })

  it('올린 파일 머리글에 저장한 원본 열이 빠져 있으면 빠진 열 이름과 함께 missing 이다', () => {
    expect(matchStored(STORED, ['주문번호'])).toEqual({ kind: 'missing', columns: ['수취인명'] })
  })

  it('저장한 원본 열이 모두 있으면 열이 더 있거나 순서가 달라도 지금 머리글로 바꾼 열 맞춤을 적용한다', () => {
    const sourceHeaders = ['수취인명', '주문번호', '메모']

    expect(matchStored(STORED, sourceHeaders)).toEqual({ kind: 'applied', mapping: { ...MAPPING, sourceHeaders } })
  })
})

describe('recordLocked·isLockedDay', () => {
  it('UTC 로는 전날이어도 서울 날짜로 적는다', () => {
    const storage = fakeStorage()

    recordLocked(new Date('2026-12-01T15:30:00Z'), storage)

    expect(storage.getItem(LOCKED_DAY_KEY)).toBe('2026-12-02')
  })

  it('적은 날과 서울 날짜가 같으면 UTC 날짜가 달라도 true 이다', () => {
    const storage = fakeStorage()
    recordLocked(new Date('2026-12-01T15:30:00Z'), storage)

    expect(isLockedDay(new Date('2026-12-02T14:00:00Z'), storage)).toBe(true)
  })

  it('서울로 다음 날 0시가 되면 false 이다', () => {
    const storage = fakeStorage()
    recordLocked(new Date('2026-12-01T15:30:00Z'), storage)

    expect(isLockedDay(new Date('2026-12-02T15:00:00Z'), storage)).toBe(false)
  })

  it('날짜를 적은 적이 없으면 false 이다', () => {
    expect(isLockedDay(new Date('2026-12-02T00:00:00Z'), fakeStorage())).toBe(false)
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

describe('importPairs', () => {
  const NOW = new Date('2026-12-01T09:00:00.000Z')
  const STAMP = '2026-12-01T09:00:00.000Z'
  const FILE_MAPPING: ColumnMapping = {
    sourceHeaders: ['가열', '나열'],
    targetHeaders: ['A칸', 'B칸'],
    pairs: [{ target: 'A칸', source: '나열' }, { target: 'B칸', source: '가열' }],
  }
  const SMARTSTORE_CJ = pairOf({
    market: 'smartstore',
    courier: 'cj',
    lastUsedAt: '2026-11-20T00:00:00.000Z',
    mappings: {
      to_courier: { mapping: MAPPING, savedAt: '2026-11-20T00:00:00.000Z' },
      to_market: { mapping: MAPPING, savedAt: '2026-11-19T00:00:00.000Z' },
    },
  })
  const COUPANG_HANJIN = pairOf({ lastUsedAt: '2026-11-10T00:00:00.000Z' })

  function fileOf(...pairs: MappingFilePair[]): MappingFileV1 {
    return { format: 'oecc-column-mappings', version: 1, pairs }
  }

  function seeded(...pairs: SavedPair[]): Storage {
    return fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(storeOf(...pairs)) })
  }

  it('같은 짝은 파일에 든 방향만 바꾸고 다른 방향과 마지막 사용 시각은 그대로 둔다', () => {
    const storage = seeded(SMARTSTORE_CJ)

    importPairs(fileOf({ market: 'smartstore', courier: 'cj', mappings: { to_courier: FILE_MAPPING } }), NOW, storage)

    const [pair] = loaded(storage).pairs
    expect(pair.mappings.to_courier).toEqual({ mapping: FILE_MAPPING, savedAt: STAMP })
    expect(pair.mappings.to_market).toEqual(SMARTSTORE_CJ.mappings.to_market)
    expect(pair.lastUsedAt).toBe('2026-11-20T00:00:00.000Z')
  })

  it('저장본에 없는 짝은 끝에 더하고 마지막 사용 시각과 저장 시각을 들여온 시각으로 적는다', () => {
    const storage = seeded(COUPANG_HANJIN)

    importPairs(fileOf({ market: 'smartstore', courier: 'cj', mappings: { to_market: FILE_MAPPING } }), NOW, storage)

    const { pairs } = loaded(storage)
    expect(pairs.map((pair) => pair.id)).toEqual(['coupang:hanjin', 'smartstore:cj'])
    expect(pairs[1]).toEqual({
      id: 'smartstore:cj', market: 'smartstore', courier: 'cj', lastUsedAt: STAMP,
      mappings: { to_market: { mapping: FILE_MAPPING, savedAt: STAMP } },
    })
  })

  it('파일에 없는 짝은 그대로 남는다', () => {
    const storage = seeded(COUPANG_HANJIN, SMARTSTORE_CJ)

    importPairs(fileOf({ market: 'smartstore', courier: 'cj', mappings: { to_courier: FILE_MAPPING } }), NOW, storage)

    expect(loaded(storage).pairs[0]).toEqual(COUPANG_HANJIN)
  })

  it('한 짝의 두 방향은 짝 하나로 세고 합계는 새 짝과 바꾼 짝을 더한 값이다', () => {
    const storage = seeded(SMARTSTORE_CJ)
    const file = fileOf(
      { market: 'smartstore', courier: 'cj', mappings: { to_courier: FILE_MAPPING, to_market: FILE_MAPPING } },
      { market: 'coupang', courier: 'hanjin', mappings: { to_courier: FILE_MAPPING } },
      { market: 'auction', courier: 'lotte', mappings: { to_courier: FILE_MAPPING } },
    )

    const result = importPairs(file, NOW, storage)

    expect(result.ok && result.summary).toEqual({ pairCount: 3, added: 2, replaced: 1 })
  })

  it('바꾼 짝은 마지막 사용 시각이 그대로라 목록에서 원래 자리를 지킨다', () => {
    const storage = seeded(COUPANG_HANJIN, SMARTSTORE_CJ)
    const before = listPairs(loaded(storage)).map((pair) => pair.id)

    importPairs(fileOf({ market: 'coupang', courier: 'hanjin', mappings: { to_courier: FILE_MAPPING } }), NOW, storage)

    expect(listPairs(loaded(storage)).map((pair) => pair.id)).toEqual(before)
  })

  it('저장본에 방향이 하나도 없는 같은 짝은 새 짝으로 세고 그 자리에서 채운다', () => {
    const empty = pairOf({ mappings: {} })
    const storage = seeded(empty)

    const result = importPairs(fileOf({ market: 'coupang', courier: 'hanjin', mappings: { to_courier: FILE_MAPPING } }), NOW, storage)

    expect(result.ok && result.summary).toEqual({ pairCount: 1, added: 1, replaced: 0 })
    expect(loaded(storage).pairs).toEqual([
      { id: 'coupang:hanjin', market: 'coupang', courier: 'hanjin', lastUsedAt: STAMP,
        mappings: { to_courier: { mapping: FILE_MAPPING, savedAt: STAMP } } },
    ])
  })

  it('저장이 막혀 쓰기가 예외를 내면 storage_unavailable 이고 저장본은 그대로다', () => {
    const base = seeded(SMARTSTORE_CJ)
    const before = base.getItem(MAPPING_STORE_KEY)
    const storage = { getItem: base.getItem, setItem: () => { throw new Error('quota') } } as unknown as Storage

    const result = importPairs(fileOf({ market: 'smartstore', courier: 'cj', mappings: { to_courier: FILE_MAPPING } }), NOW, storage)

    expect(result).toEqual({ ok: false, reason: 'storage_unavailable' })
    expect(base.getItem(MAPPING_STORE_KEY)).toBe(before)
  })
})
