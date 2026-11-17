import { useEffect, useId, useRef } from 'react'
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
  const nameId = useId()
  const editRef = useRef<HTMLButtonElement>(null)
  const deleteRef = useRef<HTMLButtonElement>(null)
  // 줄을 펼친 버튼. 펼친 내용을 닫아 줄의 버튼이 다시 보이면 그 버튼으로 포커스를 돌려준다
  const openedBy = useRef<'edit' | 'delete' | null>(null)
  const isOpen = props.panel !== null

  useEffect(() => {
    if (isOpen || openedBy.current === null) return
    const target = openedBy.current === 'edit' ? editRef.current : deleteRef.current
    openedBy.current = null
    target?.focus()
  }, [isOpen])

  return (
    <li data-ux-key={mappingsKey('mapping_row')} className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div id={nameId} className="flex min-w-0 flex-col gap-1">
          <p className="break-keep font-bold">{row.pairName}</p>
          <p className="flex flex-wrap gap-x-3 text-label text-ink-muted">
            <span>{row.directionLabel}</span>
            <span className="font-mono tabular-nums">{columnCountLabel(row.columnCount)}</span>
          </p>
        </div>
        {!isOpen && (
          <div className="flex gap-2">
            <button
              ref={editRef}
              type="button"
              aria-describedby={nameId}
              data-ux-key={mappingsKey('edit_button')}
              className={ROW_BUTTON}
              onClick={() => {
                openedBy.current = 'edit'
                props.onEdit()
              }}
            >
              {MAPPINGS_COPY.editButton}
            </button>
            <button
              ref={deleteRef}
              type="button"
              aria-describedby={nameId}
              data-ux-key={mappingsKey('delete_button')}
              className={ROW_BUTTON}
              onClick={() => {
                openedBy.current = 'delete'
                props.onDelete()
              }}
            >
              {MAPPINGS_COPY.deleteButton}
            </button>
          </div>
        )}
      </div>
      {props.panel}
    </li>
  )
}
