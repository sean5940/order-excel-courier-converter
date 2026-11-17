'use client'

import Link from 'next/link'
import { Lock } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import type { JSX } from 'react'
import { track } from '../lib/analytics'
import type { Feature } from '../lib/catalog'
import { FEATURE_COPY } from '../lib/pricing'

const LOCKED: Array<{ feature: Feature; uxKey: string }> = [
  { feature: 'multi_market', uxKey: 'ux.order_excel_courier_converter.01.locked_multi_market' },
  { feature: 'bundle', uxKey: 'ux.order_excel_courier_converter.01.locked_bundle' },
]

const IMPRESSION_RATIO = 0.5

export function LockedFeatures(): JSX.Element {
  const headingId = useId()
  const buttons = useRef(new Map<Element, Feature>())
  const sent = useRef(new Set<Feature>())

  // 버튼마다 절반 이상 처음 보일 때 노출 이벤트를 한 번만 보내고 그 버튼은 더 지켜보지 않는다.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const feature = buttons.current.get(entry.target)
          if (!feature || entry.intersectionRatio < IMPRESSION_RATIO || sent.current.has(feature)) continue
          sent.current.add(feature)
          track({ name: 'locked_feature_impression', params: { feature } })
          observer.unobserve(entry.target)
        }
      },
      { threshold: IMPRESSION_RATIO },
    )
    buttons.current.forEach((_, element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <section aria-labelledby={headingId} className="mt-8">
      <h2 id={headingId} className="text-section font-bold">
        구독으로 열리는 기능
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {LOCKED.map(({ feature, uxKey }) => (
          <li key={feature}>
            <Link
              ref={(element) => {
                if (element) buttons.current.set(element, feature)
              }}
              href={`/pricing?feature=${feature}`}
              data-ux-key={uxKey}
              className="inline-flex min-h-11 items-center gap-2 rounded-button border border-control-border bg-surface px-4 font-bold text-ink"
            >
              <Lock className="size-4" strokeWidth={1.75} aria-hidden="true" />
              {FEATURE_COPY[feature].name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
