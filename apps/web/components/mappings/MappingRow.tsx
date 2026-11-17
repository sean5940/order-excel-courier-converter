import type { JSX } from 'react'
import { columnCountLabel, MAPPINGS_COPY, mappingsKey } from './copy'
import type { MappingListRow } from './state'

const ROW_BUTTON =
  'inline-flex min-h-11 shrink-0 items-center justify-center rounded-button border border-control-border bg-surface px-4 text-(length:--text-input) font-bold text-primary'

// 목록 줄 하나(짝·방향 하나). 인수 시험이 이 줄을 짝 이름과 방향 글자로 찾으므로 펼친 확인·패널(panel)도 이 <li> 안에 둔다.
// 펼친 줄은 줄의 버튼을 숨기고 펼친 내용의 버튼으로만 닫는다
export function MappingRow(props: {
  row: MappingListRow
  panel: JSX.Element | null
  onEdit: () => void
  onDelete: () => void
}): JSX.Element {
  const { row } = props
  return (
    <li data-ux-key={mappingsKey('mapping_row')} className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="break-keep font-bold">{row.pairName}</p>
          <p className="flex flex-wrap gap-x-3 text-label text-ink-muted">
            <span>{row.directionLabel}</span>
            <span className="font-mono tabular-nums">{columnCountLabel(row.columnCount)}</span>
          </p>
        </div>
        {props.panel === null && (
          <div className="flex gap-2">
            <button type="button" data-ux-key={mappingsKey('edit_button')} className={ROW_BUTTON} onClick={props.onEdit}>
              {MAPPINGS_COPY.editButton}
            </button>
            <button type="button" data-ux-key={mappingsKey('delete_button')} className={ROW_BUTTON} onClick={props.onDelete}>
              {MAPPINGS_COPY.deleteButton}
            </button>
          </div>
        )}
      </div>
      {props.panel}
    </li>
  )
}
