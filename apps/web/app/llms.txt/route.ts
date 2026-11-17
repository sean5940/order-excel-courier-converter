import { PAGE_COPY, SERVICE_NAME, pageUrl } from '../../lib/seo'
import { formatMonthlyPrice } from '../../lib/pricing'

export const dynamic = 'force-static'

function body(): string {
  return [
    `# ${SERVICE_NAME}`,
    '',
    '> 마켓 주문 엑셀을 택배사 송장 양식으로, 택배사 송장번호 엑셀을 마켓 일괄 발송 양식으로 바꿔 주는 웹 도구입니다.',
    '',
    '파일은 브라우저 안에서만 읽고 서버로 보내지 않습니다.',
    '',
    '## 페이지',
    '',
    `- [주문 엑셀을 택배사 양식으로](${pageUrl('home')}): ${PAGE_COPY.home.description}`,
    `- [송장을 마켓 양식으로](${pageUrl('reverse')}): ${PAGE_COPY.reverse.description}`,
    `- [출시 알림 신청](${pageUrl('pricing')}): ${PAGE_COPY.pricing.description}`,
    '',
    '## 가격',
    '',
    `- 변환은 무료입니다. 여러 마켓 합치기·묶음배송 합치기는 ${formatMonthlyPrice()} 구독으로 열 예정이고 아직 결제는 받지 않습니다.`,
    '',
  ].join('\n')
}

export function GET(): Response {
  return new Response(body(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
