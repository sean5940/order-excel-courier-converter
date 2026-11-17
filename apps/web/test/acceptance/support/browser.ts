// 브라우저 준비와 네트워크 기록(test-plan 1·4절).
// - 컨텍스트: 시간대 Asia/Seoul, 로캘 ko-KR, 기본 창 1280×800.
// - GA4 수집 요청은 가로채 기록하고 204 로 답한다. 외부로 보내지 않는다. gtag.js 는 그대로 받는다.
import { chromium, type Browser, type BrowserContext, type Page, type Request } from 'playwright'

export type CollectedEvent = { name: string; params: Record<string, string>; at: number }

export type RecordedRequest = { url: string; method: string; headers: Record<string, string>; body: string }

export type Recorder = {
  events: CollectedEvent[]
  /** 수집 요청의 URL·본문 원문. 이메일·셀 값이 실리지 않았는지 볼 때 쓴다 */
  rawCollects: string[]
  /** 컨텍스트의 모든 페이지가 낸 요청 */
  requests: RecordedRequest[]
}

export type Harness = { context: BrowserContext; recorder: Recorder }

const COLLECT_URL = /^https:\/\/([^/]+\.)?(google-analytics\.com|analytics\.google\.com)\/g\/collect/

export async function launchBrowser(): Promise<Browser> {
  return chromium.launch({ headless: true })
}

const isEventParam = (name: string) => name.startsWith('ep.') || name.startsWith('epn.')

function pickEventParams(params: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(params).filter(([name]) => isEventParam(name)))
}

/**
 * GA4 수집 요청 하나를 이벤트 목록으로 푼다.
 * - URL 질의에 en 이 있으면 그것이 이벤트 하나이고 URL 의 ep.·epn. 은 그 이벤트 몫이다.
 * - 본문은 줄마다 이벤트 하나다. URL 에 en 이 없으면 URL 의 ep.·epn. 을 모든 본문 이벤트의 공통 값으로 본다.
 */
export function parseCollect(url: string, body: string): CollectedEvent[] {
  const query = Object.fromEntries(new URL(url).searchParams.entries())
  const lines = body
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => Object.fromEntries(new URLSearchParams(line).entries()))
  const at = Date.now()
  const events: CollectedEvent[] = []
  const urlHasEvent = typeof query.en === 'string'
  if (urlHasEvent) events.push({ name: query.en, params: pickEventParams(query), at })
  const shared = urlHasEvent ? {} : pickEventParams(query)
  for (const line of lines) {
    if (typeof line.en !== 'string') continue
    events.push({ name: line.en, params: { ...shared, ...pickEventParams(line) }, at })
  }
  return events
}

function recordRequest(recorder: Recorder, request: Request) {
  let body = ''
  try {
    body = request.postData() ?? ''
  } catch {
    body = ''
  }
  recorder.requests.push({ url: request.url(), method: request.method(), headers: request.headers(), body })
}

export async function newHarness(
  browser: Browser,
  options: { viewport?: { width: number; height: number } } = {},
): Promise<Harness> {
  const context = await browser.newContext({
    timezoneId: 'Asia/Seoul',
    locale: 'ko-KR',
    viewport: options.viewport ?? { width: 1280, height: 800 },
    acceptDownloads: true,
  })
  const recorder: Recorder = { events: [], rawCollects: [], requests: [] }
  await context.route(COLLECT_URL, async (route) => {
    const request = route.request()
    const body = request.postData() ?? ''
    recorder.rawCollects.push(`${request.url()}\n${body}`)
    recorder.events.push(...parseCollect(request.url(), body))
    // 페이지·컨텍스트를 닫는 사이에 온 요청은 응답할 대상이 없다. 그 거부가 처리되지 않은 오류로 남지 않게 삼킨다
    await route.fulfill({ status: 204, body: '' }).catch(() => undefined)
  })
  context.on('request', (request) => recordRequest(recorder, request))
  return { context, recorder }
}

export function eventsNamed(recorder: Recorder, name: string): CollectedEvent[] {
  return recorder.events.filter((event) => event.name === name)
}

/**
 * 수집 기록 매개변수 키의 정렬된 중복 없는 목록. ep.·epn. 접두는 뗀다.
 * names 를 주면 그 이름의 이벤트만 본다.
 */
export function eventParamKeys(recorder: Recorder, names?: string[]): string[] {
  const keys = new Set<string>()
  for (const event of recorder.events) {
    if (names && !names.includes(event.name)) continue
    for (const name of Object.keys(event.params)) keys.add(name.replace(/^epn?\./, ''))
  }
  return Array.from(keys).sort()
}

export type { Browser, BrowserContext, Page }
