import type { MappingSource } from '../../lib/analytics'
import { COURIERS, MARKETS, type Courier, type Direction, type Market } from '../../lib/catalog'
import { marketVisibleTargets, suggestMapping, type ColumnMapping, type MappingPair } from '../../lib/excel/convert'
import type { ReadResult, SheetData, parseTemplateFile } from '../../lib/excel/read'
import { matchSaved, type SavedMapping } from '../../lib/mapping-store'

export type FileSlot = 'data' | 'template'
export type Issue =
  | { kind: 'not_excel' | 'no_rows' | 'encrypted' | 'encrypted_unsupported'; from: FileSlot }
  | { kind: 'missing_columns'; from: 'data'; columns: string[] }
export type TemplateResult = ReturnType<typeof parseTemplateFile>

export type ScreenState = {
  direction: Direction
  saved: SavedMapping | null
  market: Market
  courier: Courier
  data: SheetData | null
  // 이번에 올린 견본. 저장한 열 맞춤을 쓸 때는 비어 있을 수 있다
  template: { fileName: string; headers: string[] } | null
  mapping: ColumnMapping | null
  // 저장본에서 불러온 열 맞춤인가
  fromSaved: boolean
  // 「열 맞춤 고치기」 를 눌러 저장 알림 대신 열 맞추기 패널을 보이는가
  editing: boolean
  issue: Issue | null
  // 변환 중일 때만 있다
  progress: { done: number; total: number } | null
}

export type ScreenAction =
  | { type: 'saved_loaded'; saved: SavedMapping | null }
  | { type: 'market_changed'; market: Market }
  | { type: 'courier_changed'; courier: Courier }
  | { type: 'data_read'; result: ReadResult }
  | { type: 'template_read'; fileName: string; result: TemplateResult }
  | { type: 'pair_changed'; index: number; source: string | null }
  | { type: 'edit_opened' }
  | { type: 'convert_started'; total: number }
  | { type: 'convert_progress'; done: number; total: number }
  | { type: 'convert_finished'; saved: SavedMapping }
  | { type: 'convert_failed' }

// 첫 렌더는 서버 HTML 과 같아야 해서 저장본은 마운트 뒤 saved_loaded 로 받는다
export function initialState(direction: Direction): ScreenState {
  return {
    direction,
    saved: null,
    market: MARKETS[0],
    courier: COURIERS[0],
    data: null,
    template: null,
    mapping: null,
    fromSaved: false,
    editing: false,
    issue: null,
    progress: null,
  }
}

function sameHeaders(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((header, index) => header === b[index])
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

function afterDataRead(state: ScreenState, result: ReadResult): ScreenState {
  if (!result.ok) {
    return { ...state, data: null, mapping: null, fromSaved: false, editing: false, issue: { kind: result.error.kind, from: 'data' } }
  }
  const sheet = result.sheet
  const issue = state.issue?.from === 'data' ? null : state.issue
  const { saved, template } = state
  // 견본을 이번에 안 올렸거나 저장본과 같은 머리글의 견본을 올렸을 때만 저장한 열 맞춤을 쓴다
  if (template === null || (saved !== null && sameHeaders(template.headers, saved.mapping.targetHeaders))) {
    const match = matchSaved(saved, state.market, state.courier, sheet.headers)
    if (match.kind === 'applied') {
      return { ...state, issue, data: sheet, mapping: match.mapping, fromSaved: true, editing: false }
    }
    if (match.kind === 'missing') {
      const missing: Issue = { kind: 'missing_columns', from: 'data', columns: match.columns }
      return { ...state, data: null, mapping: null, fromSaved: false, editing: false, issue: missing }
    }
  }
  const mapping = template === null ? null : suggestFor(state.direction, sheet.headers, template.headers)
  return { ...state, issue, data: sheet, mapping, fromSaved: false, editing: false }
}

function afterTemplateRead(state: ScreenState, fileName: string, result: TemplateResult): ScreenState {
  if (!result.ok) return { ...state, template: null, issue: { kind: result.error.kind, from: 'template' } }
  const template = { fileName, headers: result.headers }
  const issue = state.issue?.from === 'template' ? null : state.issue
  if (state.data === null) return { ...state, template, issue }
  // 저장한 열 맞춤을 쓰는 중에 같은 머리글의 견본을 올리면 그대로 둔다
  if (state.fromSaved && state.mapping !== null && sameHeaders(template.headers, state.mapping.targetHeaders)) {
    return { ...state, template, issue }
  }
  const mapping = suggestFor(state.direction, state.data.headers, template.headers)
  return { ...state, template, issue, mapping, fromSaved: false, editing: false }
}

// 파일 읽기가 끝나는 순서와 상관없이 마지막 상태를 보고 판정하려고 reducer 로 둔다
export function screenReducer(state: ScreenState, action: ScreenAction): ScreenState {
  switch (action.type) {
    case 'saved_loaded':
      return action.saved === null ? state : { ...state, saved: action.saved, market: action.saved.market, courier: action.saved.courier }
    // 저장본과 다른 마켓·택배사를 고르면 저장한 짝을 열 맞추기 패널로 펼친다(구현 문서 D4)
    case 'market_changed':
      return { ...state, market: action.market, fromSaved: false }
    case 'courier_changed':
      return { ...state, courier: action.courier, fromSaved: false }
    case 'data_read':
      return afterDataRead(state, action.result)
    case 'template_read':
      return afterTemplateRead(state, action.fileName, action.result)
    case 'pair_changed': {
      if (state.mapping === null) return state
      const pairs = state.mapping.pairs.map((pair, index) => (index === action.index ? { ...pair, source: action.source } : pair))
      return { ...state, mapping: { ...state.mapping, pairs } }
    }
    case 'edit_opened':
      return { ...state, editing: true }
    case 'convert_started':
      return { ...state, progress: { done: 0, total: action.total } }
    case 'convert_progress':
      return { ...state, progress: { done: action.done, total: action.total } }
    case 'convert_finished':
      return { ...state, saved: action.saved, progress: null }
    case 'convert_failed':
      return { ...state, progress: null }
  }
}

/** 저장본에서 불러온 열 맞춤을 한 짝도 바꾸지 않았을 때만 saved 다(구현 문서 D5) */
export function mappingSourceOf(state: ScreenState): MappingSource {
  const { saved, mapping } = state
  return state.fromSaved && saved !== null && mapping !== null && samePairs(mapping.pairs, saved.mapping.pairs) ? 'saved' : 'new'
}

export function showsSavedNotice(state: ScreenState): boolean {
  return state.fromSaved && !state.editing
}

/** 0 부터 센 열 순서를 엑셀 열 문자(A·B·…·Z·AA)로 바꾼다 */
export function columnLetter(index: number): string {
  let letters = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters
  }
  return letters
}
