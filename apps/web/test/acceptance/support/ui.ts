// 화면 조작과 관측 도우미.
// 요소는 [data-ux-key] 로만 찾는다(test-plan 1절). 열 맞추기 행은 mapping_panel 안에서 대상 열 이름 글자로 찾는다.
// 첫 실패가 vitest expect 단언(AssertionError)이 되도록, 기다리기는 직접 돌리는 polling 뒤 평범한 expect 로 끝낸다.
// expect.poll 은 시간이 넘으면 "Matcher did not succeed in time." 이라는 일반 Error 를 던져 단언 실패로 세지 않는다.
// Playwright 동작(click·setInputFiles 등)이 던진 예외도 잡아 expect 로 바꾼다.
import { readFile } from 'node:fs/promises'
import { expect } from 'vitest'
import type { Download, Page } from 'playwright'
import { eventsNamed, type CollectedEvent, type Recorder } from './browser'
import type { FilePayload } from './excel'
import { readWorkbook, type ReadCell } from './excel'

export const KEY_PREFIX = 'ux.order_excel_courier_converter'

/** 화면 번호(01·02·03)와 요소 이름으로 셀렉터를 만든다 */
export function key(screen: '01' | '02' | '03', element: string): string {
  return `[data-ux-key="${KEY_PREFIX}.${screen}.${element}"]`
}

export const CONSENT_ACCEPT = '[data-sdlc-consent=accept]'

const POLL_MS = 200

export async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

/** probe 값이 done 을 채우거나 시간이 다 될 때까지 돌리고 마지막 값을 돌려준다. 단언은 부르는 쪽이 한다 */
export async function waitUntil<T>(probe: () => Promise<T> | T, done: (value: T) => boolean, timeout = 15_000): Promise<T> {
  const deadline = Date.now() + timeout
  let value = await probe()
  while (!done(value) && Date.now() < deadline) {
    await sleep(POLL_MS)
    value = await probe()
  }
  return value
}

async function isVisible(page: Page, selector: string): Promise<boolean> {
  try {
    const locator = page.locator(selector)
    const count = await locator.count()
    for (let i = 0; i < count; i += 1) {
      if (await locator.nth(i).isVisible()) return true
    }
    return false
  } catch {
    return false
  }
}

async function attachedCount(page: Page, selector: string): Promise<number> {
  try {
    return await page.locator(selector).count()
  } catch {
    return 0
  }
}

export async function expectVisible(page: Page, selector: string, timeout = 15_000): Promise<void> {
  const visible = await waitUntil(() => isVisible(page, selector), (v) => v, timeout)
  expect(visible, `${selector} 가 화면에 보여야 한다`).toBe(true)
}

/** 화면에 보이지 않는다(DOM 에 없거나 숨김) */
export async function expectNotVisible(page: Page, selector: string): Promise<void> {
  expect(await isVisible(page, selector), `${selector} 가 화면에 보이지 않아야 한다`).toBe(false)
}

function normalizeText(text: string | null): string | null {
  return text === null ? null : text.replace(/\s+/g, ' ').trim()
}

export async function visibleText(page: Page, selector: string): Promise<string | null> {
  try {
    const locator = page.locator(selector)
    const count = await locator.count()
    for (let i = 0; i < count; i += 1) {
      const item = locator.nth(i)
      if (await item.isVisible()) return normalizeText(await item.innerText())
    }
    return null
  } catch {
    return null
  }
}

/** 보이는 요소의 글자가 기대 문구와 같다(공백은 하나로 접는다) */
export async function expectText(page: Page, selector: string, expected: string, timeout = 15_000): Promise<void> {
  const actual = await waitUntil(() => visibleText(page, selector), (v) => v === expected, timeout)
  expect(actual, `${selector} 의 문구`).toBe(expected)
}

/** 보이는 요소의 글자에 기대 문구가 든다 */
export async function expectTextContains(page: Page, selector: string, expected: string, timeout = 15_000): Promise<void> {
  const actual = await waitUntil(() => visibleText(page, selector), (v) => v !== null && v.includes(expected), timeout)
  expect(actual ?? '', `${selector} 의 문구`).toContain(expected)
}

