import * as XLSX from 'xlsx'

export type SheetData = { fileName: string; headers: string[]; rows: string[][] }
export type ReadError =
  | { kind: 'not_excel' }
  | { kind: 'encrypted' }
  | { kind: 'encrypted_unsupported' }
  | { kind: 'no_rows' }
// TASK-1 이 readTable 에서 encrypted_unsupported 를 돌려주기 시작할 때 이 좁힘을 걷는다(state.ts 의 Issue.kind 가 아직 모른다)
type ReadFailure = Exclude<ReadError, { kind: 'encrypted_unsupported' }>
export type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: ReadFailure }

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04]
const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value)
}

function utf16le(text: string): number[] {
  return [...text].flatMap((char) => [char.charCodeAt(0), 0])
}

function includesBytes(bytes: Uint8Array, pattern: number[]): boolean {
  for (let start = 0; start + pattern.length <= bytes.length; start += 1) {
    if (pattern.every((value, offset) => bytes[start + offset] === value)) return true
  }
  return false
}

export function isEncryptedWorkbook(data: ArrayBuffer): boolean {
  const bytes = new Uint8Array(data)
  if (!startsWith(bytes, CFB_SIGNATURE)) return false
  return includesBytes(bytes, utf16le('EncryptionInfo')) || includesBytes(bytes, utf16le('EncryptedPackage'))
}

type RawTable = { headers: string[]; rows: string[][] }
type TableResult = { ok: true; table: RawTable } | { ok: false; error: { kind: 'not_excel' } | { kind: 'encrypted' } }

function readTable(data: ArrayBuffer): TableResult {
  const bytes = new Uint8Array(data)
  // SheetJS 는 글자 파일도 CSV 로 읽어 버려서 형식을 먼저 본다
  if (!startsWith(bytes, ZIP_SIGNATURE) && !startsWith(bytes, CFB_SIGNATURE)) {
    return { ok: false, error: { kind: 'not_excel' } }
  }
  if (isEncryptedWorkbook(data)) return { ok: false, error: { kind: 'encrypted' } }

  let book: XLSX.WorkBook
  try {
    book = XLSX.read(bytes, { type: 'array' })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return { ok: false, error: { kind: /password|encrypt/i.test(message) ? 'encrypted' : 'not_excel' } }
  }
  const sheet = book.Sheets[book.SheetNames[0]]
  if (!sheet) return { ok: false, error: { kind: 'not_excel' } }

  const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: '', blankrows: false })
  if (grid.length === 0) return { ok: true, table: { headers: [], rows: [] } }

  const headers = grid[0].map((cell) => String(cell).trim())
  while (headers.length > 0 && headers[headers.length - 1] === '') headers.pop()

  const rows = grid
    .slice(1)
    .map((row) => headers.map((_, index) => (row[index] === undefined ? '' : String(row[index]))))
    .filter((row) => row.some((cell) => cell !== ''))
  return { ok: true, table: { headers, rows } }
}

export function parseDataFile(data: ArrayBuffer, fileName: string): ReadResult {
  const result = readTable(data)
  if (!result.ok) return result
  const { headers, rows } = result.table
  if (headers.length === 0 || rows.length === 0) return { ok: false, error: { kind: 'no_rows' } }
  return { ok: true, sheet: { fileName, headers, rows } }
}

export function parseTemplateFile(data: ArrayBuffer, _fileName: string):
  { ok: true; headers: string[] } | { ok: false; error: Exclude<ReadFailure, { kind: 'no_rows' }> } {
  const result = readTable(data)
  if (!result.ok) return result
  // 견본에 머리글이 하나도 없으면 오류 종류가 둘뿐이라 not_excel 로 둔다
  if (result.table.headers.length === 0) return { ok: false, error: { kind: 'not_excel' } }
  return { ok: true, headers: result.table.headers }
}

export async function readFile(file: File, as: 'data'): Promise<ReadResult>
export async function readFile(file: File, as: 'template'): Promise<ReturnType<typeof parseTemplateFile>>
export async function readFile(
  file: File,
  as: 'data' | 'template',
): Promise<ReadResult | ReturnType<typeof parseTemplateFile>> {
  const data = await file.arrayBuffer()
  return as === 'data' ? parseDataFile(data, file.name) : parseTemplateFile(data, file.name)
}
