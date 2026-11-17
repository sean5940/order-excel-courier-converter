import { CircleAlert, LockKeyhole } from 'lucide-react'
import type { JSX } from 'react'
import { COMMON_COPY, uxKey, uxKeyOf01, type ScreenCopy } from './copy'
import type { Issue } from './state'
import { UploadButton } from './UploadButton'

const PANEL = 'flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4'

function errorText(copy: ScreenCopy, issue: Issue): { title: string; body: string } {
  switch (issue.kind) {
    case 'missing_columns':
      return { title: COMMON_COPY.missingTitle, body: COMMON_COPY.missingBody(issue.columns) }
    case 'no_rows':
      return { title: copy.noRowsTitle, body: copy.noRowsBody }
    default:
      return { title: COMMON_COPY.notExcelTitle, body: COMMON_COPY.notExcelBody }
  }
}

// 파일 칸 아래의 오류 패널 또는 풀 수 없는 암호 방식 안내. 「파일 다시 올리기」 로 고른 파일은 오류를 낸 파일 칸(원본·견본)에 다시 넣는다
export function IssuePanel(props: {
  copy: ScreenCopy
  issue: Issue
  busy: boolean
  onReupload: (file: File) => void
  onRemap: () => void
}): JSX.Element {
  const { copy, issue } = props
  const remaps = issue.kind === 'missing_columns'
  const reupload = (
    <UploadButton
      uxKey={uxKey(copy, 'reupload_button')}
      label={COMMON_COPY.reupload}
      variant={remaps ? 'secondary' : 'primary'}
      disabled={props.busy}
      onFile={props.onReupload}
    />
  )

  if (issue.kind === 'encrypted' || issue.kind === 'encrypted_unsupported') {
    return (
      <section role="alert" data-ux-key={uxKeyOf01(copy, 'unsupported_guide')} className={PANEL}>
        <div className="flex items-center gap-2">
          <LockKeyhole aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink" />
          <h2 data-ux-key={uxKeyOf01(copy, 'unsupported_title')} className="text-section font-bold">
            {COMMON_COPY.unsupportedTitle}
          </h2>
        </div>
        <p className="text-body">{COMMON_COPY.unsupportedBody}</p>
        <ol className="flex list-decimal flex-col gap-1 pl-6 text-body">
          {COMMON_COPY.lockedSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="flex">{reupload}</div>
      </section>
    )
  }

  const text = errorText(copy, issue)
  return (
    <section role="alert" data-ux-key={uxKey(copy, 'error_panel')} className={PANEL}>
      <div className="flex items-center gap-2">
        <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-error" />
        <h2 data-ux-key={uxKey(copy, 'error_title')} className="text-section font-bold text-error">
          {text.title}
        </h2>
      </div>
      <p className="text-body">{text.body}</p>
      {remaps && <p className="text-label text-ink-muted">{COMMON_COPY.missingHint}</p>}
      <div className="flex flex-wrap gap-3">
        {remaps && (
          <button
            type="button"
            data-ux-key={uxKey(copy, 'remap_button')}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-button bg-primary px-4 text-(length:--text-input) font-bold text-on-primary disabled:cursor-not-allowed disabled:opacity-60"
            disabled={props.busy}
            onClick={props.onRemap}
          >
            {COMMON_COPY.remap}
          </button>
        )}
        {reupload}
      </div>
    </section>
  )
}
