// UX-order-excel-courier-converter-03 가격 안내·사전 등록 화면의 인수 시험.
// TC 문장은 context/TASK-0d.md 2절(test-plan 2절) 원문이다.
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import { eventsNamed } from './support/browser'
import { clearEmulator, listDocuments } from './support/emulator'
import { setupAcceptanceEnv } from './support/flows'
import {
  acceptConsent,
  clickKey,
  currentLocation,
  expectEvent,
  expectText,
  expectVisible,
  fillKey,
  gotoPath,
  inputValueOf,
  key,
  scrollIntoView,
  sleep,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv({ emulator: true })

const COMMIT_URL = /documents:commit/

async function expectPricingAt(page: Page, feature: string): Promise<void> {
  const location = await waitUntil(
    () => currentLocation(page),
    (v) => v.path === '/pricing' && v.search.get('feature') === feature,
  )
  expect({ path: location.path, feature: location.search.get('feature') }, '가격 안내 주소').toEqual({ path: '/pricing', feature })
}

describe('UX-order-excel-courier-converter-03 가격 안내·사전 등록', () => {
  test(
    'TC-order-excel-courier-converter-005 잠긴 기능 버튼이 가격 안내로 이어진다',
    async () => {
      const { context, recorder } = await env.harness({ viewport: { width: 390, height: 844 } })
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)

      await scrollIntoView(page, key('01', 'locked_multi_market'))
      await scrollIntoView(page, key('01', 'locked_bundle'))
      await expectEvent(recorder, 'locked_feature_impression', { 'ep.feature': 'multi_market' })
      await expectEvent(recorder, 'locked_feature_impression', { 'ep.feature': 'bundle' })

      await clickKey(page, key('01', 'locked_multi_market'))
      await expectPricingAt(page, 'multi_market')
      await expectText(page, key('03', 'feature_name'), '여러 마켓 합치기')
      await expectText(page, key('03', 'price'), '월 9,900원')
      await expectVisible(page, key('03', 'email_input'))

      await gotoPath(page, env.server().baseUrl, '/')
      await scrollIntoView(page, key('01', 'locked_bundle'))
      await clickKey(page, key('01', 'locked_bundle'))
      await expectPricingAt(page, 'bundle')
      await expectText(page, key('03', 'feature_name'), '묶음배송 합치기')
      await expectText(page, key('03', 'price'), '월 9,900원')
      await expectVisible(page, key('03', 'email_input'))

      await expectEvent(recorder, 'price_view', { 'ep.feature': 'multi_market' })
      await expectEvent(recorder, 'price_view', { 'ep.feature': 'bundle' })
    },
    120_000,
  )

  test(
    'TC-order-excel-courier-converter-006 사전 등록이 저장되고 형식 오류와 연결 실패를 알린다',
    async () => {
      await clearEmulator()
      const { context, recorder } = await env.harness()
      const page = await context.newPage()
      const commits = () => recorder.requests.filter((request) => COMMIT_URL.test(request.url)).length
      const submits = () => eventsNamed(recorder, 'preregister_submit').length

      // 1. 형식 오류
      await gotoPath(page, env.server().baseUrl, '/pricing?feature=bundle')
      await acceptConsent(page)
      await fillKey(page, key('03', 'email_input'), 'not-an-email')
      await clickKey(page, key('03', 'submit_button'))
      await expectText(page, key('03', 'email_error'), '이메일 형식을 확인해 주세요. 예: name@example.com')
      expect(await inputValueOf(page, key('03', 'email_input')), '형식 오류 뒤 입력란 값').toBe('not-an-email')
      await sleep(2_000)
      expect(commits(), '형식 오류 뒤 commit 요청 수').toBe(0)
      expect(submits(), '형식 오류 뒤 preregister_submit 수').toBe(0)

      // 2. 연결 실패
      await page.route(COMMIT_URL, (route) => route.abort('internetdisconnected'))
      await fillKey(page, key('03', 'email_input'), 'tc006@example.com')
      await clickKey(page, key('03', 'submit_button'))
      await expectText(page, key('03', 'network_error'), '보내지 못했어요. 연결을 확인하고 다시 보내 주세요.')
      await expectVisible(page, key('03', 'retry_button'))
      expect(await inputValueOf(page, key('03', 'email_input')), '연결 실패 뒤 입력란 값').toBe('tc006@example.com')
      await sleep(2_000)
      expect(await listDocuments('preregistrations'), '연결 실패 뒤 에뮬레이터 문서').toEqual([])
      expect(submits(), '연결 실패 뒤 preregister_submit 수').toBe(0)

      // 3. 다시 보내기
      await page.unroute(COMMIT_URL)
      await clickKey(page, key('03', 'retry_button'))
      await expectText(page, key('03', 'done_message'), '등록했어요. 출시되면 이 이메일로 알려 드릴게요.')

      // 4. 저장된 문서와 수집 기록
      const documents = await waitUntil(
        () => listDocuments('preregistrations'),
        (v) => v !== null && v.length > 0,
      )
      expect(documents?.length ?? 0, '에뮬레이터 문서 수').toBe(1)
      const fields = documents?.[0]?.fields ?? {}
      expect(fields.email?.stringValue, '문서 email').toBe('tc006@example.com')
      expect(fields.feature?.stringValue, '문서 feature').toBe('bundle')
      expect(typeof fields.createdAt?.timestampValue, '문서 createdAt 은 타임스탬프').toBe('string')

      await expectEvent(recorder, 'preregister_submit', { 'ep.feature': 'bundle' })
      const leaking = recorder.rawCollects.filter((raw) => raw.includes('tc006@example.com') || raw.includes('tc006%40example.com'))
      expect(leaking, '이메일을 담은 수집 요청').toEqual([])
    },
    120_000,
  )
})
