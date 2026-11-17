'use client'

import { CircleAlert, CircleCheck, Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent, JSX } from 'react'
import { track } from '../lib/analytics'
import { exportAllMappings, readMappingFile } from '../lib/mapping-file'
import { recordImport, type ImportSummary, type MappingStoreV2 } from '../lib/mapping-store'
import { MAPPINGS_COPY, mappingsKey } from './mappings/copy'
import { decideImport } from './mappings/transfer'

type Outcome = { kind: 'imported'; summary: ImportSummary } | { kind: 'invalid' } | { kind: 'storage_failed' }

const SECONDARY_BUTTON =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-button border border-control-border bg-surface px-4 text-(length:--text-input) font-bold text-primary'

// /mappings 「열 맞춤 파일」 패널. 내려받기 버튼이 처음 보일 때의 mapping_export_offer 는
// 빈 상태에서 들여와 버튼이 생길 때도 한 번만 나가도록 MappingsScreen 이 보낸다
export function MappingTransfer(props: { pairCount: number; onImported: (store: MappingStoreV2) => void }): JSX.Element {
  const input = useRef<HTMLInputElement>(null)
  // 들여오기 결과와 오류는 이 패널 안에만 있고 화면을 떠나면 사라진다
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const hasPairs = props.pairCount > 0

  async function importFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.currentTarget.files?.[0]
    // 같은 파일을 다시 골라도 change 가 나게 비운다
    event.currentTarget.value = ''
    if (!file) return
    setOutcome(null)
    const now = new Date()
    const decision = decideImport(await readMappingFile(file), now)
    for (const item of decision.events) track(item)
    if (decision.kind !== 'imported') {
      setOutcome({ kind: decision.kind })
      return
    }
    recordImport(now)
    props.onImported(decision.store)
    setOutcome({ kind: 'imported', summary: decision.summary })
  }

  return (
    <section
      data-ux-key={mappingsKey('transfer_panel')}
      className="flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4"
    >
      <h2 className="text-section font-bold">{MAPPINGS_COPY.transferTitle}</h2>
      <p className="break-keep text-label text-ink-muted">{hasPairs ? MAPPINGS_COPY.transferNote : MAPPINGS_COPY.transferNoteEmpty}</p>
      <div className="flex flex-col gap-2">
        {hasPairs && (
          <button
            type="button"
            data-ux-key={mappingsKey('export_button')}
            className={SECONDARY_BUTTON}
            onClick={() => exportAllMappings(new Date())}
          >
            <Download aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
            {MAPPINGS_COPY.exportButton}
          </button>
        )}
        <button
          type="button"
          data-ux-key={mappingsKey('import_button')}
          className={SECONDARY_BUTTON}
          onClick={() => input.current?.click()}
        >
          <Upload aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
          {MAPPINGS_COPY.importButton}
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          hidden
          data-ux-key={mappingsKey('import_input')}
          onChange={(event) => void importFile(event)}
        />
      </div>
      {outcome?.kind === 'imported' && (
        <div role="status" data-ux-key={mappingsKey('import_result')} className="flex flex-col gap-1 border-t border-hairline pt-3">
          <div className="flex items-center gap-2">
            <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink" />
            <h3 data-ux-key={mappingsKey('import_result_title')} className="text-body font-bold">
              {MAPPINGS_COPY.importResultTitle(outcome.summary.pairCount)}
            </h3>
          </div>
          <p data-ux-key={mappingsKey('import_result_detail')} className="break-keep text-label text-ink-muted">
            {MAPPINGS_COPY.importResultDetail(outcome.summary.added, outcome.summary.replaced)}
          </p>
        </div>
      )}
      {outcome !== null && outcome.kind !== 'imported' && (
        <div role="alert" data-ux-key={mappingsKey('import_error')} className="flex flex-col gap-1 border-t border-hairline pt-3">
          <div className="flex items-center gap-2">
            <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-error" />
            <h3 data-ux-key={mappingsKey('import_error_title')} className="text-body font-bold text-error">
              {outcome.kind === 'invalid' ? MAPPINGS_COPY.importErrorTitle : MAPPINGS_COPY.errorTitle}
            </h3>
          </div>
          <p data-ux-key={mappingsKey('import_error_detail')} className="break-keep text-label">
            {outcome.kind === 'invalid' ? MAPPINGS_COPY.importErrorDetail : MAPPINGS_COPY.errorBody}
          </p>
        </div>
      )}
    </section>
  )
}
