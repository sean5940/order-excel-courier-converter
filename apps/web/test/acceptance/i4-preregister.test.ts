// 네 번째 증분 견본 매핑 알림 사전 등록 인수 시험(TC-order-excel-courier-converter-i4-003).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 새 요소는 keyI4, 이전 요소는 keyI2 로만 찾는다.
// 공통 머리는 정적 서버·브라우저·컨텍스트 닫기만 준비한다. 배포 전 검사는 견주지 않는다.
// 에뮬레이터 저장은 이 파일 몫 프로젝트로 옮겨 다른 시험 파일의 문서 수 단언과 겹치지 않게 한다(support/emulator.ts).
import { beforeEach, describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import type { Harness, Recorder } from './support/browser'
import { clearEmulator, holdCommits, isolateEmulatorProject, listDocuments, type FirestoreDocument } from './support/emulator'
import { orderFile } from './support/excel'
import { setupAcceptanceEnv } from './support/flows'
import { I4_TEXT, focusedKey, openPresetForm, pickPair, uploadOrderOnly } from './support/i4'
import {
  acceptConsent,
  clickKey,
  expectEvent,
  expectHidden,
  expectNoNewEvent,
  expectRecordedBefore,
  expectText,
  expectVisible,
  fillKey,
  gotoPath,
  inputValueOf,
  keyI4,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const ISOLATED_PROJECT = 'demo-oecc-i4-tc003'
const FEATURE = 'preset_mapping'

const EMAIL_INPUT = keyI4('01', 'email_input')
const EMAIL_SUBMIT = keyI4('01', 'email_submit')
const EMAIL_ERROR = keyI4('01', 'email_error')
const SEND_ERROR = keyI4('01', 'send_error')
const RETRY_BUTTON = keyI4('01', 'retry_button')
const PRESET_DONE = keyI4('01', 'preset_done')
const PRESET_DONE_DETAIL = keyI4('01', 'preset_done_detail')

type FormHarness = Harness & { page: Page }

/** 새 문맥에서 스마트스토어·CJ대한통운 주문 엑셀만 올리고 견본 매핑 버튼을 눌러 이메일 입력란을 연다 */
async function openForm(): Promise<FormHarness> {
  const harness = await env.harness()
  await isolateEmulatorProject(harness.context, ISOLATED_PROJECT)
  const page = await harness.context.newPage()
  await gotoPath(page, env.server().baseUrl, '/')
  await acceptConsent(page)
  await pickPair(page, '스마트스토어', 'CJ대한통운')
  await uploadOrderOnly(page, orderFile('TC003', 20).file)
  await openPresetForm(page)
  return { ...harness, page }
}

/** 에뮬레이터 commit POST 요청 수. CORS 사전 요청(OPTIONS)은 세지 않는다 */
function commitPosts(recorder: Recorder): number {
  return recorder.requests.filter((request) => request.method === 'POST' && new URL(request.url).pathname.endsWith('/documents:commit')).length
}

/** 사전 등록 문서 목록. 읽지 못하면 단언으로 실패한다 */
async function preregistrations(): Promise<FirestoreDocument[]> {
  const documents = await listDocuments('preregistrations', ISOLATED_PROJECT)
  expect(documents, '에뮬레이터의 사전 등록 문서를 읽을 수 있어야 한다').not.toBeNull()
  return documents ?? []
}

function withEmail(documents: FirestoreDocument[], email: string): FirestoreDocument[] {
  return documents.filter((document) => document.fields?.email?.stringValue === email)
}

/** 알림 받기 버튼이 눌리지 않는 상태인가(disabled 또는 aria-disabled="true") */
async function submitBlocked(page: Page): Promise<boolean> {
  try {
    return await page
      .locator(EMAIL_SUBMIT)
      .first()
      .evaluate((el) => {
        const button = el instanceof HTMLButtonElement ? el : el.querySelector('button')
        const ariaDisabled = (node: Element | null) => node?.getAttribute('aria-disabled') === 'true'
        return Boolean(button?.disabled) || ariaDisabled(el) || ariaDisabled(button)
      })
  } catch {
    return false
  }
}

/** 이메일 입력란의 aria-describedby 가 가리키는 id 목록 */
async function describedBy(page: Page): Promise<string[]> {
  try {
    return await page
      .locator(EMAIL_INPUT)
      .first()
      .evaluate((el) => {
        const field = el instanceof HTMLInputElement ? el : el.querySelector('input')
        return (field?.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id.length > 0)
      })
  } catch {
    return []
  }
}

describe('UX-order-excel-courier-converter-i4-01 견본 매핑 알림 사전 등록', () => {
  beforeEach(async () => {
    await clearEmulator(ISOLATED_PROJECT)
  })

  test(
    'TC-order-excel-courier-converter-i4-003 이메일이 견본 매핑 항목으로 한 건 저장되고 형식 오류·연결 끊김을 그 자리에서 처리한다',
    async () => {
      const okEmail = 'tc003-ok@example.com'
      const badEmail = 'tc003-bad@example'
      const retryEmail = 'tc003-retry@example.com'

      // 1. (가) commit 요청을 2초 늦추는 동안 버튼은 보내는 중이고 다시 눌러도 요청이 하나다. 요청이 나가면 완료 안내와 문서 한 건이 남는다
      const ok = await openForm()
      await fillKey(ok.page, EMAIL_INPUT, okEmail)
      await holdCommits(ok.page, 2_000)
      await clickKey(ok.page, EMAIL_SUBMIT)
      await expectText(ok.page, EMAIL_SUBMIT, I4_TEXT.sending, 2_000)
      expect(await submitBlocked(ok.page), '보내는 동안 알림 받기 버튼이 눌리지 않아야 한다').toBe(true)
      await ok.page
        .locator(EMAIL_SUBMIT)
        .first()
        .click({ timeout: 500 })
        .catch(() => undefined)
      const held = await waitUntil(() => commitPosts(ok.recorder), (v) => v >= 1, 2_000)
      expect(held, '보내는 동안 commit 요청 수').toBe(1)
      await expectText(ok.page, PRESET_DONE, I4_TEXT.doneTitle)
      await expectText(ok.page, PRESET_DONE_DETAIL, I4_TEXT.doneDetail)
      await expectHidden(ok.page, EMAIL_INPUT)
      expect(commitPosts(ok.recorder), '(가) commit 요청 수').toBe(1)
      const okDocuments = await waitUntil(preregistrations, (docs) => withEmail(docs, okEmail).length > 0)
      expect(
        withEmail(okDocuments, okEmail).map((document) => document.fields?.feature?.stringValue),
        `${okEmail} 문서의 feature`,
      ).toEqual([FEATURE])
      const [submit] = await expectEvent(ok.recorder, 'preregister_submit', { 'ep.feature': FEATURE })
      const [preregister] = await expectEvent(ok.recorder, 'preset_preregister', { 'ep.feature': FEATURE })
      expectRecordedBefore(ok.recorder, submit, preregister, 'preset_preregister 가 preregister_submit 뒤에 기록된다')
      await expectNoNewEvent(ok.recorder, 'multi_market_preregister')

      // 2. (나) 형식이 틀린 이메일은 그 자리에서 오류를 보이고 아무것도 보내지 않는다
      const bad = await openForm()
      await fillKey(bad.page, EMAIL_INPUT, badEmail)
      await clickKey(bad.page, EMAIL_SUBMIT)
      await expectText(bad.page, EMAIL_ERROR, I4_TEXT.emailError)
      const errorId = await bad.page.locator(EMAIL_ERROR).first().getAttribute('id').catch(() => null)
      expect(errorId, '이메일 오류 요소의 id').toBeTruthy()
      expect(await describedBy(bad.page), '이메일 입력란의 aria-describedby').toContain(errorId)
      expect(await inputValueOf(bad.page, EMAIL_INPUT), '오류 뒤 입력값').toBe(badEmail)
      const badFocused = await waitUntil(() => focusedKey(bad.page, EMAIL_INPUT), (v) => v, 5_000)
      expect(badFocused, '오류 뒤 이메일 입력란에 포커스가 있어야 한다').toBe(true)
      await expectNoNewEvent(bad.recorder, 'preregister_submit')
      expect(commitPosts(bad.recorder), '(나) commit 요청 수').toBe(0)
      expect(withEmail(await preregistrations(), badEmail).length, `${badEmail} 문서 수`).toBe(0)

      // 3. (다) 연결이 끊기면 보내지 못했다는 안내와 다시 보내기가 보인다. 연결을 이어 다시 보내면 문서가 한 건 남는다
      const retry = await openForm()
      await retry.context.setOffline(true)
      await fillKey(retry.page, EMAIL_INPUT, retryEmail)
      await clickKey(retry.page, EMAIL_SUBMIT)
      await expectText(retry.page, SEND_ERROR, I4_TEXT.sendError, 10_000)
      await expectText(retry.page, RETRY_BUTTON, I4_TEXT.retry, 10_000)
      expect(await inputValueOf(retry.page, EMAIL_INPUT), '보내지 못한 뒤 입력값').toBe(retryEmail)
      expect(withEmail(await preregistrations(), retryEmail).length, `연결이 끊긴 동안 ${retryEmail} 문서 수`).toBe(0)
      await retry.context.setOffline(false)
      await clickKey(retry.page, RETRY_BUTTON)
      await expectVisible(retry.page, PRESET_DONE)
      const retryDocuments = await waitUntil(preregistrations, (docs) => withEmail(docs, retryEmail).length > 0)
      expect(
        withEmail(retryDocuments, retryEmail).map((document) => document.fields?.feature?.stringValue),
        `다시 보낸 뒤 ${retryEmail} 문서의 feature`,
      ).toEqual([FEATURE])

      // 4. 저장소 전체 문서는 (가)·(다) 두 건이다
      expect((await preregistrations()).length, '사전 등록 문서 전체 수').toBe(2)
    },
    180_000,
  )
})
