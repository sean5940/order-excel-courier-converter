// 여러 TC 가 되풀이하는 동작 순서. 관측(단언)은 각 TC 가 직접 한다.
// 이전 Key 는 keyI2, 세 번째 증분이 다시 올린 변환 버튼은 keyI3 로 찾는다.
import { afterAll, afterEach, beforeAll } from 'vitest'
import type { Download, Page } from 'playwright'
import { launchBrowser, newHarness, type Browser, type Harness } from './browser'
import { clearEmulator } from './emulator'
import type { FilePayload } from './excel'
import { chooseMapping, clickKey, fillKey, keyI2, keyI3, selectByLabel, trackDownloads, uploadTo } from './ui'
import { startStaticServer, type StaticServer } from './server'

/** TC-001 의 열 맞춤(대상 열 ← 원본 열) */
export const ORDER_MAPPING: Array<[string, string]> = [
  ['받는분성명', '수취인명'],
  ['받는분전화번호', '수취인연락처'],
  ['받는분주소', '배송지주소'],
  ['고객주문번호', '주문번호'],
]

/** TC-002 의 열 맞춤 */
export const REPLY_MAPPING: Array<[string, string]> = [
  ['주문번호', '고객주문번호'],
  ['송장번호', '운송장번호'],
]

/**
 * 공통 머리: 정적 서버 띄우기·브라우저 띄우기·시험마다 컨텍스트 닫기와 에뮬레이터 비우기만 한다.
 * 화면 문구나 다른 task 몫 값은 여기서 견주지 않는다.
 * 에뮬레이터 비우기는 emulator 를 켠 파일만 한다. 시험 파일은 병렬로 돌아서, 에뮬레이터를 안 쓰는 파일이
 * 비우면 사전 등록 시험이 쓴 문서를 읽기 전에 지울 수 있다.
 */
export function setupAcceptanceEnv(options: { emulator?: boolean } = {}): {
  server: () => StaticServer
  browser: () => Browser
  harness: (options?: { viewport?: { width: number; height: number } }) => Promise<Harness>
} {
  let server: StaticServer | null = null
  let browser: Browser | null = null
  const opened: Harness[] = []

  beforeAll(async () => {
    server = await startStaticServer()
    browser = await launchBrowser()
  }, 120_000)

  afterEach(async () => {
    while (opened.length > 0) {
      const harness = opened.pop()
      await harness?.context.close().catch(() => undefined)
    }
    if (options.emulator) await clearEmulator()
  }, 60_000)

  afterAll(async () => {
    await browser?.close().catch(() => undefined)
    await server?.close().catch(() => undefined)
  }, 60_000)

  return {
    server: () => server as StaticServer,
    browser: () => browser as Browser,
    harness: async (options) => {
      const created = await newHarness(browser as Browser, options)
      opened.push(created)
      return created
    },
  }
}

/** 저장한 짝 선택 상자의 새 짝 선택지(UXDR-0003 2절) */
export const NEW_PAIR = '새 짝 만들기'

/**
 * 01 화면에서 마켓·택배사를 고르고 두 파일을 올린 뒤 열을 맞춰 변환을 누른다.
 * newPair 면 먼저 01.pair_select 에서 「새 짝 만들기」 를 고른다(저장한 짝이 이미 있을 때).
 */
export async function convertOrderNew(
  page: Page,
  input: {
    order: FilePayload
    template: FilePayload
    market?: string
    courier?: string
    mapping?: Array<[string, string]>
    newPair?: boolean
  },
): Promise<Download[]> {
  const downloads = trackDownloads(page)
  if (input.newPair) await selectByLabel(page, keyI2('01', 'pair_select'), NEW_PAIR)
  await selectByLabel(page, keyI2('01', 'market_select'), input.market ?? '스마트스토어')
  await selectByLabel(page, keyI2('01', 'courier_select'), input.courier ?? 'CJ대한통운')
  await uploadTo(page, keyI2('01', 'order_upload'), input.order)
  await uploadTo(page, keyI2('01', 'template_upload'), input.template)
  for (const [target, source] of input.mapping ?? ORDER_MAPPING) {
    await chooseMapping(page, keyI2('01', 'mapping_panel'), target, source)
  }
  await clickKey(page, keyI3('01', 'convert_button'))
  return downloads
}

/** 02 화면에서 마켓·택배사를 고르고 회신 파일과 마켓 견본을 올린 뒤 열을 맞춰 변환을 누른다 */
export async function convertReplyNew(
  page: Page,
  input: {
    reply: FilePayload
    template: FilePayload
    market?: string
    courier?: string
    mapping?: Array<[string, string]>
    newPair?: boolean
  },
): Promise<Download[]> {
  const downloads = trackDownloads(page)
  if (input.newPair) await selectByLabel(page, keyI2('02', 'pair_select'), NEW_PAIR)
  await selectByLabel(page, keyI2('02', 'market_select'), input.market ?? '쿠팡')
  await selectByLabel(page, keyI2('02', 'courier_select'), input.courier ?? '한진')
  await uploadTo(page, keyI2('02', 'reply_upload'), input.reply)
  await uploadTo(page, keyI2('02', 'template_upload'), input.template)
  for (const [target, source] of input.mapping ?? REPLY_MAPPING) {
    await chooseMapping(page, keyI2('02', 'mapping_panel'), target, source)
  }
  await clickKey(page, keyI3('02', 'convert_button'))
  return downloads
}

/**
 * 저장된 열 맞춤이 있는 상태에서 주문 엑셀만 올리고 고치지 않은 채 변환한다.
 * pair 를 주면 먼저 01.pair_select 에서 그 짝을 고른다.
 */
export async function convertOrderSaved(page: Page, order: FilePayload, pair?: string): Promise<Download[]> {
  const downloads = trackDownloads(page)
  if (pair) await selectByLabel(page, keyI2('01', 'pair_select'), pair)
  await uploadTo(page, keyI2('01', 'order_upload'), order)
  await clickKey(page, keyI3('01', 'convert_button'))
  return downloads
}

/** 암호 패널의 입력란에 암호를 넣고 「파일 열기」 를 누른다(screen 01·02) */
export async function unlockWith(page: Page, screen: '01' | '02', password: string): Promise<void> {
  await fillKey(page, keyI2(screen, 'password_input'), password)
  await clickKey(page, keyI2(screen, 'unlock_button'))
}
