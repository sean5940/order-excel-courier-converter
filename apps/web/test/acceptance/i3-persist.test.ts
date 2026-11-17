// 세 번째 증분 저장소 영구화 요청과 다음 날 재변환 인수 시험(TC-order-excel-courier-converter-i3-007·012).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. 이전 Key 는 keyI2, 다시 올린 요소는 keyI3 로 찾는다.
// 공통 머리는 정적 서버·브라우저·컨텍스트 닫기만 준비한다. Open Graph 값은 견주지 않는다.
// 영구화 요청 수는 문맥의 init script 가 persist() 호출만 세어 window.__persistCalls 에 둔다(support/persist.ts).
import { describe, expect, test } from 'vitest'
import { expectDownloadsOfKind } from './support/downloads'
import { courierTemplateFile, orderFile } from './support/excel'
import { convertOrderNew, convertOrderSaved, setupAcceptanceEnv } from './support/flows'
import { I3_TEXT, SMARTSTORE_CJ, TO_COURIER } from './support/mapping-fixtures'
import { persistCalls, persistCounterScript, type PersistMode } from './support/persist'
import {
  acceptConsent,
  clickKey,
  expectEvent,
  expectNoNewEvent,
  expectNotVisible,
  expectRecordedBefore,
  expectRow,
  expectText,
  expectVisible,
  eventsMatching,
  gotoPath,
  keyI2,
  keyI3,
} from './support/ui'

const env = setupAcceptanceEnv()

const ROW = keyI3('03', 'mapping_row')

describe('UX-order-excel-courier-converter-i3 저장소 영구화 요청', () => {
  test(
    'TC-order-excel-courier-converter-i3-007 변환해 매핑을 저장할 때 영구화를 한 번 요청하고 거부·미지원에도 변환이 끝난다',
    async () => {
      // 경우마다 persist() 가 돌려주는 값과 변환 횟수, 기대 호출 수(null 은 호출 수를 단언하지 않는다)
      const cases: Array<{ label: string; mode: PersistMode; twice: boolean; calls: number | null }> = [
        { label: '(가) persist 가 false', mode: 'denied', twice: true, calls: 1 },
        { label: '(나) persist 가 예외', mode: 'throws', twice: false, calls: 1 },
        { label: '(다) persist 가 없음', mode: 'unsupported', twice: false, calls: null },
        { label: '(라) 이미 영구 저장', mode: 'persisted', twice: false, calls: 0 },
      ]
      const { file: order } = orderFile('TC007', 20)

      for (const { label, mode, twice, calls } of cases) {
        const { context } = await env.harness()
        await context.addInitScript(persistCounterScript(mode))
        const page = await context.newPage()
        const pageErrors: string[] = []
        const dialogs: string[] = []
        page.on('pageerror', (error) => pageErrors.push(String(error)))
        // 대화 상자는 수락하지 않고 닫는다. 떴다는 사실만 센다
        page.on('dialog', (dialog) => {
          dialogs.push(dialog.message())
          void dialog.dismiss().catch(() => undefined)
        })

        await gotoPath(page, env.server().baseUrl, '/')
        await acceptConsent(page)
        await expectDownloadsOfKind(await convertOrderNew(page, { order, template: courierTemplateFile() }), 'xlsx', 1)
        if (twice) await expectDownloadsOfKind(await convertOrderSaved(page, order), 'xlsx', 1)

        await expectVisible(page, keyI3('01', 'result_panel'))
        await expectText(page, keyI3('01', 'result_title'), I3_TEXT.resultTitle)
        await expectVisible(page, keyI3('01', 'export_button'))
        await expectNotVisible(page, keyI2('01', 'error_panel'))
        if (calls !== null) expect(await persistCalls(page), `${label} 의 persist 호출 수`).toBe(calls)

        await clickKey(page, keyI3('01', 'mappings_link'))
        await expectRow(page, ROW, [SMARTSTORE_CJ, TO_COURIER])
        expect(pageErrors, `${label} 의 pageerror`).toEqual([])
        expect(dialogs, `${label} 의 대화 상자`).toEqual([])
      }
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-012 영구화가 거부돼도 다음 날 저장 매핑 변환에 repeat_convert 가 그대로 난다',
    async () => {
      const { context, recorder } = await env.harness()
      await context.clock.install({ time: new Date('2026-12-01T10:00:00+09:00') })
      await context.addInitScript(persistCounterScript('denied'))
      const { file: order } = orderFile('TC012', 20)
      const page = await context.newPage()

      // 1. 새 매핑으로 첫 변환
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await expectDownloadsOfKind(await convertOrderNew(page, { order, template: courierTemplateFile() }), 'xlsx', 1)
      const [firstComplete] = await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new' })
      const [firstOffer] = await expectEvent(recorder, 'mapping_export_offer', { 'ep.place': 'result', 'epn.pair_count': '1' })
      expectRecordedBefore(recorder, firstComplete, firstOffer, '첫 mapping_export_offer 가 convert_complete 뒤에 기록된다')
      await expectNoNewEvent(recorder, 'repeat_convert')
      expect(await persistCalls(page), '1단계 persist 호출 수').toBe(1)

      // 2. 다음 날 같은 짝으로 고치지 않고 변환
      await context.clock.setSystemTime(new Date('2026-12-02T09:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      await expectDownloadsOfKind(await convertOrderSaved(page, order), 'xlsx', 1)
      const [savedComplete] = await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' })
      const [repeat] = await expectEvent(recorder, 'repeat_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
      })
      await expectEvent(recorder, 'mapping_export_offer', { 'ep.place': 'result' }, 2)
      const secondOffer = eventsMatching(recorder, 'mapping_export_offer', { 'ep.place': 'result' })[1]
      expectRecordedBefore(recorder, savedComplete, repeat, 'repeat_convert 가 convert_complete 뒤에 기록된다')
      expectRecordedBefore(recorder, repeat, secondOffer, '두 번째 mapping_export_offer 가 repeat_convert 뒤에 기록된다')
      expect(await persistCalls(page), '2단계 persist 호출 수(새 문서에서 다시 센다)').toBe(1)
    },
    180_000,
  )
})
