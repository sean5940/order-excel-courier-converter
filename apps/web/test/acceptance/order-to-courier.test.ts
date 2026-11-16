// UX-order-excel-courier-converter-01 주문을 택배 양식으로 화면의 인수 시험.
// TC 문장은 context/TASK-0d.md 2절(test-plan 2절) 원문이다.
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import type { Download, Page } from 'playwright'
import { eventsNamed } from './support/browser'
import {
  COURIER_TEMPLATE_HEADERS,
  ORDER_HEADERS,
  courierTemplateFile,
  makeText,
  makeXlsx,
  orderFile,
  orderRows,
  type FilePayload,
} from './support/excel'
import { convertOrderNew, convertOrderSaved, setupAcceptanceEnv } from './support/flows'
import {
  acceptConsent,
  attemptUpload,
  chooseMapping,
  clickKey,
  expectDownloads,
  expectEnabled,
  expectEvent,
  expectNoDownloadFor,
  expectNotVisible,
  expectPageText,
  expectText,
  expectTextContains,
  expectVisible,
  eventsMatching,
  gotoPath,
  key,
  progressObserverScript,
  progressSeen,
  readDownload,
  selectedLabel,
  sleep,
  trackDownloads,
  uploadTo,
} from './support/ui'

const env = setupAcceptanceEnv()

const ENCRYPTED_FIXTURE = fileURLToPath(new URL('./fixtures/encrypted-smartstore.xlsx', import.meta.url))

/** 오류·암호 안내 상태에서 열 맞추기와 변환 버튼이 없고, 견본을 올려도 5초 동안 내려받기가 없다 */
async function expectNoConversion(page: Page, downloads: Download[]) {
  await expectNotVisible(page, key('01', 'mapping_panel'))
  await expectNotVisible(page, key('01', 'convert_button'))
  const before = downloads.length
  await uploadTo(page, key('01', 'template_upload'), courierTemplateFile())
  await expectNoDownloadFor(downloads, before, 5_000)
}

