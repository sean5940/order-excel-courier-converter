import { describe, expect, it } from 'vitest'
import { mappingsKey } from './copy'

// brief 4.3 UX Key 레지스트리를 글자 그대로 옮겼다. 함수 안 요소 목록과 따로 적어야 서로 대조된다
const REGISTRY_03 = [
  'ux.order_excel_courier_converter_i3.03.back_link',
  'ux.order_excel_courier_converter_i3.03.screen_title',
  'ux.order_excel_courier_converter_i3.03.transfer_panel',
  'ux.order_excel_courier_converter_i3.03.export_button',
  'ux.order_excel_courier_converter_i3.03.import_button',
  'ux.order_excel_courier_converter_i3.03.import_input',
  'ux.order_excel_courier_converter_i3.03.import_result',
  'ux.order_excel_courier_converter_i3.03.import_result_title',
  'ux.order_excel_courier_converter_i3.03.import_result_detail',
  'ux.order_excel_courier_converter_i3.03.import_error',
  'ux.order_excel_courier_converter_i3.03.import_error_title',
  'ux.order_excel_courier_converter_i3.03.import_error_detail',
  'ux.order_excel_courier_converter_i3.03.mapping_list',
  'ux.order_excel_courier_converter_i3.03.mapping_row',
  'ux.order_excel_courier_converter_i3.03.edit_button',
  'ux.order_excel_courier_converter_i3.03.delete_button',
  'ux.order_excel_courier_converter_i3.03.empty_message',
  'ux.order_excel_courier_converter_i3.03.empty_link',
]

describe('mappingsKey', () => {
  it('03 레지스트리에 오른 요소는 i3 Key 를 받는다', () => {
    expect(REGISTRY_03.map((key) => mappingsKey(key.slice(key.lastIndexOf('.') + 1)))).toEqual(REGISTRY_03)
  })

  it('세 번째 증분이 다시 올리지 않은 지우기 확인·고치기 패널은 i2 Key 그대로다', () => {
    expect(mappingsKey('delete_confirm')).toBe('ux.order_excel_courier_converter_i2.03.delete_confirm')
    expect(mappingsKey('edit_panel')).toBe('ux.order_excel_courier_converter_i2.03.edit_panel')
  })
})
