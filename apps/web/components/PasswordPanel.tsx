'use client'

import { CircleAlert, LockKeyhole } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import type { JSX } from 'react'
import type { Direction } from '../lib/catalog'
import { COMMON_COPY, SCREEN_COPY, uxKey, uxKeyOf01 } from './convert/copy'

const INPUT =
  'min-h-11 w-full min-w-0 rounded-input border bg-surface px-3 text-(length:--text-input) text-ink disabled:cursor-not-allowed disabled:opacity-60'
const BUTTON =
  'inline-flex min-h-11 shrink-0 items-center justify-center rounded-button px-4 text-(length:--text-input) font-bold disabled:cursor-not-allowed disabled:opacity-60'

// 파일 칸 아래 암호 패널(UXDR-0003). 입력란은 비제어라 암호가 React 상태·저장소에 닿지 않는다(ADR-0002 2절)
export function PasswordPanel(props: {
  direction: Direction
  status: 'idle' | 'opening' | 'wrong'
  onUnlock: (password: string) => void
  onReupload: () => void
}): JSX.Element {
  const { status } = props
  const copy = SCREEN_COPY[props.direction]
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const opening = status === 'opening'
  const wrong = status === 'wrong'

  // 패널이 처음 보일 때와 틀린 암호로 돌아왔을 때 입력란에 포커스를 둔다
  useEffect(() => {
    if (status !== 'opening') input.current?.focus()
  }, [status])

  return (
    <section
      aria-labelledby={`${id}-title`}
      data-ux-key={uxKey(copy, 'password_panel')}
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      <div className="flex items-center gap-2">
        <LockKeyhole aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink" />
        <h2 id={`${id}-title`} data-ux-key={uxKey(copy, 'password_title')} className="text-section font-bold">
          {COMMON_COPY.passwordTitle}
        </h2>
      </div>
      <p className="text-body">{COMMON_COPY.passwordBody}</p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          const field = input.current
          if (field === null) return
          // 누른 순간 값을 읽고 성공·실패와 상관없이 바로 비운다
          const password = field.value
          field.value = ''
          props.onUnlock(password)
        }}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-password`} className="text-label font-semibold text-ink-muted">
            {COMMON_COPY.passwordLabel}
          </label>
          <input
            ref={input}
            id={`${id}-password`}
            type="password"
            autoComplete="off"
            data-ux-key={uxKey(copy, 'password_input')}
            className={`${INPUT} ${wrong ? 'border-error' : 'border-control-border'}`}
            disabled={opening}
            aria-invalid={wrong}
            aria-describedby={wrong ? `${id}-error` : undefined}
          />
          {wrong && (
            <p id={`${id}-error`} data-ux-key={uxKeyOf01(copy, 'password_error')} className="flex items-center gap-2 text-label text-error">
              <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
              {COMMON_COPY.wrongPassword}
            </p>
          )}
        </div>
        {opening ? (
          <div className="flex flex-col gap-2">
            <p role="status" data-ux-key={uxKey(copy, 'progress')} className="text-label font-semibold">
              {COMMON_COPY.opening}
            </p>
            <div aria-hidden="true" className="h-3 overflow-hidden rounded-chip border border-control-border bg-canvas">
              <div className="h-full w-full bg-primary motion-safe:animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button type="submit" data-ux-key={uxKey(copy, 'unlock_button')} className={`${BUTTON} bg-primary text-on-primary`}>
              {COMMON_COPY.unlock}
            </button>
            <button
              type="button"
              data-ux-key={uxKey(copy, 'reupload_button')}
              className={`${BUTTON} border border-control-border bg-surface text-primary`}
              onClick={props.onReupload}
            >
              {COMMON_COPY.otherFile}
            </button>
          </div>
        )}
      </form>
    </section>
  )
}
