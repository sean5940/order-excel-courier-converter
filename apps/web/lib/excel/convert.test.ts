import * as XLSX from 'xlsx'
import { describe, expect, it, vi } from 'vitest'
import {
  type ColumnMapping,
  convertInChunks,
  convertRows,
  findMissingColumns,
  marketVisibleTargets,
  resultFileName,
  suggestMapping,
  writeWorkbook,
} from './convert'
import type { SheetData } from './read'

const SOURCE_HEADERS = ['주문번호', '수취인명', '수취인연락처', '배송지주소', '상품명']
const TARGET_HEADERS = ['받는분성명', '받는분전화번호', '받는분주소', '고객주문번호', '품목명']

function orderSheet(rowCount: number): SheetData {
  const rows = Array.from({ length: rowCount }, (_, i) => {
    const seq = String(i + 1).padStart(4, '0')
    return [`ORD-${seq}`, `수취인${seq}`, `0104001${seq}`, `주소 ${seq}`, `상품${seq}`]
  })
  return { fileName: 'orders.xlsx', headers: SOURCE_HEADERS, rows }
}

function courierMapping(): ColumnMapping {
  return {
    sourceHeaders: SOURCE_HEADERS,
    targetHeaders: TARGET_HEADERS,
    pairs: [
      { target: '받는분성명', source: '수취인명' },
      { target: '받는분전화번호', source: '수취인연락처' },
      { target: '받는분주소', source: '배송지주소' },
      { target: '고객주문번호', source: '주문번호' },
      { target: '품목명', source: '상품명' },
    ],
  }
}

describe('convertRows', () => {
  it('원본 연락처가 010으로 시작하는 문자열이면 변환 결과에도 앞자리 0이 그대로 남는다', () => {
    const sheet: SheetData = { fileName: 'o.xlsx', headers: SOURCE_HEADERS, rows: [['ORD-1', '홍길동', '01040010001', '서울', '상품']] }

    const result = convertRows(sheet, courierMapping())

    expect(result[1][1]).toBe('01040010001')
  })

  it('견본 머리글 순서로 첫 행을 만들고 원본 행 순서를 지키며 짝이 비어 있는 열은 빈 칸으로 채운다', () => {
    const mapping = courierMapping()
    mapping.pairs[2] = { target: '받는분주소', source: null }

    const result = convertRows(orderSheet(2), mapping)

    expect(result).toEqual([
      TARGET_HEADERS,
      ['수취인0001', '01040010001', '', 'ORD-0001', '상품0001'],
      ['수취인0002', '01040010002', '', 'ORD-0002', '상품0002'],
    ])
  })
})

describe('findMissingColumns', () => {
  it('저장한 원본 열 가운데 지금 머리글에 없는 열만 중복 없이 짝 순서대로 돌려준다', () => {
    const mapping = courierMapping()
    mapping.pairs[3] = { target: '고객주문번호', source: '수취인명' }
    mapping.pairs[4] = { target: '품목명', source: null }

    const missing = findMissingColumns(mapping, ['주문번호', '배송지주소'])

    expect(missing).toEqual(['수취인명', '수취인연락처'])
  })
})

