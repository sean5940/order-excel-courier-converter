// 세 번째 증분 열 맞춤 파일 들여오기 인수 시험(TC-order-excel-courier-converter-i3-003·004·005·011).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 다시 올린 요소와 열 맞춤 파일 요소는 keyI3, 이전 Key 는 keyI2 로만 요소를 찾는다.
// 관리 화면 줄은 03.mapping_row 가운데 짝 이름과 방향 글자가 든 것으로 가린다(test-plan 1절).
import { describe, expect, test } from 'vitest'
import type { ColumnMapping } from '../../lib/excel/convert'
import { COURIER_TEMPLATE_HEADERS, ORDER_HEADERS, courierTemplateFile, makeXlsx, orderFile, orderRows, sheetFile } from './support/excel'
import { convertOrderNew, convertOrderSaved, setupAcceptanceEnv } from './support/flows'
import { downloadPayload, expectDownloadsOfKind } from './support/downloads'
import {
  COUPANG_HANJIN,
  COUPANG_HANJIN_SEED,
  COUPANG_LOTTE,
  I3_TEXT,
  SMARTSTORE_CJ,
  SMARTSTORE_CJ_COURIER_MAPPING,
  TO_COURIER,
  TO_MARKET,
  mappingFile,
  mappingFilePayload,
  rawPayload,
} from './support/mapping-fixtures'
import { localValue, seedV2Store, v2Store, type PairSeed } from './support/storage'
import {
  acceptConsent,
  chooseMapping,
  clickKey,
  currentLocation,
  eventsMatching,
  expectEvent,
  expectHidden,
  expectNoNewEvent,
  expectNotVisible,
  expectOptions,
  expectRecordedBefore,
  expectRow,
  expectText,
  expectTextContains,
  expectVisible,
  expectVisibleCount,
  gotoPath,
  keyI2,
  keyI3,
  readDownload,
  selectByLabel,
  trackDownloads,
  uploadTo,
  visibleTexts,
  waitUntil,
} from './support/ui'

const env = setupAcceptanceEnv()

const ROW = keyI3('03', 'mapping_row')
const IMPORT_INPUT = keyI3('03', 'import_input')
const IMPORT_RESULT = keyI3('03', 'import_result')
const IMPORT_ERROR = keyI3('03', 'import_error')

/** 표지와 행 수로 만든 행. cells 가 행 i 의 셀을 만든다 */
function rowsOf(count: number, cells: (seq: string, i: number) => string[]): string[][] {
  return Array.from({ length: count }, (_, index) => cells(String(index + 1).padStart(4, '0'), index + 1))
}

/** 대상 열(견본 머리글)마다 원본 열 하나를 짝지은 열 맞춤. pairs 는 견본 머리글 순서다 */
function columns(sourceHeaders: string[], targetHeaders: string[], chosen: Array<[string, string]>): ColumnMapping {
  return {
    sourceHeaders,
    targetHeaders,
    pairs: targetHeaders.map((target) => ({ target, source: chosen.find(([t]) => t === target)?.[1] ?? null })),
  }
}

const SOURCE_ABC = ['가열', '나열', '다열']
const TARGET_ABC = ['A칸', 'B칸', 'C칸']
/** 저장본의 스마트스토어·CJ대한통운 주문을 택배 양식으로 열 맞춤(A←가, B←나, C←다) */
const SEEDED_ABC = columns(SOURCE_ABC, TARGET_ABC, [['A칸', '가열'], ['B칸', '나열'], ['C칸', '다열']])
/** 들여올 파일의 같은 짝·방향 열 맞춤(A←다, B←가, C←나). 같은 머리글에 열 짝만 다르다 */
const IMPORTED_ABC = columns(SOURCE_ABC, TARGET_ABC, [['A칸', '다열'], ['B칸', '가열'], ['C칸', '나열']])

