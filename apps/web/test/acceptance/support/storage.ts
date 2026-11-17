// 브라우저 저장본 심기·읽기(test-plan 1절 「v1 저장본 심기」, TC-i2-006·007·010).
// 키와 값의 꼴은 lib/mapping-store.ts 가 유지하는 v1 심볼(SavedMapping·mappingStorageKey)에서 가져와 타입 검사를 받는다.
// v2 키(oecc.mappings.v2)는 넣지 않는다.
import type { BrowserContext, Page } from 'playwright'
import { mappingStorageKey, type SavedMapping } from '../../../lib/mapping-store'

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

/** localStorage 의 한 키 값. 읽지 못하면 undefined, 없으면 null 이다 */
export async function localValue(page: Page, name: string): Promise<string | null | undefined> {
  try {
    return await page.evaluate((key) => window.localStorage.getItem(key), name)
  } catch {
    return undefined
  }
}
