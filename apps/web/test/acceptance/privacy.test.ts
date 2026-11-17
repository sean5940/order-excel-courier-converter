// 두 변환 화면을 잇는 개인정보 인수 시험(셀 값이 브라우저 밖으로 나가지 않는다).
// TC 문장은 이전 증분 test-plan 2절 원문이다. 화면 Key 는 support/flows.ts 가 두 번째 증분 접두로 찾는다.
import { describe, expect, test } from 'vitest'
import { courierTemplateFile, marketTemplateFile, orderFile, replyFile } from './support/excel'
import { convertOrderNew, convertReplyNew, setupAcceptanceEnv } from './support/flows'
import { acceptConsent, expectDownloads, expectEvent, gotoPath } from './support/ui'

const env = setupAcceptanceEnv()

const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']

/** 퍼센트 디코딩(폼 인코딩의 + 는 공백)한 글자. 디코딩이 깨지면 원문을 그대로 쓴다 */
function decoded(text: string): string {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '))
  } catch {
    return text
  }
}

describe('셀 값과 이벤트 매개변수', () => {
  test(
    'TC-order-excel-courier-converter-004 셀 값을 담은 요청과 허용 밖 이벤트 매개변수가 없다',
    async () => {
      const { context, recorder } = await env.harness()
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)

      const order = orderFile('TC004', 20, { hyphen: true })
      await expectDownloads(await convertOrderNew(page, { order: order.file, template: courierTemplateFile() }), 1)

      await gotoPath(page, env.server().baseUrl, '/reverse')
      const reply = replyFile('TC004', 20)
      // 두 번째 증분: 앞 변환이 스마트스토어·CJ대한통운 짝을 저장해 02 에 「저장한 짝」 이 보인다.
      // 쿠팡·한진으로 바꾸려면 「새 짝 만들기」 를 먼저 고른다(UXDR-0003 2절). 단언은 그대로다
      await expectDownloads(await convertReplyNew(page, { reply: reply.file, template: marketTemplateFile(), newPair: true }), 1)

      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_courier' })
      await expectEvent(recorder, 'convert_complete', { 'ep.direction': 'to_market' })

      // 수취인 이름·전화·주소·주문번호 표지
      const markers = new Set<string>()
      for (const [orderNo, name, phone, address] of order.rows) [orderNo, name, phone, address].forEach((v) => markers.add(v))
      for (const [orderNo, name] of reply.rows) [orderNo, name].forEach((v) => markers.add(v))

      const leaking = recorder.requests.filter((request) => {
        const haystacks = [request.url, decoded(request.url), request.body, decoded(request.body)]
        return [...markers].some((marker) => haystacks.some((text) => text.includes(marker)))
      })
      expect(leaking.map((request) => request.url), '표지 셀 값을 담은 요청').toEqual([])

      const paramKeys = new Set<string>()
      for (const event of recorder.events) {
        for (const name of Object.keys(event.params)) paramKeys.add(name.replace(/^epn?\./, ''))
      }
      expect([...paramKeys].filter((name) => !ALLOWED_PARAM_KEYS.includes(name)), '허용 밖 이벤트 매개변수 키').toEqual([])
    },
    120_000,
  )
})