/** TC-004·005 가 심는 저장본: 스마트스토어·CJ대한통운 두 방향(더 최근)과 쿠팡·롯데 한 방향 */
const IMPORT_SEEDS: PairSeed[] = [
  {
    market: 'smartstore',
    courier: 'cj',
    lastUsedAt: '2026-11-12T09:00:00.000Z',
    mappings: {
      to_courier: SEEDED_ABC,
      to_market: columns(['고객주문번호', '운송장번호'], ['주문번호', '송장번호'], [['주문번호', '고객주문번호'], ['송장번호', '운송장번호']]),
    },
  },
  {
    market: 'coupang',
    courier: 'lotte',
    lastUsedAt: '2026-11-10T09:00:00.000Z',
    mappings: { to_courier: columns(['라열', '마열'], ['D칸', 'E칸'], [['D칸', '라열'], ['E칸', '마열']]) },
  },
]

/** 스마트스토어·CJ대한통운 주문을 택배 양식으로 열 맞춤 하나만 든 열 맞춤 파일 */
function importedAbcFile(name: string) {
  return mappingFilePayload(name, mappingFile([{ market: 'smartstore', courier: 'cj', mappings: { to_courier: IMPORTED_ABC } }]))
}

const PAIR_NAMES = [SMARTSTORE_CJ, COUPANG_HANJIN, COUPANG_LOTTE]
const DIRECTIONS = [TO_COURIER, TO_MARKET]

/** 줄 글자에서 짝 이름과 방향 글자만 뽑는다. 줄 순서가 같은지 볼 때 저장 시각 같은 나머지 글자는 뺀다 */
function rowLabel(text: string): string {
  const pair = PAIR_NAMES.find((name) => text.includes(name)) ?? '짝 이름 없음'
  const direction = DIRECTIONS.find((name) => text.includes(name)) ?? '방향 없음'
  return `${pair} / ${direction}`
}

async function expectPath(page: Parameters<typeof currentLocation>[0], path: string) {
  const location = await waitUntil(
    () => currentLocation(page).path,
    (v) => v === path,
  )
  expect(location, '주소 경로').toBe(path)
}

