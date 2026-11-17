// UX-order-excel-courier-converter-02 송장을 마켓 양식으로 화면의 인수 시험.
// TC 문장은 이전 증분 test-plan 2절 원문이다. 화면 Key 는 support/flows.ts 가 두 번째 증분 접두로 찾는다.
import { describe, expect, test } from 'vitest'
import { MARKET_TEMPLATE_HEADERS, marketTemplateFile, replyFile } from './support/excel'
import { convertReplyNew, setupAcceptanceEnv } from './support/flows'
import { acceptConsent, expectDownloads, expectEvent, expectPageText, gotoPath, readDownload } from './support/ui'

const env = setupAcceptanceEnv()

describe('UX-order-excel-courier-converter-02 송장을 마켓 양식으로', () => {
  test(
    'TC-order-excel-courier-converter-002 송장 회신 파일이 마켓 일괄 발송 양식으로 바뀐다',
    async () => {
      const { context, recorder } = await env.harness()
      const page = await context.newPage()
      await gotoPath(page, env.server().baseUrl, '/reverse')
      await acceptConsent(page)

      const { file: reply, rows } = replyFile('TC002', 20)
      const downloads = await convertReplyNew(page, { reply, template: marketTemplateFile() })
      await expectDownloads(downloads, 1)

      const grid = await readDownload(downloads[0])
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 마켓 견본 머리글').toEqual(MARKET_TEMPLATE_HEADERS)
      const data = grid.slice(1)
      expect(data, '데이터 행 수').toHaveLength(20)
      rows.forEach((source, i) => {
        const [orderNo, , waybill] = source
        expect([data[i][0].v, data[i][2].v], `행 ${i + 1} (주문번호, 송장번호)`).toEqual([orderNo, waybill])
      })

      await expectEvent(recorder, 'upload_view', { 'ep.direction': 'to_market' })
      await expectEvent(recorder, 'convert_complete', {
        'ep.direction': 'to_market',
        'ep.market': 'coupang',
        'ep.courier': 'hanjin',
        'epn.row_count': '20',
      })
      await expectPageText(page, '송장을 마켓 양식으로')
    },
    120_000,
  )
})
