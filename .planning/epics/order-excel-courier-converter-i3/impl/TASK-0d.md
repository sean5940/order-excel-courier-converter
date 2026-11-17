<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i3
task-id: TASK-0d
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 세 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key·허용 키 옮기기

## 판정 요약

- 만드는 것: 인수 시험 열셋(TC-001~013)을 `i3-export`·`i3-import`·`i3-privacy`·`i3-persist`·`i3-og` 다섯 파일에 TC 마다 하나씩 쓰고, 그 시험이 쓰는 support 도우미(Key 접두·내려받기 가르기·v2 저장본 심기·열 맞춤 파일 바이트·영구화 세기·HTML 메타·PNG IHDR)를 더한다. 이전 증분 시험은 다시 올린 요소 13개의 Key 36줄을 `ux.order_excel_courier_converter_i3.*` 로 옮기고 허용 키 여섯을 아홉으로 바꾼다. 앱 코드는 건드리지 않는다. batch 11개.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정은 없다. 아래 두 가정만 확인한다.
  - 기본값 1: batch 를 task 2절 예시 묶음(3개)보다 잘게(11개) 나눴다. 5파일·200줄 상한 때문이다. 병렬 묶음은 그대로 셋이다(도우미·옮기기 B1~B4, export·import B5~B8, privacy·persist·og B9~B11).
  - 기본값 2: 새 시험은 변환 흐름에서 flows.ts 의 `convertOrderNew` 를 그대로 쓰고 그 안의 변환 버튼은 B3 에서 i3 Key 로 옮긴다. 그래서 변환을 지나는 일곱 개 시험(001·003·006·007·010·011·012)은 TC 고유 관측까지 가지 못하고 변환 버튼(i3)이 안 보인다는 단언에서 처음 실패한다. V1 의 기준(`expect` 단언 실패)은 충족하고, TC 고유 단언의 red 는 TASK-1 이 Key 를 올린 뒤에 드러난다.
- 남은 위험: TC-i2-001 은 암호 패널의 「파일을 여는 중」 글자를 `01.progress` 로 읽는다. task 2절이 `progress` 를 옮길 요소로 적었고 brief 4.1 이 `01.progress` 를 i3 레지스트리에 하나만 올렸으므로 같은 요소로 보고 i3 로 옮겼다. TASK-1 이 암호 패널의 진행 표시만 i2 Key 로 남기면 TC-i2-001 이 red 로 남는다(5절 리스크 2). TC-009 의 화소 대조는 같은 기계·같은 chromium 판을 전제로 한다. 「0건」 창(15초)이 시험마다 최대 세 번 겹쳐 TC-011 이 180초에 가깝다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-001 5단계 원문은 내려받은 스마트스토어·CJ대한통운 열 맞춤의 품목명을 `source: null` 로 기대한다. 2단계 동작은 네 짝만 고른다. 사전 리뷰가 01 화면의 처음 열 맞춤이 의미가 비슷한 열을 스스로 짝짓는다(상품명→품목명)고 짚었다. 그렇다면 TASK-1 이 맞게 구현해도 이 단언이 red 로 남는다. QA 역할은 구현 코드를 오라클로 쓰지 않으므로 시험은 원문대로 두었다(`i3-export.test.ts` 의 `toEqual(SMARTSTORE_CJ_COURIER_MAPPING)`) | 테스트 계획 작성자(S3 TC 원문) | 원문을 「품목명 ← 상품명(자동 제안)」 으로 고치거나 2단계에 「품목명은 비워 둔다」 동작을 더한다. 고친 원문대로 시험 수정 task 가 기대값이나 동작을 바꾼다 |

## 1. 가정·전제

- A1: 쓰기 범위는 `apps/web/test/acceptance/**` 와 이 문서뿐이다. 앱 코드·package.json·설정·`apps/web/scripts/`·`apps/web/public/` 는 건드리지 않는다(V5). TASK-0a 스텁(`serializeMappingFile`·`MappingFileV1`·`MappingStoreV2`)은 import 해 타입 검사만 받는다.
- A2: 요소는 `[data-ux-key]` 로만 찾는다. 이번 레지스트리(brief 4.1~4.3)에 있는 Key 만 쓰고 지어내지 않는다. 03 「열 맞춤 파일」 패널 제목은 Key 가 없어 `03.transfer_panel` 글자에 든 것으로 본다(TC-002).
- A3: red-first. 새 시험은 기존 ui.ts 도우미(`expectVisible`·`clickKey`·`expectText`·`expectEvent` 등, 기다린 뒤 평범한 `expect`)로 단언해 첫 실패가 `AssertionError` 가 된다. 시간 초과·import 오류·ENOENT·Playwright 예외로 끝나는 길은 없게 쓴다. `waitForEvent` 는 쓰지 않고 `trackDownloads` 목록에 쌓인 개수를 센다. 시험마다 `180_000`.
- A4: 공통 머리는 `setupAcceptanceEnv()` 만 쓴다(정적 서버·브라우저·컨텍스트 닫기). 화면 문구·다른 task 몫 값을 견주지 않는다. `i3-og.test.ts` 는 열 맞춤 파일 함수(`mapping-fixtures.ts`)를, 나머지 네 파일은 OG 값을 import 하지 않는다. `html.ts` 도 `lib/og` 를 import 하지 않고 값(`/og-image.png`·1200·630)을 시험 글자로 둔다.
- A5: 셀 값은 시험마다 다른 표지 문자열(`TC006` 등), 엑셀·열 맞춤 파일은 모두 시험 안에서 만든다(SheetJS `makeXlsx`·`sheetFile`, `serializeMappingFile`).
- A6: v2 저장본 심기는 init script 가 localStorage `oecc.mappings.v2` 가 비어 있을 때만 넣는다(`seedV1Mappings` 와 같은 규칙). 앱이 쓴 저장본을 다음 문서 로드가 덮지 않게 해서다(TC-004·005 의 `/` 이동, TC-012 의 날짜 이동).
- A7: 영구화 세기는 `persist()` 호출만 `window.__persistCalls` 에 센다(`persisted()` 는 세지 않는다). 값은 호출 직후(페이지를 옮기기 전)에 읽는다. 문서를 새로 열면 init script 가 0 으로 다시 시작한다.
- A8: 0건 단언은 test-plan 1절대로 동작 뒤 15초(`expectNoNewEvent` 기본값), 기대 이벤트는 15초 안(`expectEvent`)이다. 페이지를 옮기거나 문맥을 닫기 전에 그 단계 기대 이벤트를 먼저 기록 확인한다.
- A9: `01·02` 의 짝은 같은 짝이어도 02 에서는 `convertReplyNew({ newPair: true })` 로 시작한다(01 변환이 저장한 짝이 02 `pair_select` 에 보이는 것은 이전 `privacy.test.ts` TC-004 가 이미 전제한다).
- A10: 「변환 뒤 수집 기록의 마지막 이벤트」 단언은 지금 없다. Grep(`events[`·`at(-1)`·`마지막`)으로 점검했고 「마지막」 을 쓰는 곳은 이름으로 거른 `lastEvent(recorder, 'locked_convert')`(i2-unlock 102·359)와 `completes[completes.length - 1]`(i2-pairs 194, `convert_complete` 만 거른 목록)뿐이라 `mapping_export_offer` 에 흔들리지 않는다. 바꿀 줄이 없다.
- A11: 새 화면·뷰나 결함 수정이 없어 컨테이너 대안·근본 원인 표는 해당 없다.

