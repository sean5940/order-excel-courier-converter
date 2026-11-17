import { describe, expect, it } from 'vitest'
import { EMPTY_SOURCE_LABEL } from '../../lib/excel/convert'
import { COMMON_COPY, SCREEN_COPY, uxKey } from './copy'

// brief 4.1·4.2 UX Key 레지스트리를 글자 그대로 옮겼다. 함수 안 요소 목록과 따로 적어야 서로 대조된다
const REGISTRY_01 = [
  'ux.order_excel_courier_converter_i3.01.nav_order',
  'ux.order_excel_courier_converter_i3.01.nav_reverse',
  'ux.order_excel_courier_converter_i3.01.mappings_link',
  'ux.order_excel_courier_converter_i3.01.convert_button',
  'ux.order_excel_courier_converter_i3.01.progress',
  'ux.order_excel_courier_converter_i3.01.result_panel',
  'ux.order_excel_courier_converter_i3.01.result_title',
  'ux.order_excel_courier_converter_i3.01.export_note',
  'ux.order_excel_courier_converter_i3.01.export_button',
]

const REGISTRY_02 = [
  'ux.order_excel_courier_converter_i3.02.nav_order',
  'ux.order_excel_courier_converter_i3.02.nav_reverse',
  'ux.order_excel_courier_converter_i3.02.mappings_link',
  'ux.order_excel_courier_converter_i3.02.convert_button',
  'ux.order_excel_courier_converter_i3.02.progress',
  'ux.order_excel_courier_converter_i3.02.result_panel',
  'ux.order_excel_courier_converter_i3.02.result_title',
  'ux.order_excel_courier_converter_i3.02.export_note',
  'ux.order_excel_courier_converter_i3.02.export_button',
]

function elementOf(key: string): string {
  return key.slice(key.lastIndexOf('.') + 1)
}

describe('uxKey', () => {
  it('01·02 레지스트리에 오른 요소는 i3 Key 를 받는다', () => {
    expect(REGISTRY_01.map((key) => uxKey(SCREEN_COPY.to_courier, elementOf(key)))).toEqual(REGISTRY_01)
    expect(REGISTRY_02.map((key) => uxKey(SCREEN_COPY.to_market, elementOf(key)))).toEqual(REGISTRY_02)
  })

  it('세 번째 증분이 다시 올리지 않은 짝 고르기·불러온 안내는 i2 Key 그대로다', () => {
    expect(uxKey(SCREEN_COPY.to_courier, 'pair_select')).toBe('ux.order_excel_courier_converter_i2.01.pair_select')
    expect(uxKey(SCREEN_COPY.to_market, 'saved_notice')).toBe('ux.order_excel_courier_converter_i2.02.saved_notice')
  })
})

describe('비워 두기 선택지 글자', () => {
  it('고치기 패널과 열 맞추기 패널의 「비워 두기」 글자가 같다', () => {
    expect(COMMON_COPY.blankOption).toBe(EMPTY_SOURCE_LABEL)
  })
})
