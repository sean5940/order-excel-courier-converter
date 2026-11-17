import type { Direction } from '../../lib/catalog'

// 문구는 brief 4.1·4.2 「보이는 문구」 표 글자 그대로다
export const COMMON_COPY = {
  navOrder: '주문을 택배 양식으로',
  navReverse: '송장을 마켓 양식으로',
  privacyNote: '파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요.',
  filePanelTitle: '파일 올리기',
  pairSelectLabel: '저장한 짝',
  newPair: '새 짝 만들기',
  marketLabel: '마켓',
  courierLabel: '택배사',
  mappingTitle: '열 맞추기',
  newPairNote: '변환하면 이 짝의 열 맞춤이 새로 저장돼요. 저장한 다른 짝은 그대로 남아요.',
  samePairNote: '이미 저장한 짝이에요. 변환하면 이 짝의 열 맞춤이 새것으로 바뀌어요.',
  // 표에 없는 자리라 구현 문서 D1 에서 정했다
  blankOption: '비워 두기',
  convertGuide: '변환이 끝나면 엑셀 파일이 바로 내려받아져요. 열 맞춤은 이 브라우저에 저장돼요.',
  progress: '변환하는 중',
  notExcelTitle: '엑셀 파일이 아니에요',
  notExcelBody: '.xlsx 나 .xls 파일을 올려 주세요.',
  missingTitle: '필요한 열을 찾지 못했어요',
  missingBody: (columns: string[]) => `저장해 둔 열 맞춤의 「${columns.join(', ')}」 열이 이 파일에 없어요.`,
  missingHint: '파일 머리글이 바뀌었다면 이 파일로 열 맞춤을 새로 정해 주세요.',
  remap: '열 맞춤 새로 정하기',
  reupload: '파일 다시 올리기',
  passwordTitle: '암호가 걸린 파일이에요',
  passwordBody: '판매자센터에서 정한 파일 암호를 넣어 주세요. 암호는 파일을 여는 데만 쓰고 저장하지 않아요.',
  passwordLabel: '파일 암호',
  unlock: '파일 열기',
  otherFile: '다른 파일 올리기',
  opening: '파일을 여는 중',
  wrongPassword: '암호가 맞지 않아요. 다시 넣어 주세요.',
  unsupportedTitle: '이 파일의 암호 방식은 여기서 열 수 없어요',
  unsupportedBody: '엑셀에서 암호를 풀어 다시 저장하면 바로 변환할 수 있어요.',
  lockedSteps: [
    '엑셀에서 파일을 열고 암호를 넣어요.',
    '암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.',
    '새로 저장한 파일을 여기에 다시 올려요.',
  ],
  savedNotice: '저장해 둔 열 맞춤을 불러왔어요',
  editMapping: '열 맞춤 고치기',
  mappingsLink: '저장한 열 맞춤 관리',
  rowCount: (count: number) => `${count}행`,
  resultTitle: '변환한 파일을 내려받았어요',
  exportNote: '브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요.',
  exportButton: '열 맞춤 파일 내려받기',
} as const

// 견본 매핑 안내 패널 문구(brief 4.1 「보이는 문구」 표). 마켓·택배사 이름이 든 버튼 글자는 presetButtonLabel 이 만든다
export const PRESET_COPY = {
  note: '이 짝은 저장한 열 맞춤이 없어요.',
  ready: '견본 매핑은 아직 준비 중이에요. 준비되면 이메일로 알려 드릴게요.',
  emailLabel: '이메일',
  emailUse: '이메일은 견본 매핑 알림을 보내는 데만 써요.',
  submit: '알림 받기',
  sending: '보내는 중',
  emailError: '이메일 형식이 맞지 않아요. @ 뒤 주소까지 모두 넣어 주세요.',
  sendError: '보내지 못했어요. 인터넷 연결을 확인하고 다시 보내 주세요.',
  retry: '다시 보내기',
  doneTitle: '알림을 신청했어요',
  doneDetail: '견본 매핑이 준비되면 이메일로 알려 드릴게요. 지금은 위에서 열을 맞춰 변환하면 돼요.',
} as const

export type ScreenCopy = {
  screen: '01' | '02'
  dataUploadKey: 'order_upload' | 'reply_upload'
  dataUpload: { empty: string; filled: string }
  templateUpload: { empty: string; filled: string }
  emptyGuide: string
  // 01 empty 상태에만 있는 암호 파일 안내
  lockedGuide: string | null
  mappingGuide: string
  convertButton: string
  noRowsTitle: string
  noRowsBody: string
}

export const SCREEN_COPY: Record<Direction, ScreenCopy> = {
  to_courier: {
    screen: '01',
    dataUploadKey: 'order_upload',
    dataUpload: { empty: '주문 엑셀 올리기', filled: '주문 엑셀 바꾸기' },
    templateUpload: { empty: '택배사 견본 올리기', filled: '택배사 견본 바꾸기' },
    emptyGuide: '택배사 견본은 택배사 시스템에 올리는 엑셀이에요. 머리글 행만 있어도 돼요.',
    lockedGuide: '암호가 걸린 파일도 그대로 올리면 여기서 열 수 있어요.',
    mappingGuide: '택배사 양식의 열마다 주문 엑셀의 어느 열을 넣을지 골라 주세요.',
    convertButton: '택배사 양식으로 변환',
    noRowsTitle: '주문 행이 없어요',
    noRowsBody: '머리글 아래에 주문이 한 줄도 없어요. 판매자센터에서 주문을 다시 내려받아 주세요.',
  },
  to_market: {
    screen: '02',
    dataUploadKey: 'reply_upload',
    dataUpload: { empty: '송장 회신 파일 올리기', filled: '송장 회신 파일 바꾸기' },
    templateUpload: { empty: '마켓 견본 올리기', filled: '마켓 견본 바꾸기' },
    emptyGuide: '송장 회신 파일은 택배사가 송장번호를 붙여 돌려준 엑셀이에요. 마켓 견본은 판매자센터의 일괄 발송 양식이에요.',
    lockedGuide: null,
    mappingGuide: '마켓 양식의 주문번호와 송장번호 열에 회신 파일의 어느 열을 넣을지 골라 주세요.',
    convertButton: '마켓 일괄 발송 양식으로 변환',
    noRowsTitle: '회신 행이 없어요',
    noRowsBody: '머리글 아래에 송장 회신이 한 줄도 없어요. 택배사에서 받은 파일을 다시 확인해 주세요.',
  },
}

// 세 번째 증분이 다시 올리거나 새로 단 요소(brief 4.1·4.2 레지스트리). 나머지 요소는 i2 Key 그대로다
const I3_ELEMENTS: ReadonlySet<string> = new Set([
  'nav_order',
  'nav_reverse',
  'mappings_link',
  'convert_button',
  'progress',
  'result_panel',
  'result_title',
  'export_note',
  'export_button',
])

export function uxKey(copy: ScreenCopy, element: string): string {
  const increment = I3_ELEMENTS.has(element) ? 'i3' : 'i2'
  return `ux.order_excel_courier_converter_${increment}.${copy.screen}.${element}`
}

/** 01 레지스트리에만 있는 요소(password_error·unsupported_guide·unsupported_title·new_pair_note)는 02 에서 Key 를 달지 않는다 */
export function uxKeyOf01(copy: ScreenCopy, element: string): string | undefined {
  return copy.screen === '01' ? uxKey(copy, element) : undefined
}
