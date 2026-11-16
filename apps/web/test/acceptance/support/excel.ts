// 시험 입력 엑셀을 그 자리에서 만들고 내려받은 결과를 다시 읽는다(test-plan 1절).
// SheetJS 는 ADR-0001 의 CDN 판(xlsx-0.20.3)이다.
import * as XLSX from 'xlsx'

export type FilePayload = { name: string; mimeType: string; buffer: Buffer }

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** 모든 셀을 문자열 셀로 쓴다. 전화번호 앞자리 0 이 원본에서도 문자열이어야 해서다 */
export function makeXlsx(name: string, rows: string[][]): FilePayload {
  const sheet = XLSX.utils.aoa_to_sheet(rows.map((row) => row.map((value) => ({ t: 's', v: value }))))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Sheet1')
  const buffer = XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }) as Buffer
  return { name, mimeType: XLSX_MIME, buffer: Buffer.from(buffer) }
}

export function makeText(name: string, text: string): FilePayload {
  return { name, mimeType: 'text/plain', buffer: Buffer.from(text, 'utf8') }
}

export const ORDER_HEADERS = ['주문번호', '수취인명', '수취인연락처', '배송지주소', '상품명']
export const COURIER_TEMPLATE_HEADERS = ['받는분성명', '받는분전화번호', '받는분주소', '고객주문번호', '품목명']
export const REPLY_HEADERS = ['고객주문번호', '받는분성명', '운송장번호']
export const MARKET_TEMPLATE_HEADERS = ['주문번호', '택배사', '송장번호']

/**
 * TC 표지(예: TC001)로 주문 행을 만든다. 연락처는 010 으로 시작하는 문자열이다.
 * 기본은 숫자만(01040010001 꼴)이라 구현이 숫자로 읽으면 앞자리 0 이 사라져 단언에 걸린다.
 * hyphen 이면 TC-004 표지 꼴(010-4004-0001)로 쓴다.
 */
export function orderRows(tag: string, count: number, options: { hyphen?: boolean } = {}): string[][] {
  const rows: string[][] = []
  for (let i = 1; i <= count; i += 1) {
    const seq = String(i).padStart(4, '0')
    const middle = `4${tag.slice(-3)}`
    rows.push([
      `ORD-${tag}-${seq}`,
      `수취인${tag}${String.fromCharCode(0xac00 + i)}`,
      options.hyphen ? `010-${middle}-${seq}` : `010${middle}${seq}`,
      `${tag}로 ${i}길`,
      `상품${tag}-${seq}`,
    ])
  }
  return rows
}

export function orderFile(
  tag: string,
  count: number,
  options: { hyphen?: boolean } = {},
): { file: FilePayload; rows: string[][] } {
  const rows = orderRows(tag, count, options)
  const name = `orders-${tag}.xlsx`
  return { file: makeXlsx(name, [ORDER_HEADERS, ...rows]), rows }
}

export function courierTemplateFile(name = 'courier-template.xlsx'): FilePayload {
  return makeXlsx(name, [COURIER_TEMPLATE_HEADERS])
}

export function replyRows(tag: string, count: number): string[][] {
  const rows: string[][] = []
  for (let i = 1; i <= count; i += 1) {
    const seq = String(i).padStart(4, '0')
    rows.push([`ORD-${tag}-${seq}`, `수취인${tag}${String.fromCharCode(0xac00 + i)}`, `5${tag.slice(-3)}${seq}${String(i * 7).padStart(4, '0')}`])
  }
  return rows
}

export function replyFile(tag: string, count: number): { file: FilePayload; rows: string[][] } {
  const rows = replyRows(tag, count)
  return { file: makeXlsx(`reply-${tag}.xlsx`, [REPLY_HEADERS, ...rows]), rows }
}

export function marketTemplateFile(): FilePayload {
  return makeXlsx('market-template.xlsx', [MARKET_TEMPLATE_HEADERS])
}

export type ReadCell = { v: string; t: string }

/** 내려받은 파일의 첫 시트를 셀 값·타입 격자로 읽는다. 빈 칸은 { v: '', t: 'z' } 다 */
export function readWorkbook(buffer: Buffer): ReadCell[][] {
  const book = XLSX.read(buffer, { type: 'buffer' })
  const sheet = book.Sheets[book.SheetNames[0]]
  const ref = sheet?.['!ref']
  if (!sheet || !ref) return []
  const range = XLSX.utils.decode_range(ref)
  const grid: ReadCell[][] = []
  for (let r = range.s.r; r <= range.e.r; r += 1) {
    const row: ReadCell[] = []
    for (let c = range.s.c; c <= range.e.c; c += 1) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined
      row.push(cell ? { v: cell.v === undefined ? '' : String(cell.v), t: cell.t } : { v: '', t: 'z' })
    }
    grid.push(row)
  }
  return grid
}
