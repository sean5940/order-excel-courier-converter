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
export type PreregisterFeature = Feature | 'preset_mapping'

export const PRESET_MARKET_LABELS: Record<Market, string> = { ...MARKET_LABELS, other: '기타 마켓' }
export const PRESET_COURIER_LABELS: Record<Courier, string> = { ...COURIER_LABELS, other: '기타 택배사' }

// 마켓 라벨 끝소리에 맞춘 조사. 라벨이 고정이라 표로 둔다
const PAIR_JOSA: Record<Market, string> = {
  smartstore: '와',
  coupang: '과',
  '11st': '와',
  gmarket: '과',
  auction: '과',
  other: '와',
}

export function pairLabel(market: Market, courier: Courier): string {
  return `${MARKET_LABELS[market]}${PAIR_JOSA[market]} ${COURIER_LABELS[courier]}`
}
