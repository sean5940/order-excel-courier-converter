import XlsxPopulate from 'xlsx-populate'
import * as XLSX from 'xlsx'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { encryptionKind, unlockWorkbook } from './decrypt'

// xlsx 타입은 CFB 를 any 로 둬서 이 시험이 쓰는 멤버만 적는다
type CfbContainer = { FileIndex: unknown[] }
const CFB = XLSX.CFB as {
  write: (container: CfbContainer, options: { type: 'buffer'; fileType: 'cfb' }) => Uint8Array
  utils: {
    cfb_new: () => CfbContainer
    cfb_add: (container: CfbContainer, path: string, content: Uint8Array) => unknown
    cfb_del: (container: CfbContainer, path: string) => boolean
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.slice().buffer as ArrayBuffer
}

/** 열 두 개에 행 `rowCount` 개를 쓴 엑셀을 xlsx-populate 로 만들어 암호를 건 바이트 */
async function agileFile(password: string, rowCount: number): Promise<ArrayBuffer> {
  const workbook = await XlsxPopulate.fromBlankAsync()
  workbook.sheet(0).range(`A1:B${rowCount}`).value(sampleRows(rowCount))
  return toArrayBuffer(await workbook.outputAsync({ password }))
}

function sampleRows(rowCount: number): string[][] {
  return Array.from({ length: rowCount }, (_, i) => [`ORD-${i + 1}`, `수취인${i + 1}`])
}

/** 풀린 엑셀 바이트의 첫 시트를 문자열 행으로 읽는다 */
function readRows(data: ArrayBuffer): string[][] {
  const book = XLSX.read(new Uint8Array(data), { type: 'array' })
  return XLSX.utils.sheet_to_json<string[]>(book.Sheets[book.SheetNames[0]], { header: 1, raw: false })
}

/** 이름과 내용으로 CFB 컨테이너를 만든다. cfb_new 가 넣는 자리표시 스트림은 실제 암호 파일에 없어 지운다 */
function cfbFile(streams: Record<string, Uint8Array>): ArrayBuffer {
  const container = CFB.utils.cfb_new()
  for (const [name, content] of Object.entries(streams)) CFB.utils.cfb_add(container, `/${name}`, content)
  CFB.utils.cfb_del(container, '/\u0001Sh33tJ5')
  return toArrayBuffer(CFB.write(container, { type: 'buffer', fileType: 'cfb' }))
}

/** EncryptionInfo 판이 3.2 인 Standard 암호 파일. 내용은 풀 필요가 없어 0 으로 채운다 */
function standardFile(): ArrayBuffer {
  const info = new Uint8Array([3, 0, 2, 0, 0x24, 0, 0, 0, ...new Array(32).fill(0)])
  return cfbFile({ EncryptionInfo: info, EncryptedPackage: new Uint8Array(24) })
}

/** BIFF 레코드 하나: 번호(2바이트)·크기(2바이트)·내용 */
function biffRecord(id: number, body: number[]): number[] {
  return [id & 0xff, id >> 8, body.length & 0xff, body.length >> 8, ...body]
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('encryptionKind', () => {
  it('xlsx-populate 로 암호를 건 파일이면 agile 이다', async () => {
    expect(encryptionKind(await agileFile('비밀번호', 3))).toBe('agile')
  })

  it('EncryptionInfo 판이 3.2 인 Standard 암호 파일이면 unsupported 이다', () => {
    expect(encryptionKind(standardFile())).toBe('unsupported')
  })

  it('xls 의 Workbook 스트림에 FILEPASS 레코드가 있으면 unsupported 이다', () => {
    const workbook = new Uint8Array([
      ...biffRecord(0x0809, new Array(16).fill(0)),
      ...biffRecord(0x002f, [1, 0, 1, 0, 1, 0]),
      ...biffRecord(0x000a, []),
    ])

    expect(encryptionKind(cfbFile({ Workbook: workbook }))).toBe('unsupported')
  })

  it('암호가 없는 xls 이면 null 이다', () => {
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([['주문번호'], ['ORD-1']]), 'Sheet1')
    const xls = new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xls' }) as ArrayBuffer)

    expect(encryptionKind(toArrayBuffer(xls))).toBeNull()
  })

  it('암호가 없는 xlsx 이면 null 이다', async () => {
    const workbook = await XlsxPopulate.fromBlankAsync()
    const plain = toArrayBuffer(await workbook.outputAsync())

    expect(encryptionKind(plain)).toBeNull()
  })

  it('암호 파일이어도 crypto.subtle 이 없으면 unsupported 이다', async () => {
    const file = await agileFile('비밀번호', 3)
    vi.stubGlobal('crypto', undefined)

    expect(encryptionKind(file)).toBe('unsupported')
  })
})

// spinCount 100000 번 해시를 돌려서 한 번 푸는 데 1초 안팎 걸린다
describe('unlockWorkbook', { timeout: 30_000 }, () => {
  it('한글을 섞은 맞는 암호로 풀면 원래 셀 값이 돌아온다', async () => {
    const result = await unlockWorkbook(await agileFile('암호abc!1', 5), '암호abc!1')

    expect(result.ok && readRows(result.data)).toEqual(sampleRows(5))
  })

  it('4096 바이트를 넘는 파일을 맞는 암호로 풀면 모든 행이 원래 값으로 돌아온다', async () => {
    const result = await unlockWorkbook(await agileFile('secret', 2000), 'secret')

    expect(result.ok && result.data.byteLength).toBeGreaterThan(4096 * 2)
    expect(result.ok && readRows(result.data)).toEqual(sampleRows(2000))
  })

  it('틀린 암호로 풀면 wrong_password 이다', async () => {
    const result = await unlockWorkbook(await agileFile('맞는암호', 3), '틀린암호')

    expect(result).toEqual({ ok: false, reason: 'wrong_password' })
  })

  it('Standard 3.2 파일이면 던지지 않고 unsupported 이다', async () => {
    const result = await unlockWorkbook(standardFile(), 'secret')

    expect(result).toEqual({ ok: false, reason: 'unsupported' })
  })

  it('엑셀이 아닌 바이트이면 던지지 않고 unsupported 이다', async () => {
    const result = await unlockWorkbook(toArrayBuffer(new TextEncoder().encode('주문번호,수취인명')), 'secret')

    expect(result).toEqual({ ok: false, reason: 'unsupported' })
  })
})
