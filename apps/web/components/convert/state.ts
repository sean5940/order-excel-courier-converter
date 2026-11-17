import type { MappingSource } from '../../lib/analytics'
import type { EncryptionKind } from '../../lib/excel/decrypt'
import { COURIERS, MARKETS, type Courier, type Direction, type Market } from '../../lib/catalog'
import { marketVisibleTargets, suggestMapping, type ColumnMapping, type MappingPair } from '../../lib/excel/convert'
import type { ReadResult, SheetData, parseTemplateFile } from '../../lib/excel/read'
import { matchStored, pairId, type SavedPair, type StoredMapping } from '../../lib/mapping-store'
import { isValidEmail, type PreregisterResult } from '../../lib/preregister'
import { needsPresetOffer } from '../../lib/preset'

export type FileSlot = 'data' | 'template'
export type Issue =
  | { kind: 'not_excel' | 'no_rows' | 'encrypted' | 'encrypted_unsupported'; from: FileSlot }
  | { kind: 'missing_columns'; from: 'data'; columns: string[] }
export type TemplateResult = ReturnType<typeof parseTemplateFile>

// 「저장한 짝」 선택 상자에서 고른 값. 맨 끝 「새 짝 만들기」 가 new 다
export type PairSelection = { kind: 'pair'; id: string } | { kind: 'new' }

// 암호 패널 상태. opening 은 「파일 열기」 뒤 푸는 중, wrong 은 틀린 암호를 넣은 뒤다. 암호 자체는 상태에 두지 않는다
export type LockedFile = { fileName: string; kind: EncryptionKind; status: 'idle' | 'opening' | 'wrong' }

export type ScreenState = {
  direction: Direction
  // 매핑이 하나 이상 있는 저장한 짝(마지막으로 쓴 순서)
  store: SavedPair[]
  selection: PairSelection
  market: Market
  courier: Courier
  data: SheetData | null
  // 이번에 올린 견본. 짝의 저장한 열 맞춤을 쓸 때는 비어 있다
  template: { fileName: string; headers: string[] } | null
  mapping: ColumnMapping | null
  // 저장본에서 불러온 열 맞춤인가
  fromSaved: boolean
  // 「열 맞춤 고치기」 를 눌러 저장 알림 대신 열 맞추기 패널을 보이는가
  editing: boolean
  issue: Issue | null
  // 암호가 걸린 원본 파일을 골랐을 때만 있다. 파일 이름은 파일 칸에 남긴다
  locked: LockedFile | null
  // 변환 중일 때만 있다
  progress: { done: number; total: number } | null
  // 변환을 마친 뒤 결과 패널. pairCount 는 저장된 짝 수이고 저장이 막혔으면 0 이다
  result: { pairCount: number } | null
  // 주문 엑셀을 읽어 열 때마다 1 늘린다. 견본 매핑 안내 패널을 처음 꼴로 되돌리는 key 에 쓴다
  uploadSeq: number
  // 주문 엑셀이나 짝이 바뀔 때 마지막으로 판정한 견본 매핑 안내 여부. 변환 뒤 짝이 저장돼도 그대로 둔다
  presetOffer: boolean
}

// 견본 매핑 안내 패널 안의 상태. 컴포넌트 안에만 둔다(ADR-0004 2절)
export type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'

export type ScreenAction =
  | { type: 'store_loaded'; store: SavedPair[] }
  | { type: 'pair_selected'; selection: PairSelection }
  | { type: 'market_changed'; market: Market }
  | { type: 'courier_changed'; courier: Courier }
  | { type: 'data_read'; result: ReadResult }
  // 고른 원본 파일에 암호가 걸려 있다(파일을 읽기 전에 판별한다)
  | { type: 'file_locked'; fileName: string; kind: EncryptionKind }
  | { type: 'unlock_started' }
  // 맞는 암호로 풀리면 풀린 파일을 data_read 로 넘긴다
  | { type: 'unlock_failed'; reason: 'wrong_password' | 'unsupported' }
  | { type: 'template_read'; fileName: string; result: TemplateResult }
  | { type: 'pair_changed'; index: number; source: string | null }
  | { type: 'edit_opened' }
  // 빠진 열 오류에서 「열 맞춤 새로 정하기」 를 눌렀다
  | { type: 'remap_started' }
  | { type: 'convert_started'; total: number }
  | { type: 'convert_progress'; done: number; total: number }
  // 저장이 막혔으면 store 가 null 이다
  | { type: 'convert_finished'; store: SavedPair[] | null }
  | { type: 'convert_failed' }

