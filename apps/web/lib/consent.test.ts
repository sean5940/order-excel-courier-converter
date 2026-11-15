import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const MEASUREMENT_ID = 'G-TEST000000'

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  } as unknown as Storage
}

function throwingStorage(): Storage {
  return {
    getItem: () => {
      throw new Error('storage blocked')
    },
    setItem: () => {
      throw new Error('storage blocked')
    },
  } as unknown as Storage
}

async function loadModules(measurementId: string = MEASUREMENT_ID) {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', measurementId)
  const consent = await import('./consent')
  const analytics = await import('./analytics')
  return { consent, analytics }
}

describe('consent', () => {
  const appendChild = vi.fn()
  let fakeWindow: { dataLayer?: unknown[]; gtag?: unknown }

  beforeEach(() => {
    appendChild.mockReset()
    fakeWindow = {}
    vi.stubGlobal('window', fakeWindow)
    vi.stubGlobal('document', { createElement: () => ({}), head: { appendChild } })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  describe('getConsent', () => {
    it('저장값이 없거나 granted·denied 가 아니면 unknown 을 돌려준다', async () => {
      const { consent } = await loadModules()

      expect(consent.getConsent(fakeStorage())).toBe('unknown')
      expect(consent.getConsent(fakeStorage({ [consent.CONSENT_STORAGE_KEY]: 'maybe' }))).toBe('unknown')
    })

    it('저장소를 읽다 예외가 나도 unknown 을 돌려준다', async () => {
      const { consent } = await loadModules()

      expect(consent.getConsent(throwingStorage())).toBe('unknown')
    })

    it('저장값이 granted 나 denied 이면 그대로 돌려준다', async () => {
      const { consent } = await loadModules()

      expect(consent.getConsent(fakeStorage({ [consent.CONSENT_STORAGE_KEY]: 'granted' }))).toBe('granted')
      expect(consent.getConsent(fakeStorage({ [consent.CONSENT_STORAGE_KEY]: 'denied' }))).toBe('denied')
    })
  })

  describe('setConsent', () => {
    it('허용하면 저장소에 granted 를 적는다', async () => {
      const { consent } = await loadModules()
      const storage = fakeStorage()

      consent.setConsent('granted', storage)

      expect(storage.getItem(consent.CONSENT_STORAGE_KEY)).toBe('granted')
    })

    it('허용을 두 번 해도 gtag.js 스크립트는 한 번만 붙는다', async () => {
      const { consent } = await loadModules()

      consent.setConsent('granted', fakeStorage())
      consent.setConsent('granted', fakeStorage())

      expect(appendChild).toHaveBeenCalledTimes(1)
      expect(appendChild.mock.calls[0][0].src).toBe(`https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`)
    })

    it('허용하면 dataLayer 에 js 다음 config 가 들어가고 동의 전 이벤트는 그 뒤에 들어간다', async () => {
      const { consent, analytics } = await loadModules()
      analytics.track({ name: 'upload_view', params: { direction: 'to_courier' } })

      consent.setConsent('granted', fakeStorage())

      const commands = (fakeWindow.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>))
      expect(commands).toEqual([
        ['js', expect.any(Date)],
        ['config', MEASUREMENT_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false }],
        ['event', 'upload_view', { direction: 'to_courier' }],
      ])
    })

    it('거절하면 저장소에 denied 를 적는다', async () => {
      const { consent } = await loadModules()
      const storage = fakeStorage()

      consent.setConsent('denied', storage)

      expect(storage.getItem(consent.CONSENT_STORAGE_KEY)).toBe('denied')
    })

    it('거절하면 gtag.js 를 붙이지 않고 동의 전 이벤트도 보내지 않는다', async () => {
      const { consent, analytics } = await loadModules()
      analytics.track({ name: 'upload_view', params: { direction: 'to_courier' } })

      consent.setConsent('denied', fakeStorage())

      expect(appendChild).not.toHaveBeenCalled()
      expect(fakeWindow.dataLayer).toBeUndefined()
    })

    it('측정 ID 가 비어 있으면 허용해도 gtag.js 를 붙이지 않는다', async () => {
      const { consent } = await loadModules('')

      consent.setConsent('granted', fakeStorage())

      expect(appendChild).not.toHaveBeenCalled()
    })
  })

  describe('applyStoredConsent', () => {
    it('저장값이 granted 이면 gtag.js 를 한 번 붙이고 granted 를 돌려준다', async () => {
      const { consent } = await loadModules()

      const state = consent.applyStoredConsent(fakeStorage({ [consent.CONSENT_STORAGE_KEY]: 'granted' }))

      expect(state).toBe('granted')
      expect(appendChild).toHaveBeenCalledTimes(1)
    })

    it('저장소가 비어 있으면 unknown 을 돌려주고 gtag.js 를 붙이지 않는다', async () => {
      const { consent } = await loadModules()

      const state = consent.applyStoredConsent(fakeStorage())

      expect(state).toBe('unknown')
      expect(appendChild).not.toHaveBeenCalled()
    })
  })
})
