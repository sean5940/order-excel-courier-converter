// 세 번째 증분 개인정보·사전 등록 지표 인수 시험(TC-order-excel-courier-converter-i3-006·013).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. 이전 Key 는 keyI2, 다시 올린 요소는 keyI3, /pricing 은 이전 증분 그대로라 key() 로 찾는다.
// 공통 머리는 정적 서버·브라우저·컨텍스트 닫기만 준비한다. Open Graph 값은 견주지 않는다.
// TC-013 의 에뮬레이터 저장은 이 파일 몫 프로젝트로 옮겨 다른 시험 파일의 문서 수 단언과 겹치지 않게 한다(support/emulator.ts).
import { beforeEach, describe, expect, test } from 'vitest'
import type { Recorder } from './support/browser'
import { eventParamKeys } from './support/browser'
import { downloadPayload, expectDownloadsOfKind, readDownloadText, readJsonDownload } from './support/downloads'
import { clearEmulator, isolateEmulatorProject } from './support/emulator'
import { courierTemplateFile, marketTemplateFile, ORDER_HEADERS, REPLY_HEADERS, sheetFile } from './support/excel'
import { convertOrderNew, convertReplyNew, setupAcceptanceEnv } from './support/flows'
import { COUPANG_HANJIN_SEED, SMARTSTORE_CJ_SEED } from './support/mapping-fixtures'
import { seedV2Store, v2Store } from './support/storage'
import {
  acceptConsent,
  clickKey,
  expectEvent,
  expectEventSeen,
  expectRecordedBefore,
  expectVisible,
  fillKey,
  gotoPath,
  key,
  keyI3,
  trackDownloads,
  uploadTo,
} from './support/ui'

const env = setupAcceptanceEnv()

const ISOLATED_PROJECT = 'demo-oecc-i3-tc013'

/** 두 번째 증분까지의 허용 키 여섯에 이번 증분의 place·pair_count·result 를 더한 아홉 */
const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']
const MAPPING_EVENT_KEYS = ['place', 'pair_count', 'result']
const MAPPING_EVENT_NAMES = ['mapping_export_offer', 'mapping_export', 'mapping_import', 'mapping_import_ok']

/** 퍼센트 디코딩(폼 인코딩의 + 는 공백)한 글자. 디코딩이 깨지면 원문을 그대로 쓴다 */
function decoded(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '))
  } catch {
    return text
  }
}

/** 요청의 URL·헤더·본문(디코딩 뒤 포함)에 needles 가운데 하나라도 든 요청의 URL */
function requestsWith(recorder: Recorder, needles: string[]): string[] {
  return recorder.requests
    .filter((request) => {
      const headerText = Object.entries(request.headers)
        .map(([name, value]) => `${name}: ${value}`)
        .join('\n')
      const haystacks = [request.url, decoded(request.url), headerText, decoded(headerText), request.body, decoded(request.body)]
      return needles.some((needle) => haystacks.some((text) => text.includes(needle)))
    })
    .map((request) => request.url)
}