/** 페이지 어딘가에 문구가 보인다 */
export async function expectPageText(page: Page, expected: string, timeout = 15_000): Promise<void> {
  const probe = async () => {
    try {
      return normalizeText(await page.locator('body').innerText()) ?? ''
    } catch {
      return ''
    }
  }
  const body = await waitUntil(probe, (v) => v.includes(expected), timeout)
  expect(body.includes(expected), `페이지에 「${expected}」 가 보여야 한다`).toBe(true)
}

export async function clickKey(page: Page, selector: string, timeout = 15_000): Promise<void> {
  await expectVisible(page, selector, timeout)
  let error = ''
  try {
    await page.locator(selector).filter({ visible: true }).first().click({ timeout: 10_000 })
  } catch (e) {
    error = String(e)
  }
  expect(error, `${selector} 를 누를 수 있어야 한다`).toBe('')
}

async function isEnabled(page: Page, selector: string): Promise<boolean> {
  try {
    const locator = page.locator(selector).filter({ visible: true }).first()
    if ((await page.locator(selector).count()) === 0) return false
    return await locator.isEnabled()
  } catch {
    return false
  }
}

/** 보이고 눌릴 수 있는 상태다 */
export async function expectEnabled(page: Page, selector: string, timeout = 15_000): Promise<void> {
  await expectVisible(page, selector, timeout)
  const enabled = await waitUntil(() => isEnabled(page, selector), (v) => v, timeout)
  expect(enabled, `${selector} 가 눌릴 수 있는 상태여야 한다`).toBe(true)
}

