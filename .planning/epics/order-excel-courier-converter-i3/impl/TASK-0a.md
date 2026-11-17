<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i3
task-id: TASK-0a
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 세 번째 증분 인터페이스 스텁·허용 매개변수 아홉·글꼴 devDependency·린트 규칙

## 판정 요약

- 만드는 것: ADR-0003 6절의 새 심볼(`mapping-file.ts`·`persist.ts`·`site.ts`·`og.ts`·`ExportOffer`·`MappingTransfer`·`mapping-store.ts` 새 심볼)을 기본값만 돌려주는 스텁으로 더하고, 이벤트 허용 매개변수를 여섯에서 아홉으로 늘려 `sanitizeParams` 가 새 세 키를 거르게 하며(단위 시험 포함), `@fontsource/noto-sans-kr` 정확한 판을 devDependency 로 넣고 앱 코드의 `@fontsource/*` import 를 ESLint 로 막는다. 화면 동작은 바꾸지 않는다. batch 4개.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정은 없다. 아래 두 가정만 확인한다.
  - 기본값 1: `sanitizeParams` 는 `place`·`result` 를 `ENUM_VALUES` 에, `pair_count` 를 `row_count` 와 같은 정수 분기에 넣는다(task 2절이 세 키의 거르기를 함께 넣으라고만 했고 방식은 정하지 않았다).
  - 기본값 2: 글꼴은 `npm install --save-dev --save-exact @fontsource/noto-sans-kr` 가 받은 최신 안정판을 캐럿 없이 박는다(판 번호는 이 문서를 쓸 때 레지스트리를 조회하지 못해 적지 않았다. 워커가 설치 뒤 package.json 에서 `^`·`~` 가 없는지 확인한다).
- 남은 위험: ADR-0003 6절의 `updatePairMapping`(시각 유지) 동작 변경은 task 2절 범위에 없고 「회귀 나는 것」에 `v2 함수 동작` 이 들어 있어 이 task 는 건드리지 않는다. 그 변경이 TASK-1 몫인지 이 문서는 확인하지 못했다(다른 TASK 파일을 읽지 않는다). 허용 목록을 아홉으로 늘리는 것이 이전 증분 인수 시험(`privacy.test.ts` 의 지역 상수 여섯)과 어긋나지 않는 것은 새 키를 보내는 코드가 아직 없어서다(옮기는 일은 TASK-0d).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 스텁 본문은 task 2절 「스텁 규칙」 값 그대로다. 판정 로직(꼴 검사·들여오기·영구화)을 넣지 않는다. 그래서 결함 종류 다섯 중 이 task 가 새로 쓰는 것은 `sanitizeParams` 의 `pair_count` 정수 경계(0 이상·정수)와 `place`·`result` 열거 걸러내기뿐이다. 새 시험 파일은 없고 기존 `analytics.test.ts` 에 케이스를 더한다(batch 1). 스텁 batch(2·3)는 판정이 없어 시험을 더하지 않고 `api-shape.test.ts` 의 `expectTypeOf` 만 더한다.
- A2: `expectTypeOf` 불일치는 vitest 런타임이 아니라 `tsc --noEmit` 이 잡는다(이전 증분 batch 2 자가검증에서 확인된 사실). 그래서 `api-shape.test.ts` 를 건드리는 batch(1~3)는 `--only` 로 중간 점검을 하더라도 커밋 전에 전체 래퍼를 돌린다.
- A3: 스텁의 안 쓰는 인자는 `_` 로 시작하는 이름을 쓴다(`eslint.config.mjs` 의 `@typescript-eslint/no-unused-vars` 가 `argsIgnorePattern: '^_'`). 인자 이름은 타입 동일성에 영향이 없다.
- A4: `mapping-file.ts` 와 `mapping-store.ts` 는 서로의 타입을 쓴다(`buildMappingFile(store: MappingStoreV2)`, `importPairs(file: MappingFileV1, ...)`). 둘 다 `import type` 으로만 가져와 런타임 순환을 만들지 않는다. 지금 `mapping-store.ts` 는 `./catalog`·`./excel/convert` 만 가져오고 있다.
- A5: `lib/site.ts` 의 `siteUrl` 은 `lib/seo.ts` 의 같은 이름 함수와 다른 모듈에 있어 이름 충돌이 없다. 아무도 부르지 않는다(sitemap·robots·llms.txt·layout 은 계속 `seo.ts` 의 것을 쓴다, 옮기기는 TASK-2). `api-shape.test.ts` 는 `import type * as Site from './site'` 로 가져온다.
- A6: 스텁 컴포넌트 두 개는 `'use client'` 를 맨 위에 두고(TASK-1 이 훅을 쓰는 클라이언트 컴포넌트가 된다. 이전 증분 `MappingsScreen` 스텁도 같다) 빈 `<div />` 를 돌려준다. `data-ux-key` 를 달지 않고 어디에도 마운트하지 않는다. 화면에 붙이는 일은 TASK-1 이다. 새 화면·뷰를 띄우는 task 가 아니라 컨테이너 대안 비교는 해당 없다.
- A7: V7 은 코드 batch 커밋 범위의 `git diff --name-only` 로 대조한다. 이 구현 문서와 자가검증 기록은 `.planning/` 아래 별도 문서 커밋이라 대조에서 뺀다(이전 증분과 같은 관례, 구현 문서는 커밋 대상).
- A8: batch 를 4개로 쪼갰다. 코드 파일이 한 번에 8개(스텁 새 파일 6 + `mapping-store.ts` + `api-shape.test.ts`)가 되면 5개 상한을 넘기고, 책임도 「열 맞춤 파일·영구화」와 「사이트·화면 스텁」으로 갈려서다. 전체 줄 수는 150줄 안팎이다.

## 2. 영향 파일

