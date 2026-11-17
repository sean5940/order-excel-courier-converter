import type { JSX } from 'react'
import { COMMON_COPY, uxKey, type ScreenCopy } from './copy'

export function ConvertAction(props: {
  copy: ScreenCopy
  progress: { done: number; total: number } | null
  onConvert: () => void
}): JSX.Element {
  const { copy, progress } = props
  const percent = progress === null || progress.total === 0 ? 0 : Math.round((progress.done / progress.total) * 100)
  return (
    <section className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4">
      {progress === null ? (
        <p className="text-label text-ink-muted">{COMMON_COPY.convertGuide}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3 text-label">
            <p role="status" data-ux-key={uxKey(copy, 'progress')} className="font-semibold">
              {COMMON_COPY.progress}
            </p>
            <span className="font-mono tabular-nums text-ink-muted">{`${progress.done}/${progress.total}행`}</span>
          </div>
          <div aria-hidden="true" className="h-3 overflow-hidden rounded-chip border border-control-border bg-canvas">
            <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}
      <button
        type="button"
        data-ux-key={uxKey(copy, 'convert_button')}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-button bg-primary px-4 text-body font-bold text-on-primary disabled:cursor-not-allowed disabled:opacity-60"
        disabled={progress !== null}
        onClick={props.onConvert}
      >
        {copy.convertButton}
      </button>
    </section>
  )
}
