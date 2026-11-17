# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 여기 없는 심볼은 지금 Source 코드(ADR-0001·0002 6절)가 정본이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0003-mapping-file-persist-og.md` | `c4b3280692f5d97e4facab91f35b1383e8c8d275` |

## 2. ADR-0003 6절 공개 API 시그니처(원문)

경로는 Source 저장소 기준이고 앱 루트는 `apps/web` 이다. 여기 없는 심볼은 ADR-0001·0002 6절 그대로다. 화면 요소는 이번 증분 `ux/keys.md` 의 Key 를 `data-ux-key` 로 단다(다시 올리지 않은 요소는 이전 증분 값).
기존 응답 타입에 필수 칸을 더하지 않는다. `AnalyticsEvent` 는 유니온 갈래를 더하고 `ALLOWED_PARAM_KEYS` 는 끝에 셋을 덧붙일 뿐이다. 다만 `ALLOWED_PARAM_KEYS` 를 통째로 견주는 단위 시험과 「모든 이벤트 키가 여섯 안」 을 보는 이전 증분 인수 시험(TC-order-excel-courier-converter-i2-003 꼴)은 깨지므로, 목록을 늘리는 task 가 단위 시험을, QA 가 인수 시험을 같은 증분에서 아홉 목록으로 옮긴다. `updatePairMapping` 은 시그니처가 그대로이고 시각을 바꾸지 않게 동작만 ADR-0002 문장에 맞춘다.