// 첫 렌더는 서버 HTML 과 같아야 해서 저장본은 마운트 뒤 store_loaded 로 받는다
export function initialState(direction: Direction): ScreenState {
  return {
    direction,
    store: [],
    selection: { kind: 'new' },
    market: MARKETS[0],
    courier: COURIERS[0],
    data: null,
    template: null,
    mapping: null,
    fromSaved: false,
    editing: false,
    issue: null,
    locked: null,
    progress: null,
    result: null,
    uploadSeq: 0,
    presetOffer: false,
  }
}

function samePairs(a: MappingPair[], b: MappingPair[]): boolean {
  return a.length === b.length && a.every((pair, index) => pair.target === b[index].target && pair.source === b[index].source)
}

/** 02 는 주문번호·송장 열만 추천하고 나머지 견본 열은 비워 둔다(구현 문서 D2) */
export function suggestFor(direction: Direction, sourceHeaders: string[], targetHeaders: string[]): ColumnMapping {
  if (direction === 'to_courier') return suggestMapping(sourceHeaders, targetHeaders)
  const visible = suggestMapping(sourceHeaders, marketVisibleTargets(targetHeaders)).pairs
  const pairs = targetHeaders.map((target) => visible.find((pair) => pair.target === target) ?? { target, source: null })
  return { sourceHeaders, targetHeaders, pairs }
}

/** 고른 짝에 이 방향 저장 매핑이 있으면 그것, 새 짝이거나 없으면 null */
function storedFor(state: ScreenState): StoredMapping | null {
  const { selection } = state
  if (selection.kind === 'new') return null
  return state.store.find((pair) => pair.id === selection.id)?.mappings[state.direction] ?? null
}

// 짝·견본·파일이 바뀔 때마다 열 맞춤을 다시 정한다(구현 문서 A9)
function derive(state: ScreenState): ScreenState {
  // 빠진 열 오류는 짝·파일에 따라 아래에서 다시 판정하므로 앞선 판정을 비운다
  const issue = state.issue?.kind === 'missing_columns' ? null : state.issue
  const base = { ...state, editing: false, issue }
  const stored = storedFor(state)
  if (stored === null) {
    const mapping = state.data !== null && state.template !== null ? suggestFor(state.direction, state.data.headers, state.template.headers) : null
    return { ...base, mapping, fromSaved: false }
  }
  if (state.data === null) return { ...base, mapping: null, fromSaved: false }
  const match = matchStored(stored, state.data.headers)
  // 「열 맞춤 새로 정하기」 가 이 파일 머리글을 다시 쓰므로 파일은 비우지 않는다
  if (match.kind === 'missing') {
    return { ...base, mapping: null, fromSaved: false, issue: { kind: 'missing_columns', from: 'data', columns: match.columns } }
  }
  return { ...base, mapping: match.kind === 'applied' ? match.mapping : null, fromSaved: match.kind === 'applied' }
}

function selectPair(state: ScreenState, selection: PairSelection): ScreenState {
  const pair = selection.kind === 'pair' ? state.store.find((item) => item.id === selection.id) : undefined
  return pair === undefined ? { ...state, selection } : { ...state, selection, market: pair.market, courier: pair.courier }
}

function afterDataRead(state: ScreenState, result: ReadResult): ScreenState {
  if (!result.ok) {
    return { ...state, data: null, mapping: null, fromSaved: false, editing: false, locked: null, issue: { kind: result.error.kind, from: 'data' } }
  }
  const issue = state.issue?.from === 'data' ? null : state.issue
  return derive({ ...state, data: result.sheet, issue, locked: null })
}

// 열 맞추기·변환은 파일이 열릴 때까지 숨긴다. Agile 은 암호 패널을, 풀 수 없는 방식은 바로 안내 패널을 보인다
function afterFileLocked(state: ScreenState, fileName: string, kind: EncryptionKind): ScreenState {
  const templateIssue = state.issue?.from === 'template' ? state.issue : null
  const issue: Issue | null = kind === 'unsupported' ? { kind: 'encrypted_unsupported', from: 'data' } : templateIssue
  const locked: LockedFile = { fileName, kind, status: 'idle' }
  return { ...state, data: null, mapping: null, fromSaved: false, editing: false, issue, locked }
}

