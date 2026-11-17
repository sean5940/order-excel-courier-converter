import { describe, expect, it } from 'vitest'
import { completionEvents, shouldTrackOffer, type CompletionInput } from './events'

const BASE: CompletionInput = {
  direction: 'to_courier',
  market: 'smartstore',
  courier: 'cj',
  rowCount: 3,
  mappingSource: 'saved',
  repeatWithin7Days: false,
  lockedDay: false,
  importDay: false,
  pairAdded: false,
  offerDay: false,
}

describe('completionEvents', () => {
  it('조건이 모두 켜진 변환은 convert_complete 다음에 repeat·locked·import·pair_add 순서로 이벤트를 낸다', () => {
    const events = completionEvents({ ...BASE, repeatWithin7Days: true, lockedDay: true, importDay: true, pairAdded: true })

    expect(events.map((event) => event.name)).toEqual(['convert_complete', 'repeat_convert', 'locked_convert', 'import_convert', 'pair_add'])
  })

  it('새로 정한 열 맞춤으로 변환하면 7일 안 반복이고 들여온 날이어도 repeat_convert·import_convert 가 없다', () => {
    const events = completionEvents({ ...BASE, mappingSource: 'new', repeatWithin7Days: true, importDay: true })

    expect(events.map((event) => event.name)).toEqual(['convert_complete'])
  })

  it('견본 매핑 안내를 본 날 새로 정한 열 맞춤으로 변환하면 locked_convert 뒤·pair_add 앞에 offer_convert 를 낸다', () => {
    const events = completionEvents({ ...BASE, mappingSource: 'new', lockedDay: true, pairAdded: true, offerDay: true })

    expect(events.map((event) => event.name)).toEqual(['convert_complete', 'locked_convert', 'offer_convert', 'pair_add'])
    expect(events[2]).toEqual({ name: 'offer_convert', params: { direction: 'to_courier', market: 'smartstore', courier: 'cj', row_count: 3 } })
  })

  it('견본 매핑 안내를 본 날이어도 저장한 열 맞춤으로 변환하면 offer_convert 가 없다', () => {
    const events = completionEvents({ ...BASE, mappingSource: 'saved', offerDay: true })

    expect(events.map((event) => event.name)).toEqual(['convert_complete'])
  })
})

describe('shouldTrackOffer', () => {
  it('아직 보내지 않았고 저장된 짝이 하나 이상일 때만 결과 패널 알림을 보낸다', () => {
    expect(shouldTrackOffer(false, 1)).toBe(true)
    expect(shouldTrackOffer(true, 1)).toBe(false)
    expect(shouldTrackOffer(false, 0)).toBe(false)
  })
})
