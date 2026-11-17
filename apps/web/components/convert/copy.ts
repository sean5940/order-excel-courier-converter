import type { Direction } from '../../lib/catalog'

// 문구는 brief 4.1·4.2 「보이는 문구」 표 글자 그대로다
export const COMMON_COPY = {
  navOrder: '주문을 택배 양식으로',
  navReverse: '송장을 마켓 양식으로',
  privacyNote: '파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요.',
  filePanelTitle: '파일 올리기',
  marketLabel: '마켓',
  courierLabel: '택배사',
  mappingTitle: '열 맞추기',
  // 표에 없는 자리라 구현 문서 D1 에서 정했다
  blankOption: '비워 두기',
  convertGuide: '변환이 끝나면 엑셀 파일이 바로 내려받아져요. 열 맞춤은 이 브라우저에 저장돼요.',
  progress: '변환하는 중',
  notExcelTitle: '엑셀 파일이 아니에요',
  notExcelBody: '.xlsx 나 .xls 파일을 올려 주세요.',
  missingTitle: '필요한 열을 찾지 못했어요',
  missingBody: (columns: string[]) => `저장해 둔 열 맞춤의 「${columns.join(', ')}」 열이 이 파일에 없어요.`,
  reupload: '파일 다시 올리기',
  lockedTitle: '암호가 걸린 파일이에요',
  lockedSteps: [
    '엑셀에서 파일을 열고 암호를 넣어요.',
    '암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.',
    '새로 저장한 파일을 여기에 다시 올려요.',
  ],
  savedNotice: '저장해 둔 열 맞춤을 불러왔어요',
  editMapping: '열 맞춤 고치기',
  rowCount: (count: number) => `${count}행`,
} as const

export type ScreenCopy = {
  screen: '01' | '02'
  dataUploadKey: 'order_upload' | 'reply_upload'
  dataUpload: { empty: string; filled: string }
  templateUpload: { empty: string; filled: string }
  emptyGuide: string
  mappingGuide: string
  convertButton: string
  noRowsTitle: string
  noRowsBody: string
  // 02 레지스트리에는 저장 알림·열 맞춤 고치기·암호 안내 Key 가 없다
  hasSavedAndLockedKeys: boolean
}

export const SCREEN_COPY: Record<Direction, ScreenCopy> = {
  to_courier: {
    screen: '01',
    dataUploadKey: 'order_upload',
    dataUpload: { empty: '주문 엑셀 올리기', filled: '주문 엑셀 바꾸기' },
    templateUpload: { empty: '택배사 견본 올리기', filled: '택배사 견본 바꾸기' },
    emptyGuide: '택배사 견본은 택배사 시스템에 올리는 엑셀이에요. 머리글 행만 있어도 돼요.',
    mappingGuide: '택배사 양식의 열마다 주문 엑셀의 어느 열을 넣을지 골라 주세요.',
    convertButton: '택배사 양식으로 변환',
    noRowsTitle: '주문 행이 없어요',
    noRowsBody: '머리글 아래에 주문이 한 줄도 없어요. 판매자센터에서 주문을 다시 내려받아 주세요.',
    hasSavedAndLockedKeys: true,
  },
  to_market: {
    screen: '02',
    dataUploadKey: 'reply_upload',
    dataUpload: { empty: '송장 회신 파일 올리기', filled: '송장 회신 파일 바꾸기' },
    templateUpload: { empty: '마켓 견본 올리기', filled: '마켓 견본 바꾸기' },
    emptyGuide: '송장 회신 파일은 택배사가 송장번호를 붙여 돌려준 엑셀이에요. 마켓 견본은 판매자센터의 일괄 발송 양식이에요.',
    mappingGuide: '마켓 양식의 주문번호와 송장번호 열에 회신 파일의 어느 열을 넣을지 골라 주세요.',
    convertButton: '마켓 일괄 발송 양식으로 변환',
    noRowsTitle: '회신 행이 없어요',
    noRowsBody: '머리글 아래에 송장 회신이 한 줄도 없어요. 택배사에서 받은 파일을 다시 확인해 주세요.',
    hasSavedAndLockedKeys: false,
  },
}

export function uxKey(copy: ScreenCopy, element: string): string {
  return `ux.order_excel_courier_converter.${copy.screen}.${element}`
}

/** 02 레지스트리에 없는 요소는 Key 를 달지 않는다 */
export function savedOrLockedKey(copy: ScreenCopy, element: string): string | undefined {
  return copy.hasSavedAndLockedKeys ? uxKey(copy, element) : undefined
}
