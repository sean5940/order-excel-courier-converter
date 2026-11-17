import { CircleAlert } from 'lucide-react'
import type { JSX } from 'react'
import { MAPPINGS_COPY, mappingsKey } from './copy'

// 저장 공간이 막혔을 때 목록 자리와 펼친 줄 안에서 같이 쓰는 오류 패널. 오류 색은 제목과 아이콘에만 쓴다
export function StorageErrorPanel(): JSX.Element {
  return (
    <section
      role="alert"
      data-ux-key={mappingsKey('error_panel')}
      className="flex flex-col gap-2 rounded-panel border border-hairline bg-surface p-4"
    >
      <div className="flex items-center gap-2">
        <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-error" />
        <h2 data-ux-key={mappingsKey('error_title')} className="text-section font-bold text-error">
          {MAPPINGS_COPY.errorTitle}
        </h2>
      </div>
      <p className="break-keep text-body">{MAPPINGS_COPY.errorBody}</p>
    </section>
  )
}
