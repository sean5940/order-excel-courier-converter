# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 여기 없는 심볼은 지금 Source 코드(ADR-0001 6절)가 정본이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0002-browser-decrypt-pair-store.md` | `82b6916f1adb22a6e155367c249ce9b6d21db1f0` |
| Product `epics/order-excel-courier-converter-i2/test-plan.md` | `165d01a69401c916df886869204cfd38474e961f` |

## 2. ADR-0002 6절 공개 API 시그니처(원문)

경로는 Source 저장소 기준이고 앱 루트는 `apps/web` 이다. 여기 없는 심볼은 ADR-0001 6절 그대로다. 화면 요소는 이번 증분 `ux/keys.md` 의 Key 를 `data-ux-key` 로 단다.
응답 타입에 필수 칸을 더하지 않는다. `ReadError` 와 `AnalyticsEvent` 는 유니온 갈래를 더할 뿐이고 기존 갈래 꼴은 그대로라 기존 객체를 통째로 견주는 시험은 깨지지 않는다. `mapping-store.ts` 의 v1 쓰기 함수(`saveMapping`)와 `matchSaved` 는 없앤다. 그 둘을 부르는 기존 단위 시험은 같은 task 가 새 함수로 옮긴다. 이전 증분 인수 시험 가운데 잠긴 파일 안내 패널(`locked_guide`)과 이전 Key 를 보는 것은 이번 증분 화면에서 사라지므로 QA 가 옮긴다.

