import type { Metadata } from 'next'
import { formatMonthlyPrice } from './pricing'

export type SeoPage = 'home' | 'reverse' | 'pricing'

export const SERVICE_NAME = '송장 엑셀 변환기'

const DEFAULT_SITE_URL = 'https://songjang-excel.web.app'

// trailingSlash 설정과 같은 꼴로 끝에 / 를 둔다
export const SITE_PATHS: Record<SeoPage, string> = {
  home: '/',
  reverse: '/reverse/',
  pricing: '/pricing/',
}

export const PAGE_COPY: Record<SeoPage, { title: string; description: string }> = {
  home: {
    title: '송장 엑셀 변환기 - 스마트스토어 주문 엑셀 비밀번호 풀고 택배사 양식으로',
    description:
      '스마트스토어 주문 엑셀 비밀번호가 걸려 있어도 브라우저에서 열어 스마트스토어·쿠팡 주문을 CJ대한통운·우체국·한진·로젠·롯데 송장 양식으로 바꿔요. 파일과 암호는 브라우저 안에서만 써요.',
  },
  reverse: {
    title: '송장을 마켓 양식으로 - 송장 엑셀 변환기',
    description: '택배사가 돌려준 송장번호 엑셀을 마켓 일괄 발송 양식으로 바꿔요. 파일은 브라우저 안에서만 읽어요.',
  },
  pricing: {
    title: '출시 알림 신청 - 송장 엑셀 변환기',
    description: `여러 마켓 합치기·묶음배송 합치기 기능의 ${formatMonthlyPrice()} 출시 알림을 신청해요. 아직 결제는 받지 않아요.`,
  },
}

// 빌드 때 S6 가 넘기는 운영 주소를 먼저 읽는다. 끝의 / 는 걷는다.
export function siteUrl(): string {
  const value = process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL || DEFAULT_SITE_URL
  return value.replace(/\/+$/, '')
}

export function pageUrl(page: SeoPage): string {
  return siteUrl() + SITE_PATHS[page]
}

export function pageMetadata(page: SeoPage): Metadata {
  const { title, description } = PAGE_COPY[page]
  const url = pageUrl(page)
  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SERVICE_NAME,
      locale: 'ko_KR',
      type: 'website',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: SERVICE_NAME }],
    },
  }
}
