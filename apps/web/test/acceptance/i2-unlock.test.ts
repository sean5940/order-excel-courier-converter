// 두 번째 증분 암호 파일 열기 인수 시험(TC-order-excel-courier-converter-i2-001·002·003·010).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. 이전 Key 는 keyI2, 다시 올린 요소는 keyI3 로만 요소를 찾는다.
// 암호와 셀 값은 시험마다 다른 표지이고 암호에 한글을 섞는다. 암호 파일은 모두 시험 안에서 만든다.
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import type { Recorder } from './support/browser'
import {
  COURIER_TEMPLATE_HEADERS,
  ORDER_HEADERS,
  courierTemplateFile,
  encryptAgile,
  encryptionInfoVersion,
  hasCfbSignature,
  makeStandardEncrypted,
  makeXlsx,
  marketTemplateFile,
  orderRows,
  sheetFile,
  type FilePayload,
} from './support/excel'
import { ORDER_MAPPING, REPLY_MAPPING, convertOrderNew, setupAcceptanceEnv, unlockWith, NEW_PAIR } from './support/flows'
import { localValue } from './support/storage'
import {
  acceptConsent,
  chooseMapping,
  clickKey,
  eventsMatching,
  expectDownloads,
  expectEvent,
  expectHidden,
  expectNoDownloadFor,
  expectNoNewEvent,
  expectNotVisible,
  expectPageText,
  expectRecordedBefore,
  expectText,
  expectTextContains,
  expectVisible,
  gotoPath,
  inputValueOf,
  keyI2,
  keyI3,
  progressTextRecorderScript,
  progressTexts,
  readDownload,
  readStorages,
  selectByLabel,
  trackDownloads,
  uploadTo,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

/** TC-i2-010 4단계가 이름으로 적은 키. 구현 상수를 가져오지 않고 원문 글자로 둔다(블랙박스) */
const LOCKED_DAY_KEY = 'oecc.locked_day.v1'

const UNSUPPORTED_LINES = [
  '엑셀에서 암호를 풀어 다시 저장하면 바로 변환할 수 있어요.',
  '엑셀에서 파일을 열고 암호를 넣어요.',
  '암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.',
  '새로 저장한 파일을 여기에 다시 올려요.',
]

/** TC-001 꼴 주문 엑셀(암호 없음) */
function plainOrder(name: string, tag: string, count: number): { file: FilePayload; rows: string[][] } {
  return sheetFile(name, ORDER_HEADERS, orderRows(tag, count))
}

/** Agile 암호 파일을 만들고 준비 단계에서 판을 단언한다(task V4) */
async function agileOrder(name: string, tag: string, count: number, password: string) {
  const plain = plainOrder(name, tag, count)
  const file = await encryptAgile(plain.file, password)
  expect(hasCfbSignature(file.buffer), `${name} 첫 8바이트가 CFB 서명`).toBe(true)
  expect(encryptionInfoVersion(file.buffer), `${name} EncryptionInfo 판`).toBe('4.4')
  return { file, rows: plain.rows }
}

/** 01 화면을 열고 동의를 수락한 뒤 스마트스토어·CJ대한통운을 고른다 */
async function openOrderScreen(page: Page) {
  await gotoPath(page, env.server().baseUrl, '/')
  await acceptConsent(page)
  await selectByLabel(page, keyI2('01', 'market_select'), '스마트스토어')
  await selectByLabel(page, keyI2('01', 'courier_select'), 'CJ대한통운')
}

async function mapOrderAndConvert(page: Page) {
  for (const [target, source] of ORDER_MAPPING) await chooseMapping(page, keyI2('01', 'mapping_panel'), target, source)
  await clickKey(page, keyI3('01', 'convert_button'))
}

/**
 * 「파일 열기」 를 누른 뒤 암호 입력란 값. 비워지거나(빈 문자열) 패널과 함께 DOM 에서 빠질(null) 때까지 기다린 뒤 마지막 값을 돌려준다.
 * 누른 직후 한 번만 읽으면 화면이 입력란을 비우기 전 값을 읽을 수 있어서다. 단언은 부르는 쪽이 한다
 */
async function clearedPasswordValue(page: Page, screen: '01' | '02'): Promise<string | null> {
  return waitUntil(
    () => inputValueOf(page, keyI2(screen, 'password_input')),
    (value) => value === null || value === '',
  )
}

function lastEvent(recorder: Recorder, name: string, params: Record<string, string> = {}) {
  const found = eventsMatching(recorder, name, params)
  return found[found.length - 1]
}

describe('UX-order-excel-courier-converter-i2-01 암호 파일 열기', () => {
  test(
    'TC-order-excel-courier-converter-i2-001 맞는 암호로 암호 파일이 열려 변환까지 끝난다',
    async () => {
      const password = 'tc001-암호'
      const { file: locked, rows } = await agileOrder('잠긴주문-TC001.xlsx', 'TC001', 20, password)

      const { context, recorder } = await env.harness()
      await context.addInitScript(progressTextRecorderScript(keyI3('01', 'progress')))
      const page = await context.newPage()
      const downloads = trackDownloads(page)
      await openOrderScreen(page)
      await uploadTo(page, keyI2('01', 'order_upload'), locked)

      // 올린 직후: 암호 패널, 열 맞추기·변환 숨김, file_locked 한 건
      await expectVisible(page, keyI2('01', 'password_panel'))
      await expectText(page, keyI2('01', 'password_title'), '암호가 걸린 파일이에요')
      await expectNotVisible(page, keyI2('01', 'mapping_panel'))
      await expectNotVisible(page, keyI3('01', 'convert_button'))
      await expectEvent(recorder, 'file_locked', { 'ep.direction': 'to_courier', 'ep.market': 'smartstore' })

      // 파일 열기: 여는 중 표시가 나타났고 패널이 사라지며 file_unlocked 한 건
      await unlockWith(page, '01', password)
      await expectHidden(page, keyI2('01', 'password_panel'), 60_000)
      expect(await progressTexts(page), '진행 표시 기록').toEqual(expect.arrayContaining([expect.stringContaining('파일을 여는 중')]))
      await expectEvent(recorder, 'file_unlocked', { 'ep.direction': 'to_courier', 'ep.market': 'smartstore' })

      await uploadTo(page, keyI2('01', 'template_upload'), courierTemplateFile('택배견본-TC001.xlsx'))
      await expectVisible(page, keyI2('01', 'mapping_panel'))
      await mapOrderAndConvert(page)
      await expectDownloads(downloads, 1)

      const grid = await readDownload(downloads[0])
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 견본 머리글 순서').toEqual(COURIER_TEMPLATE_HEADERS)
      const data = grid.slice(1)
      expect(data, '데이터 행 수').toHaveLength(20)
      rows.forEach(([orderNo, name, phone, address], i) => {
        expect([data[i]?.[1]?.v, data[i]?.[3]?.v, data[i]?.[0]?.v, data[i]?.[2]?.v], `행 ${i + 1}`).toEqual([phone, orderNo, name, address])
      })

      const [complete] = await expectEvent(recorder, 'convert_complete', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
        'ep.mapping_source': 'new',
      })
      const [lockedConvert] = await expectEvent(recorder, 'locked_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
      })
      expectRecordedBefore(recorder, complete, lockedConvert, 'locked_convert 가 convert_complete 뒤에 기록된다')
      await expectEvent(recorder, 'file_locked', {}, 1)

      await expectPageText(page, '송장 엑셀 변환기')
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-002 틀린 암호와 풀 수 없는 암호 방식에 원인과 다음 행동이 보이고 내려받기가 없다',
    async () => {
      const { file: locked } = await agileOrder('잠긴주문-TC002.xlsx', 'TC002', 5, 'tc002-맞음')
      const legacy = makeStandardEncrypted('옛방식-TC002.xlsx', 'TC002')
      expect(hasCfbSignature(legacy.buffer), '옛방식-TC002.xlsx 첫 8바이트가 CFB 서명').toBe(true)
      expect(encryptionInfoVersion(legacy.buffer), '옛방식-TC002.xlsx EncryptionInfo 판').toBe('3.2')

      // 1. 견본을 먼저 올리고 틀린 암호로 연다
      const first = await env.harness()
      const page = await first.context.newPage()
      const downloads = trackDownloads(page)
      await openOrderScreen(page)
      await uploadTo(page, keyI2('01', 'template_upload'), courierTemplateFile('택배견본-TC002.xlsx'))
      await uploadTo(page, keyI2('01', 'order_upload'), locked)
      const before = downloads.length
      await unlockWith(page, '01', 'tc002-틀림')

      // 2. 원인 문구, 패널과 입력란 유지(값은 빈 문자열), 파일 이름 유지, 변환 없음
      await expectText(page, keyI2('01', 'password_error'), '암호가 맞지 않아요. 다시 넣어 주세요.')
      await expectVisible(page, keyI2('01', 'password_panel'))
      await expectVisible(page, keyI2('01', 'password_input'))
      expect(await inputValueOf(page, keyI2('01', 'password_input')), '틀린 암호 뒤 입력란 값').toBe('')
      await expectPageText(page, '잠긴주문-TC002.xlsx')
      await expectNotVisible(page, keyI2('01', 'mapping_panel'))
      await expectNotVisible(page, keyI3('01', 'convert_button'))
      await expectNoDownloadFor(downloads, before, 5_000)
      await expectNoNewEvent(first.recorder, 'file_unlocked')

      // 3. 같은 입력란에 맞는 암호를 넣으면 열린다
      await unlockWith(page, '01', 'tc002-맞음')
      await expectHidden(page, keyI2('01', 'password_panel'), 60_000)
      await expectVisible(page, keyI2('01', 'mapping_panel'))
      await expectEvent(first.recorder, 'file_unlocked', {}, 1)

      // 4. 새 컨텍스트에서 풀 수 없는 방식 파일
      const second = await env.harness()
      const page2 = await second.context.newPage()
      const downloads2 = trackDownloads(page2)
      await openOrderScreen(page2)
      await uploadTo(page2, keyI2('01', 'template_upload'), courierTemplateFile('택배견본-TC002.xlsx'))
      const before2 = downloads2.length
      await uploadTo(page2, keyI2('01', 'order_upload'), legacy)

      const guide = keyI2('01', 'unsupported_guide')
      await expectVisible(page2, guide)
      await expectText(page2, keyI2('01', 'unsupported_title'), '이 파일의 암호 방식은 여기서 열 수 없어요')
      for (const line of UNSUPPORTED_LINES) await expectTextContains(page2, guide, line)
      await expectText(page2, `${guide} ${keyI2('01', 'reupload_button')}`, '파일 다시 올리기')
      await expectNotVisible(page2, keyI2('01', 'password_input'))
      await expectNotVisible(page2, keyI2('01', 'mapping_panel'))
      await expectNotVisible(page2, keyI3('01', 'convert_button'))
      await expectNoDownloadFor(downloads2, before2, 5_000)
      await expectEvent(second.recorder, 'file_locked', { 'ep.direction': 'to_courier' }, 1)
      await expectNoNewEvent(second.recorder, 'file_unlocked')
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-003 암호와 셀 값이 요청·localStorage·이벤트 매개변수에 없다',
    async () => {
      const password = 'pw-TC003-열쇠'
      const orderData: string[][] = []
      const replyData: string[][] = []
      for (let i = 1; i <= 10; i += 1) {
        const seq = String(i).padStart(4, '0')
        const name = `수취인TC003${String.fromCharCode(0xac00 + i)}`
        orderData.push([`ORD-TC003-${seq}`, name, `010-3003-${seq}`, `TC003로 ${i}길`, `상품TC003-${seq}`])
        replyData.push([`ORD-TC003-${seq}`, name, `TRK-TC003-${seq}`])
      }
      const order = await encryptAgile(makeXlsx('잠긴주문-TC003.xlsx', [ORDER_HEADERS, ...orderData]), password)
      const reply = await encryptAgile(makeXlsx('잠긴회신-TC003.xlsx', [['고객주문번호', '받는분성명', '운송장번호'], ...replyData]), password)
      expect(encryptionInfoVersion(order.buffer), '주문 암호 파일 판').toBe('4.4')
      expect(encryptionInfoVersion(reply.buffer), '회신 암호 파일 판').toBe('4.4')

      const { context, recorder } = await env.harness()
      const page = await context.newPage()
      const passwordInputValues: Array<string | null> = []

      // 01: 암호 주문 엑셀을 열어 변환
      const downloads = trackDownloads(page)
      await openOrderScreen(page)
      await uploadTo(page, keyI2('01', 'order_upload'), order)
      await unlockWith(page, '01', password)
      passwordInputValues.push(await clearedPasswordValue(page, '01'))
      await expectHidden(page, keyI2('01', 'password_panel'), 60_000)
      await uploadTo(page, keyI2('01', 'template_upload'), courierTemplateFile('택배견본-TC003.xlsx'))
      await mapOrderAndConvert(page)
      await expectDownloads(downloads, 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier' })

      // 02: 새 짝(쿠팡·한진)으로 암호 회신 파일을 열어 변환
      await clickKey(page, keyI3('01', 'nav_reverse'))
      const downloads2 = trackDownloads(page)
      await selectByLabel(page, keyI2('02', 'pair_select'), NEW_PAIR)
      await selectByLabel(page, keyI2('02', 'market_select'), '쿠팡')
      await selectByLabel(page, keyI2('02', 'courier_select'), '한진')
      await uploadTo(page, keyI2('02', 'reply_upload'), reply)
      await unlockWith(page, '02', password)
      passwordInputValues.push(await clearedPasswordValue(page, '02'))
      await expectHidden(page, keyI2('02', 'password_panel'), 60_000)
      await uploadTo(page, keyI2('02', 'template_upload'), marketTemplateFile())
      for (const [target, source] of REPLY_MAPPING) await chooseMapping(page, keyI2('02', 'mapping_panel'), target, source)
      await clickKey(page, keyI3('02', 'convert_button'))
      await expectDownloads(downloads2, 1)

      // 수집 기록: 방향마다 한 건씩
      for (const direction of ['to_courier', 'to_market']) {
        await expectEvent(recorder, 'file_locked', { 'ep.direction': direction })
        await expectEvent(recorder, 'file_unlocked', { 'ep.direction': direction })
        await expectEvent(recorder, 'convert_complete', { 'ep.direction': direction })
      }
      // 「파일 열기」 뒤 입력란 값이 빈 문자열이다. 패널이 이미 사라져 입력란이 DOM 에 없으면(null) 값도 남지 않은 것으로 본다
      for (const value of passwordInputValues) expect(value === null || value === '', `파일 열기 뒤 암호 입력란 값: ${value}`).toBe(true)

      // 요청·저장소·이벤트 매개변수
      const markers = new Set<string>([password, encodeURIComponent(password)])
      for (const [orderNo, name, phone, address] of orderData) [orderNo, name, phone, address].forEach((v) => markers.add(v))
      for (const [, , waybill] of replyData) markers.add(waybill)
      const decode = (text: string) => {
        try {
          return decodeURIComponent(text.replace(/\+/g, ' '))
        } catch {
          return text
        }
      }
      const leaking = recorder.requests.filter((request) => {
        const headerText = Object.entries(request.headers)
          .map(([name, value]) => `${name}: ${value}`)
          .join('\n')
        const haystacks = [request.url, decode(request.url), headerText, decode(headerText), request.body, decode(request.body)]
        return [...markers].some((marker) => haystacks.some((text) => text.includes(marker)))
      })
      expect(leaking.map((request) => request.url), '암호나 표지 셀 값을 담은 요청').toEqual([])

      const storages = await readStorages(page)
      expect(storages, '저장소를 읽을 수 있어야 한다').not.toBeNull()
      const stored = [...(storages?.local ?? []), ...(storages?.session ?? [])].flat()
      expect(
        stored.filter((text) => [...markers].some((marker) => text.includes(marker))),
        'localStorage·sessionStorage 에 든 암호나 표지 셀 값',
      ).toEqual([])

      const allowed = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']
      const keys = new Set<string>()
      for (const event of recorder.events) for (const name of Object.keys(event.params)) keys.add(name.replace(/^epn?\./, ''))
      expect([...keys].filter((name) => !allowed.includes(name)), '허용 밖 이벤트 매개변수 키').toEqual([])
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i2-010 암호 파일을 고른 날의 변환에만 locked_convert 가 난다',
    async () => {
      const { file: locked } = await agileOrder('잠긴주문-TC010.xlsx', 'TC010', 20, 'tc010-잠금')
      const plain = plainOrder('주문-TC010.xlsx', 'TC010', 20).file

      const { context, recorder } = await env.harness()
      await context.clock.install({ time: new Date('2026-12-01T23:50:00+09:00') })
      const page = await context.newPage()

      // 1. 암호 없는 파일로 새 매핑 변환
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await expectDownloads(await convertOrderNew(page, { order: plain, template: courierTemplateFile('택배견본-TC010.xlsx') }), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier' }, 1)
      await expectNoNewEvent(recorder, 'locked_convert')

      // 2. 23:55 같은 짝으로 암호 파일을 고른 뒤 열지 않고 다른 파일로 변환
      await context.clock.setSystemTime(new Date('2026-12-01T23:55:00+09:00'))
      const downloads = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), locked)
      await expectEvent(recorder, 'file_locked', {}, 1)
      await expectText(page, `${keyI2('01', 'password_panel')} ${keyI2('01', 'reupload_button')}`, '다른 파일 올리기')
      await uploadTo(page, keyI2('01', 'reupload_button'), plain)
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads, 1)
      const [second] = (await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier' }, 2)).slice(1)
      const [lockedConvert] = await expectEvent(recorder, 'locked_convert', {}, 1)
      expectRecordedBefore(recorder, second, lockedConvert, 'locked_convert 가 그 convert_complete 뒤에 기록된다')

      // 3. 다음 날 00:05 암호 없는 파일로 같은 짝 변환
      await context.clock.setSystemTime(new Date('2026-12-02T00:05:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      const downloads3 = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), plain)
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads3, 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier' }, 3)
      await expectNoNewEvent(recorder, 'locked_convert', {}, 1)
      expect(lastEvent(recorder, 'locked_convert'), '마지막 locked_convert 는 2단계 것').toBe(lockedConvert)

      // 4. 적힌 날짜
      expect(await localValue(page, LOCKED_DAY_KEY), `${LOCKED_DAY_KEY} 값`).toBe('2026-12-01')
    },
    180_000,
  )
})
