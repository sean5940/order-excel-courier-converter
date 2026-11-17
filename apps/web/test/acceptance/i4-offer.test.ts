// 네 번째 증분 안내를 본 날의 파생 이벤트와 /reverse·기타 짝 인수 시험(TC-order-excel-courier-converter-i4-009·010).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 새 요소는 keyI4, 이전 요소는 keyI2·keyI3 로만 찾는다.
// 시각은 문맥 시계(context.clock)로 정한다. 문맥에 걸어야 같은 문맥의 새 문서에도 그 시각이 적용된다.
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import { eventsNamed } from './support/browser'
import { courierTemplateFile, orderFile } from './support/excel'
import { convertOrderSaved, convertReplyNew, setupAcceptanceEnv } from './support/flows'
import {
  I4_TEXT,
  SMARTSTORE_CJ_TO_MARKET_ONLY_SEED,
  finishWithTemplate,
  hasPairSelect,
  pickPair,
  replyInputs,
  selectByValue,
  uploadOrderOnly,
} from './support/i4'
import { SMARTSTORE_CJ } from './support/mapping-fixtures'
import { offerDay, seedV2Store, v2Store } from './support/storage'
import {
  acceptConsent,
  clickKey,
  currentLocation,
  expectDownloads,
  expectEvent,
  expectNoNewEvent,
  expectNotVisible,
  expectRecordedBefore,
  expectText,
  expectVisible,
  gotoPath,
  keyI2,
  keyI3,
  keyI4,
  uploadTo,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const PANEL = keyI4('01', 'preset_panel')
const OFFER_BUTTON = keyI4('01', 'preset_offer_button')

/** localStorage 의 안내 본 날이 day 가 되기를 기다린 뒤 그 값을 단언한다 */
async function expectOfferDay(page: Page, day: string): Promise<void> {
  const actual = await waitUntil(() => offerDay(page), (v) => v === day)
  expect(actual, 'oecc.offer_day.v1 값').toBe(day)
}

describe('UX-order-excel-courier-converter-i4-01 견본 매핑 안내를 본 날의 변환', () => {
  test(
    'TC-order-excel-courier-converter-i4-009 안내를 본 날 새 매핑으로 끝낸 변환에만 offer_convert 가 난다',
    async () => {
      const order = orderFile('TC009', 20)

      // 1. (가) 12-01 09:00 안내를 보고 새 매핑으로 변환하면 convert_complete 뒤에 offer_convert 가 한 건이다
      const first = await env.harness()
      await first.context.clock.install({ time: new Date('2026-12-01T09:00:00+09:00') })
      const page = await first.context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await pickPair(page, '스마트스토어', 'CJ대한통운')
      await uploadOrderOnly(page, order.file)
      await expectEvent(first.recorder, 'preset_offer', {}, 1)
      await expectOfferDay(page, '2026-12-01')
      await expectDownloads(await finishWithTemplate(page, courierTemplateFile()), 1)
      const [complete] = await expectEvent(first.recorder, 'convert_complete', { 'ep.mapping_source': 'new' })
      const [converted] = await expectEvent(first.recorder, 'offer_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
      })
      expectRecordedBefore(first.recorder, complete, converted, 'offer_convert 가 convert_complete 뒤에 기록된다')

      // 2. (가) 10:00 저장 매핑으로 고치지 않고 변환하면 offer_convert 가 늘지 않는다
      await first.context.clock.setSystemTime(new Date('2026-12-01T10:00:00+09:00'))
      await expectDownloads(await convertOrderSaved(page, order.file, SMARTSTORE_CJ), 1)
      await expectVisible(page, keyI2('01', 'saved_notice'))
      await expectNotVisible(page, PANEL)
      await expectEvent(first.recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })
      await expectNoNewEvent(first.recorder, 'offer_convert', {}, 1)

      // 3. (나) 12-01 23:50 안내를 보고 다음 날 00:10 /reverse 에서 새 매핑으로 변환하면 offer_convert 가 0건이다
      const second = await env.harness()
      await second.context.clock.install({ time: new Date('2026-12-01T23:50:00+09:00') })
      const late = await second.context.newPage()
      await gotoPath(late, env.server().baseUrl, '/')
      await acceptConsent(late)
      await pickPair(late, '스마트스토어', 'CJ대한통운')
      await uploadOrderOnly(late, order.file)
      await expectEvent(second.recorder, 'preset_offer', {}, 1)
      await expectOfferDay(late, '2026-12-01')
      await second.context.clock.setSystemTime(new Date('2026-12-02T00:10:00+09:00'))
      await clickKey(late, keyI3('01', 'nav_reverse'))
      const path = await waitUntil(() => currentLocation(late).path, (v) => v === '/reverse')
      expect(path, 'nav_reverse 를 누른 뒤 화면 주소').toBe('/reverse')
      const reply = replyInputs('TC009')
      const replied = await convertReplyNew(late, {
        ...reply,
        market: '스마트스토어',
        courier: 'CJ대한통운',
        newPair: await hasPairSelect(late, '02'),
      })
      await expectDownloads(replied, 1)
      await expectEvent(second.recorder, 'convert_complete', { 'ep.direction': 'to_market', 'ep.mapping_source': 'new' })
      await expectNoNewEvent(second.recorder, 'offer_convert')

      // 4. (나) 같은 시각 / 에서 쿠팡·한진 안내를 보고 새 매핑으로 변환하면 안내 본 날이 12-02 로 바뀌고 offer_convert 가 한 건이다
      await gotoPath(late, env.server().baseUrl, '/')
      await acceptConsent(late, false)
      await pickPair(late, '쿠팡', '한진', { newPair: await hasPairSelect(late, '01') })
      await uploadOrderOnly(late, order.file)
      await expectVisible(late, PANEL)
      await expectOfferDay(late, '2026-12-02')
      await expectDownloads(await finishWithTemplate(late, courierTemplateFile()), 1)
      const [coupangComplete] = await expectEvent(second.recorder, 'convert_complete', {
        'ep.direction': 'to_courier',
        'ep.market': 'coupang',
        'ep.mapping_source': 'new',
      })
      const [coupangOffer] = await expectEvent(second.recorder, 'offer_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'coupang',
        'ep.courier': 'hanjin',
      })
      expectRecordedBefore(second.recorder, coupangComplete, coupangOffer, '쿠팡·한진 offer_convert 가 convert_complete 뒤에 기록된다')
      expect(eventsNamed(second.recorder, 'offer_convert').length, '(나) 의 offer_convert 전체 수').toBe(1)
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i4-010 주문→택배 매핑이 없으면 송장 회신 쪽만 저장된 짝·기타 짝에도 안내가 보이고 /reverse 에는 안내가 없다',
    async () => {
      const { context, recorder } = await env.harness()
      await seedV2Store(context, v2Store([SMARTSTORE_CJ_TO_MARKET_ONLY_SEED]))
      const page = await context.newPage()

      // 1. /reverse 에서 새 짝(쿠팡·롯데)으로 회신 파일과 마켓 견본을 올려도 패널이 DOM 에 없고 preset_offer 가 0건이다
      await gotoPath(page, env.server().baseUrl, '/reverse')
      await acceptConsent(page)
      await pickPair(page, '쿠팡', '롯데', { newPair: true, screen: '02' })
      const reply = replyInputs('TC010')
      await uploadTo(page, keyI2('02', 'reply_upload'), reply.reply)
      await uploadTo(page, keyI2('02', 'template_upload'), reply.template)
      await expectVisible(page, keyI2('02', 'mapping_panel'))
      await expectNoNewEvent(recorder, 'preset_offer')
      const attached = await page
        .locator(PANEL)
        .count()
        .catch(() => -1)
      expect(attached, '/reverse 의 견본 매핑 패널 수').toBe(0)

      // 2. / 에서 새 짝으로 스마트스토어·CJ대한통운 주문을 올리면 패널과 버튼이 보이고 preset_offer 가 한 건이다
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      await pickPair(page, '스마트스토어', 'CJ대한통운', { newPair: await hasPairSelect(page, '01') })
      const order = orderFile('TC010', 20)
      await uploadOrderOnly(page, order.file)
      await expectVisible(page, PANEL)
      await expectText(page, OFFER_BUTTON, I4_TEXT.panelButton('스마트스토어', 'CJ대한통운'))
      await expectEvent(recorder, 'preset_offer', { 'ep.market': 'smartstore', 'ep.courier': 'cj' })

      // 3. 마켓·택배사를 기타(other)로 바꿔 다시 올리면 버튼 글자가 기타 이름이고 preset_offer 는 여전히 한 건이다
      await selectByValue(page, keyI2('01', 'market_select'), 'other')
      await selectByValue(page, keyI2('01', 'courier_select'), 'other')
      await uploadOrderOnly(page, order.file)
      await expectText(page, OFFER_BUTTON, I4_TEXT.panelButton('기타 마켓', '기타 택배사'))
      await expectEvent(recorder, 'preset_offer', {}, 1)
    },
    180_000,
  )
})
