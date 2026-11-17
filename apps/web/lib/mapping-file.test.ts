import { beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadBytes } from './download'
import type { ColumnMapping } from './excel/convert'
import {
  buildMappingFile,
  exportAllMappings,
  mappingFileName,
  serializeMappingFile,
  type MappingFileV1,
} from './mapping-file'
import { MAPPING_STORE_KEY, pairId, type MappingStoreV2, type SavedPair } from './mapping-store'

vi.mock('./download', () => ({ downloadBytes: vi.fn() }))

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  } as unknown as Storage
}

const MAPPING: ColumnMapping = {
  sourceHeaders: ['주문번호', '수취인명'],
  targetHeaders: ['고객주문번호', '받는분성명'],
  pairs: [
    { target: '고객주문번호', source: '주문번호' },
    { target: '받는분성명', source: null },
  ],
}

function pairOf(market: SavedPair['market'], courier: SavedPair['courier'], over: Partial<SavedPair> = {}): SavedPair {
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

describe('buildMappingFile', () => {
  it('저장본에 시각·여분 칸이 더 있어도 최상위 셋·짝 셋·열 맞춤 셋·열 짝 둘 칸만 낸다', () => {
    const withExtra = {
      version: 2,
      pairs: [{
        ...pairOf('smartstore', 'cj'),
        extra: 'x',
        mappings: {
          to_courier: {
            mapping: { ...MAPPING, extra: 'y', pairs: MAPPING.pairs.map((columnPair) => ({ ...columnPair, extra: 'w' })) },
            savedAt: '2026-11-10T00:00:00.000Z',
            extra: 'z',
          },
        },
      }],
    } as unknown as MappingStoreV2

    const file = buildMappingFile(withExtra)

    const [pair] = file.pairs
    const mapping = pair.mappings.to_courier
    expect(Object.keys(file).sort()).toEqual(['format', 'pairs', 'version'])
    expect(Object.keys(pair).sort()).toEqual(['courier', 'mappings', 'market'])
    expect(Object.keys(mapping ?? {}).sort()).toEqual(['pairs', 'sourceHeaders', 'targetHeaders'])
    expect(Object.keys(mapping?.pairs[0] ?? {}).sort()).toEqual(['source', 'target'])
  })

  it('짝은 마지막으로 쓴 순서로 담고 열 맞춤이 하나도 없는 짝은 뺀다', () => {
    const older = pairOf('coupang', 'hanjin', { lastUsedAt: '2026-11-10T00:00:00.000Z' })
    const newer = pairOf('smartstore', 'cj', { lastUsedAt: '2026-11-20T00:00:00.000Z' })
    const empty = pairOf('auction', 'lotte', { lastUsedAt: '2026-11-30T00:00:00.000Z', mappings: {} })

    const file = buildMappingFile(storeOf(older, empty, newer))

    expect(file.pairs.map((pair) => `${pair.market}:${pair.courier}`)).toEqual(['smartstore:cj', 'coupang:hanjin'])
  })

  it('한 방향만 저장한 짝은 그 방향 칸만 낸다', () => {
    const file = buildMappingFile(storeOf(pairOf('smartstore', 'cj')))

    expect(Object.keys(file.pairs[0].mappings)).toEqual(['to_courier'])
  })
})

describe('serializeMappingFile', () => {
  it('들여쓰기 2칸의 UTF-8 바이트로 만들고 한글 머리글이 그대로 읽힌다', () => {
    const file: MappingFileV1 = buildMappingFile(storeOf(pairOf('smartstore', 'cj')))

    const text = new TextDecoder('utf-8', { fatal: true }).decode(serializeMappingFile(file))

    expect(text.startsWith('{\n  "format": "oecc-column-mappings"')).toBe(true)
    expect(JSON.parse(text)).toEqual(file)
  })
})

describe('mappingFileName', () => {
  it('서울 날짜 마지막 초이면 그 날짜로 이름을 짓는다', () => {
    expect(mappingFileName(new Date('2026-11-30T14:59:59Z'))).toBe('열맞춤_20261130.json')
  })

  it('UTC 로는 같은 날이어도 서울로 다음 날 0시이면 다음 날짜로 이름을 짓는다', () => {
    expect(mappingFileName(new Date('2026-11-30T15:00:00Z'))).toBe('열맞춤_20261201.json')
  })
})

describe('exportAllMappings', () => {
  const NOW = new Date('2026-12-01T00:00:00Z')

  beforeEach(() => {
    vi.mocked(downloadBytes).mockClear()
  })

  it('저장된 짝이 있으면 전부 담은 파일을 날짜 이름으로 내려받고 짝 수를 돌려준다', () => {
    const storage = fakeStorage({
      [MAPPING_STORE_KEY]: JSON.stringify(storeOf(pairOf('coupang', 'hanjin'), pairOf('smartstore', 'cj'))),
    })

    const result = exportAllMappings(NOW, storage)

    expect(result).toEqual({ ok: true, pairCount: 2 })
    expect(downloadBytes).toHaveBeenCalledTimes(1)
    const [bytes, name] = vi.mocked(downloadBytes).mock.calls[0]
    expect(name).toBe('열맞춤_20261201.json')
    expect(JSON.parse(new TextDecoder().decode(bytes)).pairs).toHaveLength(2)
  })

  it('저장된 짝이 없으면 내려받지 않고 empty 이다', () => {
    const result = exportAllMappings(NOW, fakeStorage())

    expect(result).toEqual({ ok: false, reason: 'empty' })
    expect(downloadBytes).not.toHaveBeenCalled()
  })

  it('저장소를 읽지 못하면 내려받지 않고 storage_unavailable 이다', () => {
    const blocked = { getItem: () => { throw new Error('blocked') } } as unknown as Storage

    const result = exportAllMappings(NOW, blocked)

    expect(result).toEqual({ ok: false, reason: 'storage_unavailable' })
    expect(downloadBytes).not.toHaveBeenCalled()
  })
})
