import { readFileSync } from 'node:fs'
import * as XLSX from 'xlsx'
import { describe, expect, it } from 'vitest'
import { isEncryptedWorkbook, parseDataFile, parseTemplateFile } from './read'

const ENCRYPTED_FIXTURE = new URL('../../test/acceptance/fixtures/encrypted-smartstore.xlsx', import.meta.url)
const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.slice().buffer as ArrayBuffer
}

function xlsxBuffer(rows: string[][]): ArrayBuffer {
  const sheet = XLSX.utils.aoa_to_sheet(rows.map((row) => row.map((value) => ({ t: 's', v: value }))))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'Sheet1')
  return toArrayBuffer(new Uint8Array(XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer))
}

function textBuffer(text: string): ArrayBuffer {
  return toArrayBuffer(new TextEncoder().encode(text))
}

function encryptedFixture(): ArrayBuffer {
  return toArrayBuffer(new Uint8Array(readFileSync(ENCRYPTED_FIXTURE)))
}

/** CFB 서명 뒤에 UTF-16LE 로 쓴 스트림 이름을 붙인 가짜 컨테이너 */
function cfbWithStream(name: string): ArrayBuffer {
  const nameBytes = [...name].flatMap((char) => [char.charCodeAt(0), 0])
  return toArrayBuffer(new Uint8Array([...CFB_SIGNATURE, ...new Array(64).fill(0), ...nameBytes, 0, 0]))
}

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

/** EncryptionInfo 판이 3.2 인 Standard 암호 파일. 내용은 읽지 않아 0 으로 채운다 */
function standardEncrypted(): ArrayBuffer {
  const container = CFB.utils.cfb_new()
  CFB.utils.cfb_add(container, '/EncryptionInfo', new Uint8Array([3, 0, 2, 0, 0x24, 0, 0, 0, ...new Array(32).fill(0)]))
  CFB.utils.cfb_add(container, '/EncryptedPackage', new Uint8Array(24))
  CFB.utils.cfb_del(container, '/\u0001Sh33tJ5')
  return toArrayBuffer(CFB.write(container, { type: 'buffer', fileType: 'cfb' }))
}

describe('isEncryptedWorkbook', () => {
  it('CFB 컨테이너 안에 EncryptionInfo 스트림 이름이 있으면 참이다', () => {
    expect(isEncryptedWorkbook(cfbWithStream('EncryptionInfo'))).toBe(true)
  })

  it('암호를 건 스마트스토어 고정 파일이면 참이다', () => {
    expect(isEncryptedWorkbook(encryptedFixture())).toBe(true)
  })

  it('암호가 없는 평범한 xlsx 이면 거짓이다', () => {
    expect(isEncryptedWorkbook(xlsxBuffer([['주문번호'], ['ORD-1']]))).toBe(false)
  })
})

describe('parseDataFile', () => {
  it('글자 파일이면 엑셀이 아니라고 알린다', () => {
    expect(parseDataFile(textBuffer('주문번호,수취인명\nORD-1,홍길동'), 'orders.csv')).toEqual({
      ok: false,
      error: { kind: 'not_excel' },
    })
  })

  it('머리글만 있고 데이터 행이 없으면 no_rows 로 알린다', () => {
    expect(parseDataFile(xlsxBuffer([['주문번호', '수취인명']]), 'orders.xlsx')).toEqual({
      ok: false,
      error: { kind: 'no_rows' },
    })
  })

  it('암호를 건 파일이면 encrypted 로 알린다', () => {
    expect(parseDataFile(encryptedFixture(), 'encrypted-smartstore.xlsx')).toEqual({
      ok: false,
      error: { kind: 'encrypted' },
    })
  })

  it('Standard 3.2 방식 암호 파일이면 encrypted_unsupported 로 알린다', () => {
    expect(parseDataFile(standardEncrypted(), 'standard.xlsx')).toEqual({
      ok: false,
      error: { kind: 'encrypted_unsupported' },
    })
  })

  it('문자열 셀 20행을 읽으면 머리글과 행을 그대로 돌려주고 010 앞자리 0을 지키며 빈 행은 뺀다', () => {
    const rows = Array.from({ length: 20 }, (_, i) => [`ORD-${i + 1}`, `수취인${i + 1}`, `010400${String(i + 1).padStart(5, '0')}`])
    const input = [[' 주문번호 ', '수취인명', '연락처'], ...rows.slice(0, 10), ['', '', ''], ...rows.slice(10)]

    const result = parseDataFile(xlsxBuffer(input), 'orders.xlsx')

    expect(result).toEqual({ ok: true, sheet: { fileName: 'orders.xlsx', headers: ['주문번호', '수취인명', '연락처'], rows } })  })
})

describe('parseTemplateFile', () => {
  it('머리글만 있는 견본이면 머리글을 돌려준다', () => {
    expect(parseTemplateFile(xlsxBuffer([['받는분성명', '받는분전화번호']]), 'template.xlsx')).toEqual({
      ok: true,
      headers: ['받는분성명', '받는분전화번호'],
    })
  })

  it('글자 파일이면 엑셀이 아니라고 알린다', () => {
    expect(parseTemplateFile(textBuffer('받는분성명,받는분전화번호'), 'template.csv')).toEqual({
      ok: false,
      error: { kind: 'not_excel' },
    })
  })
})
