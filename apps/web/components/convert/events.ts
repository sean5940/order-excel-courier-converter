import type { AnalyticsEvent, MappingSource } from '../../lib/analytics'
import type { Courier, Direction, Market } from '../../lib/catalog'

export type CompletionInput = {
  direction: Direction
  market: Market
  courier: Courier
  rowCount: number
  mappingSource: MappingSource
  // 7일 안에 변환한 적이 있는가(recordConvert 결과)
  repeatWithin7Days: boolean
  // 오늘 암호 파일을 고른 적이 있는가
  lockedDay: boolean
  // 오늘 열 맞춤 파일을 들여온 적이 있는가
  importDay: boolean
  // 이번 저장으로 짝이 새로 생겼는가
  pairAdded: boolean
  // 이 브라우저가 오늘 견본 매핑 안내를 본 적이 있는가(isOfferDay 결과)
  offerDay: boolean
}

/** 변환을 마친 뒤 보낼 이벤트를 보내는 순서대로 돌려준다. mapping_export_offer 는 ConvertScreen 이 결과 패널을 그린 뒤 따로 보낸다 */
export function completionEvents(input: CompletionInput): AnalyticsEvent[] {
  const { direction, market, courier, rowCount, mappingSource } = input
  const conversion = { direction, market, courier, row_count: rowCount }
  const events: AnalyticsEvent[] = [{ name: 'convert_complete', params: { ...conversion, mapping_source: mappingSource } }]
  if (input.repeatWithin7Days && mappingSource === 'saved') events.push({ name: 'repeat_convert', params: conversion })
  if (input.lockedDay) events.push({ name: 'locked_convert', params: conversion })
  if (mappingSource === 'saved' && input.importDay) events.push({ name: 'import_convert', params: conversion })
  if (mappingSource === 'new' && input.offerDay) events.push({ name: 'offer_convert', params: conversion })
  if (input.pairAdded) events.push({ name: 'pair_add', params: { market, courier } })
  return events
}

/** 결과 패널 알림은 화면이 떠 있는 동안 처음 한 번, 저장된 짝이 하나 이상일 때만 보낸다 */
export function shouldTrackOffer(sent: boolean, pairCount: number): boolean {
  return !sent && pairCount > 0
}