task 2절 「영향 모듈·디렉토리」 의 13개와 같다. 기존 파일 7개는 Read 로 확인했고, 새 파일 6개는 Glob 으로 이름이 아직 없고 부모 디렉토리(`apps/web/lib/`·`apps/web/components/`)가 있음을 확인했다. 쓰는 심볼의 실재: `seoulDateString`(`lib/excel/convert.ts`)·`downloadBytes`(`lib/download.ts`)는 스텁이 부르지 않아 필요 없다. `apps/web/lib/og-colors.ts` 는 이미 있는 다른 파일이라 `lib/og.ts` 와 겹치지 않는다. `@fontsource` 는 이 저장소 package.json·lock 어디에도 아직 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/analytics.ts` | 수정 | `ALLOWED_PARAM_KEYS` 끝에 셋, `ExportPlace`·`ImportResult`, `AnalyticsEvent` 다섯 갈래, `ENUM_VALUES` 에 `place`·`result`, `sanitizeParams` 의 정수 분기에 `pair_count` | read |
| `apps/web/lib/analytics.test.ts` | 수정 | 허용 목록을 통째로 견주는 시험을 아홉으로, 새 키 거르기 시험 | read |
| `apps/web/lib/api-shape.test.ts` | 수정 | batch 1~3 이 각자 단언을 더한다(`ALLOWED_PARAM_KEYS` 아홉 튜플·새 타입·새 시그니처) | read |
| `apps/web/lib/mapping-file.ts` | 신규 | 상수 셋·타입 다섯·함수 여섯 스텁 | read |
| `apps/web/lib/mapping-store.ts` | 수정 | `savedPairCount`·`ImportSummary`·`importPairs`·`IMPORT_DAY_KEY`·`recordImport`·`isImportDay` 스텁. 기존 v1·v2 함수는 그대로 | read |
| `apps/web/lib/persist.ts` | 신규 | `PersistOutcome`·`requestPersistenceOnce`·`resetPersistenceOnceForTest` 스텁 | read |
| `apps/web/lib/site.ts` | 신규 | `siteUrl` 스텁(`''`) | read |
| `apps/web/lib/og.ts` | 신규 | `OG_IMAGE` 상수(사본 그대로) | read |
| `apps/web/components/ExportOffer.tsx` | 신규 | 빈 `<div />` 스텁, 마운트 안 함 | read |
| `apps/web/components/MappingTransfer.tsx` | 신규 | 빈 `<div />` 스텁, 마운트 안 함 | read |
| `apps/web/package.json` | 수정 | `devDependencies` 에 `@fontsource/noto-sans-kr` 정확한 판(`@eslint/eslintrc` 다음, `@tailwindcss/postcss` 앞). `dependencies` 에 넣지 않는다 | read |
| `apps/web/package-lock.json` | 수정 | `npm install` 이 만든 변경분만(생성 파일, 손으로 고치지 않는다) | read |
| `apps/web/eslint.config.mjs` | 수정 | 이미 있는 `xlsxPopulateRule`(`no-restricted-imports`) 에 `@fontsource/*` 를 더한다 | read |

**손대지 말 것**: `components/ConvertScreen.tsx`·`components/MappingsScreen.tsx`·`components/LockedFeatures.tsx`·`components/PricingScreen.tsx`·`components/ConsentBanner.tsx`·`components/convert/*`·`components/mappings/*`, `lib/analytics.ts` 의 `track`·동의 큐(`setAnalyticsGate`·`PENDING_LIMIT`)와 기존 여섯 키의 거르기 동작, `lib/mapping-store.ts` 의 v1·v2 함수 본문(특히 `updatePairMapping` 의 `savedAt` 처리), `lib/seo.ts`·`lib/og-colors.ts`·`app/**`(`app/og.png/route.tsx` 포함)·`public/`·`scripts/`, `apps/web/test/` 전체(QA 소유, `acceptance/privacy.test.ts` 의 지역 상수 `ALLOWED_PARAM_KEYS` 포함), `.github/`, `ultra.config.json`. 의존성은 `@fontsource/noto-sans-kr` 하나만 더한다.

## 3. Commit 로드맵

네 batch 모두 커밋 메시지 끝에 `Refs: TASK-0a` 줄을 둔다. 커밋은 포함 파일만 `git add` 한다(`out/`·`.ultra/`·`.next/` 는 더하지 않는다). 검증은 게이트 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3` 로만 돈다(`~` 를 풀지 않는다). `--only <시험 파일>` 은 batch 안 중간 점검용이고 커밋 전에는 `--only` 없이 전체를 돌린다. 테스트 러너·tsc·eslint 를 직접 부르지 않는다. 이 순서(1 → 4)로 각 커밋이 단독으로 tsc green 이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 허용 매개변수 아홉과 새 이벤트 다섯 갈래 | `apps/web/lib/analytics.ts`, `apps/web/lib/analytics.test.ts`, `apps/web/lib/api-shape.test.ts` | 새 시험 파일: `apps/web/lib/analytics.test.ts`(결함 종류 중 경계값·null 빈값을 이 batch 가 새로 쓴다). 작업 중 `--only apps/web/lib/analytics.test.ts`, 커밋 전 전체 래퍼. `api-shape.test.ts` 의 아홉 튜플·`AnalyticsEvent` 열여섯 갈래 단언은 tsc 가 판정 |
| 2 | 열 맞춤 파일·저장본 새 심볼·영구화 스텁 | `apps/web/lib/mapping-file.ts`, `apps/web/lib/mapping-store.ts`, `apps/web/lib/persist.ts`, `apps/web/lib/api-shape.test.ts` | 판정 로직 없는 스텁이라 새 시험 없음(A1). 커밋 전 전체 래퍼(tsc 가 `expectTypeOf` 판정). 기존 `mapping-store.test.ts` 가 그대로 통과 |
| 3 | 사이트·Open Graph 상수·컴포넌트 스텁 | `apps/web/lib/site.ts`, `apps/web/lib/og.ts`, `apps/web/components/ExportOffer.tsx`, `apps/web/components/MappingTransfer.tsx`, `apps/web/lib/api-shape.test.ts` | 새 시험 없음(A1). 커밋 전 전체 래퍼. 이어 Grep 으로 `<ExportOffer`·`<MappingTransfer` 0줄(V4) |
| 4 | 글꼴 devDependency와 린트 규칙 | `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/eslint.config.mjs` | 전체 래퍼(`npm ci` 가 lock 일치를 판정, `npm run build` 까지). 이어 임시 import 두 줄로 규칙 동작 점검(아래 batch 4 상세), V5·V6·V7 대조 |

### batch 1 상세

`analytics.ts`: 아래처럼 바꾼다. 나머지(`track`·`send`·`setAnalyticsGate`·`measurementId`)는 그대로다.

```ts
export const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature',
  'place', 'pair_count', 'result'] as const
export type ExportPlace = 'result' | 'mappings'
export type ImportResult = 'ok' | 'invalid'
// AnalyticsEvent 끝에 다섯 갈래를 더한다
  | { name: 'mapping_export_offer'; params: { place: ExportPlace; pair_count: number } }
  | { name: 'mapping_export'; params: { pair_count: number } }
  | { name: 'mapping_import'; params: { result: ImportResult; pair_count: number } }
  | { name: 'mapping_import_ok'; params: { pair_count: number } }
  | { name: 'import_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
// ENUM_VALUES 에 더한다
  place: ['result', 'mappings'],
  result: ['ok', 'invalid'],
// sanitizeParams: 정수 분기를 두 키가 함께 쓴다
    if (key === 'row_count' || key === 'pair_count') {
```

`mapping_import` 의 `invalid` 면 `pair_count` 0 은 호출하는 쪽(TASK-1) 약속이라 타입에 넣지 않는다(사본 그대로).

`analytics.test.ts`(기존 시험 문장·단언은 지우지 않는다):

- 첫 시험 `허용 키에 열거값과 정수만 담으면 그대로 돌려준다` 의 `params` 에 `place: 'result'`·`pair_count: 2`·`result: 'ok'` 를 더해 아홉 키를 통째로 견준다(task 2절 「허용 목록을 통째로 견주는 시험을 아홉으로」).
- 새 시험 `place·result 가 열거 안 값이면 남고 열거 밖이면 빠진다`: `{ place: 'mappings', result: 'invalid' }` 가 그대로 남고, `{ place: 'x', result: 'x' }`·`{ place: 3, result: null }` 는 `{}`.
- 새 시험 `pair_count 가 0 이상 정수이면 0 도 남는다`: `0`·`2` 가 남는다.
- 새 시험 `pair_count 가 음수·소수·NaN·무한대·문자열·null 이면 그 키가 빠진다`: `[-1, 1.5, NaN, Infinity, '2', null]` 를 돌며 `{}`(기존 `row_count` 시험과 같은 꼴).
- V2 가 적은 `sanitizeParams({ place: 'result', pair_count: 2, result: 'ok' })` 가 세 값을 남기는 케이스는 위 첫 시험이 포함하지만, V2 문구를 그대로 확인하도록 세 키만 넣은 한 줄 단언을 `place·result 가 ...` 시험 안에 첫 단언으로 둔다. 시험 이름에 구현 용어를 끌어오지 않고 동료에게 말하듯 쓴다(`~/.ai-config/references/korean-writing-style.md`).

`api-shape.test.ts`(batch 1 몫): 지역 사본 `AnalyticsEvent` 에 같은 다섯 갈래를 손으로 더하고(구현에서 끌어오지 않는다, 파일 위 주석의 규약), `type ExportPlace`·`ImportResult` 사본을 더한다. `Analytics.ALLOWED_PARAM_KEYS` 의 기대 타입을 `readonly ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']` 로 바꾸고, `expectTypeOf<Analytics.ExportPlace>().toEqualTypeOf<ExportPlace>()`·`ImportResult` 를 더한다. 같은 batch 에서 안 바꾸면 `ALLOWED_PARAM_KEYS` 단언이 tsc 에서 red 가 된다(그래서 이 파일이 batch 1 에 있다).

### batch 2 상세

`mapping-file.ts`(새 파일, 맨 위 import 는 모두 `import type`. 런타임 import 가 없어 `no-restricted-imports`·순환과 무관):

```ts
import type { Courier, Direction, Market } from './catalog'
import type { ColumnMapping } from './excel/convert'
import type { MappingStoreV2 } from './mapping-store'

export const MAPPING_FILE_FORMAT = 'oecc-column-mappings'
export const MAPPING_FILE_VERSION = 1
export const MAPPING_FILE_MAX_BYTES = 1_048_576
export type MappingFilePair = { market: Market; courier: Courier; mappings: Partial<Record<Direction, ColumnMapping>> }
export type MappingFileV1 = { format: typeof MAPPING_FILE_FORMAT; version: 1; pairs: MappingFilePair[] }
export function buildMappingFile(_store: MappingStoreV2): MappingFileV1 { return { format: MAPPING_FILE_FORMAT, version: 1, pairs: [] } }
export function serializeMappingFile(_file: MappingFileV1): Uint8Array { return new Uint8Array() }
export function mappingFileName(_now: Date): string { return '' }
export type ParseMappingFileResult = { ok: true; file: MappingFileV1 } | { ok: false; reason: 'invalid' }
export function parseMappingFile(_bytes: ArrayBuffer): ParseMappingFileResult { return { ok: false, reason: 'invalid' } }
export async function readMappingFile(_file: File): Promise<ParseMappingFileResult> { return { ok: false, reason: 'invalid' } }
export type ExportResult = { ok: true; pairCount: number } | { ok: false; reason: 'storage_unavailable' | 'empty' }
export function exportAllMappings(_now: Date, _storage?: Storage): ExportResult { return { ok: false, reason: 'empty' } }
```

`MAPPING_FILE_VERSION` 은 `as const` 없이 `const` 선언이라 리터럴 `1`, `MAPPING_FILE_MAX_BYTES` 는 리터럴 `1048576` 로 추론된다. `buildMappingFile` 의 반환 객체는 반환 타입 주석 때문에 `format` 이 리터럴로 좁혀진다.

`mapping-store.ts`: 맨 위에 `import type { MappingFileV1 } from './mapping-file'` 를 더하고, 파일 끝(`isLockedDay` 아래)에 붙인다. 기존 심볼은 한 줄도 고치지 않는다.

```ts
export function savedPairCount(_store: MappingStoreV2): number { return 0 }
export type ImportSummary = { pairCount: number; added: number; replaced: number }
export function importPairs(_file: MappingFileV1, _now: Date,
  _storage?: Storage): { ok: true; store: MappingStoreV2; summary: ImportSummary } | StoreFailure {
  return { ok: false, reason: 'storage_unavailable' }
}
export const IMPORT_DAY_KEY = 'oecc.import_day.v1'
export function recordImport(_now: Date, _storage?: Storage): void {}
export function isImportDay(_now: Date, _storage?: Storage): boolean { return false }
```

`recordImport` 의 빈 본문은 `no-empty-function` 이 켜져 있지 않아 통과한다(이전 증분 `recordLocked` 스텁이 같은 꼴이었다). 린트가 걸리면 본문에 주석 한 줄(`// TASK-1 에서 채운다`)을 둔다.

`persist.ts`(새 파일):

```ts
export type PersistOutcome = 'already' | 'granted' | 'denied' | 'unsupported' | 'skipped'
export async function requestPersistenceOnce(_manager?: StorageManager): Promise<PersistOutcome> { return 'unsupported' }
export function resetPersistenceOnceForTest(): void {}
```

`navigator` 를 건드리지 않는다(task 2절).

`api-shape.test.ts`(batch 2 몫): 위쪽에 `import type * as MappingFile from './mapping-file'`·`import type * as Persist from './persist'` 를 더하고, 지역 사본 `MappingFilePair`·`MappingFileV1`·`ParseMappingFileResult`·`ExportResult`·`ImportSummary`·`PersistOutcome` 을 context/TASK-0a.md 2절에서 손으로 옮긴다. `expectTypeOf` 를 더한다.

- `typeof MappingFile.MAPPING_FILE_FORMAT` = `'oecc-column-mappings'`, `MAPPING_FILE_VERSION` = `1`, `MAPPING_FILE_MAX_BYTES` = `1048576`
- `MappingFile.MappingFilePair`·`MappingFileV1`·`ParseMappingFileResult`·`ExportResult` 가 사본과 같음
- `buildMappingFile` = `(store: MappingStoreV2) => MappingFileV1`, `serializeMappingFile` = `(file: MappingFileV1) => Uint8Array`, `mappingFileName` = `(now: Date) => string`, `parseMappingFile` = `(bytes: ArrayBuffer) => ParseMappingFileResult`, `readMappingFile` = `(file: File) => Promise<ParseMappingFileResult>`, `exportAllMappings` = `(now: Date, storage?: Storage) => ExportResult`
- `MappingStore.savedPairCount` = `(store: MappingStoreV2) => number`, `MappingStore.ImportSummary`, `importPairs` = `(file: MappingFileV1, now: Date, storage?: Storage) => { ok: true; store: MappingStoreV2; summary: ImportSummary } | StoreFailure`, `IMPORT_DAY_KEY` = `'oecc.import_day.v1'`, `recordImport` = `(now: Date, storage?: Storage) => void`, `isImportDay` = `(now: Date, storage?: Storage) => boolean`
- `Persist.PersistOutcome`, `requestPersistenceOnce` = `(manager?: StorageManager) => Promise<PersistOutcome>`, `resetPersistenceOnceForTest` = `() => void`

### batch 3 상세

`site.ts`(새 파일): `export function siteUrl(): string { return '' }`. `process.env` 를 읽지 않는다(스텁, TASK-2 가 채운다).

`og.ts`(새 파일): 사본 그대로.

```ts
export const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: '송장 엑셀 변환기', type: 'image/png' } as const
```

`ExportOffer.tsx`·`MappingTransfer.tsx`(새 파일): 둘 다 맨 위 `'use client'`, `import type { JSX } from 'react'`(`PasswordPanel.tsx` 와 같은 꼴), props 타입에 쓰는 `Direction` 은 `../lib/catalog`, `MappingStoreV2` 는 `../lib/mapping-store` 에서 `import type` 으로 가져온다.

```tsx
export function ExportOffer(_props: { direction: Direction; pairCount: number }): JSX.Element { return <div /> }
export function MappingTransfer(_props: { pairCount: number; onImported: (store: MappingStoreV2) => void }): JSX.Element { return <div /> }
```

파일 안 주석에 `<ExportOffer`·`<MappingTransfer` 글자를 쓰지 않는다(V4 의 Grep 이 0줄이어야 한다). 문자열 리터럴에 `...` 를 쓰지 않는다(`ui_lint` 의 `ascii_ellipsis`).

`api-shape.test.ts`(batch 3 몫): `import type * as Site from './site'`·`Og from './og'`·`ExportOfferModule from '../components/ExportOffer'`·`MappingTransferModule from '../components/MappingTransfer'` 를 더한다. `expectTypeOf<typeof Site.siteUrl>().toEqualTypeOf<() => string>()`, `typeof Og.OG_IMAGE` 가 사본 `{ readonly url: '/og-image.png'; readonly width: 1200; readonly height: 630; readonly alt: '송장 엑셀 변환기'; readonly type: 'image/png' }` 와 같음, `Parameters<typeof ExportOfferModule.ExportOffer>` = `[props: { direction: Direction; pairCount: number }]`, 반환 `JSX.Element`, `Parameters<typeof MappingTransferModule.MappingTransfer>` = `[props: { pairCount: number; onImported: (store: MappingStoreV2) => void }]`, 반환 `JSX.Element`.

### batch 4 상세

- 설치: `cd apps/web && npm view @fontsource/noto-sans-kr version` 으로 최신 안정판을 확인한 뒤 `cd apps/web && npm install --save-dev --save-exact @fontsource/noto-sans-kr@<그 판>`. 끝나면 `git diff --stat` 로 lock 변경이 새 패키지 추가뿐인지 본다(기존 `xlsx` CDN 항목의 `resolved`·`integrity` 나 다른 패키지 판이 바뀌면 lock 을 `git checkout` 으로 되돌리고 다시 시도한다). package.json 의 값에 `^`·`~` 가 없는지, `dependencies` 에 들어가지 않았는지 Read 로 본다. 설치가 권한으로 거부되면 package.json·lock 은 건드리지 않고 `eslint.config.mjs` 만 커밋한 뒤 blockers 로 V1(`npm ci`)·V5(package.json) 미충족을 보고한다.
- `eslint.config.mjs`: 이미 있는 `xlsxPopulateRule`(35~42번째 줄 부근)에 `@fontsource/*` 를 더한다. 같은 `no-restricted-imports` 규칙을 다른 설정 객체에 다시 쓰면 flat config 에서 앞의 것을 덮어쓰므로 새 객체를 만들지 않고 같은 규칙 객체를 고친다. 변수 이름은 두 가지를 막게 되었으니 `appImportRule` 로 바꾸고 사용처(`rules: appImportRule`) 한 곳도 같이 바꾼다.

```js
const fontsourceMessage = '@fontsource 글꼴은 Open Graph 이미지를 굽는 스크립트 전용 devDependency 라 앱 코드에서 쓰지 않는다.'

const appImportRule = {
  'no-restricted-imports': [
    'error',
    {
      paths: [{ name: 'xlsx-populate', message: xlsxPopulateMessage }],
      patterns: [
        { group: ['xlsx-populate/*'], message: xlsxPopulateMessage },
        { group: ['@fontsource/*', '@fontsource/**'], message: fontsourceMessage },
      ],
    },
  ],
}
```

  `files`·`ignores`(`app/`·`components/`·`lib/` 의 `*.ts(x)`, `**/*.test.ts(x)` 제외)는 이미 task V5 가 요구하는 대상이라 그대로 둔다. `no-console`·네트워크 API 제한·`test/**` 블록은 한 줄도 건드리지 않는다. 동적 `import()` 는 이 규칙이 못 잡는다(task 가 `no-restricted-imports` 로 정했다).
- 규칙이 실제로 도는지 in-scope 파일로 점검한다. `lib/catalog.ts` 맨 위에 `import '@fontsource/noto-sans-kr/400.css'` 를 임시로 더하고 래퍼를 돌려 eslint 가 `lib/catalog.ts` 에 `no-restricted-imports` 오류를 내는 것을 본다(래퍼 red 가 정상). 같은 회차에 `lib/api-shape.test.ts` 에도 같은 줄을 임시로 더해 그 파일에는 오류가 없는 것을 본다(시험 파일 제외 확인). 두 임시 줄을 Edit 로 지우고 `git diff` 에 남지 않았는지 확인한 뒤 래퍼를 다시 돌려 green 인지 본다. 임시 줄이 커밋에 섞이지 않게 `git add` 를 포함 파일 3개로만 한다.

## 4. 검증 매핑

V 번호는 task 의 V1~V7 이다. task 가 범위 밖이라 적은 V 가 없어 `out-of-scope` 행은 없다. 검증 명령은 게이트 래퍼 한 줄(batch 중간은 `--only <시험 파일>`)이고, 그 밖의 확인은 시나리오 칸의 Read·Grep·`git diff` 로 한다. V6 은 task 가 적은 스크립트 명령 그대로다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | batch 1 커밋 전 래퍼 전체. `npm ci --prefer-offline`·`tsc --noEmit`·`eslint .` 세 단계 ok(batch 1~3 은 package.json 을 안 바꿔 `npm ci` 는 이전 lock 과 일치) | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0011·0012). |
| V1 | 4 | static | 마지막 batch 에서 래퍼 전체. 새 lock 이 package.json 과 맞는지(`npm ci` 성공), 새 스텁 파일이 `no-unused-vars`·`no-console` 에 안 걸리는지, 바뀐 `no-restricted-imports` 가 기존 `xlsx-populate` 제한을 깨지 않는지 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0011·0012). |
| V2 | 1 | unit | `lib/analytics.test.ts`: 아홉 키를 통째로 견주는 시험, `{ place: 'result', pair_count: 2, result: 'ok' }` 가 세 값을 남김, `place: 'x'`·`result: 'x'` 가 빠짐, `pair_count` 가 `-1`·`1.5` 등에서 빠지고 `0`·`2` 는 남음. 래퍼의 vitest 줄이 `--exclude 'test/acceptance/**'` 로 돌고 `.ultra/test-report.json` 을 만든다. `ALLOWED_PARAM_KEYS` 아홉 튜플 단언은 같은 래퍼의 tsc 가 판정 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0013). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `buildMappingFile`·`parseMappingFile`·`readMappingFile`·`exportAllMappings`·`importPairs`·`savedPairCount`·`recordImport`·`isImportDay`·`requestPersistenceOnce`·`siteUrl`(lib/site.ts)·`ExportOffer`·`MappingTransfer` 의 `expectTypeOf` 가 있고 `ALLOWED_PARAM_KEYS` 의 타입이 아홉 원소 튜플과 같다. `lib/analytics.test.ts` 에 `sanitizeParams({ place: 'result', pair_count: 2, result: 'ok' })` 가 세 값을 남기고 `place: 'x'`·`pair_count: -1`·`pair_count: 1.5`·`result: 'x'` 를 버리는 시험이 있다. |
| V2 | 3 | unit | 마지막 코드 batch 에서 `lib/api-shape.test.ts` 가 위 열두 심볼(batch 2 가 아홉: `buildMappingFile`·`parseMappingFile`·`readMappingFile`·`exportAllMappings`·`importPairs`·`savedPairCount`·`recordImport`·`isImportDay`·`requestPersistenceOnce`, batch 3 이 셋: `siteUrl`·`ExportOffer`·`MappingTransfer`)를 모두 단언하고 `ALLOWED_PARAM_KEYS` 아홉 튜플 단언이 남아 있는지 Read 로 대조한 뒤 래퍼 green(tsc 판정) | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0013). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `buildMappingFile`·`parseMappingFile`·`readMappingFile`·`exportAllMappings`·`importPairs`·`savedPairCount`·`recordImport`·`isImportDay`·`requestPersistenceOnce`·`siteUrl`(lib/site.ts)·`ExportOffer`·`MappingTransfer` 의 `expectTypeOf` 가 있고 `ALLOWED_PARAM_KEYS` 의 타입이 아홉 원소 튜플과 같다. `lib/analytics.test.ts` 에 `sanitizeParams({ place: 'result', pair_count: 2, result: 'ok' })` 가 세 값을 남기고 `place: 'x'`·`pair_count: -1`·`pair_count: 1.5`·`result: 'x'` 를 버리는 시험이 있다. |
| V3 | 4 | integration | 래퍼의 마지막 줄 `npm ci && npm run build` 가 `output: 'export'` 로 `apps/web/out/` 을 만든다. 이어 Glob 으로 `apps/web/out/index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 일곱 개 실재를 본다 | `cd apps/web && npm ci && npm run build` 가 종료 코드 0 이다(CIC-0014). `apps/web/out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(이전과 같다). |
| V4 | 2 | unit | `api-shape.test.ts` 의 사본 단언이 `mapping-file.ts`·`mapping-store.ts`·`persist.ts` 의 export 이름·타입(상수 값 `'oecc-column-mappings'`·`1`·`1048576`·`'oecc.import_day.v1'` 포함)을 사본과 맞댄다(tsc) | `apps/web/lib/`·`apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `grep -rn "<ExportOffer\|<MappingTransfer" apps/web/app apps/web/components` 결과가 0줄이다(아직 마운트하지 않는다). |
| V4 | 3 | unit | 같은 파일이 `site.ts`·`og.ts`(`OG_IMAGE` 값 포함)·`ExportOffer`·`MappingTransfer` 의 `Parameters`·반환 타입을 맞대고 tsc 로 판정한다. 사본의 새 함수·상수·타입을 하나씩 짚어 export 가 있는지 Read 로 대조한다 | `apps/web/lib/`·`apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `grep -rn "<ExportOffer\|<MappingTransfer" apps/web/app apps/web/components` 결과가 0줄이다(아직 마운트하지 않는다). |
| V4 | 3 | static | Grep 으로 `<ExportOffer\|<MappingTransfer` 를 `apps/web/app`·`apps/web/components` 에서 찾아 0줄인지 본다(스텁 파일 주석에 이 글자를 쓰지 않는다) | `apps/web/lib/`·`apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `grep -rn "<ExportOffer\|<MappingTransfer" apps/web/app apps/web/components` 결과가 0줄이다(아직 마운트하지 않는다). |
| V5 | 4 | static | `apps/web/eslint.config.mjs` 를 Read 해 `@fontsource` 를 막는 `no-restricted-imports` 항목, 그 설정 객체의 `files`(`app/`·`components/`·`lib/`)·`ignores`(`*.test.ts(x)`)를 대조한다. `apps/web/package.json` 을 Read 해 `devDependencies` 의 `@fontsource/noto-sans-kr` 가 `^`·`~` 없는 판이고 `dependencies` 에는 없음을 대조한다. 이어 임시 import 점검(batch 4 상세)으로 `lib/catalog.ts` 는 오류, `lib/api-shape.test.ts` 는 무오류임을 래퍼 출력에서 본다 | `apps/web/eslint.config.mjs` 에 `@fontsource` 를 막는 `no-restricted-imports` 항목이 있고 그 대상이 `app/`·`components/`·`lib/` 이며 `*.test.ts(x)` 가 빠져 있다. `apps/web/package.json` 의 `devDependencies` 에 `@fontsource/noto-sans-kr` 가 `^`·`~` 없는 판으로 있고 `dependencies` 에는 없다. |
| V6 | 4 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 를 worktree 루트에서 돌려 종료 코드 0. 새 `.tsx` 두 개의 문자열에 `...`·영문 대문자 라벨·`#` 색이 없는지 먼저 본다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V7 | 4 | static | 네 batch 코드 커밋 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i3...HEAD` 를 돌려 출력이 2절 표의 13개 경로의 부분집합이고 `.github/`·`apps/web/test/`·`apps/web/app/` 로 시작하는 경로가 없는지 대조한다. `.planning/` 의 구현 문서 커밋은 대조에서 뺀다(A7). `out/`·`.ultra/` 가 섞였으면 커밋에서 뺀다 | `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이다. `.github/`·`apps/web/test/`·`apps/web/app/` 아래 경로가 없다. |

## 5. 리스크·트레이드오프

- 리스크 1(`sanitizeParams` 예외): 새 키를 `ALLOWED_PARAM_KEYS` 에만 넣으면 `ENUM_VALUES[key].includes` 가 `undefined` 를 불러 예외가 난다. 대응: batch 1 이 `place`·`result` 를 `ENUM_VALUES` 에, `pair_count` 를 정수 분기에 한 번에 넣는다. 세 키의 거르기 시험이 같은 batch 에 있다.
- 리스크 2(공용 심볼 fan-in): graphify skip 사유: graphify MCP 가 연결 실패(`CONNECTION_CLOSED`)이고 worktree 에서 막혀 단일 파일 Grep 으로 갈음했다. 바뀌는 공용 심볼은 `analytics.ts` 의 `AnalyticsEvent`·`ALLOWED_PARAM_KEYS`·`sanitizeParams`(이 이름을 쓰는 파일 10개 중 시험이 아닌 호출부는 `PricingScreen`·`LockedFeatures`·`ConvertScreen`·`components/convert/state.ts`·`lib/consent.ts`·`lib/preregister.ts` 여섯 caller)다. caller 가 5 를 넘지만 호환성 전략으로 처리한다. 유니온에 갈래만 더하고 `ALLOWED_PARAM_KEYS` 끝에만 덧붙이며 `track`·`sanitizeParams` 시그니처와 기존 여섯 키 동작이 그대로라 기존 호출부는 컴파일·동작이 변하지 않는다. `ALLOWED_PARAM_KEYS` 를 import 해 쓰는 곳은 `analytics.ts` 와 `api-shape.test.ts` 둘뿐이다(`test/acceptance/privacy.test.ts` 는 지역 상수를 따로 둔다). `mapping-store.ts` 는 12개 파일이 가져오지만 새 export 만 더하고 기존 심볼을 바꾸지 않는다. 나머지는 모두 신규 파일이다. 대조: caller 0 판정은 쓰지 않았다(Grep 이 실제 호출부를 열거했다).
- 리스크 3(허용 목록 아홉과 인수 시험): QA 소유 `test/acceptance/privacy.test.ts` 가 지역 상수 여섯으로 「모든 이벤트 키가 여섯 안」 을 본다. 새 키를 보내는 코드가 아직 없어 이 task 에서는 깨지지 않는다. TASK-1 이 새 이벤트를 보내기 전에 TASK-0d 가 그 시험을 아홉으로 옮겨야 한다(task Notes 의 남은 위험과 같다).
- 리스크 4(type-only 순환): `mapping-file.ts` ↔ `mapping-store.ts` 가 서로의 타입을 쓴다. 대응: 둘 다 `import type` 이라 번들·런타임 순환이 없다(A4). `tsc` 와 `npm run build` 가 둘 다 통과해야 batch 2 완료다.
- 리스크 5(lock 오염): `npm install` 이 CDN 배포본 `xlsx` 항목의 해시를 다시 쓰거나 다른 패키지 판을 올릴 수 있다. 대응: batch 4 설치 뒤 `git diff --stat` 확인과 되돌리기, 래퍼 첫 줄 `npm ci --prefer-offline` 이 실제 일치를 판정한다. 새 패키지가 레지스트리에서 새로 받아져야 해서 오프라인이면 `npm ci` 가 실패할 수 있고 그때는 blockers 로 보고한다.
- 리스크 6(`@fontsource/*` 패턴 범위): `no-restricted-imports` 의 `group` 은 gitignore 꼴이라 `@fontsource/*` 가 `@fontsource/noto-sans-kr/400.css` 같은 깊은 경로까지 잡는지 구현에 따라 다를 수 있다. 대응: `@fontsource/**` 를 함께 적고 batch 4 의 임시 import 점검이 깊은 경로(`@fontsource/noto-sans-kr/400.css`)로 오류가 나는지 직접 본다.
- 리스크 7(`next build` 가 타입·린트를 함께 본다): 스텁 하나의 오류가 V3 빌드까지 막는다. 대응: batch 마다 전체 래퍼를 돌린다(A2).
- 트레이드오프: batch 를 4개로 쪼개 커밋이 늘지만 각 커밋이 단독 green 이고 5파일 상한을 지킨다(A8). `siteUrl` 이 두 모듈(`seo.ts`·`site.ts`)에 같은 이름으로 잠시 공존하는 것은 TASK-2 가 옮길 때까지의 의도된 중복이다.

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
| 1 | V1 충족 · static 래퍼 전체 `npm ci --prefer-offline`·`tsc --noEmit`·`eslint .` ok(GATE_VERIFY_RESULT=green)<br>V2 충족 · unit `apps/web/lib/analytics.test.ts`(아홉 키 통째 견주기, `{ place: 'result', pair_count: 2, result: 'ok' }` 세 값 유지, `place: 'x'`·`result: 'x'` 탈락, `pair_count` `-1`·`1.5` 등 탈락과 `0`·`2` 유지) + 같은 래퍼 tsc 가 `api-shape.test.ts` 의 `ALLOWED_PARAM_KEYS` 아홉 튜플·`ExportPlace`·`ImportResult`·`AnalyticsEvent` 열여섯 갈래 단언을 판정. 열두 심볼 중 이 batch 몫은 아홉 튜플 단언뿐이고 나머지는 batch 2·3 | `mcp__graphify__get_neighbors` 는 연결 실패(`CONNECTION_CLOSED`)로 못 불렀다. skip: graphify MCP 연결 실패, 단일 파일 Grep 으로 갈음(5절 리스크 2: `AnalyticsEvent`·`ALLOWED_PARAM_KEYS`·`sanitizeParams` caller 여섯, 호환성 전략: 유니온에 갈래만 더하고 키 목록 끝에만 덧붙여 시그니처와 기존 여섯 키 동작은 그대로) | 판별자: `sanitizeParams` 의 `key === 'row_count' \|\| key === 'pair_count'` 에서 `\|\| key === 'pair_count'` 를 임시로 빼고 `--only apps/web/lib/analytics.test.ts` 실행. 결과 red 4건 실패(`pair_count` 가 열거 분기로 가 `ENUM_VALUES[key]` 가 `undefined` 라 `TypeError: Cannot read properties of undefined (reading 'includes')` 와 `pair_count: 0` 이 빠짐). 원래 코드로 되돌린 뒤 전체 래퍼 green | 테스트: `apps/web/lib/analytics.test.ts` ← V2 — 새 케이스 3개 + 기존 1개 수정 / 경계값 2·null 빈값 1(수정한 첫 시험은 허용 키 아홉 개 통째 견주기로 새 키 셋이 목록에 들어갔는지 보는 것)<br>테스트 이름: 제목 4개 대조(`허용 키에 열거값과 정수만 담으면 그대로 돌려준다`(기존, 단언만 아홉 키로), `place·result 가 열거 안 값이면 남고 열거 밖이면 빠진다`, `pair_count 가 0 이상 정수이면 0 도 남는다`, `pair_count 가 음수·소수·NaN·무한대·문자열·null 이면 그 키가 빠진다`), 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개 신규, 모두 V2·결함 종류 대응. `pair_count` 정수 경계는 기존 `row_count` 시험과 같은 꼴이지만 키가 달라 같은 변이를 서로 못 잡으므로(위 revert-to-red 에서 `pair_count` 분기만 뺐을 때 기존 `row_count` 시험은 통과) 둘 다 둔다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 래퍼 전체 ok(GATE_VERIFY_RESULT=green)<br>V2 충족 · unit 해당 없음(판정 로직 없는 스텁, A1). 같은 래퍼 tsc 가 `api-shape.test.ts` 의 새 단언을 판정<br>V4 충족 · unit `apps/web/lib/api-shape.test.ts`(tsc 판정): `mapping-file.ts`·`mapping-store.ts`·`persist.ts` 새 export 이름·타입(상수 `'oecc-column-mappings'`·`1`·`1048576`·`'oecc.import_day.v1'` 포함)을 사본과 맞댐. 기존 `mapping-store.test.ts` 는 그대로 통과(래퍼 vitest ok). 새 두 컴포넌트 `<ExportOffer`·`<MappingTransfer` 마운트 0줄 확인은 batch 3 몫 | 새 export 만 더하고 기존 심볼의 시그니처·이름은 바꾸지 않았다(`mapping-store.ts` 가져오는 파일 12개는 영향 없음). 4a 의 호출 조건(기존 공용 심볼 변경)에 해당하지 않아 graphify 를 부르지 않았다. 참고로 graphify MCP 는 연결 실패(`CONNECTION_CLOSED`) 상태다 | 판별자: `mapping-file.ts` 의 `MAPPING_FILE_MAX_BYTES` 를 `1_048_576` 에서 `1_048_577` 로 임시 변경 후 전체 래퍼. 결과 red: `tsc` 가 `lib/api-shape.test.ts(187,77): error TS2344 ... Expected: literal number: 1048576, Actual: literal number: 1048577`. 원래 값으로 되돌린 뒤 전체 래퍼 green. 이 red 회차 vitest 에서 `lib/excel/decrypt.test.ts` 3건이 30초 시간 초과로 떨어졌다(이 batch 가 안 건드린 파일, 병렬 부하로 인한 흔들림으로 보이며 되돌린 뒤 다음 회차 래퍼에서는 통과했다) | 테스트: 미작성 — 이 batch 는 판정 로직이 없는 스텁이라 결함 종류 다섯 중 새로 쓰는 것이 없다(A1). `api-shape.test.ts` 에 `expectTypeOf` 단언만 더했고 tsc 가 판정한다(기존 시험 문장 변경 없음)<br>테스트 이름: 새 `it` 없음, 기존 제목 1개 그대로<br>케이스 판단: 시나리오 0개 = 케이스 0개 신규<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static 래퍼 전체 ok(GATE_VERIFY_RESULT=green)<br>V2 충족 · unit `apps/web/lib/api-shape.test.ts`: Read 로 batch 2 의 아홉 심볼(`buildMappingFile`·`parseMappingFile`·`readMappingFile`·`exportAllMappings`·`importPairs`·`savedPairCount`·`recordImport`·`isImportDay`·`requestPersistenceOnce`)과 batch 3 의 셋(`siteUrl`·`ExportOffer`·`MappingTransfer`) 단언, `ALLOWED_PARAM_KEYS` 아홉 튜플 단언이 모두 있음을 대조했고 래퍼 tsc·vitest green<br>V4 충족 · unit `apps/web/lib/api-shape.test.ts`(tsc 판정: `site.ts`·`og.ts`(`OG_IMAGE` 값 포함)·`ExportOffer`·`MappingTransfer` 의 `Parameters`·반환 타입) + static Grep `<ExportOffer\|<MappingTransfer` 를 `apps/web/app`·`apps/web/components` 에서 찾아 0줄 | 새 파일뿐이고 기존 export 는 안 바꿨다. 4a 의 호출 조건에 해당하지 않아 graphify 를 부르지 않았다(graphify MCP 는 `CONNECTION_CLOSED` 연결 실패 상태) | 판별자: `og.ts` 의 `width: 1200` 을 `1201` 로 임시 변경 후 전체 래퍼. 결과 red: `tsc` 가 `lib/api-shape.test.ts(222,7): error TS2344 ... Expected: literal number: 1200, Actual: literal number: 1201`. 원래 값으로 되돌린 뒤 전체 래퍼 green | 테스트: 미작성 — 이 batch 는 판정 로직이 없는 상수·스텁이라 결함 종류 다섯 중 새로 쓰는 것이 없다(A1). `api-shape.test.ts` 에 `expectTypeOf` 단언만 더했고 tsc 가 판정한다(기존 시험 문장 변경 없음)<br>테스트 이름: 새 `it` 없음, 기존 제목 1개 그대로<br>케이스 판단: 시나리오 0개 = 케이스 0개 신규<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · static 래퍼 전체 `npm ci --prefer-offline`·`tsc --noEmit`·`eslint .` ok(GATE_VERIFY_RESULT=green, 새 lock 으로 `npm ci` 성공)<br>V3 충족 · integration 래퍼 마지막 줄 `npm ci && npm run build` ok, Glob 으로 `apps/web/out/` 의 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 일곱 개 실재 확인<br>V5 충족 · static `apps/web/eslint.config.mjs` Read: 이미 있던 `no-restricted-imports` 객체(`appImportRule`)에 `@fontsource/*`·`@fontsource/**` 패턴을 더했고 그 설정 객체의 `files`(`app/`·`components/`·`lib/`)·`ignores`(`*.test.ts(x)`)는 그대로. `apps/web/package.json` Read: `devDependencies` 의 `@fontsource/noto-sans-kr` 가 `5.3.1`(`^`·`~` 없음), `dependencies` 에는 없음. 임시 import 점검 결과: `lib/catalog.ts` 에 `import '@fontsource/noto-sans-kr/400.css'` 를 넣자 eslint 가 `no-restricted-imports` 오류를 냈고(깊은 경로도 걸림), 같은 줄을 넣은 `lib/api-shape.test.ts` 는 오류가 없었다. 두 줄을 지우고 `git diff` 에서 사라진 것을 확인<br>V6 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0(출력 없음)<br>V7 충족 · static `git diff --name-only origin/epic/order-excel-courier-converter-i3...HEAD`(batch 1~3 커밋)가 영향 파일 표 10개 + 구현 문서이고, batch 4 의 `package.json`·`package-lock.json`·`eslint.config.mjs` 를 더하면 표의 13개 경로 전부다. `.github/`·`apps/web/test/`·`apps/web/app/` 경로 없음. `out/`·`.ultra/` 는 gitignore 라 섞이지 않음 | 새 export 없음, 기존 공용 심볼 변경 없음(설정·의존성만). skip: 4a 조건 해당 없음, graphify MCP 는 `CONNECTION_CLOSED` 연결 실패 상태 | 판별자: 이 batch 의 새 규칙이 `@fontsource` import 를 막는지 임시 import 로 확인(위 V5). 규칙을 되돌린 빨간불은 따로 만들지 않았다. 임시 import 가 있는 회차는 래퍼 eslint·빌드가 `lib/catalog.ts` 에서 red 였고 지운 뒤 green 으로 돌아왔다. 첫 회차 vitest 에서 `lib/excel/decrypt.test.ts` 의 시간 초과(30초)가 있었고 이 파일은 이 batch 가 건드리지 않는다. `--only apps/web/lib/excel/decrypt.test.ts` 단독은 green 이었고 전체 래퍼를 다시 돌리자 green 이었다(병렬 부하로 인한 흔들림) | 테스트: 미작성 — 이 batch 는 설정·의존성 변경이라 결함 종류 다섯 중 새로 쓰는 것이 없다(A1). 규칙은 임시 import 점검으로 확인했다<br>테스트 이름: 새 `it` 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개 신규<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 입력 사본: `.planning/epics/order-excel-courier-converter-i3/context/TASK-0a.md`(ADR-0003 2절 「지표」·6절·7절·2절 글꼴 문장). 스택 참고: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(스텁에는 화면 요소가 없어 이 문서를 쓰며 읽지 않았다).
- 이 문서를 쓰는 동안 Bash 가 막혀 있어 `verify_gate_mapping.py` 를 돌리지 못했다. 게이트 칸은 다섯 값(`unit`·`static`·`integration`)만 썼고 모든 V(V1~V7)에 행이 있음을 손으로 확인했다. 워커·오케스트레이터가 `python3 ~/.ai-config/scripts/verify_gate_mapping.py order-excel-courier-converter-i3 TASK-0a` 로 `GATE_MAPPING=green` 을 한 번 확인한다.
- `eslint.config.mjs` 에는 이전 증분이 넣은 `no-console`·`xlsx-populate` 제한·`test/**` 블록이 이미 있다. 이 task 는 그 위에 `@fontsource/*` 만 얹는다.
- 이 task 는 TASK-0d(인수 시험)가 컴파일되도록 새 심볼을 열어 두는 것이 목적이다. 새 이벤트 다섯 갈래를 실제로 보내는 코드와 `updatePairMapping` 의 시각 유지 동작은 이 task 밖이다.