```text
apps/web/lib/mapping-file.ts            // 새 파일
  export const MAPPING_FILE_FORMAT = 'oecc-column-mappings'
  export const MAPPING_FILE_VERSION = 1
  export const MAPPING_FILE_MAX_BYTES = 1_048_576
  export type MappingFilePair = { market: Market; courier: Courier;
    mappings: Partial<Record<Direction, ColumnMapping>> }               // 방향 하나 이상
  export type MappingFileV1 = { format: typeof MAPPING_FILE_FORMAT; version: 1; pairs: MappingFilePair[] }
  export function buildMappingFile(store: MappingStoreV2): MappingFileV1
    // listPairs 순서. 짝마다 market·courier 와 방향별 sourceHeaders·targetHeaders·pairs(target·source)만 이름으로 골라 옮긴다
  export function serializeMappingFile(file: MappingFileV1): Uint8Array   // JSON.stringify(file, null, 2) 의 UTF-8 바이트
  export function mappingFileName(now: Date): string                       // '열맞춤_' + Asia/Seoul YYYYMMDD + '.json'
  export type ParseMappingFileResult = { ok: true; file: MappingFileV1 } | { ok: false; reason: 'invalid' }
  export function parseMappingFile(bytes: ArrayBuffer): ParseMappingFileResult
    // 2절 꼴 검사를 모두 본다. 0 바이트·상한 초과·UTF-8 아님·JSON 아님·칸 하나라도 틀림이면 invalid. 예외를 던지지 않는다
  export async function readMappingFile(file: File): Promise<ParseMappingFileResult>
    // file.size 가 0 이거나 MAX_BYTES 초과면 읽지 않고 invalid, 아니면 file.arrayBuffer() 를 parseMappingFile 에 넘긴다
  export type ExportResult = { ok: true; pairCount: number } | { ok: false; reason: 'storage_unavailable' | 'empty' }
  export function exportAllMappings(now: Date, storage?: Storage): ExportResult
    // loadStore → buildMappingFile → downloadBytes(serializeMappingFile, mappingFileName(now))
    // → track({ name: 'mapping_export', params: { pair_count } }). 짝 0 이면 내려받지 않고 empty

apps/web/lib/mapping-store.ts
  // ADR-0002 의 v2 심볼 그대로. updatePairMapping 은 lastUsedAt·savedAt 을 바꾸지 않는다(ADR-0002 2절에 맞춤)
  export function savedPairCount(store: MappingStoreV2): number          // listPairs(store).length
  export type ImportSummary = { pairCount: number; added: number; replaced: number }   // pairCount = added + replaced
  export function importPairs(file: MappingFileV1, now: Date, storage?: Storage):
    { ok: true; store: MappingStoreV2; summary: ImportSummary } | StoreFailure
    // 같은 짝은 파일에 든 방향만 바꾸고 lastUsedAt 유지(replaced), 없는 짝은 lastUsedAt=now 로 더함(added),
    // 들여온 방향의 savedAt=now. 파일에 없는 짝·방향은 그대로. 한 번에 쓰고 실패하면 저장본을 바꾸지 않는다
  export const IMPORT_DAY_KEY = 'oecc.import_day.v1'
  export function recordImport(now: Date, storage?: Storage): void       // Asia/Seoul 날짜(YYYY-MM-DD)만 적는다
  export function isImportDay(now: Date, storage?: Storage): boolean     // 적힌 날짜가 now 의 Asia/Seoul 날짜와 같은가

apps/web/lib/persist.ts                 // 새 파일
  export type PersistOutcome = 'already' | 'granted' | 'denied' | 'unsupported' | 'skipped'
  export async function requestPersistenceOnce(manager?: StorageManager): Promise<PersistOutcome>
    // manager 기본값 globalThis.navigator?.storage. 페이지 로드에서 두 번째 부름부터 skipped.
    // persisted() 가 true 면 persist() 를 부르지 않고 already, persist 가 없으면 unsupported,
    // persist() 가 false·예외면 denied. 던지지 않고 결과를 화면·이벤트·저장소에 쓰지 않는다
  export function resetPersistenceOnceForTest(): void

apps/web/lib/analytics.ts
  export const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature',
    'place', 'pair_count', 'result'] as const
  export type ExportPlace = 'result' | 'mappings'
  export type ImportResult = 'ok' | 'invalid'
  export type AnalyticsEvent =
    | /* ADR-0001 의 여섯 갈래와 ADR-0002 의 다섯 갈래 그대로 */
    | { name: 'mapping_export_offer'; params: { place: ExportPlace; pair_count: number } }
    | { name: 'mapping_export'; params: { pair_count: number } }
    | { name: 'mapping_import'; params: { result: ImportResult; pair_count: number } }   // invalid 면 pair_count 0
    | { name: 'mapping_import_ok'; params: { pair_count: number } }
    | { name: 'import_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  // sanitizeParams·track 시그니처 그대로. place·result 는 위 열거값만, pair_count 는 0 이상 정수만 남긴다

apps/web/lib/site.ts                    // 새 파일. sitemap·robots·llms.txt·layout 이 운영 주소를 이 함수 하나로 읽는다
  export function siteUrl(): string       // SDLC_SITE_URL → SITE_BASE_URL → 'http://localhost:3000', 끝 '/' 없음

apps/web/lib/og.ts                      // 새 파일
  export const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: '송장 엑셀 변환기', type: 'image/png' } as const

apps/web/components/ConvertScreen.tsx
  export function ConvertScreen(props: { direction: Direction }): JSX.Element
    // UX-i3-01(to_courier)·UX-i3-02(to_market). 변환 완료 순서는 2절 「지표」. 저장 성공 뒤 결과 패널에 ExportOffer 를 그린다

apps/web/components/ExportOffer.tsx      // 새 파일. 결과 패널(result_panel·result_title·export_note·export_button)
  export function ExportOffer(props: { direction: Direction; pairCount: number }): JSX.Element
    // pairCount 0 이면 제목만. 마운트 동안 처음 pairCount>0 으로 그려질 때 mapping_export_offer(place result) 한 번.
    // 버튼은 exportAllMappings(new Date())

apps/web/components/MappingTransfer.tsx  // 새 파일. 03 의 「열 맞춤 파일」 패널(transfer_panel 이하 import_* 까지)
  export function MappingTransfer(props: { pairCount: number; onImported: (store: MappingStoreV2) => void }): JSX.Element
    // 내려받기 버튼은 pairCount>0 일 때만. 처음 보일 때 mapping_export_offer(place mappings) 한 번.
    // 들여오기: readMappingFile → importPairs → mapping_import(ok)·mapping_import_ok·recordImport → onImported
    //         꼴 틀림 → mapping_import(invalid), import_error. 저장 실패 → 이벤트 없음, i2 저장 공간 오류 문구

apps/web/components/MappingsScreen.tsx
  export function MappingsScreen(): JSX.Element   // 목록 위에 MappingTransfer. 저장 공간 막힘이면 MappingTransfer 를 숨긴다

apps/web/app/layout.tsx              // export const metadata 에 metadataBase: new URL(siteUrl())
apps/web/app/page.tsx                // '/', metadata.openGraph.images [OG_IMAGE], twitter { card: 'summary_large_image', images: [OG_IMAGE.url] }
apps/web/app/reverse/page.tsx        // '/reverse', 위와 같다
apps/web/app/pricing/page.tsx        // '/pricing', 위와 같다
apps/web/app/mappings/page.tsx       // 그대로(noindex, Open Graph 이미지 없음)
apps/web/public/og-image.png         // 1200×630 PNG, DESIGN.md 「공유 이미지」 꼴
apps/web/scripts/og-image/og-image.html, render.mjs
  // node scripts/og-image/render.mjs → public/og-image.png. 사람이·task 가 손으로 돌리고 CI 는 돌리지 않는다. console 을 쓰지 않는다
```

