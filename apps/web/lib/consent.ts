import { measurementId, setAnalyticsGate } from './analytics'

export type ConsentState = 'unknown' | 'granted' | 'denied'
export const CONSENT_STORAGE_KEY = 'oecc.consent.v1'

let gtagLoaded = false

function resolveStorage(storage?: Storage): Storage | undefined {
  if (storage) return storage
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

function loadGtag(id: string): void {
  if (gtagLoaded || id === '' || typeof document === 'undefined') return
  gtagLoaded = true

  const dataLayer = (window.dataLayer ??= [])
  window.gtag = function () {
    // gtag.js 는 배열이 아니라 arguments 객체를 명령으로 읽는다. 나머지 매개변수로 바꾸면 명령이 무시된다.
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

function apply(state: Exclude<ConsentState, 'unknown'>): void {
  if (state === 'granted') {
    loadGtag(measurementId())
    setAnalyticsGate('granted')
  } else {
    setAnalyticsGate('denied')
  }
}

export function getConsent(storage?: Storage): ConsentState {
  try {
    const value = resolveStorage(storage)?.getItem(CONSENT_STORAGE_KEY)
    return value === 'granted' || value === 'denied' ? value : 'unknown'
  } catch {
    return 'unknown'
  }
}

export function setConsent(state: Exclude<ConsentState, 'unknown'>, storage?: Storage): void {
  try {
    resolveStorage(storage)?.setItem(CONSENT_STORAGE_KEY, state)
  } catch {
    // 저장하지 못해도 이번 방문의 동의 판정은 그대로 적용한다.
  }
  apply(state)
}

export function applyStoredConsent(storage?: Storage): ConsentState {
  const state = getConsent(storage)
  if (state !== 'unknown') apply(state)
  return state
}
