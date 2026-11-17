// 저장소 영구화 요청 세기(TC-007·012, test-plan 1절 「영구화 요청 세기」).
// 문맥의 init script 가 navigator.storage.persisted·persist 를 시험 함수로 바꾸고 persist() 호출만 window.__persistCalls 에 센다.
import type { Page } from 'playwright'

/** persist 가 false 를 주면 denied, 예외를 던지면 throws, 함수가 없으면 unsupported, persisted() 가 true 면 persisted */
export type PersistMode = 'denied' | 'throws' | 'unsupported' | 'persisted'

/** context.addInitScript 에 넣을 글자. 문서를 새로 열 때마다 호출 수가 0 에서 다시 시작한다 */
export function persistCounterScript(mode: PersistMode): string {
  return `(() => {
    window.__persistCalls = 0;
    const mode = ${JSON.stringify(mode)};
    const storage = navigator.storage;
    if (!storage) return;
    Object.defineProperty(storage, 'persisted', {
      configurable: true,
      value: () => Promise.resolve(mode === 'persisted'),
    });
    if (mode === 'unsupported') {
      Object.defineProperty(storage, 'persist', { configurable: true, value: undefined });
      return;
    }
    Object.defineProperty(storage, 'persist', {
      configurable: true,
      value: () => {
        window.__persistCalls += 1;
        if (mode === 'throws') return Promise.reject(new Error('persist 거부'));
        return Promise.resolve(mode === 'persisted');
      },
    });
  })();`
}

/** persist() 를 부른 횟수. 못 읽으면 -1 이다 */
export async function persistCalls(page: Page): Promise<number> {
  try {
    return await page.evaluate(() => {
      const value = (window as unknown as { __persistCalls?: unknown }).__persistCalls
      return typeof value === 'number' ? value : -1
    })
  } catch {
    return -1
  }
}
