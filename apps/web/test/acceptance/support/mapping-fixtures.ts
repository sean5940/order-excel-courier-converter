// 열 맞춤 파일 시험이 함께 쓰는 값: 짝 이름·화면 문구·심을 짝·열 맞춤 파일 바이트(test-plan 1절).
// 문구는 brief 4.1~4.3 「보이는 문구」 표 원문이다. 앱 구현 상수는 가져오지 않는다(블랙박스).
// serializeMappingFile 과 타입만 lib 에서 가져와 타입 검사를 받는다.
import type { ColumnMapping } from '../../../lib/excel/convert'
import { serializeMappingFile, type MappingFilePair, type MappingFileV1 } from '../../../lib/mapping-file'
import { COURIER_TEMPLATE_HEADERS, MARKET_TEMPLATE_HEADERS, ORDER_HEADERS, REPLY_HEADERS, type FilePayload } from './excel'
import { ORDER_MAPPING, REPLY_MAPPING } from './flows'
import type { PairSeed } from './storage'

/** 03 목록 줄의 짝 이름 글자 */
export const SMARTSTORE_CJ = '스마트스토어와 CJ대한통운'
export const COUPANG_HANJIN = '쿠팡과 한진'
export const COUPANG_LOTTE = '쿠팡과 롯데'

/** 03 목록 줄의 방향 글자 */
export const TO_COURIER = '주문을 택배 양식으로'
export const TO_MARKET = '송장을 마켓 양식으로'

/** 화면 문구 원문(brief 4.1~4.3). 개수가 들어가는 둘은 함수다 */
export const I3_TEXT = {
  resultTitle: '변환한 파일을 내려받았어요',
  exportNote: '브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요.',
  exportButton: '열 맞춤 파일 내려받기',
  importButton: '열 맞춤 파일 들여오기',
  transferNote: '다른 브라우저나 PC 로 옮기려면 파일로 내려받아 그곳에서 들여오세요. 파일에는 열 이름만 담기고 주문 내용은 담기지 않아요.',
  transferNoteEmpty: '다른 브라우저에서 내려받은 열 맞춤 파일이 있으면 여기로 들여오세요.',
  importErrorTitle: '이 변환기에서 내려받은 열 맞춤 파일이 아니에요',
  importErrorDetail: '「열 맞춤 파일 내려받기」 로 받은 파일을 다시 골라 주세요. 저장한 열 맞춤은 바꾸지 않았어요.',
  emptyMessage: '저장한 열 맞춤이 없어요',
  emptyLink: '주문을 택배 양식으로 변환하기',
  savedNotice: '저장해 둔 열 맞춤을 불러왔어요',
  importResultTitle: (pairs: number) => `짝 ${pairs}개의 열 맞춤을 들여왔어요`,
  importResultDetail: (added: number, replaced: number) =>
    `새로 더한 짝 ${added}개, 바꾼 짝 ${replaced}개예요. 파일에 없는 열 맞춤은 그대로 두었어요.`,
}

/** 대상 열(견본 머리글)마다 원본 열 하나(없으면 null)를 짝지은 열 맞춤. pairs 는 견본 머리글 순서다 */
function columnMapping(sourceHeaders: string[], targetHeaders: string[], chosen: Array<[string, string]>): ColumnMapping {
  return {
    sourceHeaders,
    targetHeaders,
    pairs: targetHeaders.map((target) => ({ target, source: chosen.find(([t]) => t === target)?.[1] ?? null })),
  }
}

/** TC-001 이 심는 쿠팡·한진 주문을 택배 양식으로 열 맞춤 */
export const COUPANG_HANJIN_MAPPING: ColumnMapping = columnMapping(
  ['주문번호', '받는사람', '받는사람전화', '받는사람주소'],
  ['수하인명', '수하인전화', '수하인주소', '주문번호'],
  [
    ['수하인명', '받는사람'],
    ['수하인전화', '받는사람전화'],
    ['수하인주소', '받는사람주소'],
    ['주문번호', '주문번호'],
  ],
)

/** 스마트스토어·CJ대한통운 주문을 택배 양식으로 열 맞춤. 품목명은 원본 열이 없다(null) */
export const SMARTSTORE_CJ_COURIER_MAPPING: ColumnMapping = columnMapping(ORDER_HEADERS, COURIER_TEMPLATE_HEADERS, ORDER_MAPPING)

/** 스마트스토어·CJ대한통운 송장을 마켓 양식으로 열 맞춤. 택배사는 원본 열이 없다(null) */
export const SMARTSTORE_CJ_MARKET_MAPPING: ColumnMapping = columnMapping(REPLY_HEADERS, MARKET_TEMPLATE_HEADERS, REPLY_MAPPING)

export const COUPANG_HANJIN_SEED: PairSeed = {
  market: 'coupang',
  courier: 'hanjin',
  lastUsedAt: '2026-11-10T09:00:00.000Z',
  mappings: { to_courier: COUPANG_HANJIN_MAPPING },
}

export const SMARTSTORE_CJ_SEED: PairSeed = {
  market: 'smartstore',
  courier: 'cj',
  lastUsedAt: '2026-11-11T09:00:00.000Z',
  mappings: { to_courier: SMARTSTORE_CJ_COURIER_MAPPING, to_market: SMARTSTORE_CJ_MARKET_MAPPING },
}

/** 열 맞춤 파일 값. format·version 은 이 도우미가 채운다 */
export function mappingFile(pairs: MappingFilePair[]): MappingFileV1 {
  return { format: 'oecc-column-mappings', version: 1, pairs }
}

/** 바이트를 그대로 application/json 파일로 올린다. 꼴이 틀린 파일을 직접 만들 때 쓴다 */
export function rawPayload(name: string, bytes: Uint8Array | Buffer): FilePayload {
  return { name, mimeType: 'application/json', buffer: Buffer.from(bytes) }
}

/** 열 맞춤 파일 값을 앱의 직렬화 함수로 바이트로 만들어 올릴 파일로 돌려준다 */
export function mappingFilePayload(name: string, file: MappingFileV1): FilePayload {
  return rawPayload(name, serializeMappingFile(file))
}
