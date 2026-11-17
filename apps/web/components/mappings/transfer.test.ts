import { describe, expect, it } from 'vitest'
import type { ColumnMapping } from '../../lib/excel/convert'
import { MAPPING_FILE_FORMAT, type MappingFileV1 } from '../../lib/mapping-file'
import { listPairs, loadStore, MAPPING_STORE_KEY, pairId, type MappingStoreV2 } from '../../lib/mapping-store'
import { decideImport } from './transfer'

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  } as unknown as Storage
}

// 읽기는 되고 쓰기만 막힌 저장 공간
function readOnlyStorage(initial: Record<string, string>): Storage {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: () => {
      throw new Error('quota')
    },
  } as unknown as Storage
}

const TO_COURIER: ColumnMapping = {
  sourceHeaders: ['주문번호', '수취인명'],
  targetHeaders: ['고객주문번호', '받는분성명'],
  pairs: [
    { target: '고객주문번호', source: '주문번호' },
    { target: '받는분성명', source: '수취인명' },
  ],
}

const EMPTY_STORE: MappingStoreV2 = { version: 2, pairs: [] }

// 짝 둘(스마트스토어·CJ대한통운, 쿠팡·한진)이 든 파일
const TWO_PAIRS: MappingFileV1 = {
  format: MAPPING_FILE_FORMAT,
  version: 1,
  pairs: [
    { market: 'smartstore', courier: 'cj', mappings: { to_courier: TO_COURIER } },
    { market: 'coupang', courier: 'hanjin', mappings: { to_courier: TO_COURIER } },
  ],
}

const NOW = new Date('2026-11-18T03:00:00.000Z')

describe('열 맞춤 파일 들여오기', () => {
  it('꼴이 틀린 파일이면 오류이고 실패 결과와 짝 0개를 담은 이벤트 하나만 낸다', () => {
    const decision = decideImport({ ok: false, reason: 'invalid' }, NOW, fakeStorage())

    expect(decision).toEqual({ kind: 'invalid', events: [{ name: 'mapping_import', params: { result: 'invalid', pair_count: 0 } }] })
  })

  it('꼴이 맞는 파일을 들여오면 성공 이벤트 두 개를 들여온 짝 수와 함께 차례로 낸다', () => {
    const storage = fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(EMPTY_STORE) })
    const decision = decideImport({ ok: true, file: TWO_PAIRS }, NOW, storage)

    expect(decision.kind).toBe('imported')
    expect(decision.events).toEqual([
      { name: 'mapping_import', params: { result: 'ok', pair_count: 2 } },
      { name: 'mapping_import_ok', params: { pair_count: 2 } },
    ])
  })

  it('꼴이 맞는 파일을 들여오면 목록을 새로 그릴 저장본과 다시 읽은 저장본 모두에 파일의 짝이 들어 있다', () => {
    const storage = fakeStorage({ [MAPPING_STORE_KEY]: JSON.stringify(EMPTY_STORE) })
    const decision = decideImport({ ok: true, file: TWO_PAIRS }, NOW, storage)
    const reloaded = loadStore(storage)
    const expected = [pairId('smartstore', 'cj'), pairId('coupang', 'hanjin')].sort()

    expect(decision.kind === 'imported' && listPairs(decision.store).map((pair) => pair.id).sort()).toEqual(expected)
    expect(reloaded.ok && listPairs(reloaded.store).map((pair) => pair.id).sort()).toEqual(expected)
  })

  it('꼴은 맞는데 저장 공간 쓰기가 막히면 저장 실패이고 이벤트를 내지 않는다', () => {
    const storage = readOnlyStorage({ [MAPPING_STORE_KEY]: JSON.stringify(EMPTY_STORE) })

    expect(decideImport({ ok: true, file: TWO_PAIRS }, NOW, storage)).toEqual({ kind: 'storage_failed', events: [] })
  })
})
