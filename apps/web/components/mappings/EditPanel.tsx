import { useId, type JSX } from 'react'
import { MAPPINGS_COPY, mappingsKey } from './copy'
import type { EditRow } from './state'
import { StorageErrorPanel } from './StorageErrorPanel'

const SELECT =
  'min-h-11 w-full min-w-0 flex-1 rounded-input border border-control-border bg-surface px-3 text-(length:--text-input) text-ink'
const BUTTON = 'inline-flex min-h-11 shrink-0 items-center justify-center rounded-button px-4 text-(length:--text-input) font-bold'

// 펼친 줄의 고치기 패널. 행은 변환 화면 열 맞추기와 같은 대상 열 테이프 칩 + 원본 열 선택 상자다.
// 인수 시험이 선택 상자 하나만 품은 <li> 안의 칩 글자로 행을 찾으므로 칩 글자는 대상 열 이름 하나로 둔다
export function EditPanel(props: {
  rows: EditRow[]
  failed: boolean
  onChange: (index: number, source: string | null) => void
  onSave: () => void
  onCancel: () => void
}): JSX.Element {
  const id = useId()
  return (
    <div data-ux-key={mappingsKey('edit_panel')} className="flex flex-col gap-3 border-t border-hairline pt-3">
      <ul className="flex flex-col gap-3">
        {props.rows.map((row, position) => (
          <li key={row.index} className="flex items-center gap-3">
            <label htmlFor={`${id}-${row.index}`} className="flex min-w-0 basis-2/5">
              <span className="max-w-full break-all rounded-chip bg-tape px-2 py-1 text-label font-semibold text-on-tape">
                {row.target}
              </span>
            </label>
            <select
              id={`${id}-${row.index}`}
              autoFocus={position === 0}
              className={SELECT}
              value={row.source ?? ''}
              onChange={(event) => props.onChange(row.index, event.currentTarget.value === '' ? null : event.currentTarget.value)}
            >
              {row.options.map((option) => (
                <option key={option.label} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
      <p className="break-keep text-label text-ink-muted">{MAPPINGS_COPY.editGuide}</p>
      {props.failed && <StorageErrorPanel />}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          data-ux-key={mappingsKey('save_button')}
          className={`${BUTTON} bg-primary text-on-primary`}
          onClick={props.onSave}
        >
          {MAPPINGS_COPY.saveButton}
        </button>
        <button
          type="button"
          data-ux-key={mappingsKey('cancel_button')}
          className={`${BUTTON} border border-control-border bg-surface text-primary`}
          onClick={props.onCancel}
        >
          {MAPPINGS_COPY.cancelButton}
        </button>
      </div>
    </div>
  )
}