describe('UX-order-excel-courier-converter-i3-03 열 맞춤 파일 들여오기', () => {
  test(
    'TC-order-excel-courier-converter-i3-003 다른 브라우저에서 들여온 열 맞춤으로 열 맞추기 없이 변환한다',
    async () => {
      // 문맥 A: 쿠팡·한진을 심고 스마트스토어·CJ대한통운을 변환해 두 짝을 저장한 뒤 열 맞춤 파일을 받는다
      const a = await env.harness()
      await seedV2Store(a.context, v2Store([COUPANG_HANJIN_SEED]))
      const pageA = await a.context.newPage()
      await gotoPath(pageA, env.server().baseUrl, '/')
      await acceptConsent(pageA)
      const converted = await convertOrderNew(pageA, { order: orderFile('TC003', 20).file, template: courierTemplateFile(), newPair: true })
      await expectDownloadsOfKind(converted, 'xlsx', 1)
      const exported = trackDownloads(pageA)
      await clickKey(pageA, keyI3('01', 'export_button'))
      const [json] = await expectDownloadsOfKind(exported, 'json', 1)
      const payload = await downloadPayload(json)

      // 문맥 B: 저장소가 빈 새 문맥의 관리 화면에서 그 파일을 들여온다
      const b = await env.harness()
      const page = await b.context.newPage()
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page)
      await uploadTo(page, IMPORT_INPUT, payload)

      await expectVisible(page, IMPORT_RESULT)
      await expectText(page, keyI3('03', 'import_result_title'), I3_TEXT.importResultTitle(2))
      await expectText(page, keyI3('03', 'import_result_detail'), I3_TEXT.importResultDetail(2, 0))
      await expectNotVisible(page, IMPORT_ERROR)
      await expectHidden(page, keyI3('03', 'empty_message'))
      await expectVisibleCount(page, ROW, 2)
      await expectRow(page, ROW, [SMARTSTORE_CJ, TO_COURIER])
      await expectRow(page, ROW, [COUPANG_HANJIN, TO_COURIER])

      const [imported] = await expectEvent(b.recorder, 'mapping_import', { 'ep.result': 'ok', 'epn.pair_count': '2' })
      const [importedOk] = await expectEvent(b.recorder, 'mapping_import_ok', { 'epn.pair_count': '2' })
      expectRecordedBefore(b.recorder, imported, importedOk, 'mapping_import_ok 가 mapping_import 뒤에 기록된다')
      await expectEvent(b.recorder, 'mapping_export_offer', { 'ep.place': 'mappings', 'epn.pair_count': '2' })
      await expectNoNewEvent(b.recorder, 'pair_add')

      // 변환 화면: 들여온 짝이 선택지에 있고 주문 엑셀만 올려도 저장한 열 맞춤이 적용된다
      await clickKey(page, keyI3('03', 'back_link'))
      await expectPath(page, '/')
      await acceptConsent(page, false)
      await expectOptions(page, keyI2('01', 'pair_select'), [SMARTSTORE_CJ, COUPANG_HANJIN])
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      const order = orderFile('TC303', 12)
      const downloads = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), order.file)
      await expectTextContains(page, keyI2('01', 'saved_notice'), I3_TEXT.savedNotice)
      await expectNotVisible(page, keyI2('01', 'mapping_panel'))
      await clickKey(page, keyI3('01', 'convert_button'))
      const [xlsx] = await expectDownloadsOfKind(downloads, 'xlsx', 1)

      const grid = await readDownload(xlsx)
      expect(grid[0]?.map((cell) => cell.v), '첫 행은 CJ대한통운 견본 머리글').toEqual(COURIER_TEMPLATE_HEADERS)
      const data = grid.slice(1)
      expect(data, '데이터 행 수').toHaveLength(12)
      order.rows.forEach((row, i) => expect(data[i]?.[1]?.v, `행 ${i + 1} 받는분전화번호`).toBe(row[2]))
      await expectEvent(b.recorder, 'convert_complete', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '12',
        'ep.mapping_source': 'saved',
      })
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-004 들여온 짝은 같은 짝·방향만 바꾸고 나머지는 자리와 함께 남는다',
    async () => {
      const { context, recorder } = await env.harness()
      await seedV2Store(context, v2Store(IMPORT_SEEDS))
      const page = await context.newPage()

      // 관리 화면의 줄을 기록하고 파일을 들여온다
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page)
      await expectVisibleCount(page, ROW, 3)
      const before = (await visibleTexts(page, ROW)).map(rowLabel)
      expect([...before].sort(), '들여오기 전 줄').toEqual(
        [
          `${SMARTSTORE_CJ} / ${TO_COURIER}`,
          `${SMARTSTORE_CJ} / ${TO_MARKET}`,
          `${COUPANG_LOTTE} / ${TO_COURIER}`,
        ].sort(),
      )
      await uploadTo(page, IMPORT_INPUT, importedAbcFile('열맞춤-TC004.json'))

      await expectText(page, keyI3('03', 'import_result_title'), I3_TEXT.importResultTitle(1))
      await expectText(page, keyI3('03', 'import_result_detail'), I3_TEXT.importResultDetail(0, 1))
      await expectEvent(recorder, 'mapping_import', { 'ep.result': 'ok', 'epn.pair_count': '1' })
      await expectVisibleCount(page, ROW, 3)
      const after = (await visibleTexts(page, ROW)).map(rowLabel)
      expect(after, '들여온 뒤 줄 순서(짝 이름·방향)').toEqual(before)
      expect(after, '송장을 마켓 양식으로 줄이 남아 있다').toContain(`${SMARTSTORE_CJ} / ${TO_MARKET}`)

      // 변환 화면: 들여온 열 짝이 스마트스토어·CJ대한통운에, 심은 열 맞춤이 쿠팡·롯데에 쓰인다
      await clickKey(page, keyI3('03', 'back_link'))
      await expectPath(page, '/')
      await acceptConsent(page, false)
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      const smartstoreOrder = sheetFile('주문-TC004-가나다.xlsx', SOURCE_ABC, rowsOf(5, (seq) => [`가TC004-${seq}`, `나TC004-${seq}`, `다TC004-${seq}`]))
      const downloadsSs = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), smartstoreOrder.file)
      await expectVisible(page, keyI2('01', 'saved_notice'))
      await clickKey(page, keyI3('01', 'convert_button'))
      const [xlsxSs] = await expectDownloadsOfKind(downloadsSs, 'xlsx', 1)
      const gridSs = await readDownload(xlsxSs)
      expect(gridSs[0]?.map((cell) => cell.v), '스마트스토어·CJ대한통운 결과 머리글').toEqual(TARGET_ABC)
      smartstoreOrder.rows.forEach(([ga, na, da], i) => {
        expect([gridSs[i + 1]?.[0]?.v, gridSs[i + 1]?.[1]?.v, gridSs[i + 1]?.[2]?.v], `행 ${i + 1} (A칸, B칸, C칸)`).toEqual([da, ga, na])
      })
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved', 'ep.market': 'smartstore', 'ep.courier': 'cj' })

      await gotoPath(page, env.server().baseUrl, '/')
      await selectByLabel(page, keyI2('01', 'pair_select'), COUPANG_LOTTE)
      const lotteOrder = sheetFile('주문-TC004-라마.xlsx', ['라열', '마열'], rowsOf(5, (seq) => [`라TC004-${seq}`, `마TC004-${seq}`]))
      const downloadsLotte = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), lotteOrder.file)
      await expectVisible(page, keyI2('01', 'saved_notice'))
      await clickKey(page, keyI3('01', 'convert_button'))
      const [xlsxLotte] = await expectDownloadsOfKind(downloadsLotte, 'xlsx', 1)
      const gridLotte = await readDownload(xlsxLotte)
      expect(gridLotte[0]?.map((cell) => cell.v), '쿠팡·롯데 결과 머리글').toEqual(['D칸', 'E칸'])
      lotteOrder.rows.forEach(([ra, ma], i) => {
        expect([gridLotte[i + 1]?.[0]?.v, gridLotte[i + 1]?.[1]?.v], `행 ${i + 1} (D칸, E칸)`).toEqual([ra, ma])
      })
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved' }, 2)
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-005 꼴이 틀린 파일은 저장된 매핑을 바꾸지 않고 원인을 보인다',
    async () => {
      const { context, recorder } = await env.harness()
      await seedV2Store(context, v2Store(IMPORT_SEEDS))
      const page = await context.newPage()
      const pairsOnly = { market: 'smartstore', courier: 'cj', mappings: { to_courier: IMPORTED_ABC } }
      const json = (value: unknown) => Buffer.from(JSON.stringify(value), 'utf8')
      const wrongFiles = [
        { label: '엑셀 파일', file: makeXlsx('주문-TC005.xlsx', [ORDER_HEADERS, ...orderRows('TC005', 3)]) },
        { label: '0바이트 파일', file: rawPayload('빈파일.json', Buffer.alloc(0)) },
        { label: '다른 꼴 JSON', file: rawPayload('다른꼴.json', Buffer.from('{"hello":"world"}', 'utf8')) },
        { label: 'version 2 파일', file: rawPayload('버전2.json', json({ format: 'oecc-column-mappings', version: 2, pairs: [pairsOnly] })) },
        {
          label: 'courier 칸이 빠진 파일',
          file: rawPayload('택배사없음.json', json({ format: 'oecc-column-mappings', version: 1, pairs: [{ market: 'smartstore', mappings: pairsOnly.mappings }] })),
        },
        { label: '1MiB 를 넘는 파일', file: rawPayload('너무큼.json', Buffer.alloc(1_048_577, 0x20)) },
      ]

      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page)
      await expectVisibleCount(page, ROW, 3)
      const rowsBefore = await visibleTexts(page, ROW)
      const storeBefore = await localValue(page, 'oecc.mappings.v2')
      expect(typeof storeBefore, '심은 저장본 원문').toBe('string')

      const invalid = { 'ep.result': 'invalid', 'epn.pair_count': '0' }
      for (const [index, { label, file }] of wrongFiles.entries()) {
        await uploadTo(page, IMPORT_INPUT, file)
        // 같은 오류 문구가 이미 떠 있어도 이번 파일을 처리한 기록이 생겨야 다음 단언이 의미가 있다
        const handled = await waitUntil(() => eventsMatching(recorder, 'mapping_import', invalid).length, (v) => v >= index + 1)
        expect(handled, `${label} 를 처리한 mapping_import 기록 수`).toBeGreaterThanOrEqual(index + 1)
        await expectVisible(page, IMPORT_ERROR)
        await expectText(page, keyI3('03', 'import_error_title'), I3_TEXT.importErrorTitle)
        await expectText(page, keyI3('03', 'import_error_detail'), I3_TEXT.importErrorDetail)
        await expectNotVisible(page, IMPORT_RESULT)
        await expectVisible(page, keyI3('03', 'import_button'))
        expect(await visibleTexts(page, ROW), `${label} 뒤 줄 글자와 순서`).toEqual(rowsBefore)
        expect(await localValue(page, 'oecc.mappings.v2'), `${label} 뒤 저장본 원문`).toBe(storeBefore)
      }
      await expectEvent(recorder, 'mapping_import', invalid, 6)
      await expectNoNewEvent(recorder, 'mapping_import_ok')

      // 페이지를 다시 열어도 저장본과 줄은 그대로다. 오류가 떠 있는 원래 페이지는 아래 확인에 쓰려고 두고 같은 문맥의 새 페이지로 연다
      const reopened = await context.newPage()
      await gotoPath(reopened, env.server().baseUrl, '/mappings')
      await acceptConsent(reopened, false)
      await expectVisibleCount(reopened, ROW, 3)
      expect(await visibleTexts(reopened, ROW), '다시 연 뒤 줄 글자와 순서').toEqual(rowsBefore)
      expect(await localValue(reopened, 'oecc.mappings.v2'), '다시 연 뒤 저장본 원문').toBe(storeBefore)
      await reopened.close().catch(() => undefined)

      // 오류가 떠 있는 페이지에서 같은 입력 버튼으로 맞는 파일을 고르면 오류가 사라지고 결과가 보인다
      await expectVisible(page, IMPORT_ERROR)
      await uploadTo(page, IMPORT_INPUT, importedAbcFile('열맞춤-TC005.json'))
      await expectHidden(page, IMPORT_ERROR)
      await expectVisible(page, IMPORT_RESULT)
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-011 들여온 날 저장 매핑으로 끝낸 변환에만 import_convert 가 난다',
    async () => {
      const { context, recorder } = await env.harness()
      await context.clock.install({ time: new Date('2026-12-01T09:00:00+09:00') })
      const page = await context.newPage()
      const order = orderFile('TC011', 20).file
      const importFile = mappingFilePayload(
        '열맞춤-TC011.json',
        mappingFile([{ market: 'smartstore', courier: 'cj', mappings: { to_courier: SMARTSTORE_CJ_COURIER_MAPPING } }]),
      )

      // 1. 09:00 들여오기 전 쿠팡·한진 새 매핑 변환에는 import_convert 가 없다
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page)
      const coupangOrder = sheetFile(
        '쿠팡주문-TC011.xlsx',
        ['주문번호', '받는사람', '받는사람전화', '받는사람주소', '노출상품명'],
        rowsOf(20, (seq, i) => [`CPG-TC011-${seq}`, `받는사람TC011${String.fromCharCode(0xac00 + i)}`, `010-5011-${seq}`, `TC011쿠팡로 ${i}길`, `노출TC011-${seq}`]),
      )
      const hanjinTemplate = sheetFile('한진견본-TC011.xlsx', ['수하인명', '수하인전화', '수하인주소', '주문번호'], []).file
      const first = await convertOrderNew(page, {
        order: coupangOrder.file,
        template: hanjinTemplate,
        market: '쿠팡',
        courier: '한진',
        mapping: [
          ['수하인명', '받는사람'],
          ['수하인전화', '받는사람전화'],
          ['수하인주소', '받는사람주소'],
          ['주문번호', '주문번호'],
        ],
      })
      await expectDownloadsOfKind(first, 'xlsx', 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new', 'ep.market': 'coupang' })
      await expectNoNewEvent(recorder, 'import_convert')

      // 2. 09:30 관리 화면에서 파일을 들여오면 들여온 날이 저장된다
      await context.clock.setSystemTime(new Date('2026-12-01T09:30:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/mappings')
      await acceptConsent(page, false)
      await uploadTo(page, IMPORT_INPUT, importFile)
      const [imported] = await expectEvent(recorder, 'mapping_import', { 'ep.result': 'ok' })
      const [importedOk] = await expectEvent(recorder, 'mapping_import_ok', { 'epn.pair_count': '1' })
      expectRecordedBefore(recorder, imported, importedOk, 'mapping_import_ok 가 mapping_import 뒤에 기록된다')
      const importDay = await waitUntil(() => localValue(page, 'oecc.import_day.v1'), (v) => v === '2026-12-01')
      expect(importDay, '들여온 날 저장값').toBe('2026-12-01')

      // 3. 10:00 같은 날 저장 매핑으로 고치지 않고 변환하면 import_convert 가 한 건 난다
      await context.clock.setSystemTime(new Date('2026-12-01T10:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      const third = await convertOrderSaved(page, order, SMARTSTORE_CJ)
      await expectDownloadsOfKind(third, 'xlsx', 1)
      const [savedComplete] = await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved', 'ep.market': 'smartstore' })
      const [importConvert] = await expectEvent(recorder, 'import_convert', {
        'ep.direction': 'to_courier',
        'ep.market': 'smartstore',
        'ep.courier': 'cj',
        'epn.row_count': '20',
      })
      expectRecordedBefore(recorder, savedComplete, importConvert, 'import_convert 가 convert_complete 뒤에 기록된다')

      // 4. 11:00 열 하나를 바꿔 변환하면 새 매핑이라 import_convert 가 늘지 않는다
      await context.clock.setSystemTime(new Date('2026-12-01T11:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      await selectByLabel(page, keyI2('01', 'pair_select'), SMARTSTORE_CJ)
      const fourth = trackDownloads(page)
      await uploadTo(page, keyI2('01', 'order_upload'), order)
      await clickKey(page, keyI2('01', 'edit_mapping'))
      await chooseMapping(page, keyI2('01', 'mapping_panel'), '받는분주소', '상품명')
      await clickKey(page, keyI3('01', 'convert_button'))
      await expectDownloadsOfKind(fourth, 'xlsx', 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'new', 'ep.market': 'smartstore' })
      await expectNoNewEvent(recorder, 'import_convert', {}, 1)

      // 5. 다음 날(12-02) 09:00 에 같은 짝을 고치지 않고 변환해도 들여온 날이 지났으니 import_convert 가 늘지 않는다
      await context.clock.setSystemTime(new Date('2026-12-02T09:00:00+09:00'))
      await gotoPath(page, env.server().baseUrl, '/')
      await acceptConsent(page, false)
      const fifth = await convertOrderSaved(page, order, SMARTSTORE_CJ)
      await expectDownloadsOfKind(fifth, 'xlsx', 1)
      await expectEvent(recorder, 'convert_complete', { 'ep.mapping_source': 'saved', 'ep.market': 'smartstore' }, 2)
      await expectNoNewEvent(recorder, 'import_convert', {}, 1)
    },
    180_000,
  )
})