이 task 는 위 가운데 `mapping-file.ts`·`mapping-store.ts` 새 심볼·`persist.ts`·`analytics.ts`·`site.ts`·`og.ts`·`ExportOffer.tsx`·`MappingTransfer.tsx` 의 export 를 스텁으로 둔다. `ConvertScreen`·`MappingsScreen`·`app/**`·`public/`·`scripts/` 는 고치지 않는다.

## 3. ADR-0003 2절 「지표」 첫 문단(원문)

- **지표**(REQ-order-excel-courier-converter-i3-003, AC-order-excel-courier-converter-i3-006, analytics-spec): 이벤트는 여전히 `lib/analytics.ts` 의 `track` 하나로만 보낸다. 매개변수 허용 목록에 `place`(`result`·`mappings`)·`pair_count`(0 이상 정수)·`result`(`ok`·`invalid`) 셋을 더해 아홉이다. 새 이벤트는 `mapping_export_offer`·`mapping_export`·`mapping_import` 와 판정용 파생 이벤트 `mapping_import_ok`·`import_convert` 다.

## 4. ADR-0003 7절 해당 체크(원문)

### CIC-0012 린트
checks: AC-order-excel-courier-converter-i3-006

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예. ADR-0001·0002 의 네트워크 API 제한(`fetch`·`XMLHttpRequest`·`sendBeacon` 은 `lib/preregister.ts`·`lib/consent.ts` 밖 금지)과 `no-console` 이 매핑 파일 코드에도 걸린다. 앱 코드(`app/`·`components/`·`lib/`)에서 `@fontsource/*` import 를 막는 줄을 `no-restricted-imports` 에 더한다.

### CIC-0013 단위 시험
checks: AC-order-excel-courier-converter-i3-002, AC-order-excel-courier-converter-i3-004, AC-order-excel-courier-converter-i3-005, AC-order-excel-courier-converter-i3-006, AC-order-excel-courier-converter-i3-007, AC-order-excel-courier-converter-i3-008

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다. `buildMappingFile`(허용 칸만)·`parseMappingFile`(꼴마다 invalid)·`importPairs`(바꾸기·더하기·남기기·순서 유지·실패 때 그대로)·`updatePairMapping`(시각 유지)·`requestPersistenceOnce`(already·denied·unsupported·두 번째 skipped)와 `public/og-image.png` 의 IHDR 1200×630 을 본다.

## 5. ADR-0003 2절 「Open Graph 이미지」 의 글꼴 문장(원문 발췌)

> 글꼴은 DESIGN.md 대로 Noto Sans KR(OFL)을 devDependency `@fontsource/noto-sans-kr` 의 woff2 로 싣는다. 빌드나 CI 는 이 스크립트를 돌리지 않고 커밋한 PNG 를 정적 파일로 낸다.
