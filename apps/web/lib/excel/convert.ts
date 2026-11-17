import * as XLSX from 'xlsx'
import type { Direction } from '../catalog'
import type { SheetData } from './read'

export type MappingPair = { target: string; source: string | null }   // target 은 견본 머리글, source 는 원본 머리글(null 이면 빈 칸)
export type ColumnMapping = { sourceHeaders: string[]; targetHeaders: string[]; pairs: MappingPair[] }
export const EMPTY_SOURCE_LABEL = '비워 두기'   // 원본 열 선택 상자 맨 끝 선택지 글자, value 는 '' 이고 고르면 source null

// 같은 의미 묶음. 머리글 하나는 묶음 하나에만 속한다
const MEANING_GROUPS: string[][] = [
  ['수취인', '받는분', '수령인', '고객명', '성명'],
  ['연락처', '전화', '휴대폰', '핸드폰'],
  ['주소', '배송지'],
  ['주문번호'],
  ['송장', '운송장'],
  ['상품', '품목'],
]

// 한국어 합성어는 끝말이 핵심이라 받는분전화번호는 이름이 아니라 전화로 본다. 키워드가 끝나는 위치가 가장 뒤인 묶음을 고른다
function meaningGroupOf(header: string): number {
  let best = -1
  let bestEnd = -1
  MEANING_GROUPS.forEach((keywords, group) => {
    for (const keyword of keywords) {
      const at = header.lastIndexOf(keyword)
      if (at >= 0 && at + keyword.length > bestEnd) {
        best = group
        bestEnd = at + keyword.length
      }
    }
  })
  return best
}

export function suggestMapping(sourceHeaders: string[], targetHeaders: string[]): ColumnMapping {
  const used = new Set<string>()
  const stages: Array<(source: string, target: string) => boolean> = [
    (source, target) => source === target,
    (source, target) => {
      const group = meaningGroupOf(target)
      return group >= 0 && meaningGroupOf(source) === group
    },
    (source, target) => source !== '' && target !== '' && (source.includes(target) || target.includes(source)),
  ]

  const pairs = targetHeaders.map((target): MappingPair => {
    // 품목명은 원본에 상품명이 있으면 같은 뜻의 다른 열이나 이미 쓴 열인지와 상관없이 상품명을 고른다(ADR-0004 6절).
    // 쓴 열로 표시하지 않는다. 표시하면 뒤에 오는 견본 「상품명」 칸이 같은 이름의 원본을 못 고르고 상품번호로 밀린다
    if (target === '품목명' && sourceHeaders.includes('상품명')) {
      return { target, source: '상품명' }
    }
    // 이미 쓴 원본은 가능하면 피하되, 쓸 수 있는 원본이 없으면 다시 쓴다
    for (const allowUsed of [false, true]) {
      for (const stage of stages) {
        const source = sourceHeaders.find((candidate) => (allowUsed || !used.has(candidate)) && stage(candidate, target))
        if (source !== undefined) {
          used.add(source)
          return { target, source }
        }
      }
    }
    return { target, source: null }
  })
  return { sourceHeaders, targetHeaders, pairs }
}

// 02(to_market) 화면에 보이는 견본 열: 이름에 주문번호가 든 첫 열과 송장이 든 첫 열. 둘 다 없으면 전부
export function marketVisibleTargets(targetHeaders: string[]): string[] {
  const orderAt = targetHeaders.findIndex((header) => header.includes('주문번호'))
  const trackingAt = targetHeaders.findIndex((header) => header.includes('송장'))
  const visible = new Set([orderAt, trackingAt].filter((index) => index >= 0))
  if (visible.size === 0) return targetHeaders
  return targetHeaders.filter((_, index) => visible.has(index))
}

export function findMissingColumns(mapping: ColumnMapping, sourceHeaders: string[]): string[] {
  const missing: string[] = []
  for (const { source } of mapping.pairs) {
    if (source !== null && !sourceHeaders.includes(source) && !missing.includes(source)) missing.push(source)
  }
  return missing
}

function sourceColumnIndexes(sheet: SheetData, mapping: ColumnMapping): number[] {
  return mapping.targetHeaders.map((_, index) => {
    const source = mapping.pairs[index]?.source
    return source === null || source === undefined ? -1 : sheet.headers.indexOf(source)
  })
}

function convertRow(row: string[], indexes: number[]): string[] {
  return indexes.map((index) => (index < 0 ? '' : (row[index] ?? '')))
}

export function convertRows(sheet: SheetData, mapping: ColumnMapping): string[][] {      // 첫 행은 targetHeaders, 이후 원본 행 순서 그대로
  const indexes = sourceColumnIndexes(sheet, mapping)
  return [mapping.targetHeaders, ...sheet.rows.map((row) => convertRow(row, indexes))]
}

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

export async function convertInChunks(sheet: SheetData, mapping: ColumnMapping,
  onProgress: (done: number, total: number) => void, chunkSize = 500): Promise<string[][]> {
  const indexes = sourceColumnIndexes(sheet, mapping)
  const total = sheet.rows.length
  const result: string[][] = [mapping.targetHeaders]
  if (total === 0) {
    await yieldToEventLoop()
    onProgress(0, 0)
    return result
  }
  for (let start = 0; start < total; start += chunkSize) {
    await yieldToEventLoop()
    const chunk = sheet.rows.slice(start, start + chunkSize)
    for (const row of chunk) result.push(convertRow(row, indexes))
    onProgress(start + chunk.length, total)
  }
  return result
}

export function writeWorkbook(aoa: string[][]): Uint8Array {                              // .xlsx, 모든 셀 t:'s' 서식 '@'
  const sheet: XLSX.WorkSheet = {}
  let maxColumns = 0
  aoa.forEach((row, r) => {
    maxColumns = Math.max(maxColumns, row.length)
    row.forEach((value, c) => {
      sheet[XLSX.utils.encode_cell({ r, c })] = { t: 's', v: String(value), z: '@' }
    })
  })
  sheet['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(aoa.length - 1, 0), c: Math.max(maxColumns - 1, 0) } })
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Sheet1')
  return new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer)
}

/** Asia/Seoul 기준 날짜를 YYYY-MM-DD 로 돌려준다 */
export function seoulDateString(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function resultFileName(direction: Direction, now: Date): string {                 // 예: 택배사업로드_20261116.xlsx, 마켓발송_20261116.xlsx
  const date = seoulDateString(now).replace(/-/g, '')
  return direction === 'to_courier' ? `택배사업로드_${date}.xlsx` : `마켓발송_${date}.xlsx`
}
