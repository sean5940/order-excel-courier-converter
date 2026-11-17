import { describe, expect, it } from 'vitest'
import { pairLabel, type Market } from './catalog'

describe('pairLabel', () => {
  it.each<[Market, string]>([
    ['smartstore', '스마트스토어와 CJ대한통운'],
    ['coupang', '쿠팡과 CJ대한통운'],
    ['11st', '11번가와 CJ대한통운'],
    ['gmarket', 'G마켓과 CJ대한통운'],
    ['auction', '옥션과 CJ대한통운'],
    ['other', '기타와 CJ대한통운'],
  ])('마켓이 %s 이면 조사를 마켓 라벨에 맞춰 붙인 이름이 나온다', (market, expected) => {
    expect(pairLabel(market, 'cj')).toBe(expected)
  })

  it('택배사가 한진이면 택배사 라벨이 뒤에 붙는다', () => {
    expect(pairLabel('coupang', 'hanjin')).toBe('쿠팡과 한진')
  })
})
