'use client'

import { CircleAlert, CircleCheck, List } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { JSX, KeyboardEvent } from 'react'
import { track } from '../lib/analytics'
import type { Courier, Market } from '../lib/catalog'
import { submitPreregistration } from '../lib/preregister'
import { presetButtonLabel } from '../lib/preset'
import { PRESET_COPY } from './convert/copy'
import { presetStatusAfterResult, presetStatusAfterSubmit, type PresetOfferStatus } from './convert/state'

export type { PresetOfferStatus } from './convert/state'

// 테두리 두께와 색은 형식 오류 여부에 따라 아래에서 붙인다
const INPUT =
  'min-h-11 w-full min-w-0 rounded-input bg-surface px-3 text-(length:--text-input) text-ink disabled:cursor-not-allowed disabled:opacity-60'
const SECONDARY_BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-primary bg-surface px-4 py-2 text-center text-(length:--text-input) font-bold text-primary'
// 「알림 받기」·「다시 보내기」. 보내는 중에는 control-border 테두리와 ink-muted 글자로 낮춘다
const SEND_BUTTON = `${SECONDARY_BUTTON} self-start disabled:cursor-not-allowed disabled:border-control-border disabled:text-ink-muted`
const ERROR_LINE = 'flex items-start gap-2 text-sm font-semibold text-error'

// 열 맞추기 패널 아래 견본 매핑 안내 패널(UXDR-0005). 짝이나 주문 엑셀이 바뀌면 key 가 바뀌어 처음 꼴로 돌아간다
export function PresetOffer(props: {
  market: Market
  courier: Courier
  onShown: (market: Market, courier: Courier) => void
}): JSX.Element {
  const { market, courier, onShown } = props
  const inputId = useId()
  const noteId = useId()
  const errorId = useId()
  const sendErrorId = useId()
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

  // 「알림 받기」·「다시 보내기」 를 누르거나 입력란에서 엔터를 치면 부른다
  async function send(): Promise<void> {
    const next = presetStatusAfterSubmit(status, email)
    if (next === null) return
    setStatus(next)
    // 형식 오류면 보내지 않고 입력란으로 포커스를 돌린다. 이미 형식 오류에서 다시 눌러도 같다
    if (next === 'invalid') {
      inputRef.current?.focus()
      return
    }
    setStatus(presetStatusAfterResult(await submitPreregistration(email, 'preset_mapping')))
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    // 한글을 조합하는 중에 누른 엔터는 글자 확정이라 보내지 않는다.
    // Safari 는 확정 엔터에서 isComposing 을 false 로 주고 keyCode 229 를 준다.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
    event.preventDefault()
    void send()
  }

  const invalid = status === 'invalid'
  const failed = status === 'failed'
  const describedBy = [invalid ? errorId : null, failed ? sendErrorId : null, noteId].filter((id) => id !== null).join(' ')

  return (
    <section
      data-ux-key="ux.order_excel_courier_converter_i4.01.preset_panel"
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      {status === 'idle' && (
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
      )}
      {status === 'done' && (
        <div role="status" className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink" />
            <h2 data-ux-key="ux.order_excel_courier_converter_i4.01.preset_done" className="text-section font-bold">
              {PRESET_COPY.doneTitle}
            </h2>
          </div>
          <p data-ux-key="ux.order_excel_courier_converter_i4.01.preset_done_detail" className="text-label text-ink-muted">
            {PRESET_COPY.doneDetail}
          </p>
        </div>
      )}
      {status !== 'idle' && status !== 'done' && (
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
              readOnly={status === 'sending'}
              onChange={(event) => setEmail(event.target.value)}
              onKeyDown={onKeyDown}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              data-ux-key="ux.order_excel_courier_converter_i4.01.email_input"
              className={`${INPUT} ${invalid ? 'border-2 border-error' : 'border border-control-border'}`}
            />
            {invalid && (
              <p id={errorId} data-ux-key="ux.order_excel_courier_converter_i4.01.email_error" className={ERROR_LINE}>
                <CircleAlert aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
                {PRESET_COPY.emailError}
              </p>
            )}
            <p id={noteId} className="text-label text-ink-muted">
              {PRESET_COPY.emailUse}
            </p>
          </div>
          {failed && (
            <p id={sendErrorId} role="alert" data-ux-key="ux.order_excel_courier_converter_i4.01.send_error" className={ERROR_LINE}>
              <CircleAlert aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
              {PRESET_COPY.sendError}
            </p>
          )}
          {failed ? (
            <button
              type="button"
              data-ux-key="ux.order_excel_courier_converter_i4.01.retry_button"
              className={SEND_BUTTON}
              onClick={() => void send()}
            >
              {PRESET_COPY.retry}
            </button>
          ) : (
            <button
              type="button"
              data-ux-key="ux.order_excel_courier_converter_i4.01.email_submit"
              className={SEND_BUTTON}
              disabled={status === 'sending'}
              onClick={() => void send()}
            >
              {status === 'sending' ? PRESET_COPY.sending : PRESET_COPY.submit}
            </button>
          )}
        </>
      )}
    </section>
  )
}