function afterUnlockFailed(state: ScreenState, reason: 'wrong_password' | 'unsupported'): ScreenState {
  if (state.locked === null) return state
  if (reason === 'wrong_password') return { ...state, locked: { ...state.locked, status: 'wrong' } }
  // 암호를 넣은 뒤에야 풀 수 없는 방식임을 알았다
  return { ...state, issue: { kind: 'encrypted_unsupported', from: 'data' }, locked: { ...state.locked, kind: 'unsupported', status: 'idle' } }
}

function afterTemplateRead(state: ScreenState, fileName: string, result: TemplateResult): ScreenState {
  if (!result.ok) return { ...state, template: null, issue: { kind: result.error.kind, from: 'template' } }
  const issue = state.issue?.from === 'template' ? null : state.issue
  return derive({ ...state, template: { fileName, headers: result.headers }, issue })
}

// 다른 파일을 올리거나 짝을 바꾸거나 다시 변환을 시작하면 결과 패널을 닫는다(brief 4.1 default)
const CLEARS_RESULT: ReadonlySet<ScreenAction['type']> = new Set<ScreenAction['type']>([
  'pair_selected',
  'market_changed',
  'courier_changed',
  'data_read',
  'file_locked',
  'template_read',
  'remap_started',
  'convert_started',
  'convert_failed',
])

// 주문 엑셀이나 짝이 바뀔 때만 견본 매핑 안내를 다시 판정한다.
// 변환을 마쳐 짝이 저장돼도 둘 다 그대로라 안내가 남는다(구현 문서 판정 요약 1)
function judgePresetOffer(prev: ScreenState, next: ScreenState): ScreenState {
  if (next.direction !== 'to_courier') return next
  // 파일을 읽을 때마다 새 객체라 같은 파일을 다시 골라도 바뀐 것으로 본다
  const fileChanged = next.data !== prev.data
  const pairChanged = next.market !== prev.market || next.courier !== prev.courier
  if (!fileChanged && !pairChanged) return next
  return {
    ...next,
    uploadSeq: fileChanged && next.data !== null ? next.uploadSeq + 1 : next.uploadSeq,
    presetOffer: next.data !== null && needsPresetOffer({ version: 2, pairs: next.store }, next.market, next.courier),
  }
}

// 파일 읽기가 끝나는 순서와 상관없이 마지막 상태를 보고 판정하려고 reducer 로 둔다
export function screenReducer(state: ScreenState, action: ScreenAction): ScreenState {
  const next = judgePresetOffer(state, reduce(state, action))
  return CLEARS_RESULT.has(action.type) ? { ...next, result: null } : next
}

function reduce(state: ScreenState, action: ScreenAction): ScreenState {
  switch (action.type) {
    // 마지막으로 쓴 짝(목록 맨 앞)을 처음부터 고른다
    case 'store_loaded':
      return action.store.length === 0 ? state : derive(selectPair({ ...state, store: action.store }, { kind: 'pair', id: action.store[0].id }))
    // 짝을 바꾸면 그 짝의 견본 머리글을 쓰므로 이번에 올린 견본을 비운다
    case 'pair_selected': {
      const issue = state.issue?.from === 'template' ? null : state.issue
      return derive(selectPair({ ...state, template: null, issue }, action.selection))
    }
    case 'market_changed':
      return { ...state, market: action.market }
    case 'courier_changed':
      return { ...state, courier: action.courier }
    case 'data_read':
      return afterDataRead(state, action.result)
    case 'file_locked':
      return afterFileLocked(state, action.fileName, action.kind)
    case 'unlock_started':
      return state.locked === null ? state : { ...state, locked: { ...state.locked, status: 'opening' } }
    case 'unlock_failed':
      return afterUnlockFailed(state, action.reason)
    case 'template_read':
      return afterTemplateRead(state, action.fileName, action.result)
    case 'pair_changed': {
      if (state.mapping === null) return state
      const pairs = state.mapping.pairs.map((pair, index) => (index === action.index ? { ...pair, source: action.source } : pair))
      return { ...state, mapping: { ...state.mapping, pairs } }
    }
    case 'edit_opened':
      return { ...state, editing: true }
    // 짝 선택은 그대로 두고 그 짝에 저장한 견본 머리글과 올린 파일 머리글로 열 맞춤을 새로 추천한다(ADR-0002 2절)
    case 'remap_started': {
      const stored = storedFor(state)
      if (stored === null || state.data === null) return state
      const mapping = suggestFor(state.direction, state.data.headers, stored.mapping.targetHeaders)
      return { ...state, mapping, fromSaved: false, editing: false, issue: null }
    }
    case 'convert_started':
      return { ...state, progress: { done: 0, total: action.total } }
    case 'convert_progress':
      return { ...state, progress: { done: action.done, total: action.total } }
    // 방금 저장한 짝을 고른 상태로 바꿔 저장 알림 꼴로 다시 판정한다(구현 문서 판정 요약 5)
    case 'convert_finished':
      if (action.store === null) return { ...state, progress: null, result: { pairCount: 0 } }
      return {
        ...derive(selectPair({ ...state, store: action.store, progress: null }, { kind: 'pair', id: pairId(state.market, state.courier) })),
        result: { pairCount: action.store.length },
      }
    case 'convert_failed':
      return { ...state, progress: null }
  }
}

