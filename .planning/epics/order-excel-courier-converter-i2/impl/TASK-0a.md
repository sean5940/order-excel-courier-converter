<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 두 번째 증분 인터페이스 스텁·시험 의존성·린트 규칙

## 판정 요약

- 만드는 것: ADR-0002 6절 새 심볼(`decrypt.ts`·`pairLabel`·저장본 v2 함수·`AnalyticsEvent` 다섯 갈래·`PasswordPanel`·`MappingsScreen`·`/mappings` 경로)을 기본값만 돌려주는 스텁으로 더하고, `xlsx-populate@1.21.0` devDependency·`.d.ts`·ESLint 규칙(`no-console`·`xlsx-populate` import 금지)을 넣는다. 기존 동작과 이전 증분 화면은 그대로다. batch 3개.
- 지금 판정할 것:
  - `ReadError` 에 `encrypted_unsupported` 를 더하면 `components/convert/state.ts`(79·100번째 줄 `issue: { kind: result.error.kind, ... }`)의 타입 검사가 깨진다. `Issue.kind` 가 `'not_excel' | 'no_rows' | 'encrypted'` 만 받기 때문이다. state.ts 는 task 2절·V7 이 고치지 말라고 한 파일이다. 이 문서는 `read.ts` 안에서 `ReadResult`·`parseTemplateFile` 의 오류 타입에서만 새 갈래를 빼는 방식으로 푼다(런타임 변화 0). 그러면 `ReadResult`·`TemplateResult` 타입이 context/TASK-0a.md 2절 사본(`ReadResult` 그대로)과 다르다(V4 문구 「타입이 사본과 같다」 와 어긋난다). 대안은 state.ts `Issue.kind` 에 토큰 하나를 더하는 것이고 이쪽이 사본과 맞지만 V7 의 파일 목록에 state.ts 를 더해야 한다. 어느 쪽으로 갈지 정한다(기본값: read.ts 좁힘, TASK-1 이 `readTable` 이 새 갈래를 돌려주기 시작할 때 걷는다).
  - `no-console` 을 `error` 로 켜면 QA 소유 `test/acceptance/fixtures/make-encrypted.mjs`(`console.error`·`console.log` 두 군데)가 `npx eslint .` 에서 걸린다. task 는 `test/` 를 고치지 말라고 했으므로 기존 `test/**` 블록에서 `no-console` 만 끈다(앱 코드 `app/`·`components/`·`lib/` 는 `error`). task 원문에 없는 예외다.
- 워커 판정(2026-11-17): 첫 항목은 기본값(read.ts 좁힘)으로 간다. state.ts 를 고치면 V7 이 깨지고, 좁힘은 런타임 변화가 없으며 TASK-1 이 `Issue.kind` 와 함께 걷는다. 두 번째 항목은 위 방식대로 `test/**` 에서만 `no-console` 을 끈다.
- 남은 위험: 인수 시험이 쓰는 `xlsx-populate` 타입 면은 TASK-0d 가 어떤 멤버를 쓰는지 몰라 넉넉히 선언하며, 모자라면 TASK-0d 에서 타입 오류로 드러난다.
- 설치: 문서를 쓸 때는 allowlist 에 `npm install` 이 없어 보였으나 워커가 `cd apps/web && npm install --save-dev --save-exact xlsx-populate@1.21.0` 을 돌려 성공했다. lock 변경은 `xlsx-populate`·`jszip`·`lie`·`immediate`·`pako`·`setimmediate` 와 jszip 하위 판 추가뿐이고 기존 항목은 바뀌지 않았다(`git diff -U0` 확인).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- A1: 새 심볼은 context/TASK-0a.md 2절 사본 그대로의 이름·타입으로 더하고 본문은 task 2절 「스텁 규칙」 표의 기본값만 돌려준다. 판정 로직을 넣지 않는다(복호·짝 저장은 TASK-1, 화면은 TASK-2). 그래서 이 task 는 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정) 중 어느 것도 새로 쓰거나 고치지 않고, 새 시험 파일도 없다. 시험은 기존 `lib/api-shape.test.ts` 에 `expectTypeOf` 를 더하는 것뿐이다.
- A2: `expectTypeOf` 의 불일치는 vitest 런타임이 아니라 `tsc --noEmit` 이 잡는다(vitest 는 타입 검사 모드가 아니다). 그래서 V2·V4 의 타입 단언은 batch 마다 전체 게이트 래퍼(tsc 포함)를 돌려야 의미가 있다.
- A3: 스텁의 안 쓰는 인자는 `_` 로 시작하는 이름으로 쓴다. `eslint.config.mjs` 가 `@typescript-eslint/no-unused-vars` 에 `argsIgnorePattern: '^_'` 를 걸어 놓았기 때문이다. 인자 이름은 타입 동일성에 영향이 없다.
- A4: `isEncryptedWorkbook`·`saveMapping`·`matchSaved`·`ConvertScreen`·`components/convert/*` 는 한 줄도 고치지 않는다. `isEncryptedWorkbook` 를 `encryptionKind(data) !== null` 로 바꾸는 것과 두 함수를 없애는 것은 TASK-1 몫이다(context 2절 마지막 문단).
- A5: `app/mappings/page.tsx` 의 `metadata` 는 `lib/seo.ts` 의 `pageMetadata()` 를 쓰지 않고 인라인으로 쓴다. `pageMetadata` 는 `SeoPage = 'home' | 'reverse' | 'pricing'` 만 받고 canonical·openGraph 를 채우는데, `/mappings` 는 색인에서 빼는 화면이라 필요 없고 `seo.ts`(영향 목록 밖)·`SITE_PATHS`(`sitemap.ts`·`llms.txt` 가 이 표로 쪽 목록을 만든다)를 건드리면 안 된다. 제목에 `SERVICE_NAME`(`lib/seo.ts` 의 기존 export)만 가져다 쓴다.
- A6: `/mappings` 는 화면 안 요소가 아니라 라우트다. brief·TASK 가 `/mappings` 를 정했고(UXDR-0003) 정적 HTML 이 필요해서(CIC-0009 `out/mappings/index.html`) 대안인 모달·바텀시트·화면 안 패널은 URL 로 들어올 수 없고 정적 파일이 안 생겨 배제한다. 여기서는 껍데기만 만든다.

