'use client'

import Link from 'next/link'
import { useEffect, useReducer, useRef } from 'react'
import type { JSX } from 'react'
import { track } from '../lib/analytics'
import { deletePairMapping, loadStore, updatePairMapping } from '../lib/mapping-store'
import { shouldTrackOffer } from './convert/events'
import { MappingTransfer } from './MappingTransfer'
import { MAPPINGS_COPY, mappingsKey } from './mappings/copy'
import { DeleteConfirm } from './mappings/DeleteConfirm'
import { EditPanel } from './mappings/EditPanel'
import { MappingRow } from './mappings/MappingRow'
import {
  editedPairs,
  editRows,
  initialState,
  listRows,
  reducer,
  sameKey,
  showsTransfer,
  viewOf,
  type MappingListRow,
  type OpenRow,
} from './mappings/state'
import { StorageErrorPanel } from './mappings/StorageErrorPanel'

// 저장한 열 맞춤 목록. 저장본은 이 브라우저에만 있어 첫 그림(정적 HTML 포함)은 빈 자리이고 effect 에서 읽는다
export function MappingsScreen(): JSX.Element {
  const [state, dispatch] = useReducer(reducer, initialState)
  // 내려받기 버튼 알림은 화면이 떠 있는 동안 버튼이 처음 보일 때 한 번만 보낸다
  const offerSent = useRef(false)
  const savedCount = state.view === 'ready' ? state.pairs.length : 0

  useEffect(() => {
    dispatch({ type: 'loaded', result: loadStore() })
  }, [])

  // 처음부터 짝이 있거나, 빈 상태에서 들여와 짝이 0 에서 늘 때 버튼이 처음 보인다
  useEffect(() => {
    if (!shouldTrackOffer(offerSent.current, savedCount)) return
    offerSent.current = true
    track({ name: 'mapping_export_offer', params: { place: 'mappings', pair_count: savedCount } })
  }, [savedCount])

  function panelOf(row: MappingListRow, open: OpenRow): JSX.Element {
    const { pairId, direction } = row.key
    if (open.kind === 'delete') {
      return (
        <DeleteConfirm
          failed={open.failed}
          onKeep={() => dispatch({ type: 'delete_closed' })}
          onConfirm={() => dispatch({ type: 'delete_done', result: deletePairMapping(pairId, direction) })}
        />
      )
    }
    const sources = open.sources
    return (
      <EditPanel
        rows={editRows(row.mapping, direction, sources)}
        failed={open.failed}
        onChange={(index, source) => dispatch({ type: 'edit_changed', index, source })}
        onCancel={() => dispatch({ type: 'edit_closed' })}
        onSave={() => {
          const result = updatePairMapping(pairId, direction, editedPairs(row.mapping, sources))
          dispatch({ type: 'edit_saved', result })
          // 다른 탭에서 먼저 지워졌으면 저장본을 다시 읽어 목록을 새로 그린다
          if (!result.ok && result.reason === 'not_found') dispatch({ type: 'loaded', result: loadStore() })
        }}
      />
    )
  }

  const view = viewOf(state)
  // 빈 상태 안내 → 열 맞춤 파일 패널 → 목록 순서를 고정해, 빈 상태에서 들여와 목록이 생겨도 패널이 다시 그려지지 않고 결과 문구가 남는다
  return (
    <div className="mt-6 flex flex-col gap-4">
      {view === 'loading' && <div aria-busy="true" className="min-h-24" />}
      {view === 'error' && <StorageErrorPanel />}
      {view === 'empty' && (
        <section className="flex flex-col gap-2 rounded-panel border border-hairline bg-surface p-4">
          <h2 data-ux-key={mappingsKey('empty_message')} className="text-section font-bold">
            {MAPPINGS_COPY.emptyMessage}
          </h2>
          <p className="break-keep text-body text-ink-muted">{MAPPINGS_COPY.emptyBody}</p>
          <Link
            href="/"
            data-ux-key={mappingsKey('empty_link')}
            className="inline-flex min-h-11 items-center self-start font-semibold text-primary underline underline-offset-4"
          >
            {MAPPINGS_COPY.emptyLink}
          </Link>
        </section>
      )}
      {showsTransfer(state) && (
        <MappingTransfer pairCount={savedCount} onImported={(store) => dispatch({ type: 'loaded', result: { ok: true, store } })} />
      )}
      {state.view === 'ready' && view === 'list' && (
        <ul
          data-ux-key={mappingsKey('mapping_list')}
          className="flex flex-col divide-y divide-hairline rounded-panel border border-hairline bg-surface"
        >
          {listRows(state.pairs).map((row) => {
            const open = state.open !== null && sameKey(state.open.key, row.key) ? state.open : null
            return (
              <MappingRow
                key={row.rowId}
                row={row}
                panel={open === null ? null : panelOf(row, open)}
                onEdit={() => dispatch({ type: 'edit_opened', key: row.key })}
                onDelete={() => dispatch({ type: 'delete_opened', key: row.key })}
              />
            )
          })}
        </ul>
      )}
    </div>
  )
}