## 2. 영향 파일

모두 Read·Glob·Grep 으로 실재를 확인했다(수정 9개는 Read, 신규 9개는 Glob 으로 아직 없고 부모 디렉토리가 있음). 시험이 import 하는 앱 심볼은 export 이름만 봤다(읽기 전용).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/ui.ts` | 수정 | `KEY_PREFIX_I3`·`keyI3`·`visibleTexts`·`expectEventSeen` 추가, i2 Key 설명 주석 정정 | read |
| `apps/web/test/acceptance/support/downloads.ts` | 신규 | `.json`·`.xlsx` 가르기, 내려받은 바이트·글자·JSON 읽기, 다른 문맥에 넣을 `FilePayload` | read |
| `apps/web/test/acceptance/support/storage.ts` | 수정 | `PairSeed`·`v2Store`·`seedV2Store` 추가(기존 `seedV1Mappings`·`localValue` 그대로) | read |
| `apps/web/test/acceptance/support/browser.ts` | 수정 | `eventParamKeys` 추가 | read |
| `apps/web/test/acceptance/support/mapping-fixtures.ts` | 신규 | 짝 이름·화면 문구 상수, 열 맞춤 상수, 심을 짝(`*_SEED`), `mappingFile`·`rawPayload`·`mappingFilePayload` | read |
| `apps/web/test/acceptance/support/persist.ts` | 신규 | `persistCounterScript`·`persistCalls` | read |
| `apps/web/test/acceptance/support/html.ts` | 신규 | `fetchResource`·`readMetas`·`metaContents`·`expectedSiteOrigin`·`pngSize`, OG 원본·PNG 경로 | read |
| `apps/web/test/acceptance/support/flows.ts` | 수정 | 변환 버튼 Key 3줄을 i3 로(95·120·132) | read |
| `apps/web/test/acceptance/order-to-courier.test.ts` | 수정 | Key 5줄 | read |
| `apps/web/test/acceptance/i2-pairs.test.ts` | 수정 | Key 7줄 | read |
| `apps/web/test/acceptance/i2-mappings.test.ts` | 수정 | Key 12줄 | read |
| `apps/web/test/acceptance/i2-unlock.test.ts` | 수정 | Key 9줄(B3), 허용 키 아홉(B4) | read |
| `apps/web/test/acceptance/privacy.test.ts` | 수정 | 허용 키 아홉(B4) | read |
| `apps/web/test/acceptance/i3-export.test.ts` | 신규 | TC-001·010·002 | read |
| `apps/web/test/acceptance/i3-import.test.ts` | 신규 | TC-003·004·005·011 | read |
| `apps/web/test/acceptance/i3-privacy.test.ts` | 신규 | TC-006·013 | read |
| `apps/web/test/acceptance/i3-persist.test.ts` | 신규 | TC-007·012 | read |
| `apps/web/test/acceptance/i3-og.test.ts` | 신규 | TC-008·009 | read |

읽기 전용 참조(변경 없음): `apps/web/lib/mapping-store.ts`(`MappingStoreV2`·`pairId`), `apps/web/lib/mapping-file.ts`(`MappingFileV1`·`MappingFilePair`·`serializeMappingFile`), `apps/web/lib/catalog.ts`(`Market`·`Courier`·`Direction`), `apps/web/lib/excel/convert.ts`(`ColumnMapping`).

**손대지 말 것**: `invoice-to-market.test.ts`·`pricing.test.ts`·`i2-preregister.test.ts`(옮길 Key 없음, `pricing.test.ts` 005·006 은 green 유지), `fixtures/encrypted-smartstore.xlsx`·`make-encrypted.mjs`, `support/excel.ts`·`server.ts`·`emulator.ts`(그대로 재사용), 시험 이름·TC-ID·관측 내용, `apps/web/lib/**`·`components/**`·`app/**`·`scripts/`·`public/`·`package.json`·`eslint.config.mjs`.

## 3. Commit 로드맵

커밋은 포함 파일만 `git add` 한다(`out/`·`.ultra/`·`.next/` 제외), 메시지 끝에 `Refs: TASK-0d`. 검증은 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3`(`~` 를 풀지 않는다)로 batch 마다 돌려 tsc·eslint·단위 시험이 green 이어야 커밋한다. 인수 시험 실행은 이 batch 들이 하지 않는다(메인 세션이 V1 에서 한다). 새 시험은 red 가 정상이고 래퍼는 인수 시험을 뺀다. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 앱 코드에서 새로 쓰거나 고치는 batch 는 없다(시험 코드뿐).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 이번 증분 Key·내려받기 가르기·저장본 심기 도우미 | `support/ui.ts`, `support/downloads.ts`, `support/storage.ts`, `support/browser.ts` | 래퍼. 새 export 가 안 쓰여도 `no-unused-vars` 에 안 걸림(export) |
| 2 | 열 맞춤 파일·영구화·HTML 도우미 | `support/mapping-fixtures.ts`, `support/persist.ts`, `support/html.ts` | 래퍼 |
| 3 | 이전 시험 Key 36줄 옮기기 | `support/flows.ts`, `order-to-courier.test.ts`, `i2-pairs.test.ts`, `i2-mappings.test.ts`, `i2-unlock.test.ts` | 래퍼 + V4 Grep 0줄 |
| 4 | 허용 키 아홉으로 옮기기 | `privacy.test.ts`, `i2-unlock.test.ts` | 래퍼 + 아홉 목록 Read 대조 |
| 5 | TC-001·010 결과 패널에서 열 맞춤 파일 내려받기 | `i3-export.test.ts`(신규) | 래퍼 + 제목 TC-ID 대조 |
| 6 | TC-002 관리 화면 내려받기·들여오기 노출 | `i3-export.test.ts`(B5 뒤 덧붙임) | 래퍼 |
| 7 | TC-003·004 들여오기 변환·합치기 | `i3-import.test.ts`(신규) | 래퍼 |
| 8 | TC-005·011 꼴 틀린 파일·들여온 날 지표 | `i3-import.test.ts`(B7 뒤 덧붙임) | 래퍼 |
| 9 | TC-006·013 셀 값 없음·사전 등록 지표 | `i3-privacy.test.ts`(신규) | 래퍼 |
| 10 | TC-007·012 영구화 요청과 다음 날 재변환 | `i3-persist.test.ts`(신규) | 래퍼 |
| 11 | TC-008·009 OG 메타와 이미지 | `i3-og.test.ts`(신규) | 래퍼 |

**의존·병렬**: B1 → B2 → B3 → B4(B3·B4 는 `i2-unlock.test.ts` 를 같이 건드려 직렬). B5~B11 은 B1·B2·B3 이 끝난 뒤 시작하고 서로 다른 파일만 만든다. 병렬 줄기 넷: 5→6, 7→8, 9→10, 11(같은 파일을 덧붙이는 5→6·7→8 만 직렬). 공용 도우미는 B1·B2 에 몰려 있어 B5~B11 은 도우미 파일을 고치지 않는다(고쳐야 하면 B1·B2 를 수정한 별도 커밋).

### 공용 도우미 시그니처(확정)

```ts
// support/ui.ts (B1)  import { Page } from 'playwright'; Recorder·CollectedEvent 는 './browser'
export const KEY_PREFIX_I3 = 'ux.order_excel_courier_converter_i3'
export function keyI3(screen: '01' | '02' | '03', element: string): string       // [data-ux-key="…i3.<screen>.<element>"]
export async function visibleTexts(page: Page, selector: string): Promise<string[]>  // 보이는 요소마다 공백 접은 글자, DOM 순서
export async function expectEventSeen(recorder: Recorder, name: string, params?: Record<string, string>,
  timeout?: number): Promise<CollectedEvent[]>   // 15초 안에 하나 이상. 개수는 단언하지 않는다

// support/downloads.ts (B1)  Download 는 'playwright', FilePayload 는 './excel'
export type DownloadKind = 'xlsx' | 'json'
export function downloadKind(download: Download): DownloadKind | 'other'          // suggestedFilename 확장자
export function downloadsOfKind(downloads: Download[], kind: DownloadKind): Download[]
export async function expectDownloadsOfKind(downloads: Download[], kind: DownloadKind, count: number,
  timeout?: number): Promise<Download[]>   // count 에 닿을 때까지 기다린 뒤 그 종류가 정확히 count 개(1초 더 기다려 중복을 센다)
export async function readDownloadBytes(download: Download): Promise<Buffer>       // 못 읽으면 expect 단언 실패
export async function readDownloadText(download: Download): Promise<string>        // UTF-8
export async function readJsonDownload(download: Download): Promise<unknown>       // JSON.parse 실패도 expect 단언 실패
export async function downloadPayload(download: Download): Promise<FilePayload>    // 같은 이름·application/json 으로 다른 문맥에 넣을 값

// support/storage.ts (B1)  Market·Courier·Direction 는 lib/catalog, ColumnMapping 은 lib/excel/convert
export type PairSeed = { market: Market; courier: Courier; lastUsedAt: string; savedAt?: string;
  mappings: Partial<Record<Direction, ColumnMapping>> }
export function v2Store(seeds: PairSeed[]): MappingStoreV2          // id = pairId(market, courier), savedAt 기본 '2026-11-10T09:00:00.000Z'
export async function seedV2Store(context: BrowserContext, store: MappingStoreV2): Promise<void>  // 키가 비었을 때만(A6)

// support/browser.ts (B1)
export function eventParamKeys(recorder: Recorder, names?: string[]): string[]   // ep.·epn. 접두를 뗀 키의 정렬된 중복 없는 목록. names 를 주면 그 이름 이벤트만

// support/mapping-fixtures.ts (B2)  MappingFileV1·MappingFilePair 는 lib/mapping-file, serializeMappingFile 은 값 import
export const SMARTSTORE_CJ = '스마트스토어와 CJ대한통운'; COUPANG_HANJIN = '쿠팡과 한진'; COUPANG_LOTTE = '쿠팡과 롯데'
export const TO_COURIER = '주문을 택배 양식으로'; TO_MARKET = '송장을 마켓 양식으로'
export const I3_TEXT: { resultTitle; exportNote; exportButton; importButton; transferNote; transferNoteEmpty;
  importErrorTitle; importErrorDetail; emptyMessage; emptyLink; savedNotice;
  importResultTitle(n: number): string; importResultDetail(added: number, replaced: number): string }  // brief 4.1~4.3 문구 원문
export const COUPANG_HANJIN_MAPPING: ColumnMapping      // TC-001 전제(원본 주문번호·받는사람·받는사람전화·받는사람주소 / 견본 수하인명·수하인전화·수하인주소·주문번호)
export const SMARTSTORE_CJ_COURIER_MAPPING: ColumnMapping  // ORDER_HEADERS → COURIER_TEMPLATE_HEADERS, ORDER_MAPPING 네 짝 + 품목명 null
export const SMARTSTORE_CJ_MARKET_MAPPING: ColumnMapping   // REPLY_HEADERS → MARKET_TEMPLATE_HEADERS, 주문번호←고객주문번호, 택배사 null, 송장번호←운송장번호
export const COUPANG_HANJIN_SEED: PairSeed   // lastUsedAt '2026-11-10T09:00:00.000Z', mappings { to_courier: COUPANG_HANJIN_MAPPING }
export const SMARTSTORE_CJ_SEED: PairSeed    // lastUsedAt '2026-11-11T09:00:00.000Z', mappings { to_courier, to_market } 위 두 상수
export function mappingFile(pairs: MappingFilePair[]): MappingFileV1   // format·version 을 채운다
export function rawPayload(name: string, bytes: Uint8Array | Buffer): FilePayload       // mimeType application/json
export function mappingFilePayload(name: string, file: MappingFileV1): FilePayload      // serializeMappingFile 바이트

// support/persist.ts (B2)
export type PersistMode = 'denied' | 'throws' | 'unsupported' | 'persisted'  // persist 가 false·예외·undefined, persisted() 가 true
export function persistCounterScript(mode: PersistMode): string   // context.addInitScript 용. window.__persistCalls = persist() 호출 수
export async function persistCalls(page: Page): Promise<number>   // 못 읽으면 -1

// support/html.ts (B2)
export type MetaTag = { name: string | null; property: string | null; content: string | null }
export async function fetchResource(url: string): Promise<{ status: number; contentType: string; body: Buffer }> // 연결 실패는 status 0
export function readMetas(html: string): MetaTag[]
export function metaContents(metas: MetaTag[], key: string): string[]   // name 또는 property 가 key 인 meta 의 content
export function expectedSiteOrigin(): string   // SDLC_SITE_URL → SITE_BASE_URL → 'http://localhost:3000', 끝 '/' 뗌
export function pngSize(bytes: Uint8Array): { width: number; height: number } | null  // 서명 8바이트·IHDR 확인, 오프셋 16·20 빅엔디언
export const OG_SOURCE_HTML: string; OG_PNG_PATH: string   // apps/web/scripts/og-image/og-image.html, apps/web/public/og-image.png 절대 경로
```

시험 파일 안에서만 쓰는 값은 그 파일에 둔다(`ROW`·`rowLabel`·TC-004 저장본 등). 시험이 앱 구현 상수를 import 하지 않는다(블랙박스). `serializeMappingFile`·타입만 예외다.

### B3 옮길 줄(원본 줄 번호, 모두 `keyI2(…)` → `keyI3(…)`)

| 파일 | 줄 | 요소 |
|---|---|---|
| `support/flows.ts` | 95·132 / 120 | 01 `convert_button` / 02 `convert_button` |
| `order-to-courier.test.ts` | 43·117·121·226 / 54 | 01 `convert_button` / 01 `progress` |
| `i2-pairs.test.ts` | 79·98·227·241·256·310 / 177 | 01 `convert_button` / 02 `convert_button` |
| `i2-mappings.test.ts` | 113 / 42 / 88 / 93 / 99 / 153·159·166 / 169·193 / 170·171 | 01 `convert_button` / 03 `mapping_row` / `screen_title` / `edit_button` / `back_link` / `delete_button` / `empty_message` / `empty_link` |
| `i2-unlock.test.ts` | 88·125·193·219·344·355 / 115 / 261 / 272 | 01 `convert_button` / 01 `progress` / 01 `nav_reverse` / 02 `convert_button` |

합계 3+5+7+12+9 = 36줄(V4 Grep 36줄 → 0줄). 각 파일 import 에 `keyI3` 를 더한다(`keyI2` 는 `pair_select`·`order_upload`·`edit_mapping`·`password_*` 등 안 옮기는 Key 에 계속 쓰여 import 를 지우지 않는다). 파일 머리 주석의 「이번 증분 Key(keyI2)」 는 「이전 Key 는 keyI2, 다시 올린 요소는 keyI3」 로 한 줄 고친다. 시험 이름·단언 문구는 바꾸지 않는다. `i2-unlock.test.ts` 115 와 131 은 같은 요소 글자를 보므로 둘 다 i3 로 읽는 것을 전제한다(미결 사안 표).

### B4 허용 키 아홉

`privacy.test.ts` 10 의 `ALLOWED_PARAM_KEYS` 와 `i2-unlock.test.ts` 312 의 `allowed` 를 `['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']` 로 바꾸고 단언 문구 「허용 밖 이벤트 매개변수 키」 는 그대로 둔다. 목록은 각 파일에 글자로 둔다(`lib/analytics` import 금지). 시험 이름·TC-ID 는 그대로다.

### B5~B11 TC 설계

시험 이름은 `context/TASK-0d.md` 3절 `###` 제목(TC-ID 로 시작)을 그대로 쓰고 파일 머리 주석에 「TC 문장은 context/TASK-0d.md 3절 원문」 한 줄을 둔다. 아래 `ROW` = `keyI3('03','mapping_row')`, `RP`·`EB` = `keyI3('01'|'02','result_panel'|'export_button')`. 표는 단언 순서의 요지이고 TC 원문과 다르면 원문이 우선한다.

| TC | 전제와 단언 순서(요지) | red 첫 단언 |
|---|---|---|
| 001 (B5) | `seedV2Store(v2Store([COUPANG_HANJIN_SEED]))`, `orderFile('TC001',20)`+`courierTemplateFile()`. ①`/` 동의 뒤 `RP`·`EB` 안 보임, `expectNoNewEvent('mapping_export_offer')` ②`convertOrderNew({newPair:true})`, xlsx 1 ③`RP` 보임, 제목·`export_note`·`EB` 글자(`I3_TEXT`), `convert_complete`(new·to_courier·smartstore·cj) 뒤 `mapping_export_offer`(result, pair_count 2) 1건 ④`convertOrderSaved` 한 번 더, `RP` 다시 보임, offer 여전히 1건(`expectNoNewEvent(…,{},1)`) ⑤새 `trackDownloads` 로 `EB` 클릭, json 1, 이름 `^열맞춤_`, 최상위 키 `['format','pairs','version']`·format·version 1·pairs 2, 스마트스토어·CJ 짝 `mappings` 키 `['to_courier']` 이고 `SMARTSTORE_CJ_COURIER_MAPPING` 과 toEqual, 쿠팡·한진 짝은 `COUPANG_HANJIN_MAPPING` toEqual, `mapping_export`(pair_count 2) 1건, `currentLocation(page).path` `/` | ② `clickKey` 의 `01.convert_button`(i3) 이 안 보임 |
| 010 (B5) | 같은 심기. `/reverse` 동의, `replyFile('TC010',10)`, 견본 `sheetFile('스마트스토어견본-TC010.xlsx',['상품주문번호','택배사','송장번호'],[])`, `convertReplyNew({market:'스마트스토어',courier:'CJ대한통운',newPair:true,mapping:[['상품주문번호','고객주문번호'],['송장번호','운송장번호']]})`. xlsx 1, 02 `RP` 보임·제목·안내·`EB` 글자, `convert_complete`(to_market) 뒤 offer(result, 2) 1건, `EB` 클릭 → json pairs 2, 스마트스토어·CJ 짝 `mappings` 에 `to_market` 있음, 쿠팡·한진 짝 키 `['to_courier']`, `mapping_export`(2) 1건 | `02.convert_button`(i3) |
| 002 (B6) | (가) 심기 `v2Store([COUPANG_HANJIN_SEED, SMARTSTORE_CJ_SEED])`, `/mappings` 동의. `screen_title` 글자, `transfer_panel` 보이고 글자에 「열 맞춤 파일」·안내 든다, `03.export_button`·`import_button` 글자, `expectVisibleCount(ROW,3)`; offer(mappings, 2) 1건 뒤 `expectNoNewEvent(…,{},1)`; `export_button` 클릭 → json pairs 2, 스마트스토어·CJ 짝 키 정렬 `['to_courier','to_market']`, `mapping_export`(2) 1건. (나) 새 문맥 `/mappings` 동의: `empty_message`·`empty_link` 글자, `transfer_panel` 에 빈 상태 안내, `import_button` 보임, `export_button` `expectNotVisible`, offer `expectNoNewEvent` | `expectText(03.screen_title)` 가 null |
| 003 (B7) | 문맥 A: 001 의 ①~②(심기+변환)+`EB` 클릭, `downloadPayload` 로 json 을 얻는다. 문맥 B: `/mappings` 동의, `uploadTo(03.import_input, payload)`. `import_result` 보임, 제목 `importResultTitle(2)`·설명 `importResultDetail(2,0)`, `import_error` 안 보임, `empty_message` 사라짐, `ROW` 2개와 `expectRow` 두 줄(SS·CJ/쿠팡·한진, 둘 다 `TO_COURIER`), 이벤트 `mapping_import`(ok,2) 뒤 `mapping_import_ok`(2) 1건씩, `pair_add` `expectNoNewEvent`, offer(mappings,2) 1건. `back_link` 클릭, `expectOptions(i2 pair_select,[SMARTSTORE_CJ,COUPANG_HANJIN])`, `SMARTSTORE_CJ` 고르고 `orderFile('TC003',12)` 만 `i2 order_upload`(견본 안 올림), `saved_notice` 글자 contains `I3_TEXT.savedNotice`, `mapping_panel` 안 보임, 변환 클릭, xlsx 1, 첫 행 `COURIER_TEMPLATE_HEADERS`, 데이터 12행·행 i 의 받는분전화번호 = 원본 수취인연락처, `convert_complete`(…row_count 12, saved) 1건 | A 의 `01.convert_button`(i3) |
| 004 (B7) | 심기: SS·CJ(lastUsedAt `2026-11-12`) `to_courier` 원본 `가열·나열·다열`/견본 `A칸·B칸·C칸` 열 짝 A←가, B←나, C←다 + `to_market` 원본 `고객주문번호·운송장번호`/견본 `주문번호·송장번호`; 쿠팡·롯데(`2026-11-10`) `to_courier` `라열·마열`→`D칸·E칸`. 들여올 파일 `mappingFile([SS·CJ to_courier 만, 열 짝 A←다, B←가, C←나])`. `/mappings` 동의, `ROW` 3개, `visibleTexts(ROW)` 기록, 업로드. 제목 `importResultTitle(1)`·설명 `importResultDetail(0,1)`, `mapping_import`(ok,1), 다시 `visibleTexts` 3줄이고 `rowLabel`(짝 이름+방향 글자) 순서 배열이 전과 같음, `[SMARTSTORE_CJ, TO_MARKET]` 줄 있음. `back_link`, SS·CJ 에 `가열·나열·다열` 5행 업로드(`sheetFile`): `saved_notice` 보임, 변환, xlsx 행 i 가 `[다,가,나]`(A·B·C). 이어 `COUPANG_LOTTE` 에 `라열·마열` 5행: `saved_notice`, D=라, E=마. `convert_complete` saved 2건 | `expectVisibleCount(ROW,3)` 가 0 |
| 005 (B8) | TC-004 와 같은 저장본. `/mappings` 동의, `visibleTexts(ROW)`·`localValue(page,'oecc.mappings.v2')` 기록. 여섯 파일 차례로 `uploadTo(import_input)`: (가)`makeXlsx('주문-TC005.xlsx',…)` (나)`rawPayload('빈파일.json', Buffer.alloc(0))` (다)`{"hello":"world"}` (라)`version:2` (마) 짝 하나 `courier` 없음 (바)`Buffer.alloc(1_048_577, 0x20)`. 매번 `import_error` 보임·제목·설명, `import_result` 안 보임, `import_button` 보임, 줄 글자·순서·저장본 원문이 처음과 같음. 여섯 번 끝나고 `mapping_import`(invalid, 0) 6건 확인 뒤 `mapping_import_ok` `expectNoNewEvent`. `gotoPath` 로 다시 열어도 같음. 끝으로 TC-004 의 맞는 파일: `import_error` 사라지고 `import_result` 보임 | `expectVisibleCount(ROW,3)` 가 0 |
| 011 (B8) | 문맥 `clock.install(2026-12-01T09:00+09:00)`, 아무것도 안 심음. ①`/` 동의, 쿠팡·한진 새 매핑 변환(`sheetFile` 쿠팡 주문 `주문번호·받는사람·받는사람전화·받는사람주소·노출상품명` 20행, 한진 견본 `수하인명·수하인전화·수하인주소·주문번호`, `convertOrderNew({market:'쿠팡',courier:'한진',mapping})`), `import_convert` `expectNoNewEvent` ②`setSystemTime(09:30)`, `/mappings` `acceptConsent(page,false)`, `mappingFile([SS·CJ to_courier = SMARTSTORE_CJ_COURIER_MAPPING])` 업로드, `mapping_import`(ok) 뒤 `mapping_import_ok`(1) 1건, `localValue(page,'oecc.import_day.v1')` 가 `2026-12-01`(`waitUntil`) ③10:00 `/` 에서 `convertOrderSaved(orderFile('TC011',20).file, SMARTSTORE_CJ)`, `convert_complete`(saved, smartstore) 뒤 `import_convert`(to_courier·smartstore·cj·row_count 20) 1건 ④11:00 `/`, 주문 업로드, i2 `edit_mapping` 클릭, `chooseMapping(i2 mapping_panel,'받는분주소','상품명')`, 변환: `convert_complete`(new, smartstore) 1건, `import_convert` 늘지 않음(`expectNoNewEvent(…,{},1)`) ⑤`2026-12-02T09:00+09:00` `/`, 고치지 않고 변환: saved 2건, `import_convert` 늘지 않음 | ① `clickKey` 의 `01.convert_button`(i3) |
| 006 (B9) | 문맥 A·B(각자 `env.harness()`), `seedV2Store` 없음. 주문 10행을 `sheetFile` 로 직접 만든다: `ORD-TC006-NNNN`·`수취인TC006가…`·`010-6006-NNNN`·`TC006로 i길`·`상품TC006-NNNN`, 회신 10행 `ORD-TC006-NNNN`·같은 이름·`TRK-TC006-NNNN`. A: `/` 동의, `convertOrderNew`(SS·CJ), `01.nav_reverse` 클릭, `convertReplyNew({newPair:true, market:'스마트스토어', courier:'CJ대한통운', reply, template: marketTemplateFile()})`(기본 `REPLY_MAPPING`), `02.export_button` → json, `readDownloadText`. B: `/mappings` 동의, `downloadPayload` 로 업로드, `import_result` 보임. 단언: 파일 글자에 표지 값(주문번호·이름·전화·주소·상품명·운송장번호) 0개, 짝 객체 키 `['courier','mappings','market']`·열 맞춤 키 `['pairs','sourceHeaders','targetHeaders']`, 두 문맥 `requests`(URL·디코딩 URL·헤더·본문)에 표지 값·파일 원문·`oecc-column-mappings` 든 요청 0건, `eventParamKeys(rec,['mapping_export_offer','mapping_export','mapping_import','mapping_import_ok'])` ⊆ `['place','pair_count','result']`, 두 문맥 `eventParamKeys(rec)` 전체 ⊆ 아홉 목록(글자), 네 이벤트는 `expectEventSeen` 으로 실제 기록됐음을 먼저 확인 | A 의 `01.convert_button`(i3) |
| 013 (B9) | `isolateEmulatorProject(context,'demo-oecc-i3-tc013')`, `beforeEach` 로 같은 프로젝트 `clearEmulator`, `seedV2Store(v2Store([COUPANG_HANJIN_SEED, SMARTSTORE_CJ_SEED]))`. `/mappings` 동의, `03.export_button` 클릭, json 1, `mapping_export`(2) 1건. 같은 문맥 `gotoPath('/pricing?feature=multi_market')`, `acceptConsent(page,false)`, `fillKey(key('03','email_input'),'tc013-m@example.com')`, `clickKey(key('03','submit_button'))`, `expectVisible(key('03','done_message'))`. `preregister_submit`·`multi_market_preregister`(feature multi_market) 1건씩, 기록 순서 `mapping_export` < submit < multi(`expectRecordedBefore` 두 번), 뒤 두 이벤트 `Object.keys(params)` = `['ep.feature']`, `rawCollects` 에 이메일(원문·`encodeURIComponent`) 0건 | `clickKey` 의 `03.export_button`(i3) 이 안 보임 |
| 007 (B10) | 네 경우 `{mode, 두 번 변환 여부, 기대 호출 수}`: (가)`denied`·두 번·1, (나)`throws`·한 번·1, (다)`unsupported`·한 번(수 단언 없음), (라)`persisted`·한 번·0. 경우마다 새 `env.harness()`, `context.addInitScript(persistCounterScript(mode))`, `page.on('pageerror')`·`page.on('dialog')`(수락 안 하고 `dismiss`) 수집. `/` 동의, `convertOrderNew`(SS·CJ, `orderFile('TC007',20)`)(가)는 `convertOrderSaved` 로 한 번 더. 매번 xlsx 개수, `RP` 보임·제목 글자·`EB` 보임, i2 `01.error_panel` 안 보임. `persistCalls(page)` 를 `mappings_link` 클릭 앞에서 읽어 단언, `pageerror`·`dialog` 0건. `mappings_link`(i3) 클릭 뒤 `expectRow(ROW,[SMARTSTORE_CJ,TO_COURIER])` | 첫 경우 `01.convert_button`(i3) |
| 012 (B10) | `clock.install(2026-12-01T10:00+09:00)`, `persistCounterScript('denied')`. ①`/` 동의, `convertOrderNew`(SS·CJ), xlsx 1, `convert_complete`(new) 뒤 `mapping_export_offer`(result, pair_count 1), `repeat_convert` `expectNoNewEvent`, `persistCalls`=1. ②`setSystemTime(2026-12-02T09:00+09:00)`, `gotoPath('/')`, `convertOrderSaved`(고치지 않음), xlsx 1, 기록 순서 `convert_complete`(saved) < `repeat_convert`(to_courier·smartstore·cj·row_count 20) < 두 번째 `mapping_export_offer`(result), `persistCalls`=1(새 문서 로드라 0 에서 다시 셈) | `01.convert_button`(i3) |
| 008 (B11) | `fetchResource(\`${server().baseUrl}${path}\`)`. `/`·`/reverse`·`/pricing`: HTML 200, `metaContents('og:image')` 길이 1, `^https?://`, 출처 = `new URL(expectedSiteOrigin()).origin`, 경로 `/og-image.png`, `og:image:width` `['1200']`·`og:image:height` `['630']`·`twitter:card` `['summary_large_image']`; 그 경로를 정적 서버에 요청해 200·`content-type` 에 `image/png`·`pngSize` 1200×630. `/mappings`: `og:image` 길이 0, `robots` contents 중 `noindex` 포함. `/` HTML 에 「송장 엑셀 변환기」, `/reverse` HTML 에 「송장을 마켓 양식으로」 | `/` 의 `og:image` 개수가 0 |
| 009 (B11) | 먼저 `expect(existsSync(OG_SOURCE_HTML)).toBe(true)`, `expect(existsSync(OG_PNG_PATH)).toBe(true)`(둘 다 없어도 ENOENT 가 아니라 단언 실패). `env.harness({viewport:{width:1200,height:630}})`, `file://` 로 `OG_SOURCE_HTML` 열기, `document.fonts.ready` 대기. 글자가 정확히 「송장 엑셀 변환기」 인 요소(자식 요소 없음)를 `page.evaluate` 로 찾아 상자 0×0 아님·1200×630 안·`visibility`·조상 포함 `opacity` 로 숨지 않음 하나 이상. `page.screenshot` 과 `OG_PNG_PATH` 를 data URL 로 두 번째 페이지에 넘겨 canvas `getImageData` 로 채널 차 16 초과 화소 비율 ≤ 0.5%(크기가 다르면 1 로 본다). 이 파일 안에만 둔다 | `existsSync(og-image.html)` 가 false |

**공통 형식**: 파일 맨 위에 `const env = setupAcceptanceEnv()`(i3-privacy 는 `beforeEach(clearEmulator(project))` 추가, emulator 옵션은 쓰지 않는다 — `i2-preregister.test.ts` 와 같은 꼴). 두 번째 이후 문서 로드의 동의는 `acceptConsent(page, false)`. 가장 늦게 확인할 이벤트를 기다린 뒤에 페이지를 옮기거나 문맥을 닫는다(A8). 새 TC 첫 단언을 위 표 마지막 칸대로 두는 것이 V1 의 red 근거다.

## 4. 검증 매핑

V 번호는 task 의 V1~V5 다. task 가 범위 밖이라 적은 V 는 없어 `out-of-scope` 행은 없다. 인수 시험 실행(V1·V3 의 리포트)은 래퍼가 돌리지 않아 메인 세션이 마지막 batch 뒤 `cd apps/web && npm run build:acceptance` → `npm run test:acceptance` 를 돌려 `apps/web/.ultra/acceptance-report.json` 으로 확인한다. batch 마다 래퍼가 V2 를 확인한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5~11 | integration | 메인 세션이 빌드·인수 시험을 돌려 리포트에서 `TC-order-excel-courier-converter-i3-001`~`013` 이 하나씩이고 열셋 모두 실패이며 실패 사유가 `AssertionError`(expect) 인지, 009 만 golden 층·나머지 열둘이 integration 층인지 본다. 각 TC 의 첫 단언은 3절 표 마지막 칸 | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 를 돌린 리포트 `apps/web/.ultra/acceptance-report.json` 에 이름이 `TC-order-excel-courier-converter-i3-001`~`013` 으로 시작하는 시험이 TC 마다 정확히 하나씩 있고 열셋 모두 실패이며, 실패 사유가 모두 `expect` 단언 실패다(시간 초과·import 오류·ENOENT 아님). red-first 이고 `baseline: green` 인 TC 는 없다(test-plan 5절). 009 는 golden 층이고 나머지 열둘은 integration 층이다. |
| V2 | 1~11 | static | 각 batch 커밋 전 래퍼의 `npx tsc --noEmit`·`npx eslint .`(인수 시험 파일도 대상) | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다. |
| V2 | 1~11 | unit | 같은 래퍼의 vitest 줄(`--exclude 'test/acceptance/**'`, `.ultra/test-report.json`)이 기존 단위 시험으로 green. 이 task 는 단위 시험을 더하지 않는다 | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다. |
| V3 | 3·4, 5~11 | integration | V1 의 리포트에서 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009`, `TC-order-excel-courier-converter-i2-001`~`011` 이 각각 하나씩인지, `pricing.test.ts` 의 `005`·`006` 이 passed 인지 센다 | V1 리포트에 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 와 `TC-order-excel-courier-converter-i2-001`~`011` 로 시작하는 시험이 각각 하나씩 있다(이전 시험을 지우거나 이름을 바꾸지 않았다). `pricing.test.ts` 의 `005`·`006` 은 passed 다. `privacy.test.ts`·`i2-unlock.test.ts` 의 허용 키 목록이 아홉이다. |
| V3 | 4 | static | `privacy.test.ts` 10 와 `i2-unlock.test.ts` 312 를 Read 해 목록이 아홉 키(`place`·`pair_count`·`result` 포함)인지 대조하고, 시험 `test(` 이름 줄이 batch 앞뒤로 같은지 Grep 으로 비교 | V1 리포트에 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 와 `TC-order-excel-courier-converter-i2-001`~`011` 로 시작하는 시험이 각각 하나씩 있다(이전 시험을 지우거나 이름을 바꾸지 않았다). `pricing.test.ts` 의 `005`·`006` 은 passed 다. `privacy.test.ts`·`i2-unlock.test.ts` 의 허용 키 목록이 아홉이다. |
| V4 | 3 | static | batch 3 커밋 전후 Grep(`apps/web/test/acceptance`, 패턴은 task V4 그대로)이 36줄 → 0줄 | `grep -rnE "keyI2\('0[123]', '(nav_order\|nav_reverse\|mappings_link\|convert_button\|progress\|back_link\|screen_title\|mapping_list\|mapping_row\|edit_button\|delete_button\|empty_message\|empty_link)'" apps/web/test/acceptance` 결과가 0줄이다(다시 올린 요소의 이전 Key 를 남기지 않았다). |
| V5 | 1~11 | static | 마지막 batch 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i3...HEAD` 가 `apps/web/test/acceptance/` 아래 파일과 이 구현 문서(`.planning/`, 별도 문서 커밋이라 대조에서 뺀다)뿐인지 본다 | `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 가 `apps/web/test/acceptance/` 아래 파일만 담는다. |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): graphify skip 사유: graphify MCP 가 연결 실패(`CONNECTION_CLOSED`)라 단일 파일 Grep 으로 갈음했다. 바뀌는 공용 파일은 `support/ui.ts`(import 하는 시험 파일 8개 + `flows.ts`)·`support/browser.ts`(5개 + `ui.ts`·`flows.ts`)·`support/storage.ts`(2개)·`support/flows.ts`(8개)다. caller 가 5 를 넘지만 호환성 전략으로 처리한다. `ui.ts`·`browser.ts`·`storage.ts` 는 새 export 를 더할 뿐 기존 export 의 이름·시그니처를 바꾸지 않는다. `flows.ts` 는 변환 버튼 Key 글자만 바꾸고 시그니처는 그대로다. 대조: caller 0 판정은 쓰지 않았다(Grep 이 실제 import 줄을 열거했다).
- 리스크 2(미결 사안의 `progress`): 3절 B3 표의 `i2-unlock.test.ts` 115 가 i3 로 옮겨지는데 암호 패널의 「파일을 여는 중」 이 i2 Key 로 남으면 TC-i2-001 이 TASK-1 뒤에도 red 다. 대응: 미결 사안 표대로 TASK-1 이 Key 를 정하고, 갈리면 선택자만 넓힌다. 반대로 둘을 다 읽게 미리 넓히면 V4 의 `keyI2('01', 'progress')` 0줄 요구와 충돌한다.
- 리스크 3(시험 시간): 「0건」 창이 15초라 TC-011 은 ①④⑤에서 세 번(45초), TC-001·002 는 각각 두 번을 쓴다. 시간 제한 180초 안(TC-011 약 110~140초 예상)이지만 느린 기계에선 빠듯할 수 있다. 대응: 창 길이를 줄이지 않고(test-plan 1절) 변환 대기는 `expectDownloadsOfKind` 의 30초 한도에 맡긴다.
- 리스크 4(TC-009 화소 대조): 같은 기계·같은 chromium 판을 전제로 한다(test-plan 4절). 글꼴이 `@fontsource` woff2 라 `document.fonts.ready` 뒤에 찍는다. 대응: 차이가 안 나는 임계(채널 16·0.5%)는 TC 원문 그대로다.
- 리스크 5(날짜 시험): TC-011·012 는 `page.clock`(`context.clock`)으로 날짜를 옮기고 앱이 `new Date()` 를 `now` 로 넘긴다고 본다(task N절). 대응: 날짜를 옮긴 뒤 `gotoPath` 로 문서를 새로 연다.
- 리스크 6(`serializeMappingFile` 스텁): 지금은 0바이트를 돌려줘 업로드 파일이 비지만 그 단계에 닿기 전에 3절 표의 첫 단언에서 실패한다. 대응: TC-005 의 틀린 파일 여섯은 `serializeMappingFile` 을 거치지 않고 시험 안에서 바이트를 직접 만든다.
- 트레이드오프: batch 11개로 커밋이 늘지만 1 책임 ≤ 1 commit·5파일 200줄 상한을 지키고 TASK 병렬 묶음 셋이 서로 다른 파일만 만든다(`i3-export`·`i3-import` 는 같은 파일을 두 커밋이 차례로 덧붙인다).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · static 래퍼(tsc·eslint·단위·build, 인수 시험 제외) 5건 green. 바꾼 파일: `support/ui.ts`(KEY_PREFIX_I3·keyI3·visibleTexts·expectEventSeen, i2 Key 설명 주석 정정)·`support/downloads.ts`(신규)·`support/storage.ts`(PairSeed·v2Store·seedV2Store)·`support/browser.ts`(eventParamKeys). 결과 줄: `GATE_VERIFY_RESULT=green checks=5 sha=279497d` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 기존 export 의 이름·시그니처는 바꾸지 않고 새 export 만 더함 | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | - |
| 2 | V2 충족 · static 래퍼 5건 green. 바꾼 파일(모두 신규): `support/mapping-fixtures.ts`·`support/persist.ts`·`support/html.ts`. 결과 줄: `GATE_VERIFY_RESULT=green checks=5 sha=279497d` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 신규 파일이라 기존 심볼 변경 없음 | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | - |
| 3 | V2 충족 · static 래퍼 5건 green. V4 충족 · static Grep(`keyI2('0[123]', '(…13개 요소)'` 와 문자열로 쓴 `ux.order_excel_courier_converter_i2.0N.<요소>` 두 패턴) 0건(옮기기 전 36줄). 바꾼 파일: `support/flows.ts`(3줄)·`order-to-courier.test.ts`(5줄)·`i2-pairs.test.ts`(7줄)·`i2-mappings.test.ts`(12줄)·`i2-unlock.test.ts`(9줄), 각 파일 import 에 `keyI3` 추가·머리 주석 한 줄. 결과 줄: `GATE_VERIFY_RESULT=green checks=5 sha=279497d` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). `flows.ts` export 시그니처는 그대로, 변환 버튼 Key 글자만 바뀜(caller 는 5절 Grep 으로 갈음) | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | - |
| 4 | V2 충족 · static 래퍼 5건 green. V3(허용 키) 충족 · static: `privacy.test.ts` 10 의 `ALLOWED_PARAM_KEYS` 와 `i2-unlock.test.ts` 313 의 `allowed` 를 Read 로 대조해 `direction·market·courier·row_count·mapping_source·feature·place·pair_count·result` 아홉이다. `git diff -U0` 에서 `test(`·`TC-order` 가 든 줄이 하나도 바뀌지 않아 시험 이름·TC-ID 는 그대로다. 바꾼 파일: `privacy.test.ts`·`i2-unlock.test.ts`. 결과 줄: `GATE_VERIFY_RESULT=green checks=5 sha=279497d` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 시험 파일 안의 지역 상수만 바뀌어 export 변경 없음 | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | - |
| 5 | V2 static 충족 · 이 파일의 `cd apps/web && npx tsc --noEmit`·`npx eslint test/acceptance/i3-export.test.ts` 오류 0(래퍼는 메인이 돌린다). V1 integration(TC-001·010) 미실행 · satisfied: not-yet(메인이 빌드 뒤 `npm run test:acceptance` 리포트로 확인). 바꾼 파일: `i3-export.test.ts`(신규) | skip: 신규 시험 파일이라 export 변경 없음 | 해당 없음(앱 코드 변경 없음. 새 시험은 red-first 이고 첫 단언은 두 시험 모두 변환 버튼(i3) 안 보임) | 테스트: `apps/web/test/acceptance/i3-export.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 static 충족 · 5행과 같은 tsc·eslint 오류 0. V1 integration(TC-002) 미실행 · satisfied: not-yet(메인이 실행). 바꾼 파일: `i3-export.test.ts`(TC-002 덧붙임) | skip: 신규 시험 파일이라 export 변경 없음 | 해당 없음(앱 코드 변경 없음. 첫 단언은 `03.screen_title` 글자 null) | 테스트: `apps/web/test/acceptance/i3-export.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1<br>테스트 이름: 제목 1개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V1·화면 동작 대응(가·나 두 문맥은 TC 원문이 한 시험 안에서 비교하게 정했다)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V2 static 충족 · `npx tsc --noEmit`·`npx eslint test/acceptance/i3-import.test.ts` 오류 0. V1 integration(TC-003·004) 미실행 · satisfied: not-yet(메인이 실행). 바꾼 파일: `i3-import.test.ts`(신규) | skip: 신규 시험 파일이라 export 변경 없음 | 해당 없음(앱 코드 변경 없음. 첫 단언은 TC-003 이 문맥 A 의 변환 버튼(i3) 안 보임, TC-004 가 `expectVisibleCount(03.mapping_row, 3)` 0) | 테스트: `apps/web/test/acceptance/i3-import.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음(TC-004 제목의 「자리」 는 TC 원문 이름이라 그대로 둔다)<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·화면 동작 대응<br>주석 문체: i3-import.test.ts:191 「자리」(TC-004 원문 제목) 외 직역·의인화·자리 0건 |
| 8 | V2 static 충족 · 7행과 같은 tsc·eslint 오류 0. V1 integration(TC-005·011) 미실행 · satisfied: not-yet(메인이 실행). 바꾼 파일: `i3-import.test.ts`(TC-005·011 덧붙임) | skip: 신규 시험 파일이라 export 변경 없음 | 해당 없음(앱 코드 변경 없음. 첫 단언은 TC-005 가 `expectVisibleCount(03.mapping_row, 3)` 0, TC-011 이 변환 버튼(i3) 안 보임) | 테스트: `apps/web/test/acceptance/i3-import.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1·화면 동작 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 일부 충족 · static `cd apps/web && npx tsc --noEmit` 오류 0, `npx eslint test/acceptance/i3-privacy.test.ts` 오류 0(다른 워커가 같은 worktree 에서 동시에 작업해 래퍼·`npm ci` 는 돌리지 않음, 메인이 끝나고 돌림). V1 미실행 — 인수 시험은 메인이 `build:acceptance` 뒤 돌려 red 사유를 확인. 바꾼 파일(신규): `apps/web/test/acceptance/i3-privacy.test.ts`. 첫 red 예상: TC-006 은 문맥 A 의 `convertOrderNew` 안 `clickKey` 가 `01.convert_button`(i3) 이 안 보여 expect 단언 실패, TC-013 은 `clickKey` 가 `03.export_button`(i3) 이 안 보여 expect 단언 실패 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 신규 시험 파일이라 export 변경 없음 | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | 테스트: `apps/web/test/acceptance/i3-privacy.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응(task 가 TC 마다 시험 하나를 요구한 인수 시험이라 결함 종류는 화면 동작 판정으로 센다)<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V2 일부 충족 · static `npx tsc --noEmit` 오류 0, `npx eslint test/acceptance/i3-persist.test.ts` 오류 0(래퍼 미실행 사유는 batch 9 와 같음). V1 미실행(메인이 인수 시험 실행). 바꾼 파일(신규): `apps/web/test/acceptance/i3-persist.test.ts`. 첫 red 예상: TC-007 은 첫 경우 `convertOrderNew` 안 `clickKey` 가 `01.convert_button`(i3) 이 안 보여 expect 단언 실패, TC-012 도 1단계 `convertOrderNew` 에서 같은 단언 실패 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 신규 시험 파일이라 export 변경 없음 | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | 테스트: `apps/web/test/acceptance/i3-persist.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응(TC-007 은 네 경우를 한 시험 안에서 차례로 돈다. task 가 TC 마다 시험 하나를 요구해서다)<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V2 일부 충족 · static `npx tsc --noEmit` 오류 0, `npx eslint test/acceptance/i3-og.test.ts` 오류 0(래퍼 미실행 사유는 batch 9 와 같음). V1 미실행(메인이 인수 시험 실행, TC-009 는 golden 층). 바꾼 파일(신규): `apps/web/test/acceptance/i3-og.test.ts`. 첫 red 예상: TC-008 은 `/` 의 `og:image` 개수가 0 이라 expect 단언 실패, TC-009 는 `existsSync(og-image.html)` 이 false 라 expect 단언 실패 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 신규 시험 파일이라 export 변경 없음 | 해당 없음(시험 코드뿐, 앱 코드 변경 없음) | 테스트: `apps/web/test/acceptance/i3-og.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V1 대응<br>주석 문체: 직역·의인화·자리 0건 |

### 메인 세션 마지막 확인 (2026-11-18)

- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3` 결과 `GATE_VERIFY_RESULT=green checks=5 sha=c5f35c3`(B5~B11 파일을 작업 트리에 둔 채 돌렸다). V2 충족.
- V1: `cd apps/web && npx playwright install chromium && npm run build:acceptance` 뒤 `npm run test:acceptance`. 리포트 `apps/web/.ultra/acceptance-report.json` 은 전체 32건, 통과 4건, 실패 28건이다. `TC-order-excel-courier-converter-i3-001`~`013` 이 TC 마다 하나씩 있고 열셋 모두 failed 다. 실패 28건의 `failureMessages` 는 모두 `AssertionError` 로 시작하고 `Test timed out`·`ENOENT`·`Cannot find module` 은 0건이다. V1 충족.
- V1 첫 단언: 변환을 지나는 001·003·006·007·010·011·012 는 `convert_button`(i3) 안 보임, 002 는 `03.screen_title`(i3) 글자 null, 004·005 는 `03.mapping_row`(i3) 0개, 013 은 `03.export_button`(i3) 안 보임, 008 은 `/` 의 `og:image` 출처가 `https://songjang-excel.web.app`(기대 `http://localhost:3000`, ADR-0003 `siteUrl` 기본값), 009 는 `og-image.html` 없음이다.
- V3: 같은 리포트에 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 와 `TC-order-excel-courier-converter-i2-001`~`011` 이 하나씩 있다. `pricing.test.ts` 의 005·006 은 passed 다. 이전 시험 가운데 i2-002·i2-011 도 passed 이고 나머지는 옮긴 Key 가 아직 화면에 없어 red 다(task 2절이 TASK-1 몫으로 둔 red). 허용 키 아홉은 batch 4 행대로다. V3 충족.
- V4: batch 3 행의 Grep 0건. V5: 바뀐 파일은 `apps/web/test/acceptance/` 아래와 이 구현 문서뿐이다(QA 역할 규칙이 이 문서 경로를 task 소유로 본다).

### 사전 리뷰 반영 (2026-11-18)

- TC-005: 「다시 열어도 같다」 를 같은 문맥의 새 페이지에서 보고, 맞는 파일은 오류가 떠 있는 원래 페이지에 넣는다. 전에는 다시 연 페이지에 넣어 「오류가 사라진다」 가 늘 통과했다(`i3-import.test.ts`).
- TC-002: 「열 맞춤 파일」 제목을 `03.transfer_panel` 안에서 글자가 정확히 같은 요소로 찾는다. 두 버튼이 패널 안에 있는지도 본다. 전에는 버튼 글자 「열 맞춤 파일 내려받기」 에도 들어맞았다(`i3-export.test.ts`).
- TC-009: 제목 요소를 「자식이 없는 요소」 대신 「같은 글자인 자식이 없는 가장 깊은 요소」 로 찾는다. 글자 일부를 `span` 으로 감싼 마크업도 원문 「글자가 정확히 … 인 요소」 를 채운다(`i3-og.test.ts`).
- TC-001 품목명 지적은 원문과 다를 수 있는 계획 쪽 문제라 시험을 바꾸지 않고 미결 사안 표에 올렸다.

### Refs 고침 (2026-11-18)

- 검증이 `refs_missing`·`refs_unqualified` 로 막았다. 앞 커밋과 PR 본문이 짧은 꼴 `Refs: TASK-0d` 만 적어서다.
- 시험 코드는 바꾸지 않고 이 기록을 담은 커밋 하나를 더했다. 그 커밋의 마지막 문단(Co-Authored-By 와 같은 문단)에 긴 꼴 `Refs: TASK-order-excel-courier-converter-i3-0d` 를 둔다.
- 3절 로드맵의 「메시지 끝에 `Refs: TASK-0d`」 는 계획 당시 글이라 그대로 두고 이 소절이 고친 사실을 적는다.

## N. Notes

- 입력 사본: `context/TASK-0d.md`(test-plan 1·4·5절, TC 원문 001~013, CIC-0015 환경), `context/TASK-0a.md` 2절(ADR-0003 6절 시그니처), `brief.md` 4.1~4.3(Key·문구). 형식 참고로 `impl/TASK-0a.md` 를 읽었다(다른 task 의 판단은 가져오지 않았다).
- 이 문서를 쓴 뒤 `python3 ~/.ai-config/scripts/verify_gate_mapping.py order-excel-courier-converter-i3 TASK-0d` 마지막 줄이 `GATE_MAPPING=green` 인지 확인한다. V1·V3 의 integration 행은 래퍼가 돌리지 않는 리포트 기반 확인이라 메인 세션이 마지막 batch 뒤 직접 돌린다(`apps/web/out/` 이 시험 빌드여야 한다).
- brief 4.1~4.3 에 없어서 쓰지 못한 TC 는 없다. 단, 「열 맞춤 파일」 패널 제목에는 Key 가 없어 TC-002 는 `03.transfer_panel` 글자에 든 것으로 본다(A2). TC-014(device_manual)는 쓰지 않는다.
- 같은 본문을 초안 파일로 따로 쓰지 않았다.
