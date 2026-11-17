import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AnalyticsEvent } from './analytics'

const MEASUREMENT_ID = 'G-TEST000000'

async function loadAnalytics(measurementId: string = MEASUREMENT_ID) {
  vi.resetModules()
  vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', measurementId)
  return import('./analytics')
}

function convertComplete(rowCount: number): AnalyticsEvent {
  return {
    name: 'convert_complete',
    params: { direction: 'to_courier', market: 'smartstore', courier: 'cj', row_count: rowCount, mapping_source: 'new' },
  }
}

describe('sanitizeParams', () => {
  it('허용 키에 열거값과 정수만 담으면 그대로 돌려준다', async () => {
    const { sanitizeParams } = await loadAnalytics()
    const params = {
      direction: 'to_courier',
      market: 'smartstore',
      courier: 'cj',
      row_count: 20,
      mapping_source: 'saved',
      feature: 'bundle',
      place: 'result',
      pair_count: 2,
      result: 'ok',
    }

    expect(sanitizeParams(params)).toEqual(params)
  })

  it('허용 목록에 없는 키는 결과에서 빠진다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    const result = sanitizeParams({ direction: 'to_market', file_name: 'orders.xlsx', percent_scrolled: 90, form_id: 'f1' })

    expect(result).toEqual({ direction: 'to_market' })
  })

  it('열거 밖 값이나 문자열이 아닌 값은 그 키가 결과에서 빠진다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    const result = sanitizeParams({
      direction: 'sideways',
      market: 'naver',
      courier: 'ups',
      mapping_source: 'old',
      feature: { name: 'free' },
    })

    expect(result).toEqual({})
  })

  it('feature 가 multi_market·bundle·preset_mapping 이면 그 값이 남는다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    expect(sanitizeParams({ feature: 'preset_mapping' })).toEqual({ feature: 'preset_mapping' })
    expect(sanitizeParams({ feature: 'multi_market' })).toEqual({ feature: 'multi_market' })
    expect(sanitizeParams({ feature: 'bundle' })).toEqual({ feature: 'bundle' })
  })

  it('feature 가 그 셋 밖의 문자열이면 그 키가 빠진다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    for (const feature of ['free', 'preset', 'Preset_Mapping', '']) {
      expect(sanitizeParams({ feature })).toEqual({})
    }
  })

  it('row_count 가 0 이상 정수이면 0 도 남는다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    expect(sanitizeParams({ row_count: 0 })).toEqual({ row_count: 0 })
    expect(sanitizeParams({ row_count: 20 })).toEqual({ row_count: 20 })
  })

  it('row_count 가 음수·소수·NaN·무한대·문자열·null 이면 그 키가 빠진다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    for (const rowCount of [-1, 1.5, NaN, Infinity, '20', null]) {
      expect(sanitizeParams({ row_count: rowCount })).toEqual({})
    }
  })

  it('place·result 가 열거 안 값이면 남고 열거 밖이면 빠진다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    expect(sanitizeParams({ place: 'result', pair_count: 2, result: 'ok' })).toEqual({ place: 'result', pair_count: 2, result: 'ok' })
    expect(sanitizeParams({ place: 'mappings', result: 'invalid' })).toEqual({ place: 'mappings', result: 'invalid' })
    expect(sanitizeParams({ place: 'x', result: 'x' })).toEqual({})
    expect(sanitizeParams({ place: 3, result: null })).toEqual({})
  })

  it('pair_count 가 0 이상 정수이면 0 도 남는다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    expect(sanitizeParams({ pair_count: 0 })).toEqual({ pair_count: 0 })
    expect(sanitizeParams({ pair_count: 2 })).toEqual({ pair_count: 2 })
  })

  it('pair_count 가 음수·소수·NaN·무한대·문자열·null 이면 그 키가 빠진다', async () => {
    const { sanitizeParams } = await loadAnalytics()

    for (const pairCount of [-1, 1.5, NaN, Infinity, '2', null]) {
      expect(sanitizeParams({ pair_count: pairCount })).toEqual({})
    }
  })
})

describe('track', () => {
  const gtag = vi.fn()

  beforeEach(() => {
    gtag.mockReset()
    vi.stubGlobal('window', { gtag })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('측정 ID 가 비어 있으면 동의해도 gtag 를 부르지 않는다', async () => {
    const { track, setAnalyticsGate } = await loadAnalytics('')

    track(convertComplete(3))
    setAnalyticsGate('granted')
    track(convertComplete(4))

    expect(gtag).not.toHaveBeenCalled()
  })

  it('동의 전에는 이벤트가 쌓이기만 하고 gtag 를 부르지 않는다', async () => {
    const { track } = await loadAnalytics()

    track(convertComplete(3))

    expect(gtag).not.toHaveBeenCalled()
  })

  it('동의하면 쌓인 이벤트가 들어온 순서대로 허용 키만 담겨 나간다', async () => {
    const { track, setAnalyticsGate } = await loadAnalytics()
    track({ name: 'upload_view', params: { direction: 'to_courier', file_name: 'orders.xlsx' } } as unknown as AnalyticsEvent)
    track({ name: 'price_view', params: { feature: 'bundle' } })

    setAnalyticsGate('granted')

    expect(gtag.mock.calls).toEqual([
      ['event', 'upload_view', { direction: 'to_courier' }],
      ['event', 'price_view', { feature: 'bundle' }],
    ])
  })

  it('동의한 뒤 들어온 이벤트는 바로 나간다', async () => {
    const { track, setAnalyticsGate } = await loadAnalytics()
    setAnalyticsGate('granted')

    track({ name: 'locked_feature_impression', params: { feature: 'multi_market' } })

    expect(gtag.mock.calls).toEqual([['event', 'locked_feature_impression', { feature: 'multi_market' }]])
  })

  it('거절하면 쌓였던 이벤트가 버려져 나중에 동의해도 나가지 않는다', async () => {
    const { track, setAnalyticsGate } = await loadAnalytics()
    track({ name: 'upload_view', params: { direction: 'to_courier' } })

    setAnalyticsGate('denied')
    setAnalyticsGate('granted')

    expect(gtag).not.toHaveBeenCalled()
  })

  it('거절한 뒤 들어온 이벤트는 나가지 않는다', async () => {
    const { track, setAnalyticsGate } = await loadAnalytics()
    setAnalyticsGate('denied')

    track({ name: 'upload_view', params: { direction: 'to_courier' } })

    expect(gtag).not.toHaveBeenCalled()
  })

  it('동의 전에 쌓인 이벤트가 51건이면 50건째까지만 나가고 51건째는 버려진다', async () => {
    const { track, setAnalyticsGate } = await loadAnalytics()
    for (let rowCount = 1; rowCount <= 51; rowCount++) track(convertComplete(rowCount))

    setAnalyticsGate('granted')

    const sentRowCounts = gtag.mock.calls.map(([, , params]) => (params as { row_count: number }).row_count)
    expect(sentRowCounts).toEqual(Array.from({ length: 50 }, (_, index) => index + 1))
  })
})
