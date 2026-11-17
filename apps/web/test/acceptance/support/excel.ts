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

/** 머리글과 행으로 만든 파일과 그 행. 두 번째 증분 TC 가 머리글을 TC 마다 따로 정할 때 쓴다 */
export function sheetFile(name: string, headers: string[], rows: string[][]): { file: FilePayload; rows: string[][] } {
  return { file: makeXlsx(name, [headers, ...rows]), rows }
}

// --- 암호 파일(ADR-0002 2절 「시험 자료」) ---

/** CFB(OLE 복합 문서) 서명 D0 CF 11 E0 A1 B1 1A E1 */
export const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]

/** SheetJS 가 내보내는 CFB 모듈 가운데 이 도우미가 쓰는 것만 적은 꼴(xlsx 타입은 CFB 를 any 로 둔다) */
type CfbEntry = { name: string; content: Uint8Array | number[] }
type CfbContainer = { FileIndex: CfbEntry[]; FullPaths: string[] }
type CfbModule = {
  read: (data: Buffer, options: { type: 'buffer' }) => CfbContainer
  write: (container: CfbContainer, options: { type: 'buffer'; fileType?: 'cfb' }) => Buffer | Uint8Array
  find: (container: CfbContainer, path: string) => CfbEntry | null
  utils: {
    cfb_new: () => CfbContainer
    cfb_add: (container: CfbContainer, path: string, content: Buffer) => CfbEntry
    cfb_del: (container: CfbContainer, path: string) => boolean
  }
}

const CFB = XLSX.CFB as CfbModule

/**
 * 암호 없는 파일 바이트를 xlsx-populate 로 Agile 암호 파일로 감싼다(ADR-0002 2절).
 * 파일 이름은 그대로 두고 바이트만 바꾼다.
 */
export async function encryptAgile(file: FilePayload, password: string): Promise<FilePayload> {
  const { default: XlsxPopulate } = await import('xlsx-populate')
  const workbook = await XlsxPopulate.fromDataAsync(file.buffer)
  const encrypted = await workbook.outputAsync({ password })
  return { name: file.name, mimeType: XLSX_MIME, buffer: Buffer.from(encrypted) }
}

/** 4바이트 작은 끝(little-endian) 정수 */
function u32(value: number): Buffer {
  const buffer = Buffer.alloc(4)
  buffer.writeUInt32LE(value >>> 0, 0)
  return buffer
}

function u16(value: number): Buffer {
  const buffer = Buffer.alloc(2)
  buffer.writeUInt16LE(value, 0)
  return buffer
}

/** 시험마다 같은 바이트가 나오도록 표지 글자에서 만든 가짜 바이트 */
function fillerBytes(seed: string, length: number): Buffer {
  const source = Buffer.from(seed, 'utf8')
  const out = Buffer.alloc(length)
  for (let i = 0; i < length; i += 1) out[i] = (source[i % source.length] + i * 31) & 0xff
  return out
}

/**
 * EncryptionInfo 판 3.2(Standard 암호, [MS-OFFCRYPTO] 2.3.4.5)와 EncryptedPackage 를 둔 CFB 컨테이너.
 * 이 판은 앱이 풀지 않는 방식이다(ADR-0002 「암호 방식 판별」). 내용은 풀 필요가 없어 표지로 채운 가짜 바이트다.
 */
export function makeStandardEncrypted(name: string, seed: string): FilePayload {
  const cspName = Buffer.from('Microsoft Enhanced RSA and AES Cryptographic Provider\0', 'utf16le')
  // EncryptionHeader: Flags, SizeExtra, AlgID(AES-128), AlgIDHash(SHA-1), KeySize, ProviderType(AES), Reserved1, Reserved2, CSPName
  const header = Buffer.concat([
    u32(0x24),
    u32(0),
    u32(0x660e),
    u32(0x8004),
    u32(128),
    u32(0x18),
    u32(0),
    u32(0),
    cspName,
  ])
  // EncryptionVerifier: SaltSize, Salt, EncryptedVerifier, VerifierHashSize, EncryptedVerifierHash
  const verifier = Buffer.concat([u32(16), fillerBytes(`${seed}-salt`, 16), fillerBytes(`${seed}-verifier`, 16), u32(20), fillerBytes(`${seed}-hash`, 32)])
  const info = Buffer.concat([u16(3), u16(2), u32(0x24), u32(header.length), header, verifier])
  const packageSize = 4096
  const encryptedPackage = Buffer.concat([u32(packageSize), u32(0), fillerBytes(`${seed}-package`, packageSize)])

  const container = CFB.utils.cfb_new()
  CFB.utils.cfb_add(container, '/EncryptionInfo', info)
  CFB.utils.cfb_add(container, '/EncryptedPackage', encryptedPackage)
  // cfb_new 가 넣는 자리표시 스트림은 실제 암호 파일에 없어 지운다
  CFB.utils.cfb_del(container, '/\u0001Sh33tJ5')
  const bytes = CFB.write(container, { type: 'buffer', fileType: 'cfb' })
  return { name, mimeType: XLSX_MIME, buffer: Buffer.from(bytes) }
}

/** 파일 첫 8바이트가 CFB 서명인가 */
export function hasCfbSignature(buffer: Buffer): boolean {
  return CFB_SIGNATURE.every((byte, i) => buffer[i] === byte)
}

/**
 * CFB 컨테이너의 EncryptionInfo 스트림 머리 판(major.minor). 읽지 못하면 null 이다.
 * Agile 은 '4.4', Standard 는 '3.2' 다([MS-OFFCRYPTO] 2.3.4).
 */
export function encryptionInfoVersion(buffer: Buffer): string | null {
  try {
    const container = CFB.read(buffer, { type: 'buffer' })
    const entry = CFB.find(container, 'EncryptionInfo')
    if (!entry) return null
    const content = Buffer.from(entry.content)
    if (content.length < 4) return null
    return `${content.readUInt16LE(0)}.${content.readUInt16LE(2)}`
  } catch {
    return null
  }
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
