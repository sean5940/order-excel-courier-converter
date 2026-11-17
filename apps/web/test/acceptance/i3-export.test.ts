// 세 번째 증분 열 맞춤 파일 내려받기 인수 시험(TC-order-excel-courier-converter-i3-001·010·002).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 다시 올린 요소와 열 맞춤 파일 요소는 keyI3, 이전 Key 는 keyI2 로만 요소를 찾는다.
// 열 맞춤 파일(.json)과 변환 결과(.xlsx)는 download 의 확장자로 구분한다(test-plan 1절).
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import { courierTemplateFile, orderFile, replyFile, sheetFile } from './support/excel'
import { ORDER_MAPPING, convertOrderNew, convertOrderSaved, convertReplyNew, setupAcceptanceEnv } from './support/flows'
import { expectDownloadsOfKind, readJsonDownload } from './support/downloads'
import {
  COUPANG_HANJIN_MAPPING,
  COUPANG_HANJIN_SEED,
  I3_TEXT,
  SMARTSTORE_CJ,
  SMARTSTORE_CJ_COURIER_MAPPING,
  SMARTSTORE_CJ_SEED,
} from './support/mapping-fixtures'
import { seedV2Store, v2Store } from './support/storage'
import {
  acceptConsent,
  clickKey,
  currentLocation,
  expectEvent,
  expectNoNewEvent,
  expectNotVisible,
  expectRecordedBefore,
  expectText,
  expectTextContains,
  expectVisible,
  expectVisibleCount,
  gotoPath,
  keyI3,
  trackDownloads,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const ROW = keyI3('03', 'mapping_row')
const TRANSFER_PANEL = keyI3('03', 'transfer_panel')
const TRANSFER_TITLE = '열 맞춤 파일'

/** 「열 맞춤 파일」 패널 안에 글자가 정확히 title 인 요소가 보인다 */
async function expectPanelTitle(page: Page, title: string): Promise<void> {
  const probe = async () => {
    try {
      const found = page.locator(TRANSFER_PANEL).getByText(title, { exact: true })
      for (let i = 0; i < (await found.count()); i += 1) if (await found.nth(i).isVisible()) return true
      return false
    } catch {
      return false
    }
  }
  const visible = await waitUntil(probe, (v) => v)
  expect(visible, `${TRANSFER_PANEL} 안에 「${title}」 제목이 보여야 한다`).toBe(true)
}

type ExportedPair = { market?: unknown; courier?: unknown; mappings?: Record<string, unknown> }

/** 내려받은 JSON 의 pairs 배열. 배열이 아니면 단언 실패로 끝낸다 */
function exportedPairs(json: unknown): ExportedPair[] {
  const pairs = (json as { pairs?: unknown } | null)?.pairs
  expect(Array.isArray(pairs), '열 맞춤 파일에 pairs 배열이 있어야 한다').toBe(true)
  return Array.isArray(pairs) ? (pairs as ExportedPair[]) : []
}

/** 마켓·택배사가 맞는 짝. 없으면 단언 실패로 끝낸다 */
function pairOf(pairs: ExportedPair[], market: string, courier: string): ExportedPair {
  const found = pairs.find((pair) => pair.market === market && pair.courier === courier)
  expect(found, `${market}·${courier} 짝이 파일에 있어야 한다`).toBeDefined()
  return found ?? {}
}

function directionsOf(pair: ExportedPair): string[] {
  return Object.keys(pair.mappings ?? {}).sort()
}

describe('UX-order-excel-courier-converter-i3-01·02·03 열 맞춤 파일 내려받기', () => {
  test(
    'TC-order-excel-courier-converter-i3-001 변환 결과에서 저장된 모든 짝의 열 맞춤 파일을 내려받는다',
    async () => {
      const { context, recorder } = await env.harness()
      await seedV2Store(context, v2Store([COUPANG_HANJIN_SEED]))
      const page = await context.newPage()

      // 1. 변환 전에는 결과 패널·내려받기 버튼이 없고 제안 이벤트도 없다
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await expectNotVisible(page, keyI3('01', 'result_panel'))
      await expectNotVisible(page, keyI3('01', 'export_button'))
      await expectNoNewEvent(recorder, 'mapping_export_offer')

      // 2·3. 새 짝으로 변환하면 결과 패널과 안내가 뜨고 제안 이벤트가 변환 완료 뒤에 한 건 기록된다
      // 5단계 원문은 품목명을 source: null 로 기대한다. 01 화면이 품목명에 비슷한 열을 미리 골라 둘 수 있어서
      // 2단계에서 네 짝을 정한 뒤 품목명 행은 「비워 두기」(value '')로 비워 둔다.
      const order = orderFile('TC001', 20)
      const converted = await convertOrderNew(page, {
        order: order.file,
        template: courierTemplateFile(),
        newPair: true,
        mapping: [...ORDER_MAPPING, ['품목명', '']],
      })
      await expectDownloadsOfKind(converted, 'xlsx', 1)
      await expectVisible(page, keyI3('01', 'result_panel'))
      await expectText(page, keyI3('01', 'result_title'), I3_TEXT.resultTitle)
      await expectText(page, keyI3('01', 'export_note'), I3_TEXT.exportNote)
      await expectText(page, keyI3('01', 'export_button'), I3_TEXT.exportButton)
      const [complete] = await expectEvent(recorder, 'convert_complete', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'ep.mapping_source': 'new',
      })
      const [offer] = await expectEvent(recorder, 'mapping_export_offer', { 'ep.place': 'result', 'epn.pair_count': '2' })
      expectRecordedBefore(recorder, complete, offer, 'mapping_export_offer 가 convert_complete 뒤에 기록된다')

      // 4. 같은 짝으로 한 번 더 변환해도 제안 이벤트는 페이지 로드 안에서 한 건이다
      const again = await convertOrderSaved(page, order.file, SMARTSTORE_CJ)
      await expectDownloadsOfKind(again, 'xlsx', 1)
      await expectVisible(page, keyI3('01', 'result_panel'))
      await expectNoNewEvent(recorder, 'mapping_export_offer', {}, 1)

      // 5. 내려받기 버튼을 누르면 두 짝이 든 열 맞춤 파일이 내려받아진다
      const exported = trackDownloads(page)
      await clickKey(page, keyI3('01', 'export_button'))
      const [json] = await expectDownloadsOfKind(exported, 'json', 1)
      expect(json.suggestedFilename(), '열 맞춤 파일 이름').toMatch(/^열맞춤_/)
      const parsed = await readJsonDownload(json)
      const pairs = exportedPairs(parsed)
      expect(Object.keys(parsed as Record<string, unknown>).sort(), '최상위 칸').toEqual(['format', 'pairs', 'version'])
      expect((parsed as Record<string, unknown>).format, 'format').toBe('oecc-column-mappings')
      expect((parsed as Record<string, unknown>).version, 'version').toBe(1)
      expect(pairs, '짝 수').toHaveLength(2)
      const smartstore = pairOf(pairs, 'smartstore', 'cj')
      expect(directionsOf(smartstore), '스마트스토어·CJ대한통운 짝의 방향').toEqual(['to_courier'])
      expect(smartstore.mappings?.to_courier, '2단계에서 정한 네 짝과 품목명 null').toEqual(SMARTSTORE_CJ_COURIER_MAPPING)
      const coupang = pairOf(pairs, 'coupang', 'hanjin')
      expect(coupang.mappings?.to_courier, '심은 쿠팡·한진 열 맞춤').toEqual(COUPANG_HANJIN_MAPPING)
      await expectEvent(recorder, 'mapping_export', { 'epn.pair_count': '2' })
      expect(currentLocation(page).path, '화면 주소').toBe('/')
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-010 송장 회신→마켓 변환 결과에서도 열 맞춤 파일을 내려받는다',
    async () => {
      const { context, recorder } = await env.harness()
      await seedV2Store(context, v2Store([COUPANG_HANJIN_SEED]))
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/reverse')
      await acceptConsent(page)

      const reply = replyFile('TC010', 10)
      const template = sheetFile('스마트스토어견본-TC010.xlsx', ['상품주문번호', '택배사', '송장번호'], [])
      const converted = await convertReplyNew(page, {
        reply: reply.file,
        template: template.file,
        market: '스마트스토어',
        courier: 'CJ대한통운',
        newPair: true,
        mapping: [
          ['상품주문번호', '고객주문번호'],
          ['송장번호', '운송장번호'],
        ],
      })
      await expectDownloadsOfKind(converted, 'xlsx', 1)
      await expectVisible(page, keyI3('02', 'result_panel'))
      await expectText(page, keyI3('02', 'result_title'), I3_TEXT.resultTitle)
      await expectText(page, keyI3('02', 'export_note'), I3_TEXT.exportNote)
      await expectText(page, keyI3('02', 'export_button'), I3_TEXT.exportButton)
      const [complete] = await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_market' })
      const [offer] = await expectEvent(recorder, 'mapping_export_offer', { 'ep.place': 'result', 'epn.pair_count': '2' })
      expectRecordedBefore(recorder, complete, offer, 'mapping_export_offer 가 convert_complete 뒤에 기록된다')

      const exported = trackDownloads(page)
      await clickKey(page, keyI3('02', 'export_button'))
      const [json] = await expectDownloadsOfKind(exported, 'json', 1)
      const pairs = exportedPairs(await readJsonDownload(json))
      expect(pairs, '짝 수').toHaveLength(2)
      expect(directionsOf(pairOf(pairs, 'smartstore', 'cj')), '스마트스토어·CJ대한통운 짝의 방향').toContain('to_market')
      expect(directionsOf(pairOf(pairs, 'coupang', 'hanjin')), '쿠팡·한진 짝의 방향').toEqual(['to_courier'])
      await expectEvent(recorder, 'mapping_export', { 'epn.pair_count': '2' })
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-002 관리 화면은 저장된 매핑이 있으면 내려받기와 들여오기를, 없으면 들여오기만 보인다',
    async () => {
      // (가) 저장된 짝이 둘이고 줄이 셋인 문맥
      const saved = await env.harness()
      await seedV2Store(saved.context, v2Store([COUPANG_HANJIN_SEED, SMARTSTORE_CJ_SEED]))
      const page = await saved.context.newPage()
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page)
      await expectText(page, keyI3('03', 'screen_title'), '저장한 열 맞춤')
      await expectVisible(page, TRANSFER_PANEL)
      // 「열 맞춤 파일」 제목에는 Key 가 없어 패널 안에서 글자가 정확히 그것인 요소로 찾는다(버튼 글자와 섞이지 않게 exact)
      await expectPanelTitle(page, TRANSFER_TITLE)
      await expectTextContains(page, TRANSFER_PANEL, I3_TEXT.transferNote)
      await expectText(page, keyI3('03', 'export_button'), I3_TEXT.exportButton)
      await expectText(page, keyI3('03', 'import_button'), I3_TEXT.importButton)
      // 두 버튼은 패널 안에 함께 보인다
      await expectVisibleCount(page, `${TRANSFER_PANEL} ${keyI3('03', 'export_button')}`, 1)
      await expectVisibleCount(page, `${TRANSFER_PANEL} ${keyI3('03', 'import_button')}`, 1)
      await expectVisibleCount(page, ROW, 3)

      await expectEvent(saved.recorder, 'mapping_export_offer', { 'ep.place': 'mappings', 'epn.pair_count': '2' })
      await expectNoNewEvent(saved.recorder, 'mapping_export_offer', {}, 1)

      const exported = trackDownloads(page)
      await clickKey(page, keyI3('03', 'export_button'))
      const [json] = await expectDownloadsOfKind(exported, 'json', 1)
      const pairs = exportedPairs(await readJsonDownload(json))
      expect(pairs, '짝 수').toHaveLength(2)
      expect(directionsOf(pairOf(pairs, 'smartstore', 'cj')), '스마트스토어·CJ대한통운 짝의 방향').toEqual(['to_courier', 'to_market'])
      await expectEvent(saved.recorder, 'mapping_export', { 'epn.pair_count': '2' })

      // (나) 아무것도 저장하지 않은 문맥
      const empty = await env.harness()
      const emptyPage = await empty.context.newPage()
      await gotoPath(emptyPage, env.server().baseUrl, '/mappings')
      await acceptConsent(emptyPage)
      await expectText(emptyPage, keyI3('03', 'empty_message'), I3_TEXT.emptyMessage)
      await expectText(emptyPage, keyI3('03', 'empty_link'), I3_TEXT.emptyLink)
      await expectTextContains(emptyPage, TRANSFER_PANEL, I3_TEXT.transferNoteEmpty)
      await expectText(emptyPage, keyI3('03', 'import_button'), I3_TEXT.importButton)
      await expectVisibleCount(emptyPage, `${TRANSFER_PANEL} ${keyI3('03', 'import_button')}`, 1)
      await expectNotVisible(emptyPage, keyI3('03', 'export_button'))
      await expectNoNewEvent(empty.recorder, 'mapping_export_offer')
    },
    180_000,
  )
})