/** Key 요소(입력란 자체이거나 입력란을 품은 요소)에 글자를 넣는다 */
export async function fillKey(page: Page, selector: string, value: string): Promise<void> {
  await expectVisible(page, selector)
  let error = ''
  try {
    const target = page.locator(selector).filter({ visible: true }).first()
    const isField = await target.evaluate((el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
    await (isField ? target : target.locator('input, textarea').first()).fill(value, { timeout: 10_000 })
  } catch (e) {
    error = String(e)
  }
  expect(error, `${selector} 에 글자를 넣을 수 있어야 한다`).toBe('')
}

export async function inputValueOf(page: Page, selector: string): Promise<string | null> {
  try {
    if ((await page.locator(selector).count()) === 0) return null
    const target = page.locator(selector).first()
    const isField = await target.evaluate((el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
    return await (isField ? target : target.locator('input, textarea').first()).inputValue({ timeout: 5_000 })
  } catch {
    return null
  }
}

export async function scrollIntoView(page: Page, selector: string): Promise<void> {
  await expectVisible(page, selector)
  let error = ''
  try {
    await page.locator(selector).filter({ visible: true }).first().scrollIntoViewIfNeeded({ timeout: 10_000 })
  } catch (e) {
    error = String(e)
  }
  expect(error, `${selector} 로 스크롤할 수 있어야 한다`).toBe('')
}

/** 쿠키 동의 배너의 수락을 누른다. required 면 배너가 없을 때 단언으로 실패한다 */
export async function acceptConsent(page: Page, required = true): Promise<void> {
  const visible = await waitUntil(() => isVisible(page, CONSENT_ACCEPT), (v) => v, required ? 15_000 : 3_000)
  if (required) expect(visible, '쿠키 동의 배너의 수락 버튼이 보여야 한다').toBe(true)
  if (!visible) return
  let error = ''
  try {
    await page.locator(CONSENT_ACCEPT).filter({ visible: true }).first().click({ timeout: 10_000 })
  } catch (e) {
    error = String(e)
  }
  if (required) expect(error, '쿠키 동의 수락을 누를 수 있어야 한다').toBe('')
}

/**
 * Key 가 붙은 올리기 버튼으로 파일을 올린다.
 * Key 요소가 input[type=file] 이거나 그 안에 있으면 바로 넣고, 아니면 누른 뒤 파일 선택 창으로 넣는다.
 */
export async function uploadTo(page: Page, selector: string, file: FilePayload): Promise<void> {
  const count = await waitUntil(() => attachedCount(page, selector), (v) => v > 0)
  expect(count, `${selector} 가 DOM 에 있어야 한다`).toBeGreaterThan(0)
  const error = await attemptUpload(page, selector, file)
  expect(error, `${selector} 로 ${file.name} 를 올릴 수 있어야 한다`).toBe('')
}

/**
 * 단언 없이 올리기를 시도하고 실패 사유(성공이면 빈 글자)를 돌려준다.
 * 올린 뒤의 화면 단언이 그 TC 의 관측값일 때 쓴다(TC-007: 실패가 locked_guide·locked_title 단언에서 드러나야 한다).
 */
export async function attemptUpload(page: Page, selector: string, file: FilePayload): Promise<string> {
  const count = await waitUntil(() => attachedCount(page, selector), (v) => v > 0)
  if (count === 0) return `${selector} 가 DOM 에 없다`
  let error = ''
  try {
    const target = page.locator(selector).first()
    const isInput = await target.evaluate((el) => el instanceof HTMLInputElement && el.type === 'file')
    const inner = target.locator('input[type=file]')
    if (isInput) {
      await target.setInputFiles(file)
    } else if ((await inner.count()) > 0) {
      await inner.first().setInputFiles(file)
    } else {
      // 누르기가 실패해도 기다리던 promise 가 처리되지 않은 거부로 남지 않게 결과를 값으로 받는다
      const chooser = page
        .waitForEvent('filechooser', { timeout: 10_000 })
        .then((value) => ({ value, error: null }))
        .catch((e: unknown) => ({ value: null, error: e }))
      await page.locator(selector).filter({ visible: true }).first().click({ timeout: 10_000 })
      const result = await chooser
      if (!result.value) throw result.error
      await result.value.setFiles(file)
    }
  } catch (e) {
    error = String(e)
  }
  return error
}

/** 선택 상자에서 보이는 이름으로 고른다. 기본 select 가 아니면 눌러서 option 역할 요소를 고른다 */
export async function selectByLabel(page: Page, selector: string, label: string): Promise<void> {
  await expectVisible(page, selector)
  let error = ''
  try {
    const target = page.locator(selector).filter({ visible: true }).first()
    const isSelect = await target.evaluate((el) => el instanceof HTMLSelectElement)
    const inner = target.locator('select')
    if (isSelect) {
      await target.selectOption({ label }, { timeout: 10_000 })
    } else if ((await inner.count()) > 0) {
      await inner.first().selectOption({ label }, { timeout: 10_000 })
    } else {
      await target.click({ timeout: 10_000 })
      await page.getByRole('option', { name: label, exact: true }).first().click({ timeout: 10_000 })
    }
  } catch (e) {
    error = String(e)
  }
  expect(error, `${selector} 에서 「${label}」 를 고를 수 있어야 한다`).toBe('')
}

/** 선택 상자에 지금 보이는 값. select 면 고른 option 글자다 */
export async function selectedLabel(page: Page, selector: string): Promise<string | null> {
  try {
    const target = page.locator(selector).filter({ visible: true }).first()
    if ((await page.locator(selector).count()) === 0) return null
    return normalizeText(
      await target.evaluate((el) => {
        const select = el instanceof HTMLSelectElement ? el : el.querySelector('select')
        if (select) return select.selectedOptions[0]?.textContent ?? ''
        return (el as HTMLElement).innerText
      }),
    )
  } catch {
    return null
  }
}

/**
 * 열 맞추기 패널에서 대상 열 이름(target) 행의 선택 상자에 원본 열(source)을 고른다.
 * 행은 선택 상자 하나만 품은 가장 큰 조상이고, 그 안의 선택 상자 밖 글자 가운데 target 과 같은 것이 있어야 한다.
 * 행 감싸개가 없으면 target 글자 뒤의 첫 선택 상자를 쓴다.
 * 원본 열 option 은 글자가 source 와 같거나 「열 문자 + 공백 + source」 꼴이다.
 */
export async function chooseMapping(page: Page, panelSelector: string, target: string, source: string): Promise<void> {
  await expectVisible(page, panelSelector)
  const panel = page.locator(panelSelector).filter({ visible: true }).first()
  let found: { index: number; kind: 'select' | 'combobox'; value: string | null; optionText: string | null } | null = null
  try {
    found = await panel.evaluate(
      (root, args) => {
        const CONTROL = 'select, [role="combobox"]'
        const controls = Array.from(root.querySelectorAll(CONTROL))
        // 선택 상자(와 그 목록) 안 글자는 원본 열 이름이라 대상 열 이름 찾기에서 늘 뺀다
        const outsideTextNodes = (container: Element): Text[] => {
          const nodes: Text[] = []
          const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
          let node = walker.nextNode()
          while (node) {
            const inside = node.parentElement?.closest(`${CONTROL}, [role="listbox"]`)
            if (!inside || !root.contains(inside)) nodes.push(node as Text)
            node = walker.nextNode()
          }
          return nodes
        }
        const isTarget = (node: Text) => (node.textContent ?? '').replace(/\s+/g, ' ').trim() === args.target
        const matchesSource = (text: string) => {
          const t = text.replace(/\s+/g, ' ').trim()
          return t === args.source || t.endsWith(` ${args.source}`)
        }
        const describe = (i: number) => {
          const control = controls[i]
          if (control instanceof HTMLSelectElement) {
            const option = Array.from(control.options).find((o) => matchesSource(o.textContent ?? '') || o.value === args.source)
            return { index: i, kind: 'select' as const, value: option ? option.value : null, optionText: option?.textContent ?? null }
          }
          return { index: i, kind: 'combobox' as const, value: null, optionText: null }
        }
        // 1차: 선택 상자 하나만 품은 가장 큰 조상을 행으로 보고 그 안에 대상 열 이름 글자가 있는지 본다
        for (let i = 0; i < controls.length; i += 1) {
          let row: Element = controls[i]
          while (row.parentElement && row.parentElement !== root && row.parentElement.querySelectorAll(CONTROL).length === 1) {
            row = row.parentElement
          }
          if (row !== controls[i] && outsideTextNodes(row).some(isTarget)) return describe(i)
        }
        // 2차: 행 감싸개 없이 칩과 선택 상자가 나란히 놓였으면 대상 열 이름 글자 바로 뒤의 첫 선택 상자를 쓴다
        const label = outsideTextNodes(root).find(isTarget)
        if (label) {
          const next = controls.findIndex((control) => Boolean(label.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING))
          if (next >= 0) return describe(next)
        }
        return null
      },
      { target, source },
    )
  } catch {
    found = null
  }
  expect(found, `열 맞추기 패널에 「${target}」 행이 있어야 한다`).not.toBeNull()
  if (!found) return
  let error = ''
  try {
    const control = panel.locator('select, [role="combobox"]').nth(found.index)
    if (found.kind === 'select') {
      expect(found.value, `「${target}」 행에 원본 열 「${source}」 선택지가 있어야 한다`).not.toBeNull()
      await control.selectOption({ value: found.value ?? '' }, { timeout: 10_000 })
    } else {
      await control.click({ timeout: 10_000 })
      const options = page.getByRole('option')
      const count = await options.count()
      let clicked = false
      for (let i = 0; i < count && !clicked; i += 1) {
        const text = normalizeText(await options.nth(i).innerText()) ?? ''
        if (text === source || text.endsWith(` ${source}`)) {
          await options.nth(i).click({ timeout: 10_000 })
          clicked = true
        }
      }
      expect(clicked, `「${target}」 행에 원본 열 「${source}」 선택지가 있어야 한다`).toBe(true)
    }
  } catch (e) {
    if (e instanceof Error && e.name === 'AssertionError') throw e
    error = String(e)
  }
  expect(error, `「${target}」 행에 「${source}」 를 고를 수 있어야 한다`).toBe('')
}

/** 페이지의 download 이벤트를 모은다. waitForEvent 의 시간 초과 예외 대신 개수를 단언하려는 것이다 */
export function trackDownloads(page: Page): Download[] {
  const downloads: Download[] = []
  page.on('download', (download) => downloads.push(download))
  return downloads
}

export async function expectDownloads(downloads: Download[], count: number, timeout = 30_000): Promise<void> {
  const actual = await waitUntil(() => downloads.length, (v) => v >= count, timeout)
  expect(actual, '내려받기 수').toBe(count)
}

/**
 * ms 동안 download 이벤트가 하나도 없다. before 는 견줄 기준 개수다.
 * 내려받기를 부를 수 있는 동작(견본 올리기 등) 앞에서 센 값을 넘겨야 그 사이에 난 내려받기를 놓치지 않는다.
 */
export async function expectNoDownloadFor(downloads: Download[], before: number, ms = 5_000): Promise<void> {
  await sleep(ms)
  expect(downloads.length - before, `${ms}ms 동안 내려받기가 없어야 한다`).toBe(0)
}

export async function readDownload(download: Download): Promise<ReadCell[][]> {
  let grid: ReadCell[][] | null = null
  try {
    const path = await download.path()
    grid = readWorkbook(await readFile(path))
  } catch {
    grid = null
  }
  expect(grid, '내려받은 파일을 엑셀로 읽을 수 있어야 한다').not.toBeNull()
  return grid ?? []
}

function matches(event: CollectedEvent, params: Record<string, string>): boolean {
  return Object.entries(params).every(([k, v]) => event.params[k] === v)
}

export function eventsMatching(recorder: Recorder, name: string, params: Record<string, string> = {}): CollectedEvent[] {
  return eventsNamed(recorder, name).filter((event) => matches(event, params))
}

/**
 * 이름과 매개변수가 맞는 수집 기록이 기다린 뒤 정확히 count 건이다(test-plan 1절: 15초 안).
 * count 에 닿은 뒤 1초 더 기다려 늦게 온 중복 기록도 센다.
 */
export async function expectEvent(
  recorder: Recorder,
  name: string,
  params: Record<string, string> = {},
  count = 1,
  timeout = 15_000,
): Promise<CollectedEvent[]> {
  const reached = await waitUntil(() => eventsMatching(recorder, name, params), (v) => v.length >= count, timeout)
  if (reached.length >= count) await sleep(1_000)
  const found = eventsMatching(recorder, name, params)
  expect(
    found.length,
    `${name} ${JSON.stringify(params)} 수집 기록 수. 같은 이름 기록: ${JSON.stringify(eventsNamed(recorder, name).map((e) => e.params))}`,
  ).toBe(count)
  return found
}

/** 진행 표시가 DOM 에 나타난 적이 있는지 기록하는 init script(TC-001) */
export function progressObserverScript(selector: string): string {
  return `(() => {
    window.__progressSeen = false;
    const check = () => { if (document.querySelector(${JSON.stringify(selector)})) window.__progressSeen = true; };
    const observer = new MutationObserver(check);
    observer.observe(document, { childList: true, subtree: true, attributes: true });
    document.addEventListener('DOMContentLoaded', check);
  })();`
}

export async function progressSeen(page: Page): Promise<boolean> {
  try {
    return await page.evaluate(() => Boolean((window as unknown as { __progressSeen?: boolean }).__progressSeen))
  } catch {
    return false
  }
}

export async function gotoPath(page: Page, baseUrl: string, path: string): Promise<void> {
  let error = ''
  try {
    // 네트워크가 잠잠해질 때까지 기다려 앱 스크립트가 붙은(수화된) 뒤에 조작한다. 수화 전에 올린 파일은 change 이벤트가 사라질 수 있다
    await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle', timeout: 30_000 })
  } catch (e) {
    error = String(e)
  }
  expect(error, `${path} 를 열 수 있어야 한다`).toBe('')
}

/** 주소의 경로(끝 / 는 뗀다)와 질의 */
export function currentLocation(page: Page): { path: string; search: URLSearchParams } {
  const url = new URL(page.url())
  return { path: url.pathname.replace(/\/+$/, '') || '/', search: url.searchParams }
}