/** 짝의 저장 매핑에서 불러온 열 맞춤을 한 짝도 바꾸지 않았을 때만 saved 다(구현 문서 D5) */
export function mappingSourceOf(state: ScreenState): MappingSource {
  const stored = storedFor(state)
  const { mapping } = state
  return state.fromSaved && stored !== null && mapping !== null && samePairs(mapping.pairs, stored.mapping.pairs) ? 'saved' : 'new'
}

export function showsPairSelect(state: ScreenState): boolean {
  return state.store.length > 0
}

export function showsMarketCourier(state: ScreenState): boolean {
  return state.selection.kind === 'new'
}

/** 고른 짝에 이 방향 저장 매핑이 있으면 짝이 견본 머리글을 정하므로 견본 칸을 숨긴다 */
export function showsTemplateUpload(state: ScreenState): boolean {
  return storedFor(state) === null
}

/** 알림 받기·다시 보내기를 누른 뒤 상태. 보내는 중에 다시 누르면 null 이라 요청이 하나만 나간다 */
export function presetStatusAfterSubmit(status: PresetOfferStatus, email: string): 'invalid' | 'sending' | null {
  if (status !== 'form' && status !== 'invalid' && status !== 'failed') return null
  return isValidEmail(email) ? 'sending' : 'invalid'
}

/** 사전 등록 결과에 따른 상태. 서버가 실패를 돌려준 경우도 연결 끊김과 같이 보내기 실패로 보인다 */
export function presetStatusAfterResult(result: PreregisterResult): 'done' | 'failed' | 'invalid' {
  if (result.ok) return 'done'
  return result.reason === 'network' ? 'failed' : 'invalid'
}

/** 견본 매핑 안내 패널은 판정이 참이고 주문 엑셀이 열려 있으며 오류·암호 패널이 없을 때만 보인다 */
export function showsPresetOffer(state: ScreenState): boolean {
  return state.direction === 'to_courier' && state.presetOffer && state.data !== null && state.issue === null && state.locked === null
}

export function showsSavedNotice(state: ScreenState): boolean {
  return state.fromSaved && !state.editing
}

/** 결과 패널의 안내와 「열 맞춤 파일 내려받기」 는 저장된 짝이 있을 때만 보인다. 저장이 막혔으면 제목만 남는다 */
export function showsExportActions(result: ScreenState['result']): boolean {
  return result !== null && result.pairCount > 0
}

/**
 * 짝을 이미 저장한 브라우저에서 「새 짝 만들기」 로 열 맞추기 패널을 열었을 때 패널 안 안내.
 * 고른 마켓·택배사가 저장한 짝이면 same(그 짝을 바꾼다), 아니면 new(짝이 하나 더 저장된다). 첫 방문은 안내가 없다
 */
export function newPairNoteOf(state: ScreenState): 'new' | 'same' | null {
  if (state.store.length === 0 || state.selection.kind !== 'new') return null
  if (state.issue !== null || state.data === null || state.mapping === null) return null
  const id = pairId(state.market, state.courier)
  return state.store.some((pair) => pair.id === id) ? 'same' : 'new'
}

/** 0 부터 센 열 순서를 엑셀 열 문자(A·B·…·Z·AA)로 바꾼다 */
export function columnLetter(index: number): string {
  let letters = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters
  }
  return letters
}
