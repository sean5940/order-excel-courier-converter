// 두 번째 증분 사전 등록 지표 인수 시험(TC-order-excel-courier-converter-i2-011).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. /pricing 화면과 Key 는 이전 증분 그대로다(keys.md N절)라 key() 로 찾는다.
// 에뮬레이터 저장은 이 파일 몫 프로젝트로 옮겨 이전 증분 pricing.test.ts 의 문서 수 단언과 겹치지 않게 한다(support/emulator.ts).
import { beforeEach, describe, expect, test } from 'vitest'
import type { Harness } from './support/browser'
import { clearEmulator, isolateEmulatorProject } from './support/emulator'
import { setupAcceptanceEnv } from './support/flows'
import {
  acceptConsent,
  clickKey,
  expectEvent,
  expectNoNewEvent,
  expectRecordedBefore,
  expectVisible,
  fillKey,
  gotoPath,
  key,
} from './support/ui'

const env = setupAcceptanceEnv()

const ISOLATED_PROJECT = 'demo-oecc-i2-tc011'

async function isolatedHarness(): Promise<Harness> {
  const harness = await env.harness()
  await isolateEmulatorProject(harness.context, ISOLATED_PROJECT)
  return harness
}

async function submitPreregister(harness: Harness, feature: string, email: string) {
  const page = await harness.context.newPage()
  await gotoPath(page, env.server().baseUrl, `/pricing?feature=${feature}`)
  await acceptConsent(page)
  await fillKey(page, key('03', 'email_input'), email)
  await clickKey(page, key('03', 'submit_button'))
  await expectVisible(page, key('03', 'done_message'))
}

describe('UX-order-excel-courier-converter-03 사전 등록 지표', () => {
  beforeEach(async () => {
    await clearEmulator(ISOLATED_PROJECT)
  })

  test(
    'TC-order-excel-courier-converter-i2-011 여러 마켓 합치기 사전 등록에만 multi_market_preregister 가 난다',
    async () => {
      const bundleEmail = 'tc011-b@example.com'
      const multiEmail = 'tc011-m@example.com'

      // 1. 묶음배송 합치기 사전 등록
      const bundle = await isolatedHarness()
      await submitPreregister(bundle, 'bundle', bundleEmail)
      await expectEvent(bundle.recorder, 'preregister_submit', { 'ep.feature': 'bundle' })
      await expectNoNewEvent(bundle.recorder, 'multi_market_preregister')

      // 2. 새 컨텍스트에서 여러 마켓 합치기 사전 등록
      const multi = await isolatedHarness()
      await submitPreregister(multi, 'multi_market', multiEmail)
      const [submit] = await expectEvent(multi.recorder, 'preregister_submit', { 'ep.feature': 'multi_market' })
      const [preregister] = await expectEvent(multi.recorder, 'multi_market_preregister', { 'ep.feature': 'multi_market' })
      expectRecordedBefore(multi.recorder, submit, preregister, 'multi_market_preregister 가 preregister_submit 뒤에 기록된다')

      // 3. 매개변수 키와 이메일
      for (const event of [submit, preregister]) {
        expect(Object.keys(event?.params ?? {}), `${event?.name} 매개변수 키`).toEqual(['ep.feature'])
      }
      const raws = [...bundle.recorder.rawCollects, ...multi.recorder.rawCollects]
      const emails = [bundleEmail, multiEmail].flatMap((email) => [email, encodeURIComponent(email)])
      expect(
        raws.filter((raw) => emails.some((email) => raw.includes(email))),
        '이메일을 담은 수집 요청',
      ).toEqual([])
    },
    180_000,
  )
})
