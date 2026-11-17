import { describe, expect, it } from 'vitest'
import { featureFromQuery, formatMonthlyPrice } from './pricing'

describe('featureFromQuery', () => {
  it('값이 bundle 이면 묶음배송 기능을 돌려준다', () => {
    expect(featureFromQuery('bundle')).toBe('bundle')
  })

  it('값이 multi_market 이면 여러 마켓 기능을 돌려준다', () => {
    expect(featureFromQuery('multi_market')).toBe('multi_market')
  })

  it('값이 없거나 비어 있으면 여러 마켓 기능을 돌려준다', () => {
    expect(featureFromQuery(null)).toBe('multi_market')
    expect(featureFromQuery('')).toBe('multi_market')
  })

  it('대소문자가 다르거나 모르는 값이면 여러 마켓 기능을 돌려준다', () => {
    expect(featureFromQuery('BUNDLE')).toBe('multi_market')
    expect(featureFromQuery('free')).toBe('multi_market')
  })
})

describe('formatMonthlyPrice', () => {
  it('월 가격을 천 단위 쉼표와 원 단위를 붙여 돌려준다', () => {
    expect(formatMonthlyPrice()).toBe('월 9,900원')
  })
})
