import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { requestPersistenceOnce, resetPersistenceOnceForTest } from './persist'

function fakeManager(parts: { persisted?: () => Promise<boolean>; persist?: () => Promise<boolean> }): StorageManager {
  return parts as unknown as StorageManager
}

describe('requestPersistenceOnce', () => {
  beforeEach(() => {
    resetPersistenceOnceForTest()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('이미 영구 저장소이면 already 를 돌려주고 persist 는 부르지 않는다', async () => {
    const persist = vi.fn(async () => true)

    const outcome = await requestPersistenceOnce(fakeManager({ persisted: async () => true, persist }))

    expect(outcome).toBe('already')
    expect(persist).not.toHaveBeenCalled()
  })

  it('persist 가 true 를 돌려주면 granted 이다', async () => {
    const outcome = await requestPersistenceOnce(fakeManager({ persisted: async () => false, persist: async () => true }))

    expect(outcome).toBe('granted')
  })

  it('persist 가 false 를 돌려주면 denied 이다', async () => {
    const outcome = await requestPersistenceOnce(fakeManager({ persisted: async () => false, persist: async () => false }))

    expect(outcome).toBe('denied')
  })

  it('persist 가 예외를 내도 던지지 않고 denied 이다', async () => {
    const persist = async (): Promise<boolean> => {
      throw new Error('거부')
    }

    await expect(requestPersistenceOnce(fakeManager({ persisted: async () => false, persist }))).resolves.toBe('denied')
  })

  it('persisted 확인이 예외를 내도 persist 를 불러 결과를 돌려준다', async () => {
    const persisted = async (): Promise<boolean> => {
      throw new Error('확인 실패')
    }

    const outcome = await requestPersistenceOnce(fakeManager({ persisted, persist: async () => true }))

    expect(outcome).toBe('granted')
  })

  it('persist 가 없는 브라우저이면 unsupported 이다', async () => {
    const outcome = await requestPersistenceOnce(fakeManager({ persisted: async () => false }))

    expect(outcome).toBe('unsupported')
  })

  it('저장소 관리자가 아예 없으면 unsupported 이다', async () => {
    vi.stubGlobal('navigator', {})

    expect(await requestPersistenceOnce()).toBe('unsupported')
  })

  it('두 번째 부름은 skipped 이고 persist 를 다시 부르지 않는다', async () => {
    const persist = vi.fn(async () => true)
    const manager = fakeManager({ persisted: async () => false, persist })
    await requestPersistenceOnce(manager)

    const second = await requestPersistenceOnce(manager)

    expect(second).toBe('skipped')
    expect(persist).toHaveBeenCalledTimes(1)
  })
})
