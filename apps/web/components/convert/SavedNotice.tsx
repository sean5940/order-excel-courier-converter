import { Fragment, type JSX } from 'react'
import type { ColumnMapping } from '../../lib/excel/convert'
import { COMMON_COPY, savedOrLockedKey, type ScreenCopy } from './copy'
import { columnLetter } from './state'

// 저장한 열 맞춤을 불러왔을 때 열 맞추기 패널 대신 보이는 알림과 맞춰 둔 열 요약
export function SavedNotice(props: { copy: ScreenCopy; mapping: ColumnMapping; busy: boolean; onEdit: () => void }): JSX.Element {
  const { copy, mapping } = props
  const filled = mapping.pairs.filter((pair) => pair.source !== null)
  return (
    <section
      data-ux-key={savedOrLockedKey(copy, 'saved_notice')}
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      <p className="text-section font-bold">{COMMON_COPY.savedNotice}</p>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-label">
        {filled.map((pair, index) => (
          <Fragment key={index}>
            <dt className="min-w-0 break-all font-semibold">{pair.target}</dt>
            <dd className="min-w-0 break-all text-ink-muted">
              <span className="font-mono tabular-nums">{columnLetter(mapping.sourceHeaders.indexOf(pair.source ?? ''))}</span>{' '}
              {pair.source}
            </dd>
          </Fragment>
        ))}
      </dl>
      <div className="flex">
        <button
          type="button"
          data-ux-key={savedOrLockedKey(copy, 'edit_mapping')}
          className="inline-flex min-h-11 items-center justify-center rounded-button border border-control-border bg-surface px-4 text-(length:--text-input) font-bold text-primary disabled:cursor-not-allowed disabled:opacity-60"
          disabled={props.busy}
          onClick={props.onEdit}
        >
          {COMMON_COPY.editMapping}
        </button>
      </div>
    </section>
  )
}
