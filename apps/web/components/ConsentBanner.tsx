'use client'

import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { applyStoredConsent, setConsent } from '../lib/consent'

export function ConsentBanner(): JSX.Element | null {
  // 서버 렌더와 첫 클라이언트 렌더가 둘 다 null 이어야 hydration 이 어긋나지 않는다.
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setVisible(applyStoredConsent() === 'unknown')
  }, [])

  // 배너가 떠 있는 동안 그 높이만큼 body 아래 여백을 늘려 맨 아래 버튼이 배너 위로 올라오게 한다.
  useEffect(() => {
    const el = ref.current
    if (!visible || !el) return
    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      root.style.setProperty('--consent-banner-h', `${el.offsetHeight}px`)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--consent-banner-h')
    }
  }, [visible])

  if (!visible) return null

  const choose = (state: 'granted' | 'denied') => {
    setConsent(state)
    setVisible(false)
  }

  return (
    <div
      ref={ref}
      role="region"
      aria-label="분석 쿠키 동의"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-surface"
    >
      <div className="mx-auto max-w-[720px] p-4">
        <p className="text-label text-ink-muted">
          사용 통계를 위해 분석 쿠키를 써도 될까요? 파일 내용은 보내지 않아요.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            data-sdlc-consent="accept"
            onClick={() => choose('granted')}
            className="min-h-11 rounded-button bg-primary px-4 font-bold text-on-primary"
          >
            분석 쿠키 허용
          </button>
          <button
            type="button"
            data-sdlc-consent="reject"
            onClick={() => choose('denied')}
            className="min-h-11 rounded-button border border-control-border bg-surface px-4 font-bold text-ink"
          >
            거절
          </button>
        </div>
      </div>
    </div>
  )
}
