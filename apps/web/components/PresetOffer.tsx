'use client'

import { List } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { JSX } from 'react'
import { track } from '../lib/analytics'
import type { Courier, Market } from '../lib/catalog'
import { presetButtonLabel } from '../lib/preset'
import { PRESET_COPY } from './convert/copy'
import type { PresetOfferStatus } from './convert/state'

export type { PresetOfferStatus } from './convert/state'

const INPUT =
  'min-h-11 w-full min-w-0 rounded-input border bg-surface px-3 text-(length:--text-input) text-ink disabled:cursor-not-allowed disabled:opacity-60'
const SECONDARY_BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-primary bg-surface px-4 py-2 text-center text-(length:--text-input) font-bold text-primary'

// 열 맞추기 패널 아래 견본 매핑 안내 패널(UXDR-0005). 짝이나 주문 엑셀이 바뀌면 key 가 바뀌어 처음 꼴로 돌아간다
export function PresetOffer(props: {
  market: Market
  courier: Courier
  onShown: (market: Market, courier: Courier) => void
}): JSX.Element {
  const { market, courier, onShown } = props
  const inputId = useId()
  const noteId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<PresetOfferStatus>('idle')
  const [email, setEmail] = useState('')

  // 안내 본 날 기록과 preset_offer 를 한 번만 보내는 일은 ConvertScreen 의 onShown 에서 한다
  useEffect(() => {
    onShown(market, courier)
  }, [market, courier, onShown])

  // 버튼을 누른 직후 이메일 입력란에 포커스를 둔다
  useEffect(() => {
    if (status === 'form') inputRef.current?.focus()
  }, [status])

  return (
    <section
      data-ux-key="ux.order_excel_courier_converter_i4.01.preset_panel"
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      {status === 'idle' ? (
        <>
          <p className="text-label text-ink-muted">{PRESET_COPY.note}</p>
          <button
            type="button"
            data-ux-key="ux.order_excel_courier_converter_i4.01.preset_offer_button"
            className={`${SECONDARY_BUTTON} w-full`}
            onClick={() => {
              track({ name: 'preset_request', params: { market, courier } })
              setStatus('form')
            }}
          >
            <List aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
            {presetButtonLabel(market, courier)}
          </button>
        </>
      ) : (
        <>
          <p data-ux-key="ux.order_excel_courier_converter_i4.01.preset_note" className="text-(length:--text-input) font-semibold text-ink">
            {PRESET_COPY.ready}
          </p>
          <div className="flex flex-col gap-2">
            <label htmlFor={inputId} className="text-label font-semibold text-ink-muted">
              {PRESET_COPY.emailLabel}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby={noteId}
              data-ux-key="ux.order_excel_courier_converter_i4.01.email_input"
              className={`${INPUT} border-control-border`}
            />
            <p id={noteId} className="text-label text-ink-muted">
              {PRESET_COPY.emailUse}
            </p>
          </div>
        </>
      )}
    </section>
  )
}