describe('UX-order-excel-courier-converter-01 주문을 택배 양식으로', () => {
  test(
    'TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다',
    async () => {
      const { context, recorder } = await env.harness()
      await context.addInitScript(progressObserverScript(key('01', 'progress')))
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)

      const { file: order, rows } = orderFile('TC001', 20)
      const downloads = await convertOrderNew(page, { order, template: courierTemplateFile() })
      await expectDownloads(downloads, 1)

      expect(await progressSeen(page), '진행 표시가 DOM 에 나타난 적이 있어야 한다').toBe(true)

      const grid = await readDownload(downloads[0])
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 견본 머리글 순서').toEqual(COURIER_TEMPLATE_HEADERS)
      const data = grid.slice(1)
      expect(data, '데이터 행 수').toHaveLength(20)
      rows.forEach((source, i) => {
        const [orderNo, name, phone, address] = source
        const row = data[i]
        expect(row[1].v, `행 ${i + 1} 받는분전화번호`).toBe(phone)
        expect(row[1].v.startsWith('0'), `행 ${i + 1} 받는분전화번호가 0 으로 시작`).toBe(true)
        expect(row[1].t, `행 ${i + 1} 받는분전화번호 셀 타입`).toBe('s')
        expect(row[3].v, `행 ${i + 1} 고객주문번호`).toBe(orderNo)
        expect(row[0].v, `행 ${i + 1} 받는분성명`).toBe(name)
        expect(row[2].v, `행 ${i + 1} 받는분주소`).toBe(address)
      })

      await expectEvent(recorder, 'upload_view', { 'ep.direction': 'to_courier' })
      await expectEvent(recorder, 'convert_complete', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
        'ep.mapping_source': 'new',
      })

      await expectText(page, key('01', 'privacy_note'), '파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요.')
      await expectPageText(page, '송장 엑셀 변환기')
    },
    120_000,
  )

  test(
    'TC-order-excel-courier-converter-003 저장된 매핑이 탭을 닫았다 다시 연 뒤 자동 적용된다',
    async () => {
      const { context, recorder } = await env.harness()
      const first = await context.newPage()
      await gotoPath(first, env.server().baseUrl, '/')
      await acceptConsent(first)
      const firstDownloads = await convertOrderNew(first, { order: orderFile('TC003', 20).file, template: courierTemplateFile() })
      await expectDownloads(firstDownloads, 1)
      // 열 맞춤 저장이 내려받기보다 늦게 끝날 수 있어 탭을 닫기 전에 잠깐 둔다
      await sleep(1_000)
      await first.close()

      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      const second = makeXlsx('orders-TC003-second.xlsx', [ORDER_HEADERS, ...orderRows('TC303', 10)])
      const downloads = trackDownloads(page)
      await uploadTo(page, key('01', 'order_upload'), second)

      await expectTextContains(page, key('01', 'saved_notice'), '저장해 둔 열 맞춤을 불러왔어요')
      await expectNotVisible(page, key('01', 'mapping_panel'))
      await expectEnabled(page, key('01', 'convert_button'))
      expect(await selectedLabel(page, key('01', 'market_select')), '마켓 선택 값').toBe('스마트스토어')
      expect(await selectedLabel(page, key('01', 'courier_select')), '택배사 선택 값').toBe('CJ대한통운')

      await clickKey(page, key('01', 'convert_button'))
      await expectDownloads(downloads, 1)
      const grid = await readDownload(downloads[0])
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 견본 머리글 순서').toEqual(COURIER_TEMPLATE_HEADERS)
      expect(grid.slice(1), '데이터 행 수').toHaveLength(10)

      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })
    },
    120_000,
  )

  test(
    'TC-order-excel-courier-converter-007 암호 걸린 주문 엑셀에 풀어 저장하는 안내가 보인다',
    async () => {
      const { context } = await env.harness()
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      const downloads = trackDownloads(page)
      const encrypted: FilePayload = {
        name: 'encrypted-smartstore.xlsx',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: await readFile(ENCRYPTED_FIXTURE),
      }

      // 올리기 결과는 이 TC 의 관측값이 아니다. 관측은 아래 locked_guide·locked_title 단언이 한다(task V4)
      await attemptUpload(page, key('01', 'order_upload'), encrypted)

      const guide = key('01', 'locked_guide')
      await expectVisible(page, guide)
      await expectText(page, key('01', 'locked_title'), '암호가 걸린 파일이에요')
      await expectTextContains(page, guide, '엑셀에서 파일을 열고 암호를 넣어요.')
      await expectTextContains(page, guide, '암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.')
      await expectTextContains(page, guide, '새로 저장한 파일을 여기에 다시 올려요.')
      await expectText(page, `${guide} ${key('01', 'reupload_button')}`, '파일 다시 올리기')

      await expectNoConversion(page, downloads)
    },
    120_000,
  )

  test(
    'TC-order-excel-courier-converter-008 읽을 수 없는 파일·빈 파일·빠진 열에 원인과 다시 올리기가 보인다',
    async () => {
      // 1. 엑셀이 아닌 파일
      const { context } = await env.harness()
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      const downloads = trackDownloads(page)
      await uploadTo(page, key('01', 'order_upload'), makeText('orders.txt', '주문번호 수취인명\nORD-TC008-0001 수취인TC008가\n'))
      await expectVisible(page, key('01', 'error_panel'))
      await expectText(page, key('01', 'error_title'), '엑셀 파일이 아니에요')
      await expectVisible(page, key('01', 'reupload_button'))
      await expectNoConversion(page, downloads)

      // 2. 머리글만 있고 주문 행이 0 인 파일
      await uploadTo(page, key('01', 'reupload_button'), makeXlsx('orders-empty.xlsx', [ORDER_HEADERS]))
      await expectText(page, key('01', 'error_title'), '주문 행이 없어요')
      await expectNoConversion(page, downloads)

      // 3. 새 컨텍스트에서 TC-001 과 같은 변환을 마친 뒤 수취인연락처 열을 뺀 파일
      const fresh = await env.harness()
      const second = await fresh.context.newPage()
      await gotoPath(second, env.server().baseUrl, '/')
      await acceptConsent(second, false)
      const firstDownloads = await convertOrderNew(second, { order: orderFile('TC008', 20).file, template: courierTemplateFile() })
      await expectDownloads(firstDownloads, 1)

      const missingHeaders = ORDER_HEADERS.filter((header) => header !== '수취인연락처')
      const missingRows = orderRows('TC808', 5).map((row) => row.filter((_, index) => index !== 2))
      const missingDownloads = trackDownloads(second)
      await uploadTo(second, key('01', 'order_upload'), makeXlsx('orders-missing.xlsx', [missingHeaders, ...missingRows]))
      await expectText(second, key('01', 'error_title'), '필요한 열을 찾지 못했어요')
      await expectTextContains(second, key('01', 'error_panel'), '수취인연락처')
      await expectNoConversion(second, missingDownloads)
    },
    120_000,
  )

  test(
    'TC-order-excel-courier-converter-009 첫 변환 다음 날부터 7일 안의 저장 매핑 변환에만 재변환 이벤트가 난다',
    async () => {
      const { context, recorder } = await env.harness()
      await context.clock.install({ time: new Date('2026-12-01T10:00:00+09:00') })
      const { file: order } = orderFile('TC009', 20)
      const repeats = () => eventsNamed(recorder, 'repeat_convert').length

      // 1. 첫 변환(새 매핑)
      const page1 = await context.newPage()
      await gotoPath(page1, env.server().baseUrl, '/')
      await acceptConsent(page1)
      await expectDownloads(await convertOrderNew(page1, { order, template: courierTemplateFile() }), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' })
      await sleep(3_000)
      expect(repeats(), '1단계 repeat_convert 수').toBe(0)
      await page1.close()

      // 2. 같은 날 21:00 저장 매핑 변환
      await context.clock.setSystemTime(new Date('2026-12-01T21:00:00+09:00'))
      const page2 = await context.newPage()
      await gotoPath(page2, env.server().baseUrl, '/')
      await expectDownloads(await convertOrderSaved(page2, order), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })
      await sleep(3_000)
      expect(repeats(), '2단계 repeat_convert 수(첫 변환 날 당일)').toBe(0)
      await page2.close()

      // 3. 다음 날 09:00 저장 매핑 변환
      await context.clock.setSystemTime(new Date('2026-12-02T09:00:00+09:00'))
      const page3 = await context.newPage()
      await gotoPath(page3, env.server().baseUrl, '/')
      await expectDownloads(await convertOrderSaved(page3, order), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' }, 2)
      const [repeat] = await expectEvent(recorder, 'repeat_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
      })
      const lastComplete = eventsMatching(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })[1]
      expect(recorder.events.indexOf(repeat), 'repeat_convert 가 convert_complete 뒤에 기록된다').toBeGreaterThan(
        recorder.events.indexOf(lastComplete),
      )
      await page3.close()

      // 4. 같은 날 10:00 열 맞춤을 고쳐 변환
      await context.clock.setSystemTime(new Date('2026-12-02T10:00:00+09:00'))
      const page4 = await context.newPage()
      await gotoPath(page4, env.server().baseUrl, '/')
      const downloads4 = trackDownloads(page4)
      await uploadTo(page4, key('01', 'order_upload'), order)
      await clickKey(page4, key('01', 'edit_mapping'))
      // 이미 맞춘 열 하나(받는분주소 ← 배송지주소)를 다른 원본 열로 바꾼다
      await chooseMapping(page4, key('01', 'mapping_panel'), '받는분주소', '상품명')
      await clickKey(page4, key('01', 'convert_button'))
      await expectDownloads(downloads4, 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' }, 2)
      await sleep(3_000)
      expect(repeats(), '4단계 뒤 repeat_convert 수').toBe(1)
      await page4.close()

      // 5. 첫 변환 다음 날부터 7일이 지난 날 저장 매핑 변환
      await context.clock.setSystemTime(new Date('2026-12-10T09:00:00+09:00'))
      const page5 = await context.newPage()
      await gotoPath(page5, env.server().baseUrl, '/')
      await expectDownloads(await convertOrderSaved(page5, order), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' }, 3)
      await sleep(3_000)
      expect(repeats(), '5단계 뒤 repeat_convert 수').toBe(1)
    },
    120_000,
  )
})
