'use client'

import { useCallback, useEffect, useReducer, useRef } from 'react'
import type { JSX } from 'react'
import { track } from '../lib/analytics'
import type { Courier, Direction, Market } from '../lib/catalog'
import { downloadBytes } from '../lib/download'
import { convertInChunks, resultFileName, writeWorkbook } from '../lib/excel/convert'
import { encryptionKind, unlockWorkbook } from '../lib/excel/decrypt'
import { parseDataFile, readFile } from '../lib/excel/read'
import { isImportDay, isLockedDay, listPairs, loadStore, recordConvert, recordLocked, savePairMapping } from '../lib/mapping-store'
import { requestPersistenceOnce } from '../lib/persist'
import { isOfferDay, recordOffer } from '../lib/preset'
import { ConvertAction } from './convert/ConvertAction'
import { COMMON_COPY, SCREEN_COPY, uxKey } from './convert/copy'
import { completionEvents, shouldTrackOffer } from './convert/events'
import { FilePanel } from './convert/FilePanel'
import { IssuePanel } from './convert/IssuePanel'
import { MappingPanel } from './convert/MappingPanel'
import { MappingsLink } from './convert/MappingsLink'
import { SavedNotice } from './convert/SavedNotice'
import {
  initialState,
  mappingSourceOf,
  newPairNoteOf,
  screenReducer,
  showsMarketCourier,
  showsPairSelect,
  showsPresetOffer,
  showsSavedNotice,
  showsTemplateUpload,
} from './convert/state'
import { StepTabs } from './convert/StepTabs'
import { ExportOffer } from './ExportOffer'
import { PasswordPanel } from './PasswordPanel'
import { PresetOffer } from './PresetOffer'

// UploadButton 의 파일 입력란과 같은 형식만 고르게 한다
const DATA_ACCEPT =
  '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel'

