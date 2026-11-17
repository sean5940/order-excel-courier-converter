// 네 번째 증분 인수 시험이 함께 쓰는 문구·심을 짝·흐름 도우미(context/TASK-0d.md 2·3절).
// 문구는 brief 4.1 「보이는 문구」 표 원문이다. 앱 구현 상수는 가져오지 않는다(블랙박스).
// 흐름 도우미는 동작 순서만 줄인다. 관측 단언은 각 시험 본문에 둔다.
import { expect } from 'vitest'
import type { Download, Page } from 'playwright'
import { makeXlsx, replyFile, type FilePayload } from './excel'
import { NEW_PAIR, ORDER_MAPPING } from './flows'
import { SMARTSTORE_CJ_COURIER_MAPPING, SMARTSTORE_CJ_MARKET_MAPPING } from './mapping-fixtures'
import type { PairSeed } from './storage'
import { chooseMapping, clickKey, expectVisible, keyI2, keyI3, keyI4, selectByLabel, trackDownloads, uploadTo, visibleCount, waitUntil } from './ui'

/** 화면 문구 원문(brief 4.1). 마켓·택배사 이름이 들어가는 버튼 글자는 함수다 */
export const I4_TEXT = {
  panelNote: '이 짝은 저장한 열 맞춤이 없어요.',
  panelButton: (market: string, courier: string) => `${market} → ${courier} 견본 매핑 받기(준비 중)`,
  noteReady: '견본 매핑은 아직 준비 중이에요. 준비되면 이메일로 알려 드릴게요.',
  emailLabel: '이메일',
  emailNote: '이메일은 견본 매핑 알림을 보내는 데만 써요.',
  submit: '알림 받기',
  sending: '보내는 중',
  emailError: '이메일 형식이 맞지 않아요. @ 뒤 주소까지 모두 넣어 주세요.',
  sendError: '보내지 못했어요. 인터넷 연결을 확인하고 다시 보내 주세요.',
  retry: '다시 보내기',
  doneTitle: '알림을 신청했어요',
  doneDetail: '견본 매핑이 준비되면 이메일로 알려 드릴게요. 지금은 위에서 열을 맞춰 변환하면 돼요.',
  emptySource: '비워 두기',
}

/** 열 맞추기 패널에서 품목명 칸의 원본 열 선택 상자(keys.md N절: Key 없이 aria-label 로 찾는다) */
export const ITEM_SELECT = 'select[aria-label="품목명에 넣을 열"]'

/** 보이는 첫 select 의 option value 목록. 읽지 못하면 빈 배열이다(ui.ts optionLabels 의 짝) */
export async function optionValues(page: Page, selector: string): Promise<string[]> {
  try {
    if ((await page.locator(selector).count()) === 0) return []
    return await page
      .locator(selector)
      .filter({ visible: true })
      .first()
      .evaluate((el) => (el instanceof HTMLSelectElement ? Array.from(el.options).map((o) => o.value) : []))
  } catch {
    return []
  }
}

/** select 에서 option value 로 고른다. 기타(other)처럼 글자 대신 값으로 고를 때 쓴다 */
export async function selectByValue(page: Page, selector: string, value: string): Promise<void> {
  await expectVisible(page, selector)
  let error = ''
  try {
    await page.locator(selector).filter({ visible: true }).first().selectOption({ value }, { timeout: 10_000 })
  } catch (e) {
    error = String(e)
  }
  expect(error, `${selector} 에서 value 「${value}」 를 고를 수 있어야 한다`).toBe('')
}

/**
 * 마켓·택배사를 고른다. newPair 면 먼저 저장한 짝 선택 상자에서 「새 짝 만들기」 를 고른다.
 * screen 은 01(주문을 택배 양식으로)·02(송장을 마켓 양식으로)이고 기본은 01 이다.
 */
export async function pickPair(
  page: Page,
  market: string,
  courier: string,
  options: { newPair?: boolean; screen?: '01' | '02' } = {},
): Promise<void> {
  const screen = options.screen ?? '01'
  if (options.newPair) await selectByLabel(page, keyI2(screen, 'pair_select'), NEW_PAIR)
  await selectByLabel(page, keyI2(screen, 'market_select'), market)
  await selectByLabel(page, keyI2(screen, 'courier_select'), courier)
}

/**
 * 저장한 짝 선택 상자가 보이는가. 화면이 그려지기 전에 세지 않도록
 * 짝 선택 상자나 마켓 선택 상자 가운데 하나가 보일 때까지 기다린 뒤 센다.
 */
