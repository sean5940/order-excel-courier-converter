import type { JSX } from 'react'
import { columnCountLabel, mappingsKey } from './copy'
import type { MappingListRow } from './state'

// 목록 줄 하나(짝·방향 하나). 인수 시험이 이 줄을 짝 이름과 방향 글자로 찾는다
export function MappingRow(props: { row: MappingListRow }): JSX.Element {
  const { row } = props
  return (
    <li data-ux-key={mappingsKey('mapping_row')} className="flex flex-col gap-3 p-4">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="break-keep font-bold">{row.pairName}</p>
        <p className="flex flex-wrap gap-x-3 text-label text-ink-muted">
          <span>{row.directionLabel}</span>
          <span className="font-mono tabular-nums">{columnCountLabel(row.columnCount)}</span>
        </p>
      </div>
    </li>
  )
}
