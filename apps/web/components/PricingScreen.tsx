'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { JSX } from 'react'
import { track } from '../lib/analytics'
import type { Feature } from '../lib/catalog'
import { FEATURE_COPY, featureFromQuery } from '../lib/pricing'

// ?feature 로 고른 기능의 이름과 설명. 정적 HTML 에는 page.tsx 의 Suspense fallback 만 남는다.
export function PricingScreen(): JSX.Element {
  const feature = featureFromQuery(useSearchParams().get('feature'))
  const viewedFeature = useRef<Feature | null>(null)

  useEffect(() => {
    if (viewedFeature.current === feature) return
    viewedFeature.current = feature
    track({ name: 'price_view', params: { feature } })
  }, [feature])

  const copy = FEATURE_COPY[feature]
  return (
    <div className="min-h-15">
      <p data-ux-key="ux.order_excel_courier_converter.03.feature_name" className="text-title font-bold">
        {copy.name}
      </p>
      <p className="mt-1 break-keep text-ink-muted">{copy.description}</p>
    </div>
  )
}