export async function hasPairSelect(page: Page, screen: '01' | '02'): Promise<boolean> {
  const either = `${keyI2(screen, 'pair_select')}, ${keyI2(screen, 'market_select')}`
  const shown = await waitUntil(() => visibleCount(page, either), (v) => v > 0)
  expect(shown, `${screen} 화면에 짝 선택 상자나 마켓 선택 상자가 보여야 한다`).toBeGreaterThan(0)
  return (await visibleCount(page, keyI2(screen, 'pair_select'))) > 0
}

/** 01 화면에 주문 엑셀만 올린다(견본은 올리지 않는다) */
export async function uploadOrderOnly(page: Page, file: FilePayload): Promise<void> {
  await uploadTo(page, keyI2('01', 'order_upload'), file)
}

/**
 * 주문 엑셀을 올려 둔 01 화면에서 견본을 올리고 열을 맞춰 변환을 누른다. 주문 엑셀은 다시 올리지 않는다.
 * 변환 결과를 기다릴 수 있게 누르기 전부터 모은 내려받기 목록을 돌려준다.
 */
export async function finishWithTemplate(
  page: Page,
  template: FilePayload,
  mapping: Array<[string, string]> = ORDER_MAPPING,
): Promise<Download[]> {
  const downloads = trackDownloads(page)
  await uploadTo(page, keyI2('01', 'template_upload'), template)
  for (const [target, source] of mapping) {
    await chooseMapping(page, keyI2('01', 'mapping_panel'), target, source)
  }
  await clickKey(page, keyI3('01', 'convert_button'))
  return downloads
}

/** 견본 매핑 버튼을 눌러 이메일 입력란이 보일 때까지 간다 */
export async function openPresetForm(page: Page): Promise<void> {
  await clickKey(page, keyI4('01', 'preset_offer_button'))
  await expectVisible(page, keyI4('01', 'email_input'))
}

/** 셀렉터의 첫 요소에 지금 포커스가 있는가 */
export async function focusedKey(page: Page, selector: string): Promise<boolean> {
  try {
    if ((await page.locator(selector).count()) === 0) return false
    return await page
      .locator(selector)
      .first()
      .evaluate((el) => {
        const field = el instanceof HTMLInputElement ? el : el.querySelector('input')
        return field !== null && field === document.activeElement
      })
  } catch {
    return false
  }
}

/** 입력란에 이어진 label 글자 목록(공백은 하나로 접는다). 입력란을 품은 요소면 그 안 첫 input 을 본다 */
export async function labelsOf(page: Page, selector: string): Promise<string[]> {
  try {
    if ((await page.locator(selector).count()) === 0) return []
    return await page
      .locator(selector)
      .first()
      .evaluate((el) => {
        const field = el instanceof HTMLInputElement ? el : el.querySelector('input')
        return Array.from(field?.labels ?? []).map((label) => (label.textContent ?? '').replace(/\s+/g, ' ').trim())
      })
  } catch {
    return []
  }
}

/** 스마트스토어·CJ대한통운 짝에 주문을 택배 양식으로 열 맞춤(기본 열 맞춤, 품목명 null)만 심는다 */
export const SMARTSTORE_CJ_TO_COURIER_SEED: PairSeed = {
  market: 'smartstore',
  courier: 'cj',
  lastUsedAt: '2026-11-11T09:00:00.000Z',
  mappings: { to_courier: SMARTSTORE_CJ_COURIER_MAPPING },
}

/** 스마트스토어·CJ대한통운 짝에 송장을 마켓 양식으로 열 맞춤만 심는다(TC-010) */
export const SMARTSTORE_CJ_TO_MARKET_ONLY_SEED: PairSeed = {
  market: 'smartstore',
  courier: 'cj',
  lastUsedAt: '2026-11-11T09:00:00.000Z',
  mappings: { to_market: SMARTSTORE_CJ_MARKET_MAPPING },
}

/**
 * 송장 회신 변환 입력(TC-009 3단계·TC-010 1단계): 회신 파일 5행, 머리글 행만 있는 마켓 견본, 열 맞춤.
 * TC 원문의 견본 머리글(상품주문번호·택배사·송장번호)이 기본 마켓 견본과 달라 여기서 따로 만든다.
 */
export function replyInputs(tag: string): { reply: FilePayload; template: FilePayload; mapping: Array<[string, string]> } {
  return {
    reply: replyFile(tag, 5).file,
    template: makeXlsx(`마켓견본-${tag}.xlsx`, [['상품주문번호', '택배사', '송장번호']]),
    mapping: [
      ['상품주문번호', '고객주문번호'],
      ['송장번호', '운송장번호'],
    ],
  }
}
