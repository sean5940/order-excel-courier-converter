export const MARKETS = ['smartstore', 'coupang', '11st', 'gmarket', 'auction', 'other'] as const
export type Market = (typeof MARKETS)[number]
export const MARKET_LABELS: Record<Market, string> = {
  smartstore: '스마트스토어',
  coupang: '쿠팡',
  '11st': '11번가',
  gmarket: 'G마켓',
  auction: '옥션',
  other: '기타',
}

export const COURIERS = ['cj', 'epost', 'hanjin', 'logen', 'lotte', 'other'] as const
export type Courier = (typeof COURIERS)[number]
export const COURIER_LABELS: Record<Courier, string> = {
  cj: 'CJ대한통운',
  epost: '우체국',
  hanjin: '한진',
  logen: '로젠',
  lotte: '롯데',
  other: '기타',
}

export type Direction = 'to_courier' | 'to_market'
export type Feature = 'multi_market' | 'bundle'

// 스텁이다. 라벨별 조사 표는 TASK-1 이 채운다.
export function pairLabel(_market: Market, _courier: Courier): string {
  return ''
}