describe('UX-order-excel-courier-converter-i3 열 맞춤 파일과 개인정보', () => {
  test(
    'TC-order-excel-courier-converter-i3-006 열 맞춤 파일·요청·이벤트에 셀 값이 없다',
    async () => {
      const orderRows = Array.from({ length: 10 }, (_, index) => {
        const seq = String(index + 1).padStart(4, '0')
        return [`ORD-TC006-${seq}`, `수취인TC006${String.fromCharCode(0xac01 + index)}`, `010-6006-${seq}`, `TC006로 ${index + 1}길`, `상품TC006-${seq}`]
      })
      const replyRows = orderRows.map(([orderNo, name], index) => [orderNo, name, `TRK-TC006-${String(index + 1).padStart(4, '0')}`])
      const order = sheetFile('주문-TC006.xlsx', ORDER_HEADERS, orderRows)
      const reply = sheetFile('회신-TC006.xlsx', REPLY_HEADERS, replyRows)
      const markers = ['TC006', ...orderRows.flat(), ...replyRows.flat()]

      // 문맥 A: 두 방향을 변환한 뒤 열 맞춤 파일을 받는다
      const a = await env.harness()
      const pageA = await a.context.newPage()
      await gotoPath(pageA, env.server().baseUrl, '/')
      await acceptConsent(pageA)
      await expectDownloadsOfKind(await convertOrderNew(pageA, { order: order.file, template: courierTemplateFile() }), 'xlsx', 1)
      await expectEventSeen(a.recorder, 'mapping_export_offer', { 'ep.place': 'result' })
      await clickKey(pageA, keyI3('01', 'nav_reverse'))
      const replyDownloads = await convertReplyNew(pageA, {
        reply: reply.file,
        template: marketTemplateFile(),
        market: '스마트스토어',
        courier: 'CJ대한통운',
        newPair: true,
      })
      await expectDownloadsOfKind(replyDownloads, 'xlsx', 1)
      await clickKey(pageA, keyI3('02', 'export_button'))
      const [exported] = await expectDownloadsOfKind(replyDownloads, 'json', 1)
      const fileText = await readDownloadText(exported)
      const fileJson = (await readJsonDownload(exported)) as { pairs?: Array<Record<string, unknown>> }
      await expectEventSeen(a.recorder, 'mapping_export')

      // 문맥 B: 받은 파일을 들여온다
      const b = await env.harness()
      const pageB = await b.context.newPage()
      await gotoPath(pageB, env.server().baseUrl, '/mappings')
      await acceptConsent(pageB)
      await uploadTo(pageB, keyI3('03', 'import_input'), await downloadPayload(exported))
      await expectVisible(pageB, keyI3('03', 'import_result'))
      await expectEventSeen(b.recorder, 'mapping_import')
      await expectEventSeen(b.recorder, 'mapping_import_ok')

      // 파일 안에 표지 셀 값이 없고 칸 이름이 꼴대로다
      expect(fileText.length, '내려받은 열 맞춤 파일 글자 수').toBeGreaterThan(0)
      expect(markers.filter((marker) => fileText.includes(marker)), '열 맞춤 파일에 든 표지 셀 값').toEqual([])
      const pairs = fileJson.pairs ?? []
      expect(pairs.length, '열 맞춤 파일의 짝 수').toBeGreaterThan(0)
      for (const pair of pairs) {
        expect(Object.keys(pair).sort(), '짝 객체의 칸').toEqual(['courier', 'mappings', 'market'])
        const mappings = (pair.mappings ?? {}) as Record<string, Record<string, unknown>>
        for (const [direction, mapping] of Object.entries(mappings)) {
          expect(Object.keys(mapping).sort(), `${direction} 열 맞춤의 칸`).toEqual(['pairs', 'sourceHeaders', 'targetHeaders'])
        }
      }

      // 두 문맥이 낸 모든 요청에 표지 셀 값과 파일 원문이 없다
      const needles = [...markers, fileText, 'oecc-column-mappings']
      expect(requestsWith(a.recorder, needles), '문맥 A 에서 셀 값·열 맞춤 파일이 실린 요청').toEqual([])
      expect(requestsWith(b.recorder, needles), '문맥 B 에서 셀 값·열 맞춤 파일이 실린 요청').toEqual([])

      // 이벤트 매개변수 키
      for (const recorder of [a.recorder, b.recorder]) {
        const mappingKeys = eventParamKeys(recorder, MAPPING_EVENT_NAMES)
        expect(mappingKeys.filter((name) => !MAPPING_EVENT_KEYS.includes(name)), '열 맞춤 이벤트의 허용 밖 매개변수 키').toEqual([])
        const allKeys = eventParamKeys(recorder)
        expect(allKeys.filter((name) => !ALLOWED_PARAM_KEYS.includes(name)), '허용 밖 이벤트 매개변수 키').toEqual([])
      }
    },
    180_000,
  )
})

describe('UX-order-excel-courier-converter-i3 열 맞춤 파일 뒤 사전 등록 지표', () => {
  beforeEach(async () => {
    await clearEmulator(ISOLATED_PROJECT)
  })

  test(
    'TC-order-excel-courier-converter-i3-013 열 맞춤 파일을 받은 뒤 여러 마켓 합치기 사전 등록에 multi_market_preregister 가 난다',
    async () => {
      const email = 'tc013-m@example.com'
      const { context, recorder } = await env.harness()
      await isolateEmulatorProject(context, ISOLATED_PROJECT)
      await seedV2Store(context, v2Store([COUPANG_HANJIN_SEED, SMARTSTORE_CJ_SEED]))
      const page = await context.newPage()

      // 1. 관리 화면에서 열 맞춤 파일을 받는다
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page)
      const downloads = trackDownloads(page)
      await clickKey(page, keyI3('03', 'export_button'))
      await expectDownloadsOfKind(downloads, 'json', 1)
      const [exportEvent] = await expectEvent(recorder, 'mapping_export', { 'epn.pair_count': '2' })

      // 2. 같은 문맥에서 여러 마켓 합치기 사전 등록을 보낸다
      await gotoPath(page, env.server().baseUrl, '/pricing?feature=multi_market')
      await acceptConsent(page, false)
      await fillKey(page, key('03', 'email_input'), email)
      await clickKey(page, key('03', 'submit_button'))
      await expectVisible(page, key('03', 'done_message'))
      const [submit] = await expectEvent(recorder, 'preregister_submit', { 'ep.feature': 'multi_market' })
      const [preregister] = await expectEvent(recorder, 'multi_market_preregister', { 'ep.feature': 'multi_market' })

      // 3. 기록 순서와 매개변수 키, 이메일
      expectRecordedBefore(recorder, exportEvent, submit, 'preregister_submit 이 mapping_export 뒤에 기록된다')
      expectRecordedBefore(recorder, submit, preregister, 'multi_market_preregister 가 preregister_submit 뒤에 기록된다')
      for (const event of [submit, preregister]) {
        expect(Object.keys(event?.params ?? {}), `${event?.name} 매개변수 키`).toEqual(['ep.feature'])
      }
      const emails = [email, encodeURIComponent(email)]
      expect(
        recorder.rawCollects.filter((raw) => emails.some((value) => raw.includes(value))),
        '이메일을 담은 수집 요청',
      ).toEqual([])
    },
    180_000,
  )
})
