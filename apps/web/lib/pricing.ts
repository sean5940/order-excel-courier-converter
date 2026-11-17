import type { Feature } from './catalog'

export const MONTHLY_PRICE_KRW = 9900                // UXDR-0002

export const FEATURE_COPY: Record<Feature, { name: string; description: string }> = {
  multi_market: { name: '여러 마켓 합치기', description: '여러 마켓의 주문 엑셀을 한 번에 올려 택배사 양식 하나로 합쳐요.' },
  bundle: { name: '묶음배송 합치기', description: '받는 분과 주소가 같은 주문을 송장 하나로 묶어요.' },
}

export function featureFromQuery(value: string | null): Feature {  // 모르는 값과 null 은 'multi_market'
  return value === 'bundle' ? 'bundle' : 'multi_market'
}

export function formatMonthlyPrice(): string {
  return `월 ${new Intl.NumberFormat('ko-KR').format(MONTHLY_PRICE_KRW)}원`
}
