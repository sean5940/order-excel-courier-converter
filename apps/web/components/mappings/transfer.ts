// 열 맞춤 파일 들여오기 판정. node 에서 시험하려고 React·window 를 import 하지 않는다
import type { AnalyticsEvent } from '../../lib/analytics'
import type { ParseMappingFileResult } from '../../lib/mapping-file'
import { importPairs, type ImportSummary, type MappingStoreV2 } from '../../lib/mapping-store'

export type ImportDecision =
  | { kind: 'invalid'; events: AnalyticsEvent[] }
  | { kind: 'storage_failed'; events: AnalyticsEvent[] }
  | { kind: 'imported'; store: MappingStoreV2; summary: ImportSummary; events: AnalyticsEvent[] }

/**
 * 읽은 파일을 저장본에 합치고 보낼 이벤트를 보내는 순서대로 돌려준다.
 * 이벤트 보내기·들여온 날 기록·목록 갱신은 MappingTransfer 가 이 순서로 한다.
 * 꼴은 맞는데 저장에 실패하면 이벤트를 보내지 않는다
 */
export function decideImport(parsed: ParseMappingFileResult, now: Date, storage?: Storage): ImportDecision {
  if (!parsed.ok) {
    return { kind: 'invalid', events: [{ name: 'mapping_import', params: { result: 'invalid', pair_count: 0 } }] }
  }
  const imported = importPairs(parsed.file, now, storage)
  if (!imported.ok) return { kind: 'storage_failed', events: [] }
  const pairCount = imported.summary.pairCount
  return {
    kind: 'imported',
    store: imported.store,
    summary: imported.summary,
    events: [
      { name: 'mapping_import', params: { result: 'ok', pair_count: pairCount } },
      { name: 'mapping_import_ok', params: { pair_count: pairCount } },
    ],
  }
}
