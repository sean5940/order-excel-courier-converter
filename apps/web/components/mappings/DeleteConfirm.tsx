import { useId, type JSX } from 'react'
import { MAPPINGS_COPY, mappingsKey } from './copy'
import { StorageErrorPanel } from './StorageErrorPanel'

const BUTTON =
  'inline-flex min-h-11 shrink-0 items-center justify-center rounded-button border bg-surface px-4 text-(length:--text-input) font-bold'

// 대화 상자 대신 줄 안에서 받는 지우기 확인. 되돌릴 수 있는 「그대로 두기」 가 처음 포커스를 받는다
export function DeleteConfirm(props: { failed: boolean; onConfirm: () => void; onKeep: () => void }): JSX.Element {
  const id = useId()
  return (
    <div
      role="group"
      aria-labelledby={id}
      data-ux-key={mappingsKey('delete_confirm')}
      className="flex flex-col gap-3 border-t border-hairline pt-3"
    >
      <p id={id} data-ux-key={mappingsKey('delete_question')} className="font-bold">
        {MAPPINGS_COPY.deleteQuestion}
      </p>
      <p className="break-keep text-label text-ink-muted">{MAPPINGS_COPY.deleteBody}</p>
      {props.failed && <StorageErrorPanel />}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          data-ux-key={mappingsKey('confirm_delete_button')}
          className={`${BUTTON} border-error text-error`}
          onClick={props.onConfirm}
        >
          {MAPPINGS_COPY.confirmDeleteButton}
        </button>
        <button
          type="button"
          autoFocus
          data-ux-key={mappingsKey('keep_button')}
          className={`${BUTTON} border-control-border text-primary`}
          onClick={props.onKeep}
        >
          {MAPPINGS_COPY.keepButton}
        </button>
      </div>
    </div>
  )
}
