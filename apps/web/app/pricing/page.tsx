import Link from 'next/link'
import { Suspense } from 'react'
import type { JSX } from 'react'
import { PreregisterForm } from '../../components/PreregisterForm'
import { PricingScreen } from '../../components/PricingScreen'
import { formatMonthlyPrice } from '../../lib/pricing'
import { pageMetadata } from '../../lib/seo'

export const metadata = pageMetadata('pricing')

// 제목·월 가격·결제 안내·이메일 폼은 Suspense 밖이라 정적 HTML 에 그대로 남는다.
export default function PricingPage(): JSX.Element {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 py-6">
      <Link
        href="/"
        data-ux-key="ux.order_excel_courier_converter.03.back_link"
        className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
      >
        변환으로 돌아가기
      </Link>
      <h1 className="mt-2 text-title font-bold">출시 알림 신청</h1>
      <section aria-label="가격 안내" className="mt-4 rounded-panel border border-hairline bg-surface p-4">
        {/* 기능 이름과 한 줄 설명이 들어설 높이를 미리 잡아 둔다 */}
        <Suspense fallback={<div aria-hidden="true" className="min-h-15" />}>
          <PricingScreen />
        </Suspense>
        <p data-ux-key="ux.order_excel_courier_converter.03.price" className="mt-4 text-title font-bold tabular-nums">
          {formatMonthlyPrice()}
        </p>
        <p className="mt-1 break-keep text-ink-muted">아직 결제는 받지 않아요. 기능이 나오면 이메일로 먼저 알려 드려요.</p>
      </section>
      <PreregisterForm />
    </main>
  )
}
