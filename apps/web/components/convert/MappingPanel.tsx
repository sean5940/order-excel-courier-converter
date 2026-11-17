import { useId, type JSX } from 'react'
import type { Direction } from '../../lib/catalog'
import { EMPTY_SOURCE_LABEL, marketVisibleTargets, type ColumnMapping } from '../../lib/excel/convert'
import { COMMON_COPY, uxKey, uxKeyOf01, type ScreenCopy } from './copy'
import { columnLetter } from './state'

const SELECT =
  'min-h-11 w-full min-w-0 rounded-input border border-control-border bg-surface px-3 text-(length:--text-input) text-ink disabled:cursor-not-allowed disabled:opacity-60'

// 행 하나는 대상 열 테이프 칩과 원본 열 선택 상자 하나다(구현 문서 A2)
export function MappingPanel(props: {
  copy: ScreenCopy
  direction: Direction
  mapping: ColumnMapping
  busy: boolean
  // 「새 짝 만들기」 로 연 패널의 저장 안내(newPairNoteOf)
  note: 'new' | 'same' | null
  onChange: (index: number, source: string | null) => void
}): JSX.Element {
  const { copy, mapping } = props
  const id = useId()
  const visible = props.direction === 'to_market' ? new Set(marketVisibleTargets(mapping.targetHeaders)) : null
  const rows = mapping.pairs
    .map((pair, index) => ({ pair, index }))
    .filter(({ pair }) => visible === null || visible.has(pair.target))

  return (
    <section
      aria-labelledby={`${id}-title`}
      data-ux-key={uxKey(copy, 'mapping_panel')}
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      <h2 id={`${id}-title`} data-ux-key={uxKey(copy, 'mapping_title')} className="text-section font-bold">
        {COMMON_COPY.mappingTitle}
      </h2>
      <p className="text-label text-ink-muted">{copy.mappingGuide}</p>
      <ul className="flex flex-col gap-3">
        {rows.map(({ pair, index }) => (
          <li key={index} className="flex items-center gap-3">
            <label htmlFor={`${id}-${index}`} className="flex min-w-0 basis-2/5">
              <span className="max-w-full break-all rounded-chip bg-tape px-2 py-1 text-label font-semibold text-on-tape">
                {pair.target}
              </span>
            </label>
            <select
              id={`${id}-${index}`}
              aria-label={`${pair.target}에 넣을 열`}
              className={`${SELECT} flex-1`}
              value={pair.source ?? ''}
              disabled={props.busy}
              onChange={(event) => props.onChange(index, event.currentTarget.value === '' ? null : event.currentTarget.value)}
            >
              {mapping.sourceHeaders.map((header, column) => (
                <option key={column} value={header}>
                  {`${columnLetter(column)} ${header}`}
                </option>
              ))}
              <option value="">{EMPTY_SOURCE_LABEL}</option>
            </select>
          </li>
        ))}
      </ul>
      {props.note !== null && (
        <p data-ux-key={uxKeyOf01(copy, 'new_pair_note')} className="text-label text-ink-muted">
          {props.note === 'new' ? COMMON_COPY.newPairNote : COMMON_COPY.samePairNote}
        </p>
      )}
    </section>
  )
}
