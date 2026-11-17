'use client'

import { useEffect, useReducer, useRef } from 'react'
import type { JSX } from 'react'
import { track } from '../lib/analytics'
import type { Direction } from '../lib/catalog'
import { downloadBytes } from '../lib/download'
import { convertInChunks, resultFileName, writeWorkbook } from '../lib/excel/convert'
import { readFile } from '../lib/excel/read'
import { loadMapping, recordConvert, saveMapping, type SavedMapping } from '../lib/mapping-store'
import { ConvertAction } from './convert/ConvertAction'
import { COMMON_COPY, SCREEN_COPY, uxKey } from './convert/copy'
import { FilePanel } from './convert/FilePanel'
import { IssuePanel } from './convert/IssuePanel'
import { MappingPanel } from './convert/MappingPanel'
import { SavedNotice } from './convert/SavedNotice'
import { initialState, mappingSourceOf, screenReducer, showsSavedNotice } from './convert/state'
import { StepTabs } from './convert/StepTabs'

export function ConvertScreen(props: { direction: Direction }): JSX.Element {
  const { direction } = props
  const copy = SCREEN_COPY[direction]
  const [state, dispatch] = useReducer(screenReducer, direction, initialState)
  const viewTracked = useRef(false)

  useEffect(() => {
    dispatch({ type: 'saved_loaded', saved: loadMapping(direction) })
    if (viewTracked.current) return
    viewTracked.current = true
    track({ name: 'upload_view', params: { direction } })
  }, [direction])

  async function readData(file: File) {
    dispatch({ type: 'data_read', result: await readFile(file, 'data') })
  }

  async function readTemplate(file: File) {
    dispatch({ type: 'template_read', fileName: file.name, result: await readFile(file, 'template') })
  }

  async function convert() {
    const { data, mapping, market, courier } = state
    if (data === null || mapping === null) return
    const mappingSource = mappingSourceOf(state)
    const rowCount = data.rows.length
    dispatch({ type: 'convert_started', total: rowCount })
    try {
      // 진행 표시를 한 번 그린 뒤 변환한다
      await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
      const aoa = await convertInChunks(data, mapping, (done, total) => dispatch({ type: 'convert_progress', done, total }))
      const now = new Date()
      downloadBytes(writeWorkbook(aoa), resultFileName(direction, now))
      track({ name: 'convert_complete', params: { direction, market, courier, row_count: rowCount, mapping_source: mappingSource } })
      const saved: SavedMapping = { version: 1, direction, market, courier, mapping, savedAt: now.toISOString() }
      saveMapping(saved)
      if (recordConvert(now).isRepeatWithin7Days && mappingSource === 'saved') {
        track({ name: 'repeat_convert', params: { direction, market, courier, row_count: rowCount } })
      }
      dispatch({ type: 'convert_finished', saved })
    } catch {
      dispatch({ type: 'convert_failed' })
    }
  }

  const { data, mapping, issue, progress } = state
  const busy = progress !== null
  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <StepTabs copy={copy} direction={direction} />
        <p data-ux-key={uxKey(copy, 'privacy_note')} className="text-label text-ink-muted">
          {COMMON_COPY.privacyNote}
        </p>
      </div>
      <FilePanel
        copy={copy}
        market={state.market}
        courier={state.courier}
        data={data}
        templateName={state.template?.fileName ?? null}
        busy={busy}
        onMarket={(market) => dispatch({ type: 'market_changed', market })}
        onCourier={(courier) => dispatch({ type: 'courier_changed', courier })}
        onData={readData}
        onTemplate={readTemplate}
      />
      {issue !== null && (
        <IssuePanel
          copy={copy}
          issue={issue}
          busy={busy}
          onReupload={issue.from === 'template' ? readTemplate : readData}
        />
      )}
      {issue === null && data !== null && mapping !== null && (
        <>
          {showsSavedNotice(state) ? (
            <SavedNotice copy={copy} mapping={mapping} busy={busy} onEdit={() => dispatch({ type: 'edit_opened' })} />
          ) : (
            <MappingPanel
              copy={copy}
              direction={direction}
              mapping={mapping}
              busy={busy}
              onChange={(index, source) => dispatch({ type: 'pair_changed', index, source })}
            />
          )}
          <ConvertAction copy={copy} progress={progress} onConvert={convert} />
        </>
      )}
    </div>
  )
}
