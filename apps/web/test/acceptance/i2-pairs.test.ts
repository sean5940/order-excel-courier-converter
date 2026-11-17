// 두 번째 증분 저장한 짝 인수 시험(TC-order-excel-courier-converter-i2-004·005·008·009).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. 이전 Key 는 keyI2, 다시 올린 요소는 keyI3 로만 요소를 찾고,
// 짝은 01·02.pair_select 의 짝 이름 글자 선택지로 고른다(test-plan 1절).
import { describe, expect, test } from 'vitest'
import { eventsNamed } from './support/browser'
import { COURIER_TEMPLATE_HEADERS, ORDER_HEADERS, courierTemplateFile, orderRows, sheetFile } from './support/excel'
import { NEW_PAIR, convertOrderNew, convertOrderSaved, convertReplyNew, setupAcceptanceEnv } from './support/flows'
import {
  acceptConsent,
  chooseMapping,
  clickKey,
  expectDownloads,
  expectEvent,
  expectNoNewEvent,
  expectNotVisible,
  expectOptions,
  expectPageText,
  expectRecordedBefore,
  expectText,
  expectTextContains,
  expectVisible,
  gotoPath,
  keyI2,
  keyI3,
  readDownload,
  selectByLabel,
  trackDownloads,
  uploadTo,
} from './support/ui'

const env = setupAcceptanceEnv()

const SMARTSTORE_CJ = '스마트스토어와 CJ대한통운'
const COUPANG_HANJIN = '쿠팡과 한진'
const SAVED_NOTICE = '저장해 둔 열 맞춤을 불러왔어요'

/** 표지와 행 수로 만든 행. cells 가 행 i 의 셀을 만든다 */
function rowsOf(count: number, cells: (seq: string, i: number) => string[]): string[][] {
  return Array.from({ length: count }, (_, index) => cells(String(index + 1).padStart(4, '0'), index + 1))
}