```text
apps/web/lib/catalog.ts
  // 기존 MARKETS·COURIERS·라벨·Direction·Feature 그대로
  export function pairLabel(market: Market, courier: Courier): string   // 「스마트스토어와 CJ대한통운」, 조사는 라벨별 고정 표

apps/web/lib/excel/decrypt.ts          // 새 파일
  export type EncryptionKind = 'agile' | 'unsupported'
  export function encryptionKind(data: ArrayBuffer): EncryptionKind | null
    // null 이면 암호 없음. EncryptionInfo 판 4.4 면 agile, 그 밖의 암호 표지(다른 판·읽을 수 없는 머리·xls FILEPASS)나
    // globalThis.crypto?.subtle 이 없으면 unsupported
  export type UnlockResult =
    | { ok: true; data: ArrayBuffer }                                 // 풀린 .xlsx 바이트
    | { ok: false; reason: 'wrong_password' | 'unsupported' }
  export async function unlockWorkbook(data: ArrayBuffer, password: string,
    opts?: { subtle?: SubtleCrypto }): Promise<UnlockResult>
    // 검증 해시가 다르면 wrong_password, agile 이 아니거나 XML·스트림을 읽지 못하면 unsupported. 예외를 던지지 않는다.
    // 암호와 결과 바이트를 어디에도 남기지 않는다

apps/web/lib/excel/read.ts
  export type ReadError =
    | { kind: 'not_excel' }
    | { kind: 'encrypted' }                 // 이제 agile(풀 수 있음)만 뜻한다
    | { kind: 'encrypted_unsupported' }     // 새 갈래
    | { kind: 'no_rows' }
  // parseDataFile·parseTemplateFile·readFile 시그니처 그대로. 암호 파일은 encryptionKind 로 위 두 갈래 가운데 하나를 돌려준다
  export function isEncryptedWorkbook(data: ArrayBuffer): boolean    // 그대로(encryptionKind(data) !== null)

apps/web/lib/excel/convert.ts
  // 그대로(MappingPair·ColumnMapping·suggestMapping·findMissingColumns·convertRows·convertInChunks·writeWorkbook·resultFileName)

apps/web/lib/mapping-store.ts
  // 유지: SavedMapping(v1 꼴), mappingStorageKey, loadMapping(v1 읽기, 옮기기에만 쓴다), FIRST_CONVERT_KEY, recordConvert
  // 없앰: saveMapping, matchSaved
  export const MAPPING_STORE_KEY = 'oecc.mappings.v2'
  export type StoredMapping = { mapping: ColumnMapping; savedAt: string }       // savedAt 은 ISO 문자열
  export type SavedPair = { id: string; market: Market; courier: Courier; lastUsedAt: string;
    mappings: Partial<Record<Direction, StoredMapping>> }
  export type MappingStoreV2 = { version: 2; pairs: SavedPair[] }
  export type StoreFailure = { ok: false; reason: 'storage_unavailable' }
  export function pairId(market: Market, courier: Courier): string             // `${market}:${courier}`
  export function loadStore(storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure
    // v2 가 없으면 v1 두 키를 옮겨 v2 를 쓰고 돌려준다. v1 은 지우지 않는다. 깨진 v2·v1 JSON 은 빈 저장본·건너뜀
  export function listPairs(store: MappingStoreV2): SavedPair[]                  // 매핑이 하나 이상인 짝, lastUsedAt 내림차순
  export function getStoredMapping(store: MappingStoreV2, id: string, direction: Direction): StoredMapping | null
  export function savePairMapping(market: Market, courier: Courier, direction: Direction, mapping: ColumnMapping,
    now: Date, storage?: Storage): { ok: true; store: MappingStoreV2; pairAdded: boolean } | StoreFailure
    // 그 짝·방향을 바꾸거나 더하고 lastUsedAt 을 now 로. pairAdded 는 저장 전 짝이 하나 이상이고 이 짝이 새로 생겼을 때만 true
  export function updatePairMapping(id: string, direction: Direction, pairs: MappingPair[],
    storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure | { ok: false; reason: 'not_found' }
    // 관리 화면 고치기. pairs 의 source 는 저장된 sourceHeaders 안의 값이나 null 이어야 하고 아니면 그 줄을 null 로 둔다
  export function deletePairMapping(id: string, direction: Direction,
    storage?: Storage): { ok: true; store: MappingStoreV2 } | StoreFailure    // 두 방향이 모두 없어지면 짝을 지운다
  export type StoredMatch =
    | { kind: 'none' }
    | { kind: 'applied'; mapping: ColumnMapping }        // mapping.sourceHeaders 는 올린 파일 머리글로 바꾼 값
    | { kind: 'missing'; columns: string[] }
  export function matchStored(stored: StoredMapping | null, sourceHeaders: string[]): StoredMatch
  export const LOCKED_DAY_KEY = 'oecc.locked_day.v1'
  export function recordLocked(now: Date, storage?: Storage): void        // Asia/Seoul 날짜(YYYY-MM-DD)만 적는다
  export function isLockedDay(now: Date, storage?: Storage): boolean      // 적힌 날짜가 now 의 Asia/Seoul 날짜와 같은가

apps/web/lib/analytics.ts
  // ALLOWED_PARAM_KEYS·MappingSource·sanitizeParams·track 그대로
  export type AnalyticsEvent =
    | /* ADR-0001 의 여섯 갈래 그대로 */
    | { name: 'file_locked'; params: { direction: Direction; market: Market } }
    | { name: 'file_unlocked'; params: { direction: Direction; market: Market } }
    | { name: 'locked_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
    | { name: 'pair_add'; params: { market: Market; courier: Courier } }
    | { name: 'multi_market_preregister'; params: { feature: 'multi_market' } }

apps/web/lib/preregister.ts
  // 시그니처 그대로. 성공이고 feature 가 multi_market 이면 preregister_submit 뒤에 multi_market_preregister 를 한 번 더 보낸다

apps/web/components/ConvertScreen.tsx
  export function ConvertScreen(props: { direction: Direction }): JSX.Element
    // UX-i2-01(to_courier)·UX-i2-02(to_market). 상태 empty·default·loading·error·new-pair·locked·wrong-password·unsupported
    // 변환을 마치면 순서대로 savePairMapping → convert_complete → (repeat_convert) → (locked_convert) → (pair_add)

apps/web/components/PasswordPanel.tsx  // 새 파일. UX Key password_panel 이하
  export function PasswordPanel(props: { direction: Direction; status: 'idle' | 'opening' | 'wrong';
    onUnlock: (password: string) => void; onReupload: () => void }): JSX.Element
    // 비제어 type=password 입력란(autocomplete="off"). onUnlock 을 부른 뒤 입력란을 비운다

apps/web/components/MappingsScreen.tsx // 새 파일. UX-i2-03 의 목록·edit·delete-confirm·empty·error
  export function MappingsScreen(): JSX.Element

apps/web/app/page.tsx              // '/', metadata 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 를 더한다
apps/web/app/mappings/page.tsx     // '/mappings' 새 경로. export const metadata = { robots: { index: false, follow: true }, ... }
                                   // 제목·저장 위치 안내는 서버 컴포넌트 정적 HTML, <MappingsScreen /> 은 클라이언트
apps/web/app/sitemap.ts            // 그대로('/mappings' 를 넣지 않는다)
apps/web/app/llms.txt/route.ts     // 그대로('/mappings' 를 넣지 않는다)

apps/web/types/xlsx-populate.d.ts  // 시험 전용 devDependency 의 타입 선언(declare module 'xlsx-populate')
```

