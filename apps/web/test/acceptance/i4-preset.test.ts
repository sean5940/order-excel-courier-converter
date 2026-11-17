// 네 번째 증분 견본 매핑 패널 인수 시험(TC-order-excel-courier-converter-i4-001·002).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 새 요소는 keyI4, 이전 요소는 keyI2·keyI3 로만 찾는다.
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import { COURIER_TEMPLATE_HEADERS, courierTemplateFile, orderFile } from './support/excel'
import { setupAcceptanceEnv } from './support/flows'
import {
  I4_TEXT,
  SMARTSTORE_CJ_TO_COURIER_SEED,
  finishWithTemplate,
  focusedKey,
  labelsOf,
  openPresetForm,
  pickPair,
  uploadOrderOnly,
} from './support/i4'
import { SMARTSTORE_CJ } from './support/mapping-fixtures'
import { seedV2Store, v2Store } from './support/storage'
import {
  acceptConsent,
  currentLocation,
  expectDownloads,
  expectEvent,
  expectNoNewEvent,
  expectNotVisible,
  expectPageText,
  expectText,
  expectTextContains,
  expectVisible,
  gotoPath,
  keyI2,
  keyI4,
  readDownload,
  selectByLabel,
  selectedLabel,
  uploadTo,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const PANEL = keyI4('01', 'preset_panel')
const OFFER_BUTTON = keyI4('01', 'preset_offer_button')
const EMAIL_INPUT = keyI4('01', 'email_input')
const EMAIL_SUBMIT = keyI4('01', 'email_submit')
const MAPPING_PANEL = keyI2('01', 'mapping_panel')
const MARKET_SELECT = keyI2('01', 'market_select')
const COURIER_SELECT = keyI2('01', 'courier_select')

/** 견본 매핑 패널이 열 맞추기 패널보다 문서 순서상 뒤에 있는가. 브라우저 안 함수라 바깥 변수를 쓰지 않는다 */
async function panelFollowsMapping(page: Page): Promise<boolean> {
  try {
    return await page.evaluate(
      ({ mapping, panel }) => {
        const before = document.querySelector(mapping)
        const after = document.querySelector(panel)
        return Boolean(before && after && before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING)
      },
      { mapping: MAPPING_PANEL, panel: PANEL },
    )
  } catch {
    return false
  }
}

describe('UX-order-excel-courier-converter-i4-01 견본 매핑 패널', () => {
  test(
    'TC-order-excel-courier-converter-i4-001 저장한 매핑이 없는 짝에서만 견본 매핑 버튼이 보이고 preset_offer 는 화면마다 한 번 나간다',
    async () => {
      const order = orderFile('TC001', 20)

      // 1. (가) 주문 엑셀을 올리기 전에는 패널이 없고 preset_offer 가 0건이다
      const first = await env.harness()
      const page = await first.context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await expectNotVisible(page, PANEL)
      await expectNoNewEvent(first.recorder, 'preset_offer')

      // 2. 스마트스토어·CJ대한통운으로 주문 엑셀만 올리면 패널과 버튼이 보이고 preset_offer 가 한 건이다
      await pickPair(page, '스마트스토어', 'CJ대한통운')
      await uploadOrderOnly(page, order.file)
      await expectVisible(page, PANEL)
      await expectTextContains(page, PANEL, I4_TEXT.panelNote)
      await expectText(page, OFFER_BUTTON, I4_TEXT.panelButton('스마트스토어', 'CJ대한통운'))
      await expectEvent(first.recorder, 'preset_offer', { 'ep.market': 'smartstore', 'ep.courier': 'cj' })

      // 3. 견본을 올려도 패널은 열 맞추기 패널 뒤에 그대로 있고 preset_offer 는 늘지 않는다
      await uploadTo(page, keyI2('01', 'template_upload'), courierTemplateFile())
      await expectVisible(page, MAPPING_PANEL)
      await expectVisible(page, PANEL)
      expect(await panelFollowsMapping(page), '견본 매핑 패널이 열 맞추기 패널 뒤에 있어야 한다').toBe(true)
      await expectEvent(first.recorder, 'preset_offer', {}, 1)

      // 4. 같은 페이지에서 쿠팡·한진으로 바꿔 올리면 버튼 글자가 새 짝 이름이고 preset_offer 는 여전히 한 건이다
      await pickPair(page, '쿠팡', '한진')
      await uploadOrderOnly(page, orderFile('TC101', 10).file)
      const market = await selectedLabel(page, MARKET_SELECT)
      const courier = await selectedLabel(page, COURIER_SELECT)
      expect(market, '고른 마켓 선택지 글자').not.toBeNull()
      expect(courier, '고른 택배사 선택지 글자').not.toBeNull()
      await expectVisible(page, PANEL)
      await expectText(page, OFFER_BUTTON, I4_TEXT.panelButton(market ?? '', courier ?? ''))
      await expectEvent(first.recorder, 'preset_offer', {}, 1)

      // 5. (나) to_courier 열 맞춤을 심은 짝을 고르면 저장 안내가 보이고 패널은 없다
      const second = await env.harness()
      await seedV2Store(second.context, v2Store([SMARTSTORE_CJ_TO_COURIER_SEED]))
      const saved = await second.context.newPage()
      await gotoPath(saved, env.server().baseUrl, '/')
      await acceptConsent(saved)
      await selectByLabel(saved, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      await uploadOrderOnly(saved, order.file)
      await expectVisible(saved, keyI2('01', 'saved_notice'))
      // 저장 안내는 짝을 고른 순간 뜰 수 있어 주문 엑셀 처리가 끝나기 전에 「패널 없음」 을 확정하지 않는다.
      // preset_offer 가 15초 동안 없는지 먼저 기다린 뒤 패널을 본다(패널과 preset_offer 는 함께 생긴다)
      await expectNoNewEvent(second.recorder, 'preset_offer')
      await expectNotVisible(saved, PANEL)

      // 6. (나) 「새 짝 만들기」 로 같은 짝을 다시 골라 올려도 패널이 없고 preset_offer 가 0건이다
      await pickPair(saved, '스마트스토어', 'CJ대한통운', { newPair: true })
      await uploadOrderOnly(saved, order.file)
      await expectNoNewEvent(second.recorder, 'preset_offer')
      await expectNotVisible(saved, PANEL)
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i4-002 견본 매핑 받기를 눌러도 같은 화면에서 변환을 그대로 마친다',
    async () => {
      const { context, recorder } = await env.harness()
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await pickPair(page, '스마트스토어', 'CJ대한통운')
      const order = orderFile('TC002', 20)
      await uploadOrderOnly(page, order.file)
      await expectPageText(page, order.file.name)
      await page.evaluate(() => {
        ;(window as unknown as Record<string, number>).__tc002 = 1
      })
      const market = await selectedLabel(page, MARKET_SELECT)
      const courier = await selectedLabel(page, COURIER_SELECT)

      // 누르면 주소는 / 그대로이고 같은 패널 안이 준비 중 안내·이메일 입력란·알림 받기로 바뀌며 입력란에 포커스가 간다
      await openPresetForm(page)
      expect(currentLocation(page).path, '누른 뒤 화면 주소').toBe('/')
      await expectNotVisible(page, OFFER_BUTTON)
      await expectText(page, `${PANEL} ${keyI4('01', 'preset_note')}`, I4_TEXT.noteReady)
      await expectVisible(page, `${PANEL} ${EMAIL_INPUT}`)
      expect(await labelsOf(page, EMAIL_INPUT), '이메일 입력란의 라벨').toContain(I4_TEXT.emailLabel)
      await expectText(page, `${PANEL} ${EMAIL_SUBMIT}`, I4_TEXT.submit)
      const focused = await waitUntil(() => focusedKey(page, EMAIL_INPUT), (v) => v, 5_000)
      expect(focused, '이메일 입력란에 포커스가 있어야 한다').toBe(true)
      await expectEvent(recorder, 'preset_request', { 'ep.market': 'smartstore', 'ep.courier': 'cj' })

      // 고른 짝·올린 파일 이름이 그대로이고 페이지를 다시 그리지 않았다
      expect(await selectedLabel(page, MARKET_SELECT), '누른 뒤 마켓 선택값').toBe(market)
      expect(await selectedLabel(page, COURIER_SELECT), '누른 뒤 택배사 선택값').toBe(courier)
      await expectPageText(page, order.file.name)
      const marker = await page.evaluate(() => (window as unknown as Record<string, number | undefined>).__tc002)
      expect(marker, '누르기 전에 심은 window.__tc002').toBe(1)

      // 이어 견본을 올려 변환하면 결과 엑셀이 내려받아지고 preset_request 는 시험 전체에서 한 건이다
      const downloads = await finishWithTemplate(page, courierTemplateFile())
      await expectDownloads(downloads, 1)
      expect(downloads[0].suggestedFilename(), '결과 파일 이름').toMatch(/\.xlsx$/)
      const grid = await readDownload(downloads[0])
      expect(grid[0]?.map((cell) => cell.v), '결과 첫 행').toEqual(COURIER_TEMPLATE_HEADERS)
      expect(grid.length - 1, '결과 데이터 행 수').toBe(20)
      await expectEvent(recorder, 'convert_complete', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
        'ep.mapping_source': 'new',
      })
      await expectEvent(recorder, 'preset_request', {}, 1)
    },
    180_000,
  )
})