## 2. 영향 파일

task 2절 「영향 모듈·디렉토리」 의 13개와 같다. 기존 파일은 Read 로, 새 파일은 부모 디렉토리 실재와 이름 충돌 없음을 확인했다(`apps/web/types/`·`apps/web/app/mappings/` 는 아직 없고 새로 만든다. `tsconfig.json` 의 `include` 가 `**/*.ts` 라 `types/xlsx-populate.d.ts` 는 따로 등록하지 않아도 잡힌다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/package.json` | 수정 | `devDependencies` 에 `"xlsx-populate": "1.21.0"` 정확한 판(알파벳 순으로 `vitest` 다음). `dependencies` 에는 넣지 않는다 | read |
| `apps/web/package-lock.json` | 수정 | `npm install` 이 만든 변경분만(생성 파일, 손으로 고치지 않는다) | read |
| `apps/web/types/xlsx-populate.d.ts` | 신규 | `declare module 'xlsx-populate'` 환경 선언. TASK-0d 가 쓰는 `fromDataAsync`·`fromBlankAsync`·`outputAsync({ password })` 를 타입 검사가 받게 한다 | read |
| `apps/web/eslint.config.mjs` | 수정 | `no-console` error, 앱 코드의 `xlsx-populate` import 금지(시험 파일 제외), `test/**` 에서 `no-console` 끔 | read |
| `apps/web/lib/excel/decrypt.ts` | 신규 | `EncryptionKind`·`encryptionKind`·`UnlockResult`·`unlockWorkbook` 스텁 | read |
| `apps/web/lib/excel/read.ts` | 수정 | `ReadError` 에 `encrypted_unsupported` 갈래만 더하고 `ReadResult`·`parseTemplateFile` 오류 타입에서 새 갈래를 뺀다(판정 요약) | read |
| `apps/web/lib/catalog.ts` | 수정 | `pairLabel` 스텁 | read |
| `apps/web/lib/mapping-store.ts` | 수정 | v2 상수·타입·함수 스텁. v1 쪽(`SavedMapping`·`mappingStorageKey`·`loadMapping`·`saveMapping`·`matchSaved`·`FIRST_CONVERT_KEY`·`recordConvert`)은 그대로 | read |
| `apps/web/lib/analytics.ts` | 수정 | `AnalyticsEvent` 유니온에 다섯 갈래. `ALLOWED_PARAM_KEYS`·`ENUM_VALUES`·`sanitizeParams`·`track` 은 그대로 | read |
| `apps/web/components/PasswordPanel.tsx` | 신규 | props 시그니처만 맞춘 빈 `<div/>` 스텁 | read |
| `apps/web/components/MappingsScreen.tsx` | 신규 | 빈 `<div/>` 스텁(클라이언트 컴포넌트) | read |
| `apps/web/app/mappings/page.tsx` | 신규 | `/mappings` 서버 컴포넌트 껍데기와 `metadata` | read |
| `apps/web/lib/api-shape.test.ts` | 수정 | 새 시그니처의 `expectTypeOf` 와, 바뀐 `ReadError`·`ReadResult`·`TemplateResult`·`AnalyticsEvent` 사본 | read |

**손대지 말 것**: `components/ConvertScreen.tsx`·`components/convert/*`(특히 `state.ts`·`IssuePanel.tsx`)·`LockedFeatures`·`PricingScreen`·`ConsentBanner`, `lib/consent.ts`, `lib/seo.ts`·`app/sitemap.ts`·`app/llms.txt/route.ts`(`/mappings` 를 넣지 않는다), `lib/mapping-store.test.ts`·`lib/excel/read.test.ts`(기존 단위 시험은 그대로 통과해야 한다), `apps/web/test/` 전체(특히 `acceptance/fixtures/encrypted-smartstore.xlsx` 와 `make-encrypted.mjs`), `.github/`, `ultra.config.json`. 의존성은 `xlsx-populate` 하나만 더한다.

## 3. Commit 로드맵

세 batch 모두 커밋 메시지 끝에 `Refs: TASK-0a` 줄을 둔다. 커밋은 포함 파일만 `git add` 한다(빌드 산출물 `out/`·`.ultra/` 는 더하지 않는다). 새 시험 파일은 없다(A1). batch 2 는 파일이 6개로 5개를 하나 넘지만 본문이 스텁이라 합쳐 120줄 안팎이고(`api-shape.test.ts` 가 `ReadError` 사본 갱신 때문에 같은 batch 에 묶여야 tsc 가 green 이다), 더 쪼개면 중간 커밋이 tsc 에서 red 가 된다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 의존성·타입 선언·린트 규칙 | `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/types/xlsx-populate.d.ts`, `apps/web/eslint.config.mjs` | 시험 파일이 없어 전체 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i2` 한 번. 이어 package.json·eslint.config.mjs 를 Read 로 V5 와 대조 |
| 2 | lib 공개 API 스텁과 타입 사본 | `apps/web/lib/excel/decrypt.ts`, `apps/web/lib/excel/read.ts`, `apps/web/lib/catalog.ts`, `apps/web/lib/mapping-store.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/api-shape.test.ts` | 작업 중에는 `--only apps/web/lib/api-shape.test.ts`, 커밋 전 `--only` 없이 전체 래퍼(tsc 가 `expectTypeOf` 를 판정한다). 기존 `read.test.ts`·`mapping-store.test.ts`·`state-*.test.ts` 가 그대로 통과 |
| 3 | 화면 껍데기와 `/mappings` 경로 | `apps/web/components/PasswordPanel.tsx`, `apps/web/components/MappingsScreen.tsx`, `apps/web/app/mappings/page.tsx`, `apps/web/lib/api-shape.test.ts` | 작업 중 `--only apps/web/lib/api-shape.test.ts`, 커밋 전 전체 래퍼(`npm run build` 가 `out/mappings/index.html` 을 만든다). 이어 V3·V6·V7 확인 절차 |

batch 1 의 설치 방법: `cd apps/web && npm install --save-dev --save-exact xlsx-populate@1.21.0`. 끝나면 `git diff --stat` 로 lock 변경이 `xlsx-populate` 와 그 하위 의존성 추가뿐인지 본다(기존 `xlsx` CDN 항목의 `resolved`·`integrity` 나 다른 패키지 버전이 바뀌면 lock 을 `git checkout` 으로 되돌리고 다시 시도한다). 설치가 권한으로 거부되면 package.json·lock 은 건드리지 않고 `types/xlsx-populate.d.ts`·`eslint.config.mjs` 만 커밋한 뒤 blockers 로 V1(`npm ci`)·V5(package.json) 미충족을 보고한다.

### batch 1 상세

- `eslint.config.mjs`: 맨 위 공통 규칙에 `'no-console': 'error'` 를 더한다(`networkRules` 펼침 바로 앞이나 뒤). 새 설정 객체를 하나 더해 앱 코드에서만 `xlsx-populate` 를 막는다.

```js
const xlsxPopulateRule = {
  'no-restricted-imports': ['error', {
    paths: [{ name: 'xlsx-populate', message: 'xlsx-populate 는 시험 자료 만들기 전용이라 앱 코드에서 쓰지 않는다.' }],
    patterns: [{ group: ['xlsx-populate/*'], message: 'xlsx-populate 는 시험 자료 만들기 전용이라 앱 코드에서 쓰지 않는다.' }],
  }],
}
// files 는 apps/web 기준이다. 시험 파일(*.test.ts(x))은 ignores 로 뺀다. test/** 는 files 에 없어 애초에 안 걸린다.
{ files: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}', 'lib/**/*.{ts,tsx}'], ignores: ['**/*.test.ts', '**/*.test.tsx'], rules: xlsxPopulateRule },
```

  기존 `{ files: ['test/**'], rules: networkRulesOff }` 는 `{ ...networkRulesOff, 'no-console': 'off' }` 로 고친다(판정 요약 두 번째 항목). `no-restricted-imports` 는 기존 `networkRules` 가 쓰지 않는 규칙 이름이라 덮어쓰기 충돌이 없다. 동적 `import('xlsx-populate')`·`require` 는 이 규칙이 못 잡는다(task 가 `no-restricted-imports` 로 정했다).
- `types/xlsx-populate.d.ts`: 파일 맨 위에 `import`·`export` 를 두지 않는다(두면 환경 선언이 아니라 모듈 보강이 된다). `declare module 'xlsx-populate' { ... }` 안에서 `export default` 객체와 타입을 선언한다. 최소 멤버: `fromDataAsync(data: ArrayBuffer | Uint8Array | Buffer, opts?: { password?: string }): Promise<Workbook>`, `fromBlankAsync(): Promise<Workbook>`, `Workbook` 의 `sheet(nameOrIndex: string | number): Sheet`·`outputAsync(opts?: { type?: ...; password?: string }): Promise<...>`, `Sheet` 의 `cell(...)`·`range(...)`·`name()`, `Cell`·`Range` 의 `value(...)`(읽기·쓰기 겹침 선언). `any` 는 쓰지 않는다(`next/typescript` 의 `no-explicit-any`). `Buffer` 는 `@types/node` 가 있다. 인자·반환 형태는 TASK-0d 가 쓰는 호출(`fromDataAsync`·`fromBlankAsync`·`outputAsync({ password })`)을 받는 것이 기준이다.

### batch 2 상세 (스텁 본문)

`decrypt.ts`(새 파일):

```ts
export type EncryptionKind = 'agile' | 'unsupported'
export function encryptionKind(_data: ArrayBuffer): EncryptionKind | null { return null }
export type UnlockResult =
  | { ok: true; data: ArrayBuffer }
  | { ok: false; reason: 'wrong_password' | 'unsupported' }
export async function unlockWorkbook(_data: ArrayBuffer, _password: string,
  _opts?: { subtle?: SubtleCrypto }): Promise<UnlockResult> {
  return { ok: false, reason: 'unsupported' }
}
```

`read.ts`: `ReadError` 를 사본 그대로 네 갈래로 쓰고, 기존 소비자가 모르는 갈래를 결과 타입에서 뺀다. `readTable`·`parseDataFile`·`isEncryptedWorkbook` 본문은 그대로다.

```ts
export type ReadError =
  | { kind: 'not_excel' }
  | { kind: 'encrypted' }
  | { kind: 'encrypted_unsupported' }
  | { kind: 'no_rows' }
// TASK-1 이 encrypted_unsupported 를 돌려주기 시작할 때 이 좁힘을 걷는다(state.ts 의 Issue.kind 가 아직 모른다)
type ReadFailure = Exclude<ReadError, { kind: 'encrypted_unsupported' }>
export type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: ReadFailure }
// parseTemplateFile 반환: error: Exclude<ReadFailure, { kind: 'no_rows' }>
```

`catalog.ts`: `export function pairLabel(_market: Market, _courier: Courier): string { return '' }`(조사 표는 TASK-1).

`mapping-store.ts`: `./excel/convert` import 에 `type MappingPair` 를 더하고 사본의 타입 `StoredMapping`·`SavedPair`·`MappingStoreV2`·`StoreFailure`·`StoredMatch` 를 그대로 쓴다. 스텁 본문은 task 2절 표 그대로다.

- `MAPPING_STORE_KEY = 'oecc.mappings.v2'`, `LOCKED_DAY_KEY = 'oecc.locked_day.v1'` (실값, `as const` 없이 리터럴 타입으로 추론됨)
- `pairId` → `''`, `loadStore` → `{ ok: true, store: { version: 2, pairs: [] } }`(호출마다 새 객체), `listPairs` → `[]`, `getStoredMapping` → `null`
- `savePairMapping`·`updatePairMapping`·`deletePairMapping` → `{ ok: false, reason: 'storage_unavailable' }` (반환 타입을 사본 그대로 적어 리터럴이 좁혀지게 한다)
- `matchStored` → `{ kind: 'none' }`, `recordLocked` → 빈 본문, `isLockedDay` → `false`
- 안 쓰는 인자는 모두 `_` 접두(A3). `mappingStorageKey`·`loadMapping`·`saveMapping`·`matchSaved`·`recordConvert` 는 그대로 둔다.

`analytics.ts`: `AnalyticsEvent` 끝에 사본의 다섯 갈래(`file_locked`·`file_unlocked`·`locked_convert`·`pair_add`·`multi_market_preregister`)를 더한다. 새 params 키(`direction`·`market`·`courier`·`row_count`·`feature`)는 모두 `ALLOWED_PARAM_KEYS` 안에 있어 화이트리스트 변경이 없다.

`api-shape.test.ts`: 위쪽 지역 사본 타입을 새 정본으로 고친다.

- `ReadError` 네 갈래, `ReadResult` 의 `error` 는 `Exclude<ReadError, { kind: 'encrypted_unsupported' }>`, `TemplateResult` 의 `error` 는 `Exclude<ReadError, { kind: 'no_rows' } | { kind: 'encrypted_unsupported' }>`, `AnalyticsEvent` 열한 갈래. 이어 `EncryptionKind`·`UnlockResult`·`StoredMapping`·`SavedPair`·`MappingStoreV2`·`StoreFailure`·`StoredMatch` 사본을 더하고, `import type * as Decrypt from './excel/decrypt'` 를 더한다.
- 새 `expectTypeOf`: `Catalog.pairLabel`, `Decrypt.encryptionKind`·`unlockWorkbook`·`EncryptionKind`·`UnlockResult`, `MappingStore.MAPPING_STORE_KEY`(`'oecc.mappings.v2'`)·`LOCKED_DAY_KEY`(`'oecc.locked_day.v1'`)·`pairId`·`loadStore`·`listPairs`·`getStoredMapping`·`savePairMapping`·`updatePairMapping`·`deletePairMapping`·`matchStored`·`recordLocked`·`isLockedDay` 와 새 타입들. 사본 문자열은 context/TASK-0a.md 2절에서 손으로 옮기고 구현 파일에서 끌어오지 않는다(파일 위 주석의 규약).
- 기존 `isEncryptedWorkbook`·`saveMapping`·`matchSaved`·`SavedMapping` 단언은 지우지 않는다(V4: 아직 남아 있다).

### batch 3 상세

- `PasswordPanel.tsx`: 파일 맨 위 `'use client'`. `export function PasswordPanel(_props: { direction: Direction; status: 'idle' | 'opening' | 'wrong'; onUnlock: (password: string) => void; onReupload: () => void }): JSX.Element { return <div /> }`. `data-ux-key` 를 달지 않는다(구현 task 가 단다). `Direction` 은 `../lib/catalog` 에서 타입으로 가져온다.
- `MappingsScreen.tsx`: `'use client'`, `export function MappingsScreen(): JSX.Element { return <div /> }`. 서버 컴포넌트 `page.tsx` 가 렌더하므로 클라이언트 경계가 여기 있어야 한다.
- `app/mappings/page.tsx`: 서버 컴포넌트.

```tsx
export const metadata: Metadata = {
  title: `저장한 열 맞춤 - ${SERVICE_NAME}`,
  description: '이 브라우저에 저장한 마켓·택배사별 열 맞춤을 고치거나 지워요.',
  robots: { index: false, follow: true },
}
export default function MappingsPage(): JSX.Element { return <MappingsScreen /> }
```

  `Metadata` 는 `next` 에서, `SERVICE_NAME` 은 `../../lib/seo` 에서 가져온다. 머리 부분(돌아가기 링크·제목·저장 위치 안내)은 TASK-2 가 채운다. 문자열 리터럴에 `...` 를 쓰지 않는다(`ui_lint` 의 `ascii_ellipsis`).
- `api-shape.test.ts`: `PasswordPanel`(`Parameters` 가 위 props 한 개, 반환 `JSX.Element`)·`MappingsScreen`(`Parameters` 가 `[]`, 반환 `JSX.Element`)·`MappingsPage.default`(`() => JSX.Element`) 단언을 더하고 `import type * as PasswordPanelModule`·`MappingsScreenModule`·`MappingsRoute` 를 더한다.

## 4. 검증 매핑

V 번호는 task 의 V1~V7 이다. 모든 V 가 task 에서 범위 밖이라 적히지 않았으므로 `out-of-scope` 행은 없다. 검증 명령은 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i2`(batch 중간은 `--only <시험 파일>`)이고, 그 밖의 확인은 아래 시나리오 칸의 읽기·검색·`git diff` 로 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 래퍼가 `npm ci --prefer-offline`·`npx tsc --noEmit`·`npx eslint .` 를 돌린다. 새 lock 이 package.json 과 맞는지(`npm ci` 성공)와 `make-encrypted.mjs` 가 `no-console` 로 걸리지 않는지 본다 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0006·0007). |
| V1 | 3 | static | 마지막 batch 에서 래퍼 전체. 세 명령 모두 종료 코드 0, 새 스텁 파일이 eslint 규칙(`no-unused-vars`·`no-console`)에 걸리지 않는다 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0006·0007). |
| V2 | 2 | unit | `lib/api-shape.test.ts` 에 lib 심볼 10개(`encryptionKind`·`unlockWorkbook`·`pairLabel`·`loadStore`·`savePairMapping`·`updatePairMapping`·`deletePairMapping`·`matchStored`·`recordLocked`·`isLockedDay`)의 `expectTypeOf` 를 더한다. 래퍼의 vitest 줄이 `--exclude 'test/acceptance/**'` 로 돌고 `.ultra/test-report.json` 이 생긴다. 타입 단언은 같은 래퍼의 `tsc --noEmit` 이 판정한다 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0008). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `encryptionKind`·`unlockWorkbook`·`pairLabel`·`loadStore`·`savePairMapping`·`updatePairMapping`·`deletePairMapping`·`matchStored`·`recordLocked`·`isLockedDay` 의 `expectTypeOf` 가 있다. |
| V3 | 3 | integration | 래퍼의 마지막 줄 `npm ci && npm run build` 가 `output: 'export'` 로 `apps/web/out/` 을 만든다. 이어 Glob 으로 `apps/web/out/index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 일곱 개 실재, `apps/web/out/mappings/index.html` 을 Grep 해 robots meta 에 `noindex` 가 있는지, `apps/web/out/sitemap.xml`·`apps/web/out/llms.txt` 를 각각(단일 파일) Grep 해 `/mappings` 가 0건인지 본다 | `cd apps/web && npm ci && npm run build` 가 종료 코드 0 이고 `apps/web/out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(CIC-0009). `out/mappings/index.html` 에 `noindex` 가 든 robots meta 가 있고 `out/sitemap.xml`·`out/llms.txt` 에 `/mappings` 글자가 없다. |
| V4 | 2 | unit | `api-shape.test.ts` 의 사본 단언이 lib 쪽(`catalog`·`excel/decrypt`·`excel/read`·`mapping-store`·`analytics`) export 이름·타입을 사본과 맞대고, `saveMapping`·`matchSaved`·`isEncryptedWorkbook` 단언이 남아 통과한다(tsc). `ReadResult`·`TemplateResult` 는 판정 요약 첫 항목대로 사본과 한 갈래 다르게 선언된다 | `apps/web/lib/`·`apps/web/components/`·`apps/web/app/mappings/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `saveMapping`·`matchSaved`·`isEncryptedWorkbook` 은 아직 남아 있다. |
| V4 | 3 | unit | 같은 파일에 `PasswordPanel`·`MappingsScreen`·`app/mappings/page.tsx` 의 `default` 단언을 더하고 tsc 로 판정한다 | `apps/web/lib/`·`apps/web/components/`·`apps/web/app/mappings/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `saveMapping`·`matchSaved`·`isEncryptedWorkbook` 은 아직 남아 있다. |
| V5 | 1 | static | `apps/web/eslint.config.mjs` 를 Read 해 `no-console: 'error'`, `no-restricted-imports` 의 `xlsx-populate` 항목, 그 설정 객체의 `ignores` 에 `*.test.ts(x)`, `files` 에 `test/**` 없음을 대조한다. `apps/web/package.json` 의 `devDependencies` 에 `"xlsx-populate": "1.21.0"`(범위 기호 없음), `dependencies` 에는 없음을 대조한다 | `apps/web/eslint.config.mjs` 에 `no-console` 이 `error` 로 있고 `xlsx-populate` 를 막는 `no-restricted-imports` 규칙이 있으며 그 규칙의 대상에서 `*.test.ts(x)`·`test/**` 가 빠져 있다. `apps/web/package.json` 의 `devDependencies` 에 `"xlsx-populate": "1.21.0"` 이 있고 `dependencies` 에는 없다. |
| V5 | 2 | static | 규칙이 실제로 도는지 in-scope 파일로 점검한다. `lib/catalog.ts` 맨 위에 `import 'xlsx-populate'` 와 `console.log(1)` 를 임시로 더하고 `cd apps/web && npx eslint lib/catalog.ts` 가 두 오류를 내는 것을 본 뒤 Edit 로 지운다. `lib/api-shape.test.ts` 에 `import 'xlsx-populate'` 를 임시로 더하면 오류가 없는 것도 본 뒤 지운다. 지운 뒤 래퍼가 green 이고 `git diff` 에 임시 줄이 없는지 확인한다 | `apps/web/eslint.config.mjs` 에 `no-console` 이 `error` 로 있고 `xlsx-populate` 를 막는 `no-restricted-imports` 규칙이 있으며 그 규칙의 대상에서 `*.test.ts(x)`·`test/**` 가 빠져 있다. `apps/web/package.json` 의 `devDependencies` 에 `"xlsx-populate": "1.21.0"` 이 있고 `dependencies` 에는 없다. |
| V6 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 를 worktree 루트에서 돌려 종료 코드 0. 새 `.tsx` 의 문자열에 `...`·영문 대문자 라벨·`#` 색이 없는지 먼저 본다. `test/` 는 그 스크립트가 훑지 않는다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V7 | 3 | static | 세 batch 커밋 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i2...HEAD` 를 돌려 출력이 2절 표의 13개 경로의 부분집합이고 `.github/`·`apps/web/test/` 로 시작하는 경로가 없는지 대조한다(`out/`·`.ultra/` 등 산출물이 섞였으면 커밋에서 뺀다) | `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이다. `.github/` 와 `apps/web/test/` 아래 경로가 없다. |