이 task 의 갈래: 위에서 「없앰」 두 함수와 `isEncryptedWorkbook` 의 새 정의, `preregister.ts` 의 동작, `app/page.tsx` metadata 는 구현 task(TASK-1·TASK-2) 몫이다. 이 task 는 새 심볼을 스텁으로 더하고 기존 동작을 그대로 둔다(TASK-0a 2절).

## 3. ADR-0002 2절 「시험 자료」(원문)

- **시험 자료**: Agile 암호 파일은 Node 에서 devDependency `xlsx-populate@1.21.0`(MIT)의 `outputAsync({ password })` 로 시험 때 만든다. 이 패키지는 앱 번들에 들지 않는다(ESLint `no-restricted-imports` 로 `app/`·`components/`·`lib/` 에서 막는다). 풀 수 없는 방식 파일은 `XLSX.CFB` 로 `EncryptionInfo` 머리를 Standard(3.2)로 쓴 컨테이너를 만든다. 단위 시험의 `unlockWorkbook` 은 Node 20 이상의 `globalThis.crypto.subtle` 로 돈다.

## 4. ADR-0002 7절 해당 체크(원문)

### CIC-0007 린트
checks: AC-order-excel-courier-converter-i2-003

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예. ADR-0001 의 `fetch`·`XMLHttpRequest`·`sendBeacon` 제한에 `no-console`(error)과 앱 코드에서 `xlsx-populate` import 금지를 더한다.

### CIC-0008 단위 시험
checks: AC-order-excel-courier-converter-i2-001, AC-order-excel-courier-converter-i2-002, AC-order-excel-courier-converter-i2-004, AC-order-excel-courier-converter-i2-006, AC-order-excel-courier-converter-i2-007, AC-order-excel-courier-converter-i2-008

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다. `encryptionKind`·`unlockWorkbook`(맞는 암호·틀린 암호·Standard 머리)과 저장본 v2(옮기기·pairAdded·고치기·지우기·matchStored)를 본다.

### CIC-0009 정적 빌드
checks: AC-order-excel-courier-converter-i2-006

- job: .github/workflows/ci.yml#build
- 명령: `cd apps/web && npm ci && npm run build`
- 필수: 예. `out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다.

## 5. test-plan 이 이 task 의 상수를 직접 쓰는 곳(원문 발췌)

- 1절: 「v2 키 `oecc.mappings.v2` 는 넣지 않는다.」, 「키는 `lib/mapping-store.ts` 의 `mappingStorageKey(direction)`, 값은 같은 파일이 유지하는 `SavedMapping`(ADR-0001 6절 v1 꼴)로 시험 코드가 타입 검사를 받으며 만든다.」
- TC-010 4단계: 「시험이 끝날 때 localStorage 의 `oecc.locked_day.v1` 값이 `2026-12-01` 꼴 날짜 문자열 하나다.」
