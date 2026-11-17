// UX-order-excel-courier-converter-i2-03 저장한 열 맞춤 화면의 인수 시험(TC-order-excel-courier-converter-i2-006·007).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. 이전 Key 는 keyI2, 다시 올린 요소는 keyI3 로만 요소를 찾는다.
// 관리 화면 줄은 03.mapping_row 가운데 짝 이름과 방향 글자가 든 것으로, 고치기 행은 03.edit_panel 안의 대상 열 이름 글자로 가린다(test-plan 1절).
import { describe, expect, test } from 'vitest'
import { sheetFile } from './support/excel'
import { setupAcceptanceEnv } from './support/flows'
import { seedV1Mappings, type SavedMapping } from './support/storage'
import {
  acceptConsent,
  chooseMapping,
  clickInRow,
  clickKey,
  currentLocation,
  expectDownloads,
  expectEvent,
  expectHidden,
  expectNotVisible,
  expectOptions,
  expectRow,
  expectText,
  expectTextContains,
  expectVisible,
  expectVisibleCount,
  expectVisibleInRow,
  gotoPath,
  isSourceText,
  keyI2,
  keyI3,
  readDownload,
  rowCount,
  selectByLabel,
  selectedSourceOf,
  trackDownloads,
  uploadTo,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const SMARTSTORE_CJ = '스마트스토어와 CJ대한통운'
const TO_COURIER = '주문을 택배 양식으로'
const TO_MARKET = '송장을 마켓 양식으로'
const ROW = keyI3('03', 'mapping_row')

function v1Mapping(
  direction: SavedMapping['direction'],
  sourceHeaders: string[],
  targetHeaders: string[],
  pairs: Array<[string, string]>,
): SavedMapping {
  return {
    version: 1,
    direction,
    market: 'smartstore',
    courier: 'cj',
    mapping: { sourceHeaders, targetHeaders, pairs: pairs.map(([target, source]) => ({ target, source })) },
    savedAt: '2026-11-10T09:00:00.000Z',
  }
}

async function expectPath(page: Parameters<typeof currentLocation>[0], path: string) {
  const location = await waitUntil(
    () => currentLocation(page).path,
    (v) => v === path,
  )
  expect(location, '주소 경로').toBe(path)
}

describe('UX-order-excel-courier-converter-i2-03 저장한 열 맞춤', () => {
  test(
    'TC-order-excel-courier-converter-i2-006 옮겨 온 매핑이 관리 화면에 보이고 고친 매핑이 다음 변환에 쓰인다',
    async () => {
      const sourceHeaders = ['주문번호', '수취인명', '수취인연락처', '수취인연락처2', '배송지주소']
      const targetHeaders = ['받는분성명', '수취인 전화', '받는분주소', '고객주문번호']
      const { context, recorder } = await env.harness()
      await seedV1Mappings(context, [
        v1Mapping('to_courier', sourceHeaders, targetHeaders, [
          ['받는분성명', '수취인명'],
          ['수취인 전화', '수취인연락처'],
          ['받는분주소', '배송지주소'],
          ['고객주문번호', '주문번호'],
        ]),
      ])
      const page = await context.newPage()

      // 관리 화면: 옮겨 온 줄 하나
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page, false)
      await expectText(page, keyI3('03', 'screen_title'), '저장한 열 맞춤')
      await expectVisibleCount(page, ROW, 1)
      await expectRow(page, ROW, [SMARTSTORE_CJ, TO_COURIER])

      // 수취인 전화 ← 수취인연락처2 로 고쳐 저장
      await clickInRow(page, ROW, [SMARTSTORE_CJ, TO_COURIER], keyI3('03', 'edit_button'))
      await chooseMapping(page, keyI2('03', 'edit_panel'), '수취인 전화', '수취인연락처2')
      await clickKey(page, keyI2('03', 'save_button'))
      await expectHidden(page, keyI2('03', 'edit_panel'))

      // 변환 화면에서 그 짝으로 주문 엑셀만 올려 변환
      await clickKey(page, keyI3('03', 'back_link'))
      await expectPath(page, '/')
      await acceptConsent(page, false)
      await expectOptions(page, keyI2('01', 'pair_select'), [SMARTSTORE_CJ])
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      const rows = Array.from({ length: 10 }, (_, index) => {
        const seq = String(index + 1).padStart(4, '0')
        return [`ORD-TC006-${seq}`, `수취인TC006${String.fromCharCode(0xac01 + index)}`, `010-6006-${seq}`, `010-6606-${seq}`, `TC006로 ${index + 1}길`]
      })
      const order = sheetFile('주문-TC006.xlsx', sourceHeaders, rows)
      const downloads = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), order.file)
      await expectVisible(page, keyI2('01', 'saved_notice'))
      await expectNotVisible(page, keyI2('01', 'mapping_panel'))
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads, 1)

      const grid = await readDownload(downloads[0])
      const phoneColumn = (grid[0] ?? []).findIndex((cell) => cell.v === '수취인 전화')
      expect(phoneColumn, '내려받은 파일에 「수취인 전화」 열').toBeGreaterThanOrEqual(0)
      rows.forEach((row, i) => {
        const value = grid[i + 1]?.[phoneColumn]?.v
        expect(value, `행 ${i + 1} 수취인 전화는 수취인연락처2`).toBe(row[3])
        expect(value, `행 ${i + 1} 수취인 전화는 수취인연락처가 아니다`).not.toBe(row[2])
      })
      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier', 'epn.row_count': '10' })
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-007 지운 매핑은 다시 쓰이지 않고 마지막까지 지우면 빈 상태가 보인다',
    async () => {
      const deleted: Array<[string, string]> = [
        ['A칸', '다열'],
        ['B칸', '가열'],
        ['C칸', '나열'],
      ]
      const { context } = await env.harness()
      await seedV1Mappings(context, [
        v1Mapping('to_courier', ['가열', '나열', '다열'], ['A칸', 'B칸', 'C칸'], deleted),
        v1Mapping('to_market', ['고객주문번호', '운송장번호'], ['주문번호', '송장번호'], [
          ['주문번호', '고객주문번호'],
          ['송장번호', '운송장번호'],
        ]),
      ])
      const page = await context.newPage()

      // 1. 줄 두 개
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page, false)
      await expectVisibleCount(page, ROW, 2)

      // 2. 주문을 택배 양식으로 줄: 그대로 두기 뒤 지우기
      await clickInRow(page, ROW, [TO_COURIER], keyI3('03', 'delete_button'))
      await expectVisibleInRow(page, ROW, [TO_COURIER], keyI2('03', 'delete_confirm'))
      await expectText(page, keyI2('03', 'delete_question'), '이 열 맞춤을 지울까요?')
      await clickInRow(page, ROW, [TO_COURIER], keyI2('03', 'keep_button'))
      await expectHidden(page, keyI2('03', 'delete_confirm'))
      await expectVisibleCount(page, ROW, 2)
      await clickInRow(page, ROW, [TO_COURIER], keyI3('03', 'delete_button'))
      await clickInRow(page, ROW, [TO_COURIER], keyI2('03', 'confirm_delete_button'))
      await expectVisibleCount(page, ROW, 1)
      await expectRow(page, ROW, [TO_MARKET])
      expect(await rowCount(page, ROW, [TO_COURIER]), `「${TO_COURIER}」 글자가 든 줄 수`).toBe(0)

      // 3. 남은 줄도 지운다
      await clickInRow(page, ROW, [TO_MARKET], keyI3('03', 'delete_button'))
      await clickInRow(page, ROW, [TO_MARKET], keyI2('03', 'confirm_delete_button'))
      await expectVisibleCount(page, ROW, 0)
      await expectText(page, keyI3('03', 'empty_message'), '저장한 열 맞춤이 없어요')
      await expectText(page, keyI3('03', 'empty_link'), '주문을 택배 양식으로 변환하기')
      await clickKey(page, keyI3('03', 'empty_link'))
      await expectPath(page, '/')

      // 4. 지운 매핑이 채워지지 않는다
      await acceptConsent(page, false)
      await expectNotVisible(page, keyI2('01', 'pair_select'))
      await selectByLabel(page, keyI2('01', 'market_select'), '스마트스토어')
      await selectByLabel(page, keyI2('01', 'courier_select'), 'CJ대한통운')
      const rows = Array.from({ length: 5 }, (_, index) => [`가TC007-${index + 1}`, `나TC007-${index + 1}`, `다TC007-${index + 1}`])
      await uploadTo(page, keyI2('01', 'order_upload'), sheetFile('주문-TC007.xlsx', ['가열', '나열', '다열'], rows).file)
      await uploadTo(page, keyI2('01', 'template_upload'), sheetFile('견본-TC007.xlsx', ['A칸', 'B칸', 'C칸'], []).file)
      await expectVisible(page, keyI2('01', 'mapping_panel'))
      await expectNotVisible(page, keyI2('01', 'saved_notice'))
      for (const [target, source] of deleted) {
        await expectTextContains(page, keyI2('01', 'mapping_panel'), target)
        const selected = await selectedSourceOf(page, keyI2('01', 'mapping_panel'), target)
        expect(selected, `「${target}」 행이 패널에 있어야 한다`).not.toBeNull()
        expect(isSourceText(selected ?? '', source), `「${target}」 행에 지운 매핑의 「${source}」 가 채워져 있지 않아야 한다(지금: ${selected})`).toBe(false)
      }

      // 5. 다시 열어도 빈 상태
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await expectVisible(page, keyI3('03', 'empty_message'))
    },
    180_000,
  )
})
