import type { Direction } from '../../lib/catalog'
import { COMMON_COPY } from '../convert/copy'

// 문구는 brief 4.3 「보이는 문구」 표 글자 그대로다
export const MAPPINGS_COPY = {
  backLink: '변환으로 돌아가기',
  screenTitle: '저장한 열 맞춤',
  storageNote: '열 맞춤은 이 브라우저에만 저장돼요. 다른 브라우저나 기기에서는 보이지 않아요.',
  editButton: '고치기',
  deleteButton: '지우기',
  editGuide: '원본 열은 이 열 맞춤을 만들 때 올린 파일의 머리글에서 골라요. 견본을 바꾸려면 지우고 변환 화면에서 새로 정해 주세요.',
  saveButton: '고친 열 맞춤 저장',
  cancelButton: '고치지 않고 닫기',
  deleteQuestion: '이 열 맞춤을 지울까요?',
  deleteBody: '지우면 이 짝의 다음 변환에서 열을 새로 맞춰야 해요.',
  confirmDeleteButton: '지우기',
  keepButton: '그대로 두기',
  emptyMessage: '저장한 열 맞춤이 없어요',
  emptyBody: '변환을 한 번 마치면 마켓·택배사 짝마다 열 맞춤이 여기에 저장돼요.',
  emptyLink: '주문을 택배 양식으로 변환하기',
  errorTitle: '저장한 열 맞춤을 읽지 못했어요',
  errorBody: '이 브라우저가 저장 공간을 막고 있어요. 개인 정보 보호 창이라면 일반 창에서 다시 열어 주세요.',
  transferTitle: '열 맞춤 파일',
  transferNote: '다른 브라우저나 PC 로 옮기려면 파일로 내려받아 그곳에서 들여오세요. 파일에는 열 이름만 담기고 주문 내용은 담기지 않아요.',
  transferNoteEmpty: '다른 브라우저에서 내려받은 열 맞춤 파일이 있으면 여기로 들여오세요.',
  exportButton: '열 맞춤 파일 내려받기',
  importButton: '열 맞춤 파일 들여오기',
  importResultTitle: (pairs: number) => `짝 ${pairs}개의 열 맞춤을 들여왔어요`,
  importResultDetail: (added: number, replaced: number) =>
    `새로 더한 짝 ${added}개, 바꾼 짝 ${replaced}개예요. 파일에 없는 열 맞춤은 그대로 두었어요.`,
  importErrorTitle: '이 변환기에서 내려받은 열 맞춤 파일이 아니에요',
  importErrorDetail: '「열 맞춤 파일 내려받기」 로 받은 파일을 다시 골라 주세요. 저장한 열 맞춤은 바꾸지 않았어요.',
} as const

// 세 번째 증분이 다시 올리거나 새로 단 요소(brief 4.3 레지스트리). 지우기 확인·고치기 패널 같은 나머지 요소는 i2 Key 그대로다
const I3_ELEMENTS: ReadonlySet<string> = new Set([
  'back_link',
  'screen_title',
  'transfer_panel',
  'export_button',
  'import_button',
  'import_input',
  'import_result',
  'import_result_title',
  'import_result_detail',
  'import_error',
  'import_error_title',
  'import_error_detail',
  'mapping_list',
  'mapping_row',
  'edit_button',
  'delete_button',
  'empty_message',
  'empty_link',
])

export function mappingsKey(element: string): string {
  const increment = I3_ELEMENTS.has(element) ? 'i3' : 'i2'
  return `ux.order_excel_courier_converter_${increment}.03.${element}`
}

export function directionLabel(direction: Direction): string {
  return direction === 'to_courier' ? COMMON_COPY.navOrder : COMMON_COPY.navReverse
}

export function columnCountLabel(count: number): string {
  return `${count}열`
}