## 5. 리스크·트레이드오프

- 리스크 1(`ReadError` 갈래 추가가 기존 검사를 깬다): 위 판정 요약대로다. `ReadError` 를 쓰는 곳을 단일 파일 Read·Grep 으로 확인했다. `ReadResult` 를 쓰는 곳은 `components/convert/state.ts`(`ReadResult`·`parseTemplateFile` 타입, 79·100번째 줄이 `result.error.kind` 를 `Issue.kind` 로 넣음), `ConvertScreen.tsx`(`readFile` 호출만, `.error` 접근 없음), `FilePanel.tsx`(`SheetData` 타입만), `state-upload.test.ts`(`ReadResult` 리터럴 생성)이다. `IssuePanel.tsx` 의 `switch (issue.kind)` 는 `default` 가 있어 exhaustive 검사가 아니고 `Issue` 를 받으므로 영향이 없다. 새 갈래를 `ReadResult`·`parseTemplateFile` 에서 빼면 state.ts 의 입력 타입이 이전과 같아 컴파일이 되고 런타임이 바뀌지 않는다. 대응: `ReadFailure` 좁힘에 주석으로 TASK-1 이 걷는다고 남기고, TASK-1 이 `readTable` 이 `encrypted_unsupported` 를 돌려주게 할 때 state.ts `Issue.kind` 와 같이 고친다. 좁힘이 남은 채 `readTable` 이 새 갈래를 돌려주면 `readTable` 의 `TableResult` 오류 타입(이미 `not_excel | encrypted` 로 좁음)과 어긋나 tsc 가 알려 준다.
- 리스크 2(공용 심볼 fan-in): graphify skip 사유: graphify MCP 가 연결 실패(`CONNECTION_CLOSED`)이고 worktree 에서 막힌다. 대신 단일 파일 Grep 으로 확인했다. 바뀌는 공용 심볼은 `ReadError`(소비자 `state.ts`·`IssuePanel.tsx` 는 `Issue` 경유, 직접 소비는 `read.ts`·`api-shape.test.ts`)와 `AnalyticsEvent`(`analytics.ts`·`analytics.test.ts`·`api-shape.test.ts`; `preregister.ts`·`consent.ts` 는 이 이름을 안 쓴다)이고 caller 5 이하다. `AnalyticsEvent` 는 유니온에 갈래만 더하고 `analytics.test.ts` 에 `switch`·`never` 검사가 없어 영향이 없다. 나머지는 모두 신규 심볼이다.
- 리스크 3(`xlsx-populate` 타입 면이 모자람): TASK-0d 가 `.d.ts` 에 없는 멤버를 쓰면 TASK-0d 에서 tsc 오류가 난다. 대응: 값 읽기·쓰기(`sheet`·`cell`·`range`·`value`)와 `outputAsync` 형태 변형을 넉넉히 선언한다. 모자라는 멤버는 TASK-0d 가 `.d.ts` 를 다시 고치도록 notes 에 남긴다(TASK-0d 의 파일 목록은 이 문서가 못 본다).
- 리스크 4(`types/*.d.ts` 가 모듈로 바뀜): 파일 맨 위에 `import`·`export` 가 있으면 환경 선언이 모듈 보강이 되어 `import XlsxPopulate from 'xlsx-populate'` 가 타입을 못 찾는다. 대응: batch 1 상세의 지침을 따르고, 패키지가 자체 타입을 싣고 있더라도 환경 선언이 우선한다.
- 리스크 5(lock 오염): `npm install` 이 CDN 배포본 `xlsx` 항목의 해시를 다시 쓰거나 다른 패키지 판을 올릴 수 있다. 대응: batch 1 설치 뒤 `git diff --stat` 확인과 되돌리기, 그리고 래퍼 첫 줄 `npm ci --prefer-offline` 이 실제 일치를 판정한다.
- 리스크 6(`next build` 가 타입·린트를 함께 본다): 새 스텁 하나의 타입 오류가 V3 빌드까지 막는다. 대응: batch 마다 전체 래퍼를 돌린다(A2).
- 트레이드오프: `ReadResult` 를 사본과 한 갈래 다르게 두는 대신 state.ts 를 안 고친다. 사본과 같게 하려면 state.ts 한 토큰을 고치고 V7 목록을 늘려야 한다.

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
| 1 | V1 충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green`(npm ci·tsc·eslint·vitest·build 5개 ok, `make-encrypted.mjs` 는 `test/**` 의 `no-console` off 로 안 걸림)<br>V5 package.json 쪽 충족 · static `apps/web/package.json` Read 대조(`devDependencies` 에 `"xlsx-populate": "1.21.0"`, `dependencies` 에 없음). eslint 쪽(`no-console` error·`no-restricted-imports` 의 `xlsx-populate`·ignores 에 `*.test.ts(x)`·files 에 `test/**` 없음)은 Read 대조까지 했고 실제 동작 점검은 batch 2 | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`), 이 batch 는 export 심볼 변경 없음(설정·선언 파일) | 해당 없음: 시험 파일을 쓰거나 고치지 않았다 | 테스트: 미작성 — 판정 로직 없는 설정·타입 선언·의존성 batch 라 결함 종류 다섯 중 어느 것도 새로 쓰거나 고치지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit `apps/web/lib/api-shape.test.ts`(`expectTypeOf` 를 lib 심볼 10개 `encryptionKind`·`unlockWorkbook`·`pairLabel`·`loadStore`·`savePairMapping`·`updatePairMapping`·`deletePairMapping`·`matchStored`·`recordLocked`·`isLockedDay` 에 더함), 래퍼 `GATE_VERIFY_RESULT=green`(vitest 줄 ok, tsc 가 타입 단언을 판정)<br>V4 충족(batch 2 몫) · unit 같은 파일, 사본 타입 `EncryptionKind`·`UnlockResult`·`StoredMapping`·`SavedPair`·`MappingStoreV2`·`StoreFailure`·`StoredMatch` 와 두 키 상수·`AnalyticsEvent` 열한 갈래 대조. `saveMapping`·`matchSaved`·`isEncryptedWorkbook`·`SavedMapping` 단언은 그대로 남았고 통과. `ReadResult`·`TemplateResult` 는 판정 요약대로 `encrypted_unsupported` 를 뺀 형태로 선언(사본과 한 갈래 다름)<br>V5 충족(batch 2 몫) · static `lib/catalog.ts` 맨 위에 `import 'xlsx-populate'`·`console.log(1)` 를 임시로 넣고 래퍼를 돌려 eslint 가 `no-restricted-imports`·`no-console` 두 오류를 냄(1:1·2:1), 같은 회차에 `lib/api-shape.test.ts` 에 `import 'xlsx-populate'` 를 넣었지만 그 파일 오류 0건. 두 임시 줄을 지운 뒤 `git diff` 에 남지 않음을 확인하고 래퍼 green | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 공용 심볼 변경은 `ReadError`(갈래 추가)·`AnalyticsEvent`(갈래 추가)뿐이고 단일 파일 Read 로 소비자를 확인했다(구현 문서 5절 리스크 2: caller 5 이하). `ReadResult`·`parseTemplateFile` 오류 타입은 `ReadFailure` 좁힘으로 기존 소비자 `state.ts` 입력 타입이 그대로라 tsc green | `matchStored` 인자 `_sourceHeaders` 를 임시로 지우자 `tsc` 가 `lib/api-shape.test.ts(164,7) TS2344` 로 red(래퍼 `GATE_VERIFY_RESULT=red`, 이때 vitest 줄은 ok 라 타입 단언을 tsc 가 판정한다는 A2 도 확인). 되돌린 뒤 green | 테스트: apps/web/lib/api-shape.test.ts ← V2·V4 — 케이스 1개(기존 `it` 안에 `expectTypeOf` 단언 22개를 더함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(타입 모양 단언이라 다섯 종류 밖이고 V2·V4 가 요구한 사본 대조다)<br>테스트 이름: 제목 1개 대조(`lib·components·SEO 라우트의 export 이름과 타입이 ADR-0001 6절 사본과 같다`, 기존 제목을 그대로 둠), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V2·V4 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static 래퍼 `GATE_VERIFY_RESULT=green`(npm ci·tsc·eslint·vitest·build 5개 ok, 새 스텁이 `no-unused-vars`·`no-console` 에 안 걸림)<br>V3 충족 · integration 래퍼의 `npm ci && npm run build` ok 뒤 Glob 으로 `apps/web/out/` 의 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 일곱 개 실재, `out/mappings/index.html` Grep 에서 `noindex` 있음, `out/sitemap.xml`·`out/llms.txt` 각각 `/mappings` 0건<br>V4 충족(batch 3 몫) · unit `apps/web/lib/api-shape.test.ts` 에 `PasswordPanel`(props 한 개 `Parameters`·반환 `JSX.Element`)·`MappingsScreen`(`[]`·`JSX.Element`)·`app/mappings/page.tsx` 의 `default`(`() => JSX.Element`) 단언 5개를 더했고 tsc green. `saveMapping`·`matchSaved`·`isEncryptedWorkbook` 은 남아 있음<br>V6 충족 · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0, 출력 없음. 새 `.tsx` 에 `...`·영문 대문자 라벨·`#` 색 문자열 없음<br>V7 충족 · static 커밋 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i2...HEAD` 대조(최종 보고에 목록) | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 이 batch 의 export 는 모두 신규 심볼(`PasswordPanel`·`MappingsScreen`·`MappingsPage`)이고 기존 심볼 변경이 없어 caller 영향이 없다 | 해당 없음: 이 batch 는 스텁 파일과 단언 5개를 더한 것이다. batch 2 에서 `matchStored` 인자를 지워 tsc red 를 본 것과 같은 방식(`expectTypeOf` 가 시그니처 불일치를 tsc 로 잡음)이라 이 batch 에서 따로 되돌리지 않았다 | 테스트: apps/web/lib/api-shape.test.ts ← V4 — 케이스 1개(기존 `it` 안에 `expectTypeOf` 단언 5개를 더함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(타입 모양 단언이라 다섯 종류 밖이고 V4 가 요구한 사본 대조다)<br>테스트 이름: 제목 1개 대조(기존 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V4 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 입력 사본: `.planning/epics/order-excel-courier-converter-i2/context/TASK-0a.md`(ADR-0002 6·7절). 스택 참고: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(스텁에는 화면 요소가 없어 이 문서를 쓰며 읽지 않았다).
- 이 문서를 쓰는 동안 `ultra.config.json` 의 allowlist 에서 `npm install` 이 없는 것을 확인했다. 게이트 `gates` 는 `npm ci`·`tsc`·`eslint`·`vitest`(인수 시험 제외)·`npm ci && npm run build` 이고 `partial_gate` 는 시험 파일 하나(`{absfiles:...}`)를 받는다.
- 이 task 는 TASK-0d(인수 시험) 가 컴파일되도록 새 심볼을 열어 두는 것이 목적이다. `xlsx-populate` 가 시험 코드에서만 import 되는지는 이 문서의 린트 규칙이 지킨다.