describe('suggestMapping', () => {
  it('원본 열마다 같은 뜻의 견본 열을 하나씩 추천하고 짝은 견본 머리글 순서를 따른다', () => {
    const mapping = suggestMapping(SOURCE_HEADERS, TARGET_HEADERS)

    expect(mapping.pairs).toEqual([
      { target: '받는분성명', source: '수취인명' },
      { target: '받는분전화번호', source: '수취인연락처' },
      { target: '받는분주소', source: '배송지주소' },
      { target: '고객주문번호', source: '주문번호' },
      { target: '품목명', source: '상품명' },
    ])
  })

  it('이름이 같은 원본 열은 같은 뜻의 다른 열보다 먼저 고른다', () => {
    const mapping = suggestMapping(['고객명', '수취인명'], ['수취인명'])

    expect(mapping.pairs).toEqual([{ target: '수취인명', source: '수취인명' }])
  })

  it('뜻이 맞는 원본 열이 없는 견본 열은 빈 칸으로 추천한다', () => {
    const mapping = suggestMapping(['수취인명'], ['받는분성명', '배송메모'])

    expect(mapping.pairs).toEqual([
      { target: '받는분성명', source: '수취인명' },
      { target: '배송메모', source: null },
    ])
  })

  it('원본에 상품명보다 앞선 상품번호 열이 있어도 품목명 칸은 상품명으로 추천한다', () => {
    const mapping = suggestMapping(['상품번호', '상품명'], ['품목명'])

    expect(mapping.pairs).toEqual([{ target: '품목명', source: '상품명' }])
  })

  it('견본에 상품명 칸이 있어 원본 상품명이 이미 짝지어졌어도 품목명 칸은 상품명으로 추천한다', () => {
    const mapping = suggestMapping(['상품번호', '상품명'], ['상품명', '품목명'])

    expect(mapping.pairs).toEqual([
      { target: '상품명', source: '상품명' },
      { target: '품목명', source: '상품명' },
    ])
  })

  it('견본에서 품목명 칸이 상품명 칸보다 앞서도 상품명 칸은 원본 상품명으로 추천한다', () => {
    const mapping = suggestMapping(['상품번호', '상품명'], ['품목명', '상품명'])

    expect(mapping.pairs).toEqual([
      { target: '품목명', source: '상품명' },
      { target: '상품명', source: '상품명' },
    ])
  })

  it('원본에 상품명 열이 없으면 품목명 칸은 같은 뜻의 다른 열로 추천한다', () => {
    const mapping = suggestMapping(['주문번호', '상품번호'], ['품목명'])

    expect(mapping.pairs).toEqual([{ target: '품목명', source: '상품번호' }])
  })
})

describe('convertInChunks', () => {
  it('행 5개를 2개씩 끊어 변환하면 한 번에 변환한 결과와 같고 진행 콜백이 2·4·5로 불린다', async () => {
    const sheet = orderSheet(5)
    const mapping = courierMapping()
    const onProgress = vi.fn()

    const result = await convertInChunks(sheet, mapping, onProgress, 2)

    expect(result).toEqual(convertRows(sheet, mapping))
    expect(onProgress.mock.calls).toEqual([[2, 5], [4, 5], [5, 5]])
  })

  it('데이터 행이 0개이면 머리글만 돌려주고 진행 콜백을 0·0으로 한 번 부른다', async () => {
    const onProgress = vi.fn()

    const result = await convertInChunks(orderSheet(0), courierMapping(), onProgress)

    expect(result).toEqual([TARGET_HEADERS])
    expect(onProgress.mock.calls).toEqual([[0, 0]])
  })
})

describe('writeWorkbook', () => {
  it('010 전화번호를 쓴 파일을 다시 읽으면 모든 셀이 문자열이고 앞자리 0이 남아 있다', () => {
    const bytes = writeWorkbook([['받는분전화번호', '메모'], ['01040010001', '']])

    const book = XLSX.read(bytes, { type: 'array' })
    const sheet = book.Sheets[book.SheetNames[0]]
    const cells = Object.entries(sheet)
      .filter(([address]) => !address.startsWith('!'))
      .map(([, cell]) => cell as XLSX.CellObject)
    expect(cells.length).toBeGreaterThan(0)
    expect(cells.every((cell) => cell.t === 's')).toBe(true)
    expect(sheet.A2.v).toBe('01040010001')
  })
})

describe('resultFileName', () => {
  it('서울 날짜로 방향별 결과 파일 이름을 만든다', () => {
    const now = new Date('2026-11-15T16:00:00Z')

    expect(resultFileName('to_courier', now)).toBe('택배사업로드_20261116.xlsx')
    expect(resultFileName('to_market', now)).toBe('마켓발송_20261116.xlsx')
  })

  it('UTC 날짜가 같아도 서울 자정 직전이면 서울의 앞날 날짜를 쓴다', () => {
    expect(resultFileName('to_courier', new Date('2026-11-15T14:59:59Z'))).toBe('택배사업로드_20261115.xlsx')
  })
})

describe('marketVisibleTargets', () => {
  it('견본 열 가운데 이름에 주문번호가 든 첫 열과 송장이 든 첫 열만 남긴다', () => {
    expect(marketVisibleTargets(['주문번호', '택배사', '송장번호', '송장번호확인'])).toEqual(['주문번호', '송장번호'])
  })

  it('주문번호와 송장 열을 둘 다 못 찾으면 견본 열 전부를 남긴다', () => {
    expect(marketVisibleTargets(['상품', '택배사'])).toEqual(['상품', '택배사'])
  })
})