describe('UX-order-excel-courier-converter-i2-01·02 저장한 짝', () => {
  test(
    'TC-order-excel-courier-converter-i2-004 두 번째 짝을 저장해도 첫 짝이 남고 고른 짝의 매핑이 적용된다',
    async () => {
      const { context, recorder } = await env.harness()
      const page = await context.newPage()

      // 1. 첫 짝(스마트스토어·CJ대한통운)
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await expectNotVisible(page, keyI2('01', 'pair_select'))
      const smartstore = sheetFile('주문-TC004.xlsx', ORDER_HEADERS, orderRows('TC004', 20))
      await expectDownloads(await convertOrderNew(page, { order: smartstore.file, template: courierTemplateFile() }), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.market': 'smartstore' })
      await expectNoNewEvent(recorder, 'pair_add')

      // 2. 새 짝(쿠팡·한진)
      await expectOptions(page, keyI2('01', 'pair_select'), [SMARTSTORE_CJ, NEW_PAIR])
      const coupangOrder = sheetFile(
        '쿠팡주문-TC004.xlsx',
        ['주문번호', '받는사람', '받는사람전화', '받는사람주소', '노출상품명'],
        rowsOf(15, (seq, i) => [`CPG-TC004-${seq}`, `받는사람TC004${String.fromCharCode(0xac00 + i)}`, `010-5004-${seq}`, `TC004쿠팡로 ${i}길`, `노출TC004-${seq}`]),
      )
      const hanjinTemplate = sheetFile('한진견본-TC004.xlsx', ['수하인명', '수하인전화', '수하인주소', '주문번호'], []).file
      const downloads2 = trackDownloads(page)
      await selectByLabel(page, keyI2('01', 'pair_select'), NEW_PAIR)
      await selectByLabel(page, keyI2('01', 'market_select'), '쿠팡')
      await selectByLabel(page, keyI2('01', 'courier_select'), '한진')
      await uploadTo(page, keyI2('01', 'order_upload'), coupangOrder.file)
      await uploadTo(page, keyI2('01', 'template_upload'), hanjinTemplate)
      await expectText(page, keyI2('01', 'new_pair_note'), '변환하면 이 짝의 열 맞춤이 새로 저장돼요. 저장한 다른 짝은 그대로 남아요.')
      const hanjinMapping: Array<[string, string]> = [
        ['수하인명', '받는사람'],
        ['수하인전화', '받는사람전화'],
        ['수하인주소', '받는사람주소'],
        ['주문번호', '주문번호'],
      ]
      for (const [target, source] of hanjinMapping) await chooseMapping(page, keyI2('01', 'mapping_panel'), target, source)
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads2, 1)
      const [coupangComplete] = await expectEvent(recorder, 'convert_complete', { 'ep.market': 'coupang', 'ep.courier': 'hanjin' })
      const [pairAdd] = await expectEvent(recorder, 'pair_add', { 'ep.market': 'coupang', 'ep.courier': 'hanjin' })
      expectRecordedBefore(recorder, coupangComplete, pairAdd, 'pair_add 가 convert_complete 뒤에 기록된다')

      // 3. 다시 열어 첫 짝을 고르고 주문 엑셀만 올린다
      await gotoPath(page, env.server().baseUrl, '/')
      await expectOptions(page, keyI2('01', 'pair_select'), [SMARTSTORE_CJ, COUPANG_HANJIN, NEW_PAIR])
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      const again = sheetFile('주문-TC004-다시.xlsx', ORDER_HEADERS, orderRows('TC404', 12))
      const downloads3 = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), again.file)

      // 4. 저장한 열 맞춤 적용
      await expectTextContains(page, keyI2('01', 'saved_notice'), SAVED_NOTICE)
      await expectNotVisible(page, keyI2('01', 'mapping_panel'))
      await expectNotVisible(page, keyI2('01', 'template_upload'))
      await expectNotVisible(page, keyI2('01', 'market_select'))
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads3, 1)
      const grid = await readDownload(downloads3[0])
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 CJ대한통운 견본 머리글').toEqual(COURIER_TEMPLATE_HEADERS)
      const data = grid.slice(1)
      expect(data, '데이터 행 수').toHaveLength(12)
      again.rows.forEach((row, i) => expect(data[i]?.[1]?.v, `행 ${i + 1} 받는분전화번호`).toBe(row[2]))
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved', 'ep.market': 'smartstore', 'ep.courier': 'cj' })
      expect(eventsNamed(recorder, 'pair_add'), '시험 전체 pair_add 수').toHaveLength(1)
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-005 송장 회신→마켓 변환에서 고른 짝의 매핑이 적용된다',
    async () => {
      const { context, recorder } = await env.harness()
      const page = await context.newPage()
      const cjReply = sheetFile(
        'CJ회신-TC005.xlsx',
        ['고객주문번호', '받는분성명', '운송장번호'],
        rowsOf(20, (seq, i) => [`ORD-TC005-${seq}`, `수취인TC005${String.fromCharCode(0xac00 + i)}`, `CJ5005${seq}`]),
      )
      const hanjinReplyHeaders = ['주문번호', '수하인명', '송장번호']
      const hanjinReply = sheetFile(
        '한진회신-TC005.xlsx',
        hanjinReplyHeaders,
        rowsOf(20, (seq, i) => [`CPG-TC005-${seq}`, `수하인TC005${String.fromCharCode(0xac00 + i)}`, `HJ5005${seq}`]),
      )
      const smartstoreTemplate = sheetFile('스마트스토어견본-TC005.xlsx', ['상품주문번호', '택배사', '송장번호'], []).file
      const coupangHeaders = ['주문번호', '택배사', '운송장번호']
      const coupangTemplate = sheetFile('쿠팡견본-TC005.xlsx', coupangHeaders, []).file

      await gotoPath(page, env.server().baseUrl, '/reverse')
      await acceptConsent(page)
      await expectDownloads(
        await convertReplyNew(page, {
          reply: cjReply.file,
          template: smartstoreTemplate,
          market: '스마트스토어',
          courier: 'CJ대한통운',
          mapping: [
            ['상품주문번호', '고객주문번호'],
            ['송장번호', '운송장번호'],
          ],
        }),
        1,
      )
      await expectDownloads(
        await convertReplyNew(page, {
          reply: hanjinReply.file,
          template: coupangTemplate,
          market: '쿠팡',
          courier: '한진',
          newPair: true,
          mapping: [
            ['주문번호', '주문번호'],
            ['운송장번호', '송장번호'],
          ],
        }),
        1,
      )
      // 문서를 옮기기 전에 새 짝 기록을 확인한다(옮기면 아직 안 보낸 기록이 빠질 수 있다)
      await expectEvent(recorder, 'pair_add', { 'ep.market': 'coupang', 'ep.courier': 'hanjin' })

      // 다시 열어 쿠팡과 한진을 고르고 회신 파일만 올린다(송장번호가 행마다 다르다)
      await gotoPath(page, env.server().baseUrl, '/reverse')
      await selectByLabel(page, keyI2('02', 'pair_select'), COUPANG_HANJIN)
      const again = sheetFile(
        '한진회신-TC005-다시.xlsx',
        hanjinReplyHeaders,
        rowsOf(20, (seq, i) => [`CPG-TC505-${seq}`, `수하인TC505${String.fromCharCode(0xac00 + i)}`, `HJ5505${seq}${i * 3}`]),
      )
      const downloads = trackDownloads(page)
      await uploadTo(page, keyI2('02', 'reply_upload'), again.file)

      await expectTextContains(page, keyI2('02', 'saved_notice'), SAVED_NOTICE)
      await expectNotVisible(page, keyI2('02', 'mapping_panel'))
      await expectNotVisible(page, keyI2('02', 'error_panel'))
      await clickKey(page, keyI3('02', 'convert_button'))
      await expectDownloads(downloads, 1)
      const grid = await readDownload(downloads[0])
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 쿠팡 견본 머리글').toEqual(coupangHeaders)
      const data = grid.slice(1)
      expect(data, '데이터 행 수').toHaveLength(20)
      again.rows.forEach(([orderNo, , waybill], i) => {
        expect([data[i]?.[0]?.v, data[i]?.[2]?.v], `행 ${i + 1} (주문번호, 운송장번호)`).toEqual([orderNo, waybill])
      })

      const saved = await expectEvent(recorder, 'convert_complete', {
        'ep.direction': 'to_market',
        'ep.market': 'coupang',
        'ep.courier': 'hanjin',
        'ep.mapping_source': 'saved',
      })
      const completes = eventsNamed(recorder, 'convert_complete')
      expect(completes[completes.length - 1], '마지막 convert_complete 가 저장한 짝 변환이다').toBe(saved[0])
      await expectEvent(recorder, 'pair_add', { 'ep.market': 'coupang', 'ep.courier': 'hanjin' })
      await expectPageText(page, '송장을 마켓 양식으로')
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-008 열이 빠진 파일에서 새 매핑으로 넘어가 저장본이 바뀐다',
    async () => {
      const { context, recorder } = await env.harness()
      const page = await context.newPage()

      // 1. TC-001 과 같은 매핑으로 변환
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      const order = sheetFile('주문-TC008.xlsx', ORDER_HEADERS, orderRows('TC008', 20))
      await expectDownloads(await convertOrderNew(page, { order: order.file, template: courierTemplateFile() }), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' })

      // 2. 수취인연락처 대신 휴대폰 열을 둔 파일
      const missingHeaders = ['주문번호', '수취인명', '휴대폰', '배송지주소', '상품명']
      const missing = sheetFile(
        '주문-TC008-휴대폰.xlsx',
        missingHeaders,
        rowsOf(8, (seq, i) => [`ORD-TC808-${seq}`, `수취인TC808${String.fromCharCode(0xac00 + i)}`, `010-8808-${seq}`, `TC808로 ${i}길`, `상품TC808-${seq}`]),
      )
      await uploadTo(page, keyI2('01', 'order_upload'), missing.file)
      await expectVisible(page, keyI2('01', 'error_panel'))
      await expectText(page, keyI2('01', 'error_title'), '필요한 열을 찾지 못했어요')
      await expectTextContains(page, keyI2('01', 'error_panel'), '수취인연락처')
      await expectText(page, keyI2('01', 'remap_button'), '열 맞춤 새로 정하기')
      await expectText(page, keyI2('01', 'reupload_button'), '파일 다시 올리기')
      await expectNotVisible(page, keyI3('01', 'convert_button'))

      // 3. 열 맞춤 새로 정하기: 견본을 다시 올리지 않아도 저장된 견본 머리글로 패널이 열린다
      const downloads3 = trackDownloads(page)
      await clickKey(page, keyI2('01', 'remap_button'))
      await expectVisible(page, keyI2('01', 'mapping_panel'))
      for (const header of COURIER_TEMPLATE_HEADERS) await expectTextContains(page, keyI2('01', 'mapping_panel'), header)
      const remap: Array<[string, string]> = [
        ['받는분성명', '수취인명'],
        ['받는분전화번호', '휴대폰'],
        ['받는분주소', '배송지주소'],
        ['고객주문번호', '주문번호'],
      ]
      for (const [target, source] of remap) await chooseMapping(page, keyI2('01', 'mapping_panel'), target, source)
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads3, 1)
      const grid3 = await readDownload(downloads3[0])
      missing.rows.forEach((row, i) => expect(grid3[i + 1]?.[1]?.v, `3단계 행 ${i + 1} 받는분전화번호`).toBe(row[2]))
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' }, 2)
      await expectNoNewEvent(recorder, 'pair_add')

      // 4. 다시 열어 같은 짝으로 그 파일을 올리면 바뀐 저장본이 적용된다
      await gotoPath(page, env.server().baseUrl, '/')
      const downloads4 = trackDownloads(page)
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      await uploadTo(page, keyI2('01', 'order_upload'), missing.file)
      await expectTextContains(page, keyI2('01', 'saved_notice'), SAVED_NOTICE)
      await expectNotVisible(page, keyI2('01', 'error_panel'))
      await expectNotVisible(page, keyI2('01', 'mapping_panel'))
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads4, 1)
      const grid4 = await readDownload(downloads4[0])
      missing.rows.forEach((row, i) => expect(grid4[i + 1]?.[1]?.v, `4단계 행 ${i + 1} 받는분전화번호`).toBe(row[2]))
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })
      expect(eventsNamed(recorder, 'pair_add'), '시험 전체 pair_add 수').toHaveLength(0)
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-009 첫 변환 다음 날부터 7일 안의 저장 매핑 변환에만 재변환 이벤트가 난다',
    async () => {
      const { context, recorder } = await env.harness()
      await context.clock.install({ time: new Date('2026-12-01T10:00:00+09:00') })
      const order = sheetFile('주문-TC009.xlsx', ORDER_HEADERS, orderRows('TC009', 20)).file
      const repeats = () => eventsNamed(recorder, 'repeat_convert').length
      const page = await context.newPage()

      // 1. 2026-12-01 10:00 새 매핑으로 변환
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await expectDownloads(await convertOrderNew(page, { order, template: courierTemplateFile() }), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' })
      await expectNoNewEvent(recorder, 'repeat_convert')

      // 2. 같은 날 21:00 저장 매핑으로 다시 변환
      await context.clock.setSystemTime(new Date('2026-12-01T21:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await expectDownloads(await convertOrderSaved(page, order, SMARTSTORE_CJ), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })
      await expectNoNewEvent(recorder, 'repeat_convert')

      // 3. 2026-12-02 09:00 같은 짝으로 변환
      await context.clock.setSystemTime(new Date('2026-12-02T09:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await expectDownloads(await convertOrderSaved(page, order, SMARTSTORE_CJ), 1)
      const savedCompletes = await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' }, 2)
      const [repeat] = await expectEvent(recorder, 'repeat_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
      })
      expectRecordedBefore(recorder, savedCompletes[1], repeat, 'repeat_convert 가 convert_complete 뒤에 기록된다')

      // 4. 2026-12-02 10:00 열 맞춤 고치기로 열 하나를 바꿔 변환
      await context.clock.setSystemTime(new Date('2026-12-02T10:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      const downloads4 = trackDownloads(page)
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      await uploadTo(page, keyI2('01', 'order_upload'), order)
      await clickKey(page, keyI2('01', 'edit_mapping'))
      await chooseMapping(page, keyI2('01', 'mapping_panel'), '받는분주소', '상품명')
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads4, 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' }, 2)
      await expectNoNewEvent(recorder, 'repeat_convert', {}, 1)

      // 5. 2026-12-10 09:00 같은 짝으로 변환
      await context.clock.setSystemTime(new Date('2026-12-10T09:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await expectDownloads(await convertOrderSaved(page, order, SMARTSTORE_CJ), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' }, 3)
      await expectNoNewEvent(recorder, 'repeat_convert', {}, 1)
      expect(repeats(), '시험 전체 repeat_convert 수').toBe(1)
    },
    180_000,
  )
})
