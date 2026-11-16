// 브라우저 준비와 네트워크 기록(test-plan 1·4절).
// - 컨텍스트: 시간대 Asia/Seoul, 로캘 ko-KR, 기본 창 1280×800.
// - GA4 수집 요청은 가로채 기록하고 204 로 답한다. 외부로 보내지 않는다. gtag.js 는 그대로 받는다.
import { chromium, type Browser, type BrowserContext, type Page, type Request } from 'playwright'

export type CollectedEvent = { name: string; params: Record<string, string>; at: number }

export type RecordedRequest = { url: string; headers: Record<string, string>; body: string }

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

/** GA4 수집 요청 하나를 이벤트 목록으로 푼다. 본문이 있으면 줄마다 이벤트 하나이고 URL 질의가 공통 값이다 */
export function parseCollect(url: string, body: string): CollectedEvent[] {
  const common = Object.fromEntries(new URL(url).searchParams.entries())
  const lines = body.split('\n').map((line) => line.trim()).filter((line) => line.length > 0)
  const chunks = lines.length > 0 ? lines.map((line) => ({ ...common, ...Object.fromEntries(new URLSearchParams(line).entries()) })) : [common]
  const at = Date.now()
  return chunks
    .filter((params) => typeof params.en === 'string')
    .map((params) => {
      const picked: Record<string, string> = {}
      for (const [key, value] of Object.entries(params)) {
        if (key.startsWith('ep.') || key.startsWith('epn.')) picked[key] = value
      }
      return { name: params.en, params: picked, at }
    })
}

function recordRequest(recorder: Recorder, request: Request) {
  let body = ''
  try {
    body = request.postData() ?? ''
  } catch {
    body = ''
  }
  recorder.requests.push({ url: request.url(), headers: request.headers(), body })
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
    await route.fulfill({ status: 204, body: '' })
  })
  context.on('request', (request) => recordRequest(recorder, request))
  return { context, recorder }
}

export function eventsNamed(recorder: Recorder, name: string): CollectedEvent[] {
  return recorder.events.filter((event) => event.name === name)
}

export type { Browser, BrowserContext, Page }
