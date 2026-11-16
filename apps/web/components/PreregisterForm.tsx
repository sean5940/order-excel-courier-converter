'use client'

import { CircleAlert } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { JSX, KeyboardEvent } from 'react'
import { isValidEmail, submitPreregistration } from '../lib/preregister'
import { featureFromQuery } from '../lib/pricing'

type Status = 'idle' | 'sending' | 'invalid' | 'network' | 'done'

const UX = 'ux.order_excel_courier_converter.03'

export function PreregisterForm(): JSX.Element {
  const inputId = useId()
  const errorId = useId()
  const noteId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  // 버튼을 누르거나 입력란에서 엔터를 치면 이 함수를 부른다.
  async function send(): Promise<void> {
    if (status === 'sending') return
    if (!isValidEmail(email)) {
      setStatus('invalid')
      inputRef.current?.focus()
      return
    }
    setStatus('sending')
    // 이 폼은 Suspense 밖에서 그려 useSearchParams 를 쓰지 않는다. feature 는 보낼 때 주소에서 직접 읽는다.
    const feature = featureFromQuery(new URLSearchParams(window.location.search).get('feature'))
    const result = await submitPreregistration(email, feature)
    setStatus(result.ok ? 'done' : 'network')
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    // 한글을 조합하는 중에 누른 엔터는 글자 확정이라 보내지 않는다.
    // Safari 는 확정 엔터에서 isComposing 을 false 로 주고 keyCode 229 를 준다.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return
    event.preventDefault()
    void send()
  }

  return (
    <section aria-label="출시 알림 이메일" className="mt-4 rounded-panel border border-hairline bg-surface p-4">
      {status === 'done' ? (
        <p role="status" data-ux-key={`${UX}.done_message`} className="font-bold">
          등록했어요. 출시되면 이 이메일로 알려 드릴게요.
        </p>
      ) : (
        <>
          <label htmlFor={inputId} className="block text-label font-semibold text-ink-muted">
            이메일
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            onKeyDown={onKeyDown}
            aria-invalid={status === 'invalid'}
            aria-describedby={status === 'invalid' ? `${errorId} ${noteId}` : noteId}
            data-ux-key={`${UX}.email_input`}
            className={`mt-2 block min-h-11 w-full rounded-input border bg-surface px-3 text-input text-ink placeholder:text-ink-muted ${
              status === 'invalid' ? 'border-error' : 'border-control-border'
            }`}
          />
          {status === 'invalid' && (
            <p id={errorId} data-ux-key={`${UX}.email_error`} className="mt-2 flex items-start gap-1 text-label text-error">
              <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              이메일 형식을 확인해 주세요. 예: name@example.com
            </p>
          )}
          {status === 'network' && (
            <p role="alert" data-ux-key={`${UX}.network_error`} className="mt-3 flex items-start gap-1 text-label text-error">
              <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              보내지 못했어요. 연결을 확인하고 다시 보내 주세요.
            </p>
          )}
          {status === 'network' ? (
            <button
              type="button"
              onClick={() => void send()}
              data-ux-key={`${UX}.retry_button`}
              className="mt-3 min-h-11 rounded-button bg-primary px-4 font-bold text-on-primary"
            >
              다시 보내기
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void send()}
              disabled={status === 'sending'}
              data-ux-key={`${UX}.submit_button`}
              className="mt-3 min-h-11 rounded-button bg-primary px-4 font-bold text-on-primary"
            >
              {status === 'sending' ? '보내는 중' : '출시 알림 받기'}
            </button>
          )}
          <p id={noteId} className="mt-3 text-label text-ink-muted">
            이메일은 출시 알림에만 써요.
          </p>
        </>
      )}
    </section>
  )
}
