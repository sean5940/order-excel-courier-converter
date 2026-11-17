'use client'

import Link from 'next/link'
import { useEffect, useReducer } from 'react'
import type { JSX } from 'react'
import { deletePairMapping, loadStore } from '../lib/mapping-store'
import { MAPPINGS_COPY, mappingsKey } from './mappings/copy'
import { DeleteConfirm } from './mappings/DeleteConfirm'
import { MappingRow } from './mappings/MappingRow'
import { initialState, listRows, reducer, sameKey, viewOf } from './mappings/state'
import { StorageErrorPanel } from './mappings/StorageErrorPanel'

// 저장한 열 맞춤 목록. 저장본은 이 브라우저에만 있어 첫 그림(정적 HTML 포함)은 빈 자리이고 effect 에서 읽는다
export function MappingsScreen(): JSX.Element {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    dispatch({ type: 'loaded', result: loadStore() })
  }, [])

  const view = viewOf(state)
  return (
    <div className="mt-6">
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
                panel={
                  open === null ? null : (
                    <DeleteConfirm
                      failed={open.failed}
                      onKeep={() => dispatch({ type: 'delete_closed' })}
                      onConfirm={() =>
                        dispatch({ type: 'delete_done', result: deletePairMapping(row.key.pairId, row.key.direction) })
                      }
                    />
                  )
                }
                onDelete={() => dispatch({ type: 'delete_opened', key: row.key })}
              />
            )
          })}
        </ul>
      )}
    </div>
  )
}
