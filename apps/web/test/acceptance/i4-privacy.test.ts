// 네 번째 증분 견본 매핑 흐름의 개인정보 인수 시험(TC-order-excel-courier-converter-i4-004).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 새 요소는 keyI4, 이전 요소는 keyI2 로만 찾는다.
// 공통 머리는 정적 서버·브라우저·컨텍스트 닫기만 준비한다. 배포 전 검사는 견주지 않는다.
// 에뮬레이터 저장은 이 파일 몫 프로젝트로 옮겨 사전 등록 문서 수를 세는 다른 시험 파일과 겹치지 않게 한다(support/emulator.ts).
import { beforeEach, describe, expect, test } from 'vitest'
import { eventParamKeys, type RecordedRequest } from './support/browser'
import { clearEmulator, isolateEmulatorProject } from './support/emulator'
import { COURIER_TEMPLATE_HEADERS, makeXlsx, sheetFile } from './support/excel'
import { setupAcceptanceEnv } from './support/flows'
import { finishWithTemplate, openPresetForm, pickPair, uploadOrderOnly } from './support/i4'
import { acceptConsent, clickKey, expectDownloads, expectEvent, expectVisible, fillKey, gotoPath, keyI4 } from './support/ui'

const env = setupAcceptanceEnv()

const ISOLATED_PROJECT = 'demo-oecc-i4-tc004'

/** analytics-spec 매개변수 표의 허용 키 아홉 */
const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']

/** 이 TC 표지를 붙인 주문 엑셀 머리글. 기본 머리글 순서(주문번호·수취인명·수취인연락처·배송지주소·상품명)와 같다 */
const MARKED_HEADERS = ['주문번호TC004', '수취인명TC004', '수취인연락처TC004', '배송지주소TC004', '상품명TC004']

/** 견본 대상 열 ← 표지 머리글(기본 열 맞춤과 같은 짝) */
const MARKED_MAPPING: Array<[string, string]> = [
  ['받는분성명', '수취인명TC004'],
  ['받는분전화번호', '수취인연락처TC004'],
  ['받는분주소', '배송지주소TC004'],
  ['고객주문번호', '주문번호TC004'],
]

/** 퍼센트 디코딩(폼 인코딩의 + 는 공백)한 글자. 디코딩이 깨지면 원문을 그대로 쓴다 */
function decoded(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '))
  } catch {
    return text
  }
}

/** 요청의 URL·헤더·본문(디코딩 뒤 포함)에 needles 가운데 하나라도 든 요청 */
function requestsWith(requests: RecordedRequest[], needles: string[]): RecordedRequest[] {
  return requests.filter((request) => {
    const headerText = Object.entries(request.headers)
      .map(([name, value]) => `${name}: ${value}`)
      .join('\n')
    const haystacks = [request.url, decoded(request.url), headerText, decoded(headerText), request.body, decoded(request.body)]
    return needles.some((needle) => haystacks.some((text) => text.includes(needle)))
  })
}

describe('UX-order-excel-courier-converter-i4-01 견본 매핑 흐름과 개인정보', () => {
  beforeEach(async () => {
    await clearEmulator(ISOLATED_PROJECT)
  })

  test(
    'TC-order-excel-courier-converter-i4-004 견본 매핑 흐름의 이벤트와 요청에 셀 값·머리글·파일 이름이 없고 이메일은 사전 등록 요청에만 있다',
    async () => {
      const email = 'tc004-mail@example.com'
      const rows = Array.from({ length: 10 }, (_, index) => {
        const seq = String(index + 1).padStart(4, '0')
        return [`ORD-TC004-${seq}`, `수취인TC004${String.fromCharCode(0xac01 + index)}`, `010-4004-${seq}`, `TC004로 ${index + 1}길`, `상품TC004-${seq}`]
      })
      const order = sheetFile('주문-TC004표지.xlsx', MARKED_HEADERS, rows)
      const template = makeXlsx('견본-TC004표지.xlsx', [COURIER_TEMPLATE_HEADERS])

      // 주문 엑셀을 올려 견본 매핑 버튼을 누르고 이메일로 알림을 신청한 뒤 견본을 올려 변환한다
      const { context, recorder } = await env.harness()
      await isolateEmulatorProject(context, ISOLATED_PROJECT)
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      await pickPair(page, '스마트스토어', 'CJ대한통운')
      await uploadOrderOnly(page, order.file)
      await openPresetForm(page)
      await fillKey(page, keyI4('01', 'email_input'), email)
      await clickKey(page, keyI4('01', 'email_submit'))
      await expectVisible(page, keyI4('01', 'preset_done'))
      await expectDownloads(await finishWithTemplate(page, template, MARKED_MAPPING), 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier' })

      // preset_offer·preset_request 의 매개변수 키는 market·courier 둘뿐이다
      for (const name of ['preset_offer', 'preset_request']) {
        await expectEvent(recorder, name)
        expect(eventParamKeys(recorder, [name]), `${name} 매개변수 키`).toEqual(['courier', 'market'])
      }

      // 모든 이벤트의 매개변수 키가 허용 키 아홉 안에 있다
      expect(eventParamKeys(recorder).filter((name) => !ALLOWED_PARAM_KEYS.includes(name)), '허용 밖 이벤트 매개변수 키').toEqual([])

      // 표지 셀 값·표지 머리글·두 파일 이름이 실린 요청이 없다
      const markers = ['TC004', ...MARKED_HEADERS, ...rows.flat(), order.file.name, template.name]
      expect(
        requestsWith(recorder.requests, markers).map((request) => request.url),
        '표지 셀 값·머리글·파일 이름을 담은 요청',
      ).toEqual([])

      // 이메일은 에뮬레이터 commit POST 한 건에만 실린다
      const mailRequests = requestsWith(recorder.requests, [email, encodeURIComponent(email)])
      expect(
        mailRequests.map((request) => `${request.method} ${request.url}`),
        '이메일을 담은 요청',
      ).toHaveLength(1)
      expect(mailRequests[0]?.method, '이메일을 담은 요청의 method').toBe('POST')
      expect(new URL(mailRequests[0]?.url ?? 'http://invalid/').pathname, '이메일을 담은 요청의 경로').toMatch(/\/documents:commit$/)
    },
    180_000,
  )
})
