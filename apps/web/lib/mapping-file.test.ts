import { beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadBytes } from './download'
import type { ColumnMapping } from './excel/convert'
import {
  buildMappingFile,
  exportAllMappings,
  MAPPING_FILE_MAX_BYTES,
  mappingFileName,
  parseMappingFile,
  readMappingFile,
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

function toBuffer(text: string): ArrayBuffer {
  return new TextEncoder().encode(text).buffer as ArrayBuffer
}

function encode(value: unknown): ArrayBuffer {
  return toBuffer(JSON.stringify(value))
}

// 꼴이 맞는 파일 JSON 뒤에 공백을 채워 바이트 수를 맞춘다
function paddedTo(size: number): ArrayBuffer {
  const text = JSON.stringify(validFile())
  return toBuffer(text + ' '.repeat(size - new TextEncoder().encode(text).length))
}

function validFile(): MappingFileV1 {
  return { format: 'oecc-column-mappings', version: 1, pairs: [{ market: 'smartstore', courier: 'cj', mappings: { to_courier: MAPPING } }] }
}

describe('parseMappingFile', () => {
  const PAIR = validFile().pairs[0]
  const INVALID_CASES: Array<[string, () => ArrayBuffer]> = [
    ['0 바이트', () => new ArrayBuffer(0)],
    ['1,048,577 바이트', () => paddedTo(MAPPING_FILE_MAX_BYTES + 1)],
    ['UTF-8 이 아닌 바이트', () => new Uint8Array([0xff, 0xfe, 0xfd]).buffer as ArrayBuffer],
    ['JSON 이 아닌 글', () => toBuffer('열 맞춤 아님')],
    ['최상위가 배열', () => encode([validFile()])],
    ['최상위 칸이 하나 더 있는 파일', () => encode({ ...validFile(), extra: 1 })],
    ['__proto__ 칸이 든 파일', () => toBuffer(JSON.stringify(validFile()).slice(0, -1) + ',"__proto__":{}}')],
    ['version 이 2', () => encode({ ...validFile(), version: 2 })],
    ['courier 가 빠진 짝', () => encode({ ...validFile(), pairs: [{ market: 'smartstore', mappings: PAIR.mappings }] })],
    ['모르는 마켓', () => encode({ ...validFile(), pairs: [{ ...PAIR, market: 'unknown' }] })],
    ['같은 짝이 두 번', () => encode({ ...validFile(), pairs: [PAIR, PAIR] })],
    ['방향이 하나도 없는 짝', () => encode({ ...validFile(), pairs: [{ ...PAIR, mappings: {} }] })],
    ['모르는 방향 칸이 든 짝', () => encode({ ...validFile(), pairs: [{ ...PAIR, mappings: { to_courier: MAPPING, to_other: MAPPING } }] })],
    ['열 맞춤에 칸이 하나 더', () => encode({ ...validFile(), pairs: [{ ...PAIR, mappings: { to_courier: { ...MAPPING, cells: ['값'] } } }] })],
    ['머리글 길이가 256자 초과', () => encode({
      ...validFile(),
      pairs: [{ ...PAIR, mappings: { to_courier: { ...MAPPING, sourceHeaders: ['가'.repeat(257), '수취인명'] } } }],
    })],
    ['pairs 길이가 targetHeaders 와 다름', () => encode({
      ...validFile(),
      pairs: [{ ...PAIR, mappings: { to_courier: { ...MAPPING, pairs: [MAPPING.pairs[0]] } } }],
    })],
    ['target 이 같은 순서의 targetHeaders 와 다름', () => encode({
      ...validFile(),
      pairs: [{ ...PAIR, mappings: { to_courier: { ...MAPPING, pairs: [MAPPING.pairs[1], MAPPING.pairs[0]] } } }],
    })],
    ['source 가 sourceHeaders 밖', () => encode({
      ...validFile(),
      pairs: [{ ...PAIR, mappings: { to_courier: { ...MAPPING, pairs: [{ target: '고객주문번호', source: '없는열' }, MAPPING.pairs[1]] } } }],
    })],
  ]

  it.each(INVALID_CASES)('%s 이면 예외 없이 invalid 를 돌려준다', (_name, makeBytes) => {
    expect(parseMappingFile(makeBytes())).toEqual({ ok: false, reason: 'invalid' })
  })

  it('내려받은 파일을 그대로 읽으면 처음 만든 파일과 같은 값이다', () => {
    const file = buildMappingFile(storeOf(pairOf('smartstore', 'cj'), pairOf('coupang', 'hanjin')))

    expect(parseMappingFile(serializeMappingFile(file).slice().buffer as ArrayBuffer)).toEqual({ ok: true, file })
  })

  it('1,048,576 바이트이면 크기 검사를 통과해 꼴이 맞는 파일로 읽힌다', () => {
    expect(parseMappingFile(paddedTo(MAPPING_FILE_MAX_BYTES))).toEqual({ ok: true, file: validFile() })
  })

  it('마켓 여섯과 택배사 여섯의 서른여섯 짝이 모두 든 파일을 읽는다', () => {
    const markets = ['smartstore', 'coupang', '11st', 'gmarket', 'auction', 'other'] as const
    const couriers = ['cj', 'epost', 'hanjin', 'logen', 'lotte', 'other'] as const
    const pairs = markets.flatMap((market) => couriers.map((courier) => ({ market, courier, mappings: { to_courier: MAPPING } })))

    const result = parseMappingFile(encode({ ...validFile(), pairs }))

    expect(result.ok && result.file.pairs).toHaveLength(36)
  })
})

describe('readMappingFile', () => {
  function sizedFile(size: number, arrayBuffer: () => Promise<ArrayBuffer>): File {
    return { size, arrayBuffer } as unknown as File
  }

  it('0 바이트 파일은 읽지 않고 invalid 이다', async () => {
    const arrayBuffer = vi.fn(async () => new ArrayBuffer(0))

    expect(await readMappingFile(sizedFile(0, arrayBuffer))).toEqual({ ok: false, reason: 'invalid' })
    expect(arrayBuffer).not.toHaveBeenCalled()
  })

  it('1,048,577 바이트 파일은 읽지 않고 invalid 이다', async () => {
    const arrayBuffer = vi.fn(async () => paddedTo(MAPPING_FILE_MAX_BYTES))

    expect(await readMappingFile(sizedFile(MAPPING_FILE_MAX_BYTES + 1, arrayBuffer))).toEqual({ ok: false, reason: 'invalid' })
    expect(arrayBuffer).not.toHaveBeenCalled()
  })

  it('꼴이 맞는 파일을 고르면 읽어서 파일 값을 돌려준다', async () => {
    const file = new File([serializeMappingFile(validFile()) as BlobPart], '열맞춤_20261201.json')

    expect(await readMappingFile(file)).toEqual({ ok: true, file: validFile() })
  })

  it('파일을 읽다가 실패해도 던지지 않고 invalid 이다', async () => {
    const failing = sizedFile(10, async () => {
      throw new Error('읽기 실패')
    })

    await expect(readMappingFile(failing)).resolves.toEqual({ ok: false, reason: 'invalid' })
  })
})