export function ConvertScreen(props: { direction: Direction }): JSX.Element {
  const { direction } = props
  const copy = SCREEN_COPY[direction]
  const [state, dispatch] = useReducer(screenReducer, direction, initialState)
  const viewTracked = useRef(false)
  // 결과 패널은 파일을 올릴 때마다 사라졌다 다시 그려지므로 알림을 보냈는지는 화면이 떠 있는 동안 여기에 둔다
  const offerSent = useRef(false)
  // 견본 매핑 안내 패널은 파일·짝이 바뀔 때마다 다시 마운트되므로 preset_offer 를 보냈는지도 여기에 둔다
  const presetSent = useRef(false)
  // 안내를 본 날은 패널이 보일 때마다 적고 preset_offer 는 이 화면에서 한 번만 보낸다
  const onPresetShown = useCallback((market: Market, courier: Courier) => {
    recordOffer(new Date())
    if (presetSent.current) return
    presetSent.current = true
    track({ name: 'preset_offer', params: { market, courier } })
  }, [])
  const lockedBytes = useRef<ArrayBuffer | null>(null)
  // 암호 패널의 「다른 파일 올리기」 가 여는 원본 파일 입력란
  const otherFile = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // 저장 공간을 못 읽으면 짝 없이(첫 방문 꼴로) 시작한다
    const loaded = loadStore()
    dispatch({ type: 'store_loaded', store: loaded.ok ? listPairs(loaded.store) : [] })
    if (viewTracked.current) return
    viewTracked.current = true
    track({ name: 'upload_view', params: { direction } })
  }, [direction])

  // 결과 패널을 그린 뒤에 돌아서 convert_complete 등 변환 완료 이벤트보다 늦게 기록된다
  useEffect(() => {
    const pairCount = state.result?.pairCount ?? 0
    if (!shouldTrackOffer(offerSent.current, pairCount)) return
    offerSent.current = true
    track({ name: 'mapping_export_offer', params: { place: 'result', pair_count: pairCount } })
  }, [state.result])

  // 암호 표지는 파일을 읽기 전에 본다. 암호 파일이면 고를 때마다 file_locked 를 한 번 보내고 그날 날짜를 적는다
  async function readData(file: File) {
    const bytes = await file.arrayBuffer()
    const kind = encryptionKind(bytes)
    if (kind === null) {
      dispatch({ type: 'data_read', result: parseDataFile(bytes, file.name) })
      return
    }
    // 짝을 고르면 마켓 선택 상자 값이 그 짝의 마켓이 되므로 state.market 하나로 둘 다 맞다
    track({ name: 'file_locked', params: { direction, market: state.market } })
    recordLocked(new Date())
    // 암호 파일 바이트는 「파일 열기」 까지 화면 상태 밖(ref)에만 둔다
    lockedBytes.current = kind === 'agile' ? bytes : null
    dispatch({ type: 'file_locked', fileName: file.name, kind })
  }

  // 암호는 이 함수의 인자로만 지나가고 어디에도 남기지 않는다(ADR-0002 2절)
  async function unlock(password: string) {
    const bytes = lockedBytes.current
    const fileName = state.locked?.fileName
    if (bytes === null || fileName === undefined) return
    dispatch({ type: 'unlock_started' })
    // 「파일을 여는 중」 을 한 번 그린 뒤 푼다
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    const result = await unlockWorkbook(bytes, password)
    if (!result.ok) {
      dispatch({ type: 'unlock_failed', reason: result.reason })
      return
    }
    track({ name: 'file_unlocked', params: { direction, market: state.market } })
    lockedBytes.current = null
    dispatch({ type: 'data_read', result: parseDataFile(result.data, fileName) })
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
      // 저장이 막혀도 변환과 내려받기는 그대로 끝낸다
      const saved = savePairMapping(market, courier, direction, mapping, now)
      // 결과를 기다리지 않고 화면에도 띄우지 않는다(brief 4.1 default 저장 영구화)
      if (saved.ok) void requestPersistenceOnce()
      const events = completionEvents({
        direction,
        market,
        courier,
        rowCount,
        mappingSource,
        repeatWithin7Days: recordConvert(now).isRepeatWithin7Days,
        lockedDay: isLockedDay(now),
        importDay: isImportDay(now),
        offerDay: isOfferDay(now),
        pairAdded: saved.ok && saved.pairAdded,
      })
      for (const event of events) track(event)
      dispatch({ type: 'convert_finished', store: saved.ok ? listPairs(saved.store) : null })
    } catch {
      dispatch({ type: 'convert_failed' })
    }
  }

  const { data, mapping, issue, progress, locked } = state
  // 암호 파일을 여는 동안에도 다른 파일을 고르지 못하게 잠근다
  const busy = progress !== null || locked?.status === 'opening'
  const ready = issue === null && data !== null && mapping !== null
  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex justify-end">
          <MappingsLink copy={copy} />
        </div>
        <StepTabs copy={copy} direction={direction} />
        <p data-ux-key={uxKey(copy, 'privacy_note')} className="text-label text-ink-muted">
          {COMMON_COPY.privacyNote}
        </p>
      </div>
      <FilePanel
        copy={copy}
        pairs={state.store}
        selection={state.selection}
        showsPairSelect={showsPairSelect(state)}
        showsMarketCourier={showsMarketCourier(state)}
        showsTemplateUpload={showsTemplateUpload(state)}
        market={state.market}
        courier={state.courier}
        data={data}
        lockedFileName={locked?.fileName ?? null}
        templateName={state.template?.fileName ?? null}
        busy={busy}
        onPair={(selection) => dispatch({ type: 'pair_selected', selection })}
        onMarket={(market) => dispatch({ type: 'market_changed', market })}
        onCourier={(courier) => dispatch({ type: 'courier_changed', courier })}
        onData={readData}
        onTemplate={readTemplate}
      />
      {locked?.kind === 'agile' && (
        <PasswordPanel direction={direction} status={locked.status} onUnlock={unlock} onReupload={() => otherFile.current?.click()} />
      )}
      <input
        ref={otherFile}
        type="file"
        accept={DATA_ACCEPT}
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          // 같은 파일을 다시 골라도 change 가 나게 비운다
          event.currentTarget.value = ''
          if (file) readData(file)
        }}
      />
      {issue !== null && (
        <IssuePanel
          copy={copy}
          issue={issue}
          busy={busy}
          onReupload={issue.from === 'template' ? readTemplate : readData}
          onRemap={() => dispatch({ type: 'remap_started' })}
        />
      )}
      {ready &&
        (showsSavedNotice(state) ? (
          <SavedNotice copy={copy} mapping={mapping} busy={busy} onEdit={() => dispatch({ type: 'edit_opened' })} />
        ) : (
          <MappingPanel
            copy={copy}
            direction={direction}
            mapping={mapping}
            busy={busy}
            note={newPairNoteOf(state)}
            onChange={(index, source) => dispatch({ type: 'pair_changed', index, source })}
          />
        ))}
      {/* 형제 순서를 고정해 두면 견본을 올려 열 맞추기 패널이 끼어들어도 견본 매핑 패널을 다시 마운트하지 않는다 */}
      {showsPresetOffer(state) && (
        <PresetOffer
          key={`${state.market}:${state.courier}:${state.uploadSeq}`}
          market={state.market}
          courier={state.courier}
          onShown={onPresetShown}
        />
      )}
      {ready && <ConvertAction copy={copy} progress={progress} onConvert={convert} />}
      {ready && state.result !== null && <ExportOffer direction={direction} pairCount={state.result.pairCount} />}
    </div>
  )
}
