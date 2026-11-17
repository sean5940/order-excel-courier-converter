// 네 번째 증분 품목명 열 맞춤 인수 시험(TC-order-excel-courier-converter-i4-007).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 이전 Key 는 keyI2·keyI3, 품목명 선택 상자는 aria-label 로 찾는다.
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import { courierTemplateFile, orderFile } from './support/excel'
import { ORDER_MAPPING, setupAcceptanceEnv } from './support/flows'
import { I4_TEXT, ITEM_SELECT, optionValues, pickPair, uploadOrderOnly } from './support/i4'
import { readStoreV2 } from './support/storage'
import {
  acceptConsent,
  chooseMapping,
  clickKey,
  expectDownloads,
  expectVisible,
  gotoPath,
  keyI2,
  keyI3,
  optionLabels,
  readDownload,
  selectByLabel,
  selectedLabel,
  trackDownloads,
  uploadTo,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const MAPPING_PANEL = keyI2('01', 'mapping_panel')

/** 새 문맥에서 / 를 열고 스마트스토어·CJ대한통운으로 주문 엑셀과 견본을 올려 열 맞추기 패널까지 간다 */
async function openWithBothFiles(order: ReturnType<typeof orderFile>): Promise<Page> {
  const { context } = await env.harness()
  const page = await context.newPage()
  await gotoPath(page, env.server().baseUrl, '/')
  await acceptConsent(page)
  await pickPair(page, '스마트스토어', 'CJ대한통운')
  await uploadOrderOnly(page, order.file)
  await uploadTo(page, keyI2('01', 'template_upload'), courierTemplateFile())
  await expectVisible(page, MAPPING_PANEL)
  return page
}

/** 결과 엑셀에서 머리글이 품목명인 열의 데이터 행 값. 그 열이 없으면 단언 실패로 끝낸다 */
function itemColumn(grid: Array<Array<{ v: string }>>): string[] {
  const col = (grid[0] ?? []).findIndex((cell) => cell.v === '품목명')
  expect(col, '결과 엑셀 첫 행에 품목명 열이 있어야 한다').toBeGreaterThanOrEqual(0)
  return grid.slice(1).map((row) => row[col]?.v ?? '')
}

describe('UX-order-excel-courier-converter-i4-01 품목명 열 맞춤', () => {
  test(
    'TC-order-excel-courier-converter-i4-007 품목명은 상품명으로 미리 채워 변환되고 「비워 두기」 를 고르면 빈 열로 나오며 원본 열 없이 저장된다',
    async () => {
      const order = orderFile('TC007', 20)

      // 1. (가) 품목명 선택 상자는 상품명 열을 고른 채로 보이고 마지막 선택지가 「비워 두기」(value 빈 문자열)다
      const page = await openWithBothFiles(order)
      const labels = await waitUntil(() => optionLabels(page, ITEM_SELECT), (v) => v.length > 0)
      expect(labels.length, `${ITEM_SELECT} 선택 상자의 선택지 수`).toBeGreaterThan(0)
      expect((await selectedLabel(page, ITEM_SELECT)) ?? '', '품목명 칸에 미리 골라진 원본 열').toContain('상품명')
      expect(labels.at(-1), `품목명 선택지의 마지막 글자. 전체: ${JSON.stringify(labels)}`).toBe(I4_TEXT.emptySource)
      const values = await optionValues(page, ITEM_SELECT)
      expect(values.at(-1), `품목명 선택지의 마지막 value. 전체: ${JSON.stringify(values)}`).toBe('')

      // 2. (가) 품목명은 고치지 않고 네 열만 정해 변환하면 품목명 열 행 i 가 원본 행 i 의 상품명이다
      const downloads = trackDownloads(page)
      for (const [target, source] of ORDER_MAPPING) await chooseMapping(page, MAPPING_PANEL, target, source)
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloads(downloads, 1)
      expect(itemColumn(await readDownload(downloads[0])), '품목명 열').toEqual(order.rows.map((row) => row[4]))

      // 3. (나) 「비워 두기」 를 골라 변환하면 품목명 열이 비고 저장된 품목명 짝의 원본 열이 null 이다
      const second = await openWithBothFiles(order)
      const emptied = trackDownloads(second)
      for (const [target, source] of ORDER_MAPPING) await chooseMapping(second, MAPPING_PANEL, target, source)
      // 원본 열 선택 상자는 aria-label 「품목명에 넣을 열」 로 찾는다(test-plan 1절)
      await selectByLabel(second, ITEM_SELECT, I4_TEXT.emptySource)
      await clickKey(second, keyI3('01', 'convert_button'))
      await expectDownloads(emptied, 1)
      expect(itemColumn(await readDownload(emptied[0])), '비운 품목명 열').toEqual(order.rows.map(() => ''))

      const store = await waitUntil(
        () => readStoreV2(second),
        (v) => Boolean(v?.pairs.some((pair) => pair.market === 'smartstore' && pair.courier === 'cj' && pair.mappings.to_courier)),
      )
      const pair = store?.pairs.find((p) => p.market === 'smartstore' && p.courier === 'cj')
      expect(pair?.mappings.to_courier, '저장본에 스마트스토어·CJ대한통운 주문을 택배 양식으로 열 맞춤이 있어야 한다').toBeDefined()
      const item = pair?.mappings.to_courier?.mapping.pairs.find((p) => p.target === '품목명')
      expect(item, '저장된 열 맞춤에 품목명 짝이 있어야 한다').toBeDefined()
      expect(item?.source, '저장된 품목명 짝의 원본 열').toBeNull()
    },
    180_000,
  )
})
