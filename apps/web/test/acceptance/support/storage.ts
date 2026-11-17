// 브라우저 저장본 심기·읽기(test-plan 1절 「v1 저장본 심기」, TC-i2-006·007·010).
// 키와 값의 꼴은 lib/mapping-store.ts 가 유지하는 v1 심볼(SavedMapping·mappingStorageKey)에서 가져와 타입 검사를 받는다.
// seedV1Mappings 는 v2 키(oecc.mappings.v2)를 넣지 않는다. v2 저장본은 seedV2Store 가 심는다.
import type { BrowserContext, Page } from 'playwright'
import type { Courier, Direction, Market } from '../../../lib/catalog'
import type { ColumnMapping } from '../../../lib/excel/convert'
import { mappingStorageKey, pairId, type MappingStoreV2, type SavedMapping } from '../../../lib/mapping-store'

export type { SavedMapping }

/** test-plan 1절이 이름으로 적은 v2 키. 구현 상수를 가져오지 않고 원문 글자로 둔다(블랙박스) */
const MAPPING_STORE_KEY = 'oecc.mappings.v2'

/**
 * 이전 증분 판에서 저장한 브라우저를 흉내 낸다. 첫 문서 전에 localStorage 에 v1 값을 넣는다.
 * init script 는 문서를 열 때마다 돈다. 앱이 v2 를 쓴 뒤나 v1 키가 이미 있으면 다시 넣지 않는다.
 * 그래야 지운 매핑이 다시 열 때 되살아나는지(TC-i2-007 5단계)를 시험 쪽 심기가 가리지 않는다.
 */
export async function seedV1Mappings(context: BrowserContext, mappings: SavedMapping[]): Promise<void> {
  const entries = mappings.map((mapping) => [mappingStorageKey(mapping.direction), JSON.stringify(mapping)] as [string, string])
  await context.addInitScript(
    ({ items, v2Key }) => {
      try {
        if (window.localStorage.getItem(v2Key) !== null) return
        for (const [name, value] of items) {
          if (window.localStorage.getItem(name) === null) window.localStorage.setItem(name, value)
        }
      } catch {
        // about:blank 처럼 저장소가 없는 문서다
      }
    },
    { items: entries, v2Key: MAPPING_STORE_KEY },
  )
}

/** 심을 짝 하나. savedAt 을 안 주면 방향마다 같은 기본 저장 시각을 쓴다 */
export type PairSeed = {
  market: Market
  courier: Courier
  lastUsedAt: string
  savedAt?: string
  mappings: Partial<Record<Direction, ColumnMapping>>
}

const DEFAULT_SAVED_AT = '2026-11-10T09:00:00.000Z'

/** 짝 목록으로 저장본 v2 값을 만든다. 짝 id 는 앱이 쓰는 pairId 규칙이다 */
export function v2Store(seeds: PairSeed[]): MappingStoreV2 {
  return {
    version: 2,
    pairs: seeds.map((seed) => ({
      id: pairId(seed.market, seed.courier),
      market: seed.market,
      courier: seed.courier,
      lastUsedAt: seed.lastUsedAt,
      mappings: Object.fromEntries(
        Object.entries(seed.mappings).map(([direction, mapping]) => [
          direction,
          { mapping, savedAt: seed.savedAt ?? DEFAULT_SAVED_AT },
        ]),
      ),
    })),
  }
}

/**
 * 첫 문서 전에 localStorage 에 저장본 v2 를 넣는다. init script 는 문서를 열 때마다 돈다.
 * 키가 이미 있으면 다시 넣지 않아야 앱이 쓴 저장본을 다음 문서 로드가 덮지 않는다(페이지 이동·날짜 이동 뒤에도 앱의 값이 남는다).
 */
export async function seedV2Store(context: BrowserContext, store: MappingStoreV2): Promise<void> {
  await context.addInitScript(
    ({ value, v2Key }) => {
      try {
        if (window.localStorage.getItem(v2Key) === null) window.localStorage.setItem(v2Key, value)
      } catch {
        // about:blank 처럼 저장소가 없는 문서다
      }
    },
    { value: JSON.stringify(store), v2Key: MAPPING_STORE_KEY },
  )
}

/** localStorage 의 한 키 값. 읽지 못하면 undefined, 없으면 null 이다 */
export async function localValue(page: Page, name: string): Promise<string | null | undefined> {
  try {
    return await page.evaluate((key) => window.localStorage.getItem(key), name)
  } catch {
    return undefined
  }
}

/** 앱이 쓴 저장본 v2. 읽지 못하거나 없거나 JSON 이 아니면 null 이다 */
export async function readStoreV2(page: Page): Promise<MappingStoreV2 | null> {
  const value = await localValue(page, MAPPING_STORE_KEY)
  if (typeof value !== 'string') return null
  try {
    return JSON.parse(value) as MappingStoreV2
  } catch {
    return null
  }
}

/** test-plan 이 이름으로 적은 안내 본 날 키. 구현 상수를 가져오지 않고 원문 글자로 둔다(블랙박스) */
const OFFER_DAY_KEY = 'oecc.offer_day.v1'

/** 견본 매핑 안내를 본 날(KST yyyy-MM-dd). 읽지 못하면 undefined, 없으면 null 이다 */
export async function offerDay(page: Page): Promise<string | null | undefined> {
  return localValue(page, OFFER_DAY_KEY)
}
