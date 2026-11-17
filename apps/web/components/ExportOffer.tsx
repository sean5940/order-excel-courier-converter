'use client'

import { CircleCheck, Download } from 'lucide-react'
import type { JSX } from 'react'
import type { Direction } from '../lib/catalog'
import { exportAllMappings } from '../lib/mapping-file'
import { COMMON_COPY, SCREEN_COPY, uxKey } from './convert/copy'
import { showsExportActions } from './convert/state'

// 변환 버튼 아래 결과 패널. 결과 패널 알림 이벤트는 다시 마운트돼도 한 번만 나가도록 ConvertScreen 이 보낸다
export function ExportOffer(props: { direction: Direction; pairCount: number }): JSX.Element {
  const copy = SCREEN_COPY[props.direction]
  return (
    <section
      data-ux-key={uxKey(copy, 'result_panel')}
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      <div className="flex items-center gap-2">
        <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink" />
        <h2 data-ux-key={uxKey(copy, 'result_title')} className="text-section font-bold">
          {COMMON_COPY.resultTitle}
        </h2>
      </div>
      {showsExportActions({ pairCount: props.pairCount }) && (
        <div className="flex flex-col gap-3 border-t border-hairline pt-3">
          <p data-ux-key={uxKey(copy, 'export_note')} className="text-label text-ink-muted">
            {COMMON_COPY.exportNote}
          </p>
          <div className="flex">
            <button
              type="button"
              data-ux-key={uxKey(copy, 'export_button')}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-control-border bg-surface px-4 text-(length:--text-input) font-bold text-primary"
              onClick={() => exportAllMappings(new Date())}
            >
              <Download aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
              {COMMON_COPY.exportButton}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
