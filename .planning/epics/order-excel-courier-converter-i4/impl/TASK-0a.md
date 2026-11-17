<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i4
task-id: TASK-0a
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 네 번째 증분 인터페이스 스텁·기능 이름 preset_mapping 타입·배포용 빌드 사본을 만드는 인수 시험 빌드 스크립트

## 판정 요약

- 만드는 것: ADR-0004 6절의 새 심볼(`PreregisterFeature`·`PRESET_*_LABELS`·`lib/preset.ts`·`EMPTY_SOURCE_LABEL`·`PresetOffer`·`release-check.mjs`)을 기본값만 돌려주는 스텁과 실값 상수로 더한다. `AnalyticsEvent` 에 갈래 넷을 더하고 `preregister_submit` 의 `feature` 를 넓히며 `sanitizeParams` 가 `preset_mapping` 을 남기게 한다(단위 시험 포함). `build:acceptance` 가 배포용 빌드 사본 `.ultra/out-release` 까지 만들게 한다. 화면 동작은 바꾸지 않는다. batch 3개.
- 지금 판정할 것: 없음. task V·brief 와 다르게 가는 결정이 없다.
- 남은 위험:
  - task 2절과 ADR 머리말은 `sanitizeParams` 의 `feature` 열거값을 통째로 견주는 기존 단위 시험이 있다고 적었다. 지금 `lib/analytics.test.ts` 에는 그런 시험이 없다(Read 로 1~97줄과 `feature` Grep 확인). 그래서 "고친다"가 아니라 "셋을 견주는 시험을 새로 둔다"로 처리한다. 열거값 셋이 정해지는 것은 이 시험으로 보장된다.
  - `release-check.mjs` 의 export 타입 일치는 `tsc` 가 못 본다(`allowJs: false`, `tsconfig` 의 `include` 가 `*.ts`·`*.tsx` 뿐). V5 의 이 부분은 Read 대조(JSDoc 과 사본)로만 확인한다. TASK-2 가 이 파일을 `.ts` 시험에서 가져오려면 `import` 가 TS7016 으로 막히므로 선언 파일(`release-check.d.mts`)이나 `allowJs` 가 필요하다. 이 task 의 V7 파일 목록에 없어 여기서는 만들지 않는다.
  - `build:acceptance` 의 두 빌드가 `.next` 캐시를 공유한다. 첫 빌드의 `SDLC_SITE_URL` 은 서버 쪽 사전 렌더 때 읽는 값이라 둘째 빌드가 캐시를 재사용해도 `out/` 은 새로 쓰이지만, 이 가정은 V4 를 메인이 직접 돌려 `.ultra/out-release/sitemap.xml` 과 `out/` 을 열어 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 심볼은 판정 로직을 넣지 않는 스텁이거나 상수·타입이다. 결함 종류 다섯 중 이 task 가 새로 쓰는 것은 `sanitizeParams` 의 `feature` 열거(경계값: 열거 안 값은 남고 밖은 빠짐)뿐이다. 새 시험 파일은 없고 기존 `lib/analytics.test.ts` 에 케이스를 더한다(batch 1). 스텁 batch(2·3)는 시험을 더하지 않고 `api-shape.test.ts` 의 `expectTypeOf` 만 더한다. 스텁의 판정(`needsPresetOffer` 등)은 TASK-1, 배포 전 검사의 판정은 TASK-2 가 시험과 함께 채운다.
- A2: 스텁의 안 쓰는 인자는 `_` 로 시작하는 이름을 쓴다. `apps/web/eslint.config.mjs` 55번째 줄이 `'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }]` 를 규칙 객체 하나에 `files` 제한 없이 두어 `.ts`·`.tsx`·`.mjs` 모두에 걸린다. 인자 이름은 `Parameters<typeof f>` 의 튜플 라벨일 뿐이고 `toEqualTypeOf` 는 라벨을 비교하지 않는다(이전 증분 `PasswordPanel` 단언이 `[props: {...}]` 라벨로 적혀 있어도 구현 이름과 무관하게 통과한다). 그래서 사본의 타입은 글자 그대로이고 이름만 `_` 접두를 단다. TASK-1·TASK-2 가 본문을 채울 때 `_` 를 뗀다. 이전 증분 TASK-0a 가 같은 방식(`_store`·`_props`)으로 lint·tsc green 을 받았다.
- A3: `scripts/release-check.mjs` 는 `eslint .` 대상이다(flat config 기본 `files` 에 `**/*.mjs` 가 들어 있고 이미 `scripts/og-image/render.mjs` 가 같은 규칙으로 통과한다). `tsc` 대상은 아니다(`tsconfig.json` 의 `include` 는 `next-env.d.ts`·`**/*.ts`·`**/*.tsx`·`.next/types/**/*.ts`, `allowJs: false`). 타입은 JSDoc(`@typedef`·`@param`·`@returns`)으로 사본과 맞춰 적는다. 스텁은 `process`·`console`·`fs` 를 쓰지 않아 `no-console` 과 전역 이름 문제가 없다. CLI 판정과 종료 코드 부분은 스텁에 두지 않는다. 모듈은 불러 들여도 실행해도 출력 없이 종료 코드 0 이다. 주소를 읽는 `import.meta.url` 실행 판별은 TASK-2 가 넣는다.
- A4: `api-shape.test.ts` 는 `release-check.mjs` 를 가져오지 않는다(A3 의 TS7016). task V2 가 `expectTypeOf` 를 요구하는 심볼 목록(`needsPresetOffer`·`presetButtonLabel`·`recordOffer`·`isOfferDay`·`PresetOffer`·`buildCommitBody`·`submitPreregistration`)에도 `checkReleaseOutput` 이 없다.
- A5: `PresetOffer.tsx` 는 이전 증분 스텁(`ExportOffer`)과 같은 꼴로 맨 위 `'use client'`, `import type { JSX } from 'react'` 를 둔다(TASK-1 이 훅을 쓰는 클라이언트 컴포넌트로 채운다). `data-ux-key` 를 달지 않은 빈 `<div />` 를 돌려주고 어디에도 마운트하지 않는다. 새 화면·뷰를 띄우는 task 가 아니라 컨테이너 대안 비교는 해당 없다. 이 task 는 UI 명세 표가 없는 비-UI scaffold 다.
- A6: V5 의 grep 두 개가 0줄이어야 하므로 `components/PresetOffer.tsx`(와 `app/`·`components/` 아래 모든 파일)에 `<PresetOffer`·`preset_offer`·`preset_request`·`preset_preregister`·`offer_convert` 글자를 주석·문자열에 쓰지 않는다.
- A7: V7 은 코드 batch 커밋 범위의 `git diff --name-only` 로 대조한다. 이 구현 문서와 자가검증 기록은 `.planning/` 아래 별도 문서 커밋이라 대조에서 뺀다(이전 증분과 같은 관례).
- A8: `EMPTY_SOURCE_LABEL`(`'비워 두기'`)과 `components/convert/copy.ts` 의 `COMMON_COPY.blankOption`(같은 글자)이 잠시 두 곳에 있다. 이 task 는 `copy.ts`·`MappingPanel.tsx` 를 건드리지 않고(task 2절 회귀 목록) TASK-1 이 선택지를 맨 끝으로 옮기며 하나로 맞춘다. 상수 값이 같아야 하는 것은 TASK-1 의 시험이 지킨다.
- A9: batch 를 3개로 쪼갰다. 코드 파일이 한 번에 10개(새 3 + 기존 7)가 되면 5개 상한을 넘기고, 책임도 「기능 이름·지표 열거값」, 「화면 쪽 스텁 심볼」, 「배포용 빌드와 배포 전 검사 스텁」으로 갈려서다. 전체 줄 수는 150줄 안팎이다.

## 2. 영향 파일

task 2절 「영향 모듈·디렉토리」 의 10개와 같다. 기존 파일 7개는 Read 로 확인했다. 새 파일 3개는 `apps/web/lib`·`apps/web/components`·`apps/web/scripts` 의 Glob 목록에 이름이 아직 없고 부모 디렉토리가 있음을 확인했다(`scripts/` 에는 `og-image/` 만 있다). qmd 인덱스는 0건이라 쓰지 못했고 출처는 모두 `read` 다. `getStoredMapping`·`pairId`·`MappingStoreV2` 는 `lib/mapping-store.ts` 170·82·79번째 줄에 실재하고, `PresetOffer`·`preset.ts` 스텁은 이들을 `import type` 으로만 쓴다(스텁은 부르지 않는다).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/catalog.ts` | 수정 | `PreregisterFeature`(= `Feature \| 'preset_mapping'`)·`PRESET_MARKET_LABELS`·`PRESET_COURIER_LABELS` 더하기. 기존 심볼 한 줄도 고치지 않는다 | read |
| `apps/web/lib/analytics.ts` | 수정 | `preregister_submit` 의 `feature` 타입을 넓히고 갈래 넷을 더하며 `ENUM_VALUES.feature` 에 `preset_mapping` 을 더한다 | read |
| `apps/web/lib/analytics.test.ts` | 수정 | `feature` 열거값 셋을 견주는 시험을 새로 둔다(기존에는 통째 견주는 시험이 없음, 위 남은 위험) | read |
| `apps/web/lib/preregister.ts` | 수정 | `buildCommitBody`·`submitPreregistration` 의 `feature` 인자 타입만 `PreregisterFeature` 로 넓힌다. import 도 `Feature` → `PreregisterFeature` 로 바꾼다 | read |
| `apps/web/lib/api-shape.test.ts` | 수정 | batch 1·2 가 각자 `expectTypeOf` 를 더한다(새 타입·상수·시그니처, `AnalyticsEvent` 사본에 넷 더하기) | read |
| `apps/web/lib/preset.ts` | 신규 | `needsPresetOffer`·`presetButtonLabel`·`OFFER_DAY_KEY`·`recordOffer`·`isOfferDay` 스텁과 상수 | read |
| `apps/web/lib/excel/convert.ts` | 수정 | `EMPTY_SOURCE_LABEL` 상수 한 줄만 더한다. 기존 함수·타입은 그대로 | read |
| `apps/web/components/PresetOffer.tsx` | 신규 | `PresetOfferStatus`·`PresetOffer` 스텁(빈 `<div />`), 마운트 안 함 | read |
| `apps/web/scripts/release-check.mjs` | 신규 | `checkReleaseOutput` 스텁(`{ ok: true, origin: '' }`)과 JSDoc 타입. CLI 판정 없음 | read |
| `apps/web/package.json` | 수정 | `build:acceptance` 한 줄만 두 빌드로 바꾼다. 의존성·다른 스크립트는 그대로 | read |

**손대지 말 것**: `components/ConvertScreen.tsx`·`components/convert/*`(`copy.ts` 의 `blankOption`·`MappingPanel.tsx` 포함)·`components/PreregisterForm.tsx`·`components/PricingScreen.tsx`·`components/LockedFeatures.tsx`, `lib/pricing.ts` 의 `featureFromQuery`(`Feature` 만 받는다), `lib/analytics.ts` 의 `track`·동의 큐(`setAnalyticsGate`·`PENDING_LIMIT`)·`ALLOWED_PARAM_KEYS`(아홉 그대로)와 `sanitizeParams` 의 다른 여덟 키 동작, `lib/site.ts`, `lib/mapping-store.ts`, `app/**`, `apps/web/test/` 전체(QA 소유, 이전 증분 인수 시험 포함), `.github/`, `firestore.rules`, `ultra.config.json`, `eslint.config.mjs`·`tsconfig.json`(설정은 그대로 둔다), 의존성.

## 3. Commit 로드맵

세 batch 모두 커밋 메시지 끝에 `Refs: TASK-0a` 줄을 둔다. 커밋은 포함 파일만 `git add` 한다(`out/`·`.ultra/`·`.next/` 는 더하지 않는다). 검증은 게이트 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4` 로만 돈다(`~` 를 풀지 않는다). `--only <시험 파일>` 은 batch 안 중간 점검용이고 커밋 전에는 `--only` 없이 전체를 돌린다. 테스트 러너·tsc·eslint 를 직접 부르지 않는다. 이 순서(1 → 3)로 각 커밋이 단독으로 tsc green 이다. V4(`build:acceptance`)·V5(grep)·V6(`ui_lint`)는 래퍼가 돌리지 않아 메인이 따로 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 사전 등록 기능 이름 타입과 지표 열거값 | `apps/web/lib/catalog.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/preregister.ts`, `apps/web/lib/analytics.test.ts`, `apps/web/lib/api-shape.test.ts` | 새 시험 파일: `apps/web/lib/analytics.test.ts`(결함 종류 중 경계값을 이 batch 가 새로 쓴다: `feature` 열거 안 값 셋은 남고 밖은 빠짐). 작업 중 `--only apps/web/lib/analytics.test.ts`, 커밋 전 전체 래퍼. `api-shape.test.ts` 단언은 tsc 가 판정 |
| 2 | 견본 매핑 안내 스텁과 비워 두기 상수 | `apps/web/lib/preset.ts`, `apps/web/lib/excel/convert.ts`, `apps/web/components/PresetOffer.tsx`, `apps/web/lib/api-shape.test.ts` | 판정 로직 없는 스텁·상수라 새 시험 없음(A1). 커밋 전 전체 래퍼(tsc 가 `expectTypeOf` 판정, 기존 `convert.test.ts` 통과). 이어 grep 두 개 0줄(V5) |
| 3 | 인수 시험 빌드의 배포용 사본과 배포 전 검사 스텁 | `apps/web/scripts/release-check.mjs`, `apps/web/package.json` | 판정 로직 없는 스텁이라 새 시험 없음(A1). 커밋 전 전체 래퍼(`eslint .` 가 `.mjs` 를 본다, `npm ci && npm run build` 가 V3). 이어 메인이 V4·V5·V6 을 직접 돌리고 V7 대조 |

### batch 1 상세

`catalog.ts`: `Feature` 선언(24번째 줄) 바로 아래, `PAIR_JOSA` 앞 한 곳에 세 선언을 함께 둔다. `MARKET_LABELS`(3번째 줄)·`COURIER_LABELS`(14번째 줄)가 이미 위에 선언돼 있어 스프레드가 바로 된다. 스프레드로 "`other` 만 다르다"를 코드에 그대로 담는다.

```ts
export type PreregisterFeature = Feature | 'preset_mapping'

export const PRESET_MARKET_LABELS: Record<Market, string> = { ...MARKET_LABELS, other: '기타 마켓' }
export const PRESET_COURIER_LABELS: Record<Courier, string> = { ...COURIER_LABELS, other: '기타 택배사' }
```

`analytics.ts`: 아래만 바꾼다. 나머지(`track`·`send`·`setAnalyticsGate`·`measurementId`·`ALLOWED_PARAM_KEYS`)는 그대로다. 맨 위 import 에 `PreregisterFeature` 를 더한다(`Feature` 는 `locked_feature_impression`·`price_view` 가 쓰므로 남긴다).

```ts
import type { Courier, Direction, Feature, Market, PreregisterFeature } from './catalog'
// AnalyticsEvent: preregister_submit 한 줄을 바꾸고 끝에 넷을 더한다
  | { name: 'preregister_submit'; params: { feature: PreregisterFeature } }
  | { name: 'preset_offer'; params: { market: Market; courier: Courier } }
  | { name: 'preset_request'; params: { market: Market; courier: Courier } }
  | { name: 'preset_preregister'; params: { feature: 'preset_mapping' } }
  | { name: 'offer_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
// ENUM_VALUES
  feature: ['multi_market', 'bundle', 'preset_mapping'],
```

이 이벤트를 보내는 코드는 두지 않는다(task 2절). `Feature` 타입이 `PreregisterFeature` 와 따로 남아 `locked_feature_impression`·`price_view` 는 `preset_mapping` 을 받지 않는다.

`preregister.ts`: 맨 위 `import type { Feature } from './catalog'` 를 `import type { PreregisterFeature } from './catalog'` 로 바꾸고(`Feature` 를 더 안 써서 `no-unused-vars` 를 피한다), `buildCommitBody`·`submitPreregistration` 의 `feature: Feature` 를 `feature: PreregisterFeature` 로 바꾼다. 80번째 줄 `if (feature === 'multi_market') track({ name: 'multi_market_preregister', params: { feature } })` 는 분기 안에서 `feature` 가 `'multi_market'` 로 좁혀져 그대로 컴파일된다. `preset_mapping` 일 때 `preset_preregister` 를 보내는 줄은 넣지 않는다(TASK-1).

`analytics.test.ts`(기존 시험 문장·단언은 지우지 않는다. `describe('sanitizeParams')` 안에 새 시험을 더한다):

- 새 시험 `feature 는 multi_market·bundle·preset_mapping 셋만 남고 그 밖의 값은 빠진다`: 세 값을 돌며 `sanitizeParams({ feature })` 가 `{ feature }` 로 남는지, `['free', 'preset', 'Preset_Mapping', '']` 는 `{}` 인지 단언한다. V2 문구 그대로 `sanitizeParams({ feature: 'preset_mapping' })` 가 `{ feature: 'preset_mapping' }` 인 한 줄 단언을 첫 단언으로 둔다. 이미 있는 `열거 밖 값이나 문자열이 아닌 값은 ...` 시험(객체 `feature`)은 그대로 둔다. 시험 이름에 구현 용어를 끌어오지 않고 동료에게 말하듯 쓴다(`~/.ai-config/references/korean-writing-style.md`).

`api-shape.test.ts`(batch 1 몫): 지역 사본 `type PreregisterFeature = Feature | 'preset_mapping'` 을 `Feature` 사본 아래에 더한다(구현에서 끌어오지 않는다, 파일 위 주석의 규약). 지역 사본 `AnalyticsEvent` 의 `preregister_submit` 을 `feature: PreregisterFeature` 로 바꾸고 끝에 위 넷을 손으로 더한다. `expectTypeOf` 를 더한다.

- `Catalog.PreregisterFeature` = `PreregisterFeature`, 기존 `Catalog.Feature` 단언(106번째 줄)은 그대로 둬 `'multi_market' | 'bundle'` 유지를 판정
- `typeof Catalog.PRESET_MARKET_LABELS` = `Record<Market, string>`, `typeof Catalog.PRESET_COURIER_LABELS` = `Record<Courier, string>`
- `Preregister.submitPreregistration` 와 `buildCommitBody` 단언의 `feature: Feature` 두 곳을 `feature: PreregisterFeature` 로 바꾼다
- `Pricing.featureFromQuery` 단언(`(value: string | null) => Feature`)은 그대로 둔다
- `Analytics.AnalyticsEvent` 단언은 사본이 바뀌어 열여섯 → 스무 갈래를 판정한다

같은 batch 에서 안 바꾸면 `Preregister.*` 단언과 `AnalyticsEvent` 단언이 tsc 에서 red 가 된다(그래서 이 파일이 batch 1 에 있다).

### batch 2 상세

`preset.ts`(새 파일, 맨 위 import 는 모두 `import type`):

```ts
import type { Courier, Market } from './catalog'
import type { MappingStoreV2 } from './mapping-store'

// 스텁. 판정과 버튼 글자는 TASK-1 이 채운다
export function needsPresetOffer(_store: MappingStoreV2 | null, _market: Market, _courier: Courier): boolean { return false }
export function presetButtonLabel(_market: Market, _courier: Courier): string { return '' }
export const OFFER_DAY_KEY = 'oecc.offer_day.v1'
export function recordOffer(_now: Date, _storage?: Storage): void {}
export function isOfferDay(_now: Date, _storage?: Storage): boolean { return false }
```

`OFFER_DAY_KEY` 는 `const` 선언이라 리터럴 `'oecc.offer_day.v1'` 로 추론된다. `recordOffer` 의 빈 본문은 `no-empty-function` 이 켜져 있지 않아 통과한다(이전 증분 `recordImport`·`resetPersistenceOnceForTest` 스텁이 같은 꼴로 lint green 을 받았다). 린트가 걸리면 본문에 주석 한 줄(`// TASK-1 에서 채운다`)을 둔다.

`convert.ts`: 5~6번째 줄(`MappingPair`·`ColumnMapping` 타입) 아래에 한 줄만 더한다. 기존 심볼은 한 줄도 고치지 않는다.

```ts
export const EMPTY_SOURCE_LABEL = '비워 두기'   // 원본 열 선택 상자 맨 끝 선택지 글자, value 는 '' 이고 고르면 source null
```

`PresetOffer.tsx`(새 파일):

```tsx
'use client'

import type { JSX } from 'react'
import type { Courier, Market } from '../lib/catalog'

export type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'

// 스텁. 패널 본문은 TASK-1 이 채운다
export function PresetOffer(_props: { market: Market; courier: Courier;
  onShown: (market: Market, courier: Courier) => void }): JSX.Element {
  return <div />
}
```

A6 대로 주석에 `<PresetOffer` 와 이벤트 이름 넷을 쓰지 않는다. 문자열 리터럴에 `...` 를 쓰지 않는다(`ui_lint` 의 `ascii_ellipsis`).

`api-shape.test.ts`(batch 2 몫): 위쪽에 `import type * as Preset from './preset'`·`import type * as PresetOfferModule from '../components/PresetOffer'` 를 더하고 지역 사본 `type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'` 를 더한다. 사본은 context/TASK-0a.md 2절에서 손으로 옮긴다. `expectTypeOf` 를 더한다.

- `typeof Preset.needsPresetOffer` = `(store: MappingStoreV2 | null, market: Market, courier: Courier) => boolean`
- `typeof Preset.presetButtonLabel` = `(market: Market, courier: Courier) => string`
- `typeof Preset.OFFER_DAY_KEY` = `'oecc.offer_day.v1'`
- `typeof Preset.recordOffer` = `(now: Date, storage?: Storage) => void`, `typeof Preset.isOfferDay` = `(now: Date, storage?: Storage) => boolean`
- `typeof Convert.EMPTY_SOURCE_LABEL` = `'비워 두기'`
- `PresetOfferModule.PresetOfferStatus` = `PresetOfferStatus`
- `Parameters<typeof PresetOfferModule.PresetOffer>` = `[props: { market: Market; courier: Courier; onShown: (market: Market, courier: Courier) => void }]`, `ReturnType<...>` = `JSX.Element`

### batch 3 상세

`release-check.mjs`(새 파일): 사본의 반환 타입을 JSDoc 으로 적는다. 함수 본문은 스텁 값만 돌려준다. `process`·`console`·`node:` import 를 쓰지 않는다. CLI 부분은 두지 않는다(A3).

```js
// 배포 전 검사 스텁. 실제 판정과 CLI(표준 출력·오류, 종료 코드)는 TASK-2 가 채운다.

/**
 * @typedef {{ code: 'site_url_empty' | 'site_url_invalid' | 'origin_mismatch' | 'localhost_url'; file?: string; message: string }} ReleaseProblem
 * @typedef {{ ok: true; origin: string } | { ok: false; problems: ReleaseProblem[] }} ReleaseCheckResult
 */

/**
 * @param {string} _outDir
 * @param {string | undefined} _siteUrl
 * @returns {ReleaseCheckResult}
 */
export function checkReleaseOutput(_outDir, _siteUrl) {
  return { ok: true, origin: '' }
}
```

`package.json` 의 `build:acceptance`(9번째 줄) 한 줄만 아래로 바꾼다. 환경값은 이 스크립트 안에 둔다. `build`·`test:acceptance`·다른 스크립트는 그대로다.

```json
"build:acceptance": "SDLC_SITE_URL=https://songjang-excel.web.app next build && rm -rf .ultra/out-release && mkdir -p .ultra && cp -R out .ultra/out-release && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 next build",
```

- 첫 빌드가 `lib/site.ts` 의 `SDLC_SITE_URL` 을 읽어 `app/sitemap.ts`(`lib/seo.ts` 의 `pageUrl` → `siteUrl()`)가 `https://songjang-excel.web.app/` 로 시작하는 `<loc>` 을 쓴다(V4). `.ultra`·`out` 은 `.gitignore` 3·4번째 줄에 있어 커밋에 섞이지 않는다. `eslint.config.mjs` 의 `ignores` 에 `.ultra/**` 가 있어 사본이 lint 대상이 아니다. `tsconfig.json` 의 `exclude` 는 `out` 뿐이지만 `.ultra/out-release` 안에는 `.ts` 파일이 없다(정적 내보내기는 html·js·css·txt·png 를 낸다).
- `SDLC_SITE_URL` 은 `process.env` 로 읽히는 서버 쪽 값이다. 첫 빌드에서 `out/` 에 박힌 `siteUrl` 이 두 번째 빌드 `out/` 에 새지 않는지(둘째는 `localhost:3000`)는 V4 직접 확인에서 `out/sitemap.xml` 도 한 번 열어 본다.
- 이 스크립트는 인수 시험 실행기가 부른다고 보고 이 task 가 바꾼다. CI 의 acceptance job 은 TASK-0c 가 ADR-0004 CIC-0020 명령 그대로 맞추며 둘이 같은 산출물을 만든다(task Notes).

## 4. 검증 매핑

V 번호는 task 의 V1~V7 이다. task 가 범위 밖이라 적은 V 가 없어 `out-of-scope` 행은 없다. 검증 명령은 게이트 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4`(batch 중간은 `--only <시험 파일>`)이고, V4·V5·V6 은 래퍼가 돌리지 않아 메인이 따로 돌린다. 그 밖의 확인은 시나리오 칸의 Read·Grep·`git diff` 로 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | batch 1 커밋 전 래퍼 전체. `npm ci --prefer-offline`·`tsc --noEmit`·`eslint .` 세 단계 ok(batch 1·2 는 package.json 을 안 바꿔 `npm ci` 는 이전 lock 과 일치). `preregister.ts` 의 import 교체로 `no-unused-vars` 가 안 걸리는지 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0016·0017). |
| V1 | 3 | static | 마지막 batch 에서 래퍼 전체. 새 `release-check.mjs`·`PresetOffer.tsx`·`preset.ts` 스텁의 `_` 접두 인자가 `no-unused-vars` 에 안 걸리는지, `.mjs` 가 `no-console` 에 안 걸리는지 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0016·0017). |
| V2 | 1 | unit | `lib/analytics.test.ts`: `sanitizeParams({ feature: 'preset_mapping' })` 가 그 값을 남김, `multi_market`·`bundle` 도 남음, `free`·`preset`·`Preset_Mapping`·빈 문자열은 빠짐. 래퍼의 vitest 줄이 `--exclude 'test/acceptance/**'` 로 돌고 `.ultra/test-report.json` 을 만든다. `PreregisterFeature` 사본·`PRESET_*_LABELS`·`submitPreregistration`/`buildCommitBody` 시그니처·`AnalyticsEvent` 스무 갈래 단언은 같은 래퍼의 tsc 가 판정 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0018). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `needsPresetOffer`·`presetButtonLabel`·`recordOffer`·`isOfferDay`·`PresetOffer`·`buildCommitBody`·`submitPreregistration`(`feature: PreregisterFeature`)의 `expectTypeOf` 가 있고 `PreregisterFeature` 가 `'multi_market' \| 'bundle' \| 'preset_mapping'`, `Feature` 가 여전히 `'multi_market' \| 'bundle'` 이다. `lib/analytics.test.ts` 에 `sanitizeParams({ feature: 'preset_mapping' })` 이 그 값을 남기는 시험이 있다. |
| V2 | 2 | unit | 마지막 코드 batch 에서 `lib/api-shape.test.ts` 가 `needsPresetOffer`·`presetButtonLabel`·`recordOffer`·`isOfferDay`(batch 2)와 `PresetOffer`(batch 2), `buildCommitBody`·`submitPreregistration`(batch 1)을 모두 단언하고 `PreregisterFeature`·`Feature` 단언이 남아 있는지 Read 로 대조한 뒤 래퍼 green(tsc 판정) | 위 V2(batch 1)와 같은 문구 |
| V3 | 3 | integration | 래퍼의 마지막 줄 `npm ci && npm run build` 가 `output: 'export'` 로 `apps/web/out/` 을 만든다. 이어 Glob 으로 `apps/web/out/index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 여덟 개 실재를 본다 | `cd apps/web && npm ci && npm run build` 가 종료 코드 0 이다(CIC-0019). `apps/web/out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(이전과 같다). |
| V4 | 3 | integration | 래퍼가 돌리지 않아 메인이 `cd apps/web && npm run build:acceptance` 를 직접 돌려 종료 코드 0 을 본다. 이어 `apps/web/.ultra/out-release/sitemap.xml` 을 Read 해 `<loc>` 이 `https://songjang-excel.web.app/` 으로 시작하는지, `apps/web/out/index.html` 이 있는지 본다. 덧붙여 `out/sitemap.xml` 은 운영 주소가 아닌지(두 빌드가 안 섞였는지) 본다 | `cd apps/web && npm run build:acceptance` 가 종료 코드 0 이고 그 뒤 `apps/web/.ultra/out-release/sitemap.xml` 의 `<loc>` 이 `https://songjang-excel.web.app/` 으로 시작하며 `apps/web/out/index.html` 이 있다. |
| V5 | 1 | unit | `api-shape.test.ts`(tsc 판정): `catalog.ts`·`analytics.ts`·`preregister.ts` 의 새·바뀐 export 이름·타입을 사본과 맞댄다 | `apps/web/lib/`·`apps/web/components/`·`apps/web/scripts/release-check.mjs` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. `grep -rn "<PresetOffer" apps/web/app apps/web/components` 결과가 0줄이다(아직 마운트하지 않는다). `grep -rn "preset_offer\|preset_request\|preset_preregister\|offer_convert" apps/web/components apps/web/app` 결과가 0줄이다(아직 보내지 않는다). |
| V5 | 2 | unit | 같은 파일이 `preset.ts`(`OFFER_DAY_KEY`·`EMPTY_SOURCE_LABEL` 값 포함)·`PresetOffer` 의 `Parameters`·반환 타입·`PresetOfferStatus` 를 맞대고 tsc 로 판정한다 | 위 V5(batch 1)와 같은 문구 |
| V5 | 2 | static | batch 2 커밋 뒤 메인이 Grep 으로 `<PresetOffer` 와 이벤트 이름 넷(`preset_offer`·`preset_request`·`preset_preregister`·`offer_convert`)을 `apps/web/app`·`apps/web/components` 각 단일 파일 범위에서 찾아 0줄인지 본다(재귀 grep 은 막혀 있어 `components/PresetOffer.tsx` 와 기존 파일 목록 기준으로 확인) | 위 V5(batch 1)와 같은 문구 |
| V5 | 3 | static | 마지막 batch 에서 `apps/web/scripts/release-check.mjs` 를 Read 해 `checkReleaseOutput` 의 JSDoc 매개변수·반환 타입(`ReleaseProblem` 의 `code` 네 값·`file?`·`message`)이 context/TASK-0a.md 2절 사본과 같은지 대조한다. `tsc` 가 못 보는 부분이라 이 Read 대조가 유일한 확인이다(위 남은 위험) | 위 V5(batch 1)와 같은 문구 |
| V6 | 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 를 worktree 루트에서 메인이 돌려 종료 코드 0. `PresetOffer.tsx`·`preset.ts` 문자열에 `...`·영문 대문자 라벨·`#` 색이 없는지 먼저 본다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V7 | 3 | static | 세 batch 코드 커밋 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i4...HEAD` 를 돌려 출력이 2절 표의 10개 경로의 부분집합이고 `.github/`·`apps/web/test/`·`apps/web/app/`·`firestore.rules` 로 시작하는 경로가 없는지 대조한다. `.planning/` 의 구현 문서 커밋은 대조에서 뺀다(A7). `out/`·`.ultra/` 가 섞였으면 커밋에서 뺀다 | `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이다. `.github/`·`apps/web/test/`·`apps/web/app/`·`firestore.rules` 경로가 없다. |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): graphify skip 사유: graphify MCP 가 연결 실패(`CONNECTION_CLOSED`)이고 recursive grep 은 hook 이 막아 단일 파일 Grep 으로 갈음했다. 바뀌는 공용 심볼은 `analytics.ts` 의 `AnalyticsEvent`(`preregister_submit` 갈래 넓힘과 갈래 넷 추가)·`ENUM_VALUES.feature`, `preregister.ts` 의 `submitPreregistration`·`buildCommitBody`(인자 타입 넓힘)다. 확인한 caller: `AnalyticsEvent` 를 import 하는 `components/convert/events.ts`(배열을 만드는 `completionEvents` 뿐이라 이름을 열거하는 switch 가 없다), `components/convert/state.ts`·`lib/consent.ts` 는 이 이름을 참조하지 않는다. `submitPreregistration` 호출부는 `PreregisterForm.tsx` 한 곳(`featureFromQuery` 가 `Feature` 를 돌려줘 넓힌 인자에 그대로 들어간다)과 `preregister.test.ts` 다. 이전 증분 TASK-0a 문서(5절)가 같은 `AnalyticsEvent` caller 를 여섯으로 센 바 있어 5 를 넘지만, 이번 변경이 인자·갈래를 넓히기만 하고 `track`·`sanitizeParams` 시그니처와 기존 키 동작을 그대로 둔다는 호환성 전략으로 처리한다. 좁은 타입을 넘기는 호출은 넓은 인자에 그대로 들어가므로 기존 caller 는 컴파일·동작이 변하지 않는다. `catalog.ts` 는 새 export 만 더한다. caller 0 판정은 쓰지 않았다(Grep 이 실제 호출부를 열거했다).
- 리스크 2(`sanitizeParams` 거르기): `feature` 값이 `ENUM_VALUES.feature` 에 없으면 거른다. `preset_mapping` 을 `ENUM_VALUES` 에 더하지 않고 타입만 넓히면 사전 등록 지표가 말없이 비어 나간다. 대응: 같은 batch 에서 열거값과 시험을 함께 넣는다(batch 1). 이 위험은 `revert-to-red` 판별자(열거에서 `'preset_mapping'` 을 빼면 새 시험이 red)로 확인한다.
- 리스크 3(`ENUM_VALUES.feature` 를 쓰는 기존 인수 시험): QA 소유 `test/acceptance/privacy.test.ts` 가 허용 키를 여섯으로 본다(ADR-0004 6절 머리말, 이전 증분 발견 PR #15). 이 task 는 새 이벤트를 보내는 코드가 없어 지금은 안 깨지고, 아홉 목록으로 옮기는 것은 TASK-0d 다. `apps/web/test/` 는 이 task 가 건드리지 않는다.
- 리스크 4(`_` 접두 인자와 사본 글자): 사본은 인자 이름을 `store`·`market` 으로 적지만 스텁은 `_store`·`_market` 이다. 대응: A2. 타입은 같고 `toEqualTypeOf` 가 이름을 비교하지 않는다. 이름까지 글자 그대로 요구하면 `no-unused-vars` 를 설정 변경이나 `eslint-disable` 로 풀어야 하는데, 둘 다 이 task 의 V7 파일 목록 밖이거나 규칙을 약화한다. TASK-1·TASK-2 가 본문을 채울 때 이름이 사본과 같아진다.
- 리스크 5(`.mjs` 타입의 기계 검증 공백): A3·A4. V5 의 `release-check.mjs` 타입 일치가 사람의 Read 대조뿐이다. 대응: batch 3 시나리오에 대조 항목을 못 박고 JSDoc 을 사본과 같은 이름·구조로 적는다. TASK-2 가 시험에서 이 파일을 가져올 때 TS7016 을 만나므로 선언 파일 또는 `allowJs` 선택이 필요하다(이 task 가 설정을 바꾸면 V7 이 깨져 넘기지 않는다).
- 리스크 6(`build:acceptance` 두 빌드): 첫 빌드 환경값이 둘째 `out/` 에 새거나(`siteUrl` 이 운영 주소로 박힘) 둘째 빌드의 `.next` 캐시가 `SDLC_SITE_URL` 변화를 반영하지 못할 수 있다. 대응: V4 의 직접 확인에 `out/sitemap.xml` 이 운영 주소가 아닌 것까지 넣었다. 새면 첫 빌드 뒤 `rm -rf .next` 를 둘째 빌드 앞에 끼우는 것을 워커가 blockers 로 보고한다(스크립트 의미를 task 가 정해 두었으므로 임의로 바꾸지 않는다). 또 `cp -R out .ultra/out-release` 는 `.ultra/out-release` 를 미리 지우고 `.ultra` 만 만들어 복사본이 `out-release` 이름으로 생긴다(task 2절 명령 그대로).
- 리스크 7(`next build` 가 타입·린트를 함께 본다): 스텁 하나의 오류가 V3 빌드까지 막는다. 대응: batch 마다 전체 래퍼를 돌린다.
- 트레이드오프: batch 를 3개로 쪼개 커밋이 늘지만 각 커밋이 단독 green 이고 5파일 상한을 지킨다(A9). `api-shape.test.ts` 를 batch 1·2 가 나눠 고치므로 같은 파일에 두 커밋이 닿는다. `EMPTY_SOURCE_LABEL` 과 `COMMON_COPY.blankOption` 이 TASK-1 까지 같은 글자로 둘 있는 것은 의도된 일시적 중복이다(A8).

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
| 1 | V1 충족 · static 래퍼 전체(npm ci·tsc·eslint 세 단계 ok)<br>V2 충족 · unit apps/web/lib/analytics.test.ts(--only 17개 green)와 래퍼 vitest·tsc(api-shape.test.ts 단언이 `PreregisterFeature`·`PRESET_*_LABELS`·`submitPreregistration`/`buildCommitBody` 시그니처·`AnalyticsEvent` 스무 갈래를 판정)<br>V5 batch 1 몫 충족 · unit apps/web/lib/api-shape.test.ts(tsc 판정). grep 두 개(`<PresetOffer`·이벤트 이름 넷)는 메인이 돌리는 몫이라 미실행<br>마지막 래퍼: `GATE_VERIFY_RESULT=green checks=5 sha=fcffd7f tree=e03608a3fb8d0aef24904fce70133938757d0221 tests=unset` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 단일 파일 Grep 으로 갈음하지 않고 구현 문서 5절 caller 조사(AnalyticsEvent 사용처 `convert/events.ts`, submitPreregistration 호출부 `PreregisterForm.tsx`·`preregister.test.ts`)를 따른다. 변경은 인자·갈래를 넓히기만 해 호환되고 tsc 가 전 caller 컴파일을 확인했다 | `ENUM_VALUES.feature` 에서 `'preset_mapping'` 을 임시로 뺐더니 `feature 가 multi_market·bundle·preset_mapping 이면 그 값이 남는다` 가 red(`expected {} to deeply equal { feature: 'preset_mapping' }`, analytics.test.ts:62, 16 passed 1 failed). 복구 뒤 `git diff --stat HEAD` 로 5개 파일만 바뀐 것 확인, 래퍼 green | - 테스트: apps/web/lib/analytics.test.ts ← V2 — 케이스 2개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(계획의 한 시험을 남는 값 시험과 빠지는 값 시험으로 나눴다 — 결과가 서로 달라 「한 테스트는 한 시나리오」 판정표에 따름)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static 래퍼 전체(npm ci·tsc·eslint 세 단계 ok, `_` 접두 인자가 no-unused-vars 에 안 걸림)<br>V2 충족 · unit apps/web/lib/api-shape.test.ts(tsc 판정. `needsPresetOffer`·`presetButtonLabel`·`recordOffer`·`isOfferDay`·`PresetOffer`(Parameters·반환)·`buildCommitBody`·`submitPreregistration` 단언이 있고 `PreregisterFeature`·`Feature` 단언이 남아 있음을 Read 로 대조)<br>V5 충족 · unit apps/web/lib/api-shape.test.ts(`OFFER_DAY_KEY`·`EMPTY_SOURCE_LABEL` 값·`PresetOfferStatus`·`PresetOffer` 타입을 tsc 가 판정). static Grep: `apps/web/components`·`apps/web/app` 에서 `<PresetOffer` 와 이벤트 이름 넷 모두 0줄<br>마지막 래퍼(스텁 추가 직후): `GATE_VERIFY_RESULT=green checks=5 sha=ad54088 tree=944b8cec340eba8e237faeb20d04ec0632759afa tests=unset` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 이 batch 는 새 export(`preset.ts` 심볼 5·`EMPTY_SOURCE_LABEL`·`PresetOffer`·`PresetOfferStatus`)만 더하고 기존 공용 심볼은 안 바꿔 영향 받는 caller 가 없다 | `presetButtonLabel` 반환 타입을 `string` 에서 `number` 로 임시 변경 → 래퍼 tsc 단계 red(`lib/api-shape.test.ts(258,67): error TS2344 ... '(market: Market, courier: Courier) => string' does not satisfy the constraint`, GATE_VERIFY_RESULT=red). 단언은 컴파일 시점 판정이라 `--only`(vitest 만)는 이때도 green 이었다. 복구 뒤 `git diff --stat HEAD` 로 batch 2 파일만 바뀐 것 확인 | - 테스트: 미작성 — 판정 로직이 없는 스텁과 상수만 더하는 batch 라 결함 종류 다섯 중 새로 쓴 것이 없다(A1). 타입 단언(`expectTypeOf`)만 `api-shape.test.ts` 에 더했고 tsc 가 판정한다<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · static 래퍼 전체(npm ci·tsc·eslint 세 단계 ok, 새 `.mjs` 가 no-console·no-unused-vars 에 안 걸림)<br>V3 충족 · integration 래퍼 마지막 `npm ci && npm run build` ok, Glob 으로 `out/` 의 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 여덟 개 실재 확인<br>V4 미실행 · 이 워커 규칙상 래퍼 밖 명령(`npm run build:acceptance`)을 직접 부르지 않는다. 메인이 직접 돌려 `.ultra/out-release/sitemap.xml` 의 `<loc>` 과 `out/sitemap.xml` 이 섞이지 않았는지 본다<br>V5 충족 · static Read 대조: `release-check.mjs` 의 `ReleaseProblem`(`code` 네 값·`file?`·`message`)·`ReleaseCheckResult`·`checkReleaseOutput(outDir: string, siteUrl: string | undefined)` JSDoc 이 context 2절 사본과 같다(tsc 가 `.mjs` 를 못 봐 이 대조가 유일한 확인)<br>V6 미실행 · 메인이 `ui_lint.py` 를 돌리는 몫. `PresetOffer.tsx`·`preset.ts` 에 `...`·영문 대문자 라벨·`#` 색 문자열 없음을 Read 로 확인<br>V7 메인 몫 · 이 워커는 batch 3 파일이 `release-check.mjs`·`package.json` 둘뿐임을 확인<br>마지막 래퍼: `GATE_VERIFY_RESULT=green checks=5 sha=ad54088 tree=114fb55d9067987494fef4bad63fc9055c629c9a tests=unset` | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 이 batch 는 새 `.mjs` 파일과 `build:acceptance` 스크립트 한 줄만 바꿔 TS 공용 심볼 변경이 없다 | skip: 판정 로직이 없는 스텁이고 타입 단언 대상도 아니다(A4, `.mjs` 는 api-shape 에서 가져오지 않는다). 타입 단언의 red 확인은 batch 2 에서 했다 | - 테스트: 미작성 — 판정 로직 없는 스텁과 스크립트 한 줄뿐이라 결함 종류 다섯 중 새로 쓴 것이 없다(A1). 배포 전 검사 판정은 TASK-2 가 시험과 함께 채운다<br>주석 문체: 직역·의인화·자리 0건 |

메인이 세 batch 커밋 뒤(HEAD `ae94ccb`) 직접 돌린 확인:

- V4 충족: `cd apps/web && npm run build:acceptance` 종료 0. `.ultra/out-release/sitemap.xml` 의 `<loc>` 셋이 모두 `https://songjang-excel.web.app/` 로 시작하고 `out/sitemap.xml` 은 `http://localhost:3000/` 이다(첫 빌드 운영 주소가 둘째 `out/` 에 새지 않았다). `out/index.html` 이 있다.
- V3 재확인: `out/` 에 여덟 파일이 모두 있다(Glob).
- V5 grep: `apps/web/components`·`apps/web/app` 에서 `<PresetOffer` 와 이벤트 이름 넷 모두 0줄.
- V6 충족: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 0, 출력 없음.
- V7: `git diff --name-only epic...HEAD` 가 2절 목록의 코드 파일 열과 이 구현 문서다. 구현 문서는 이전 증분 관례대로 같은 PR 에 둔다(A7). `.github/`·`apps/web/test/`·`apps/web/app/`·`firestore.rules` 경로는 없다.
- 게이트 래퍼: 첫 회는 `lib/excel/decrypt.test.ts` 의 「틀린 암호로 풀면 wrong_password 이다」 한 건이 30초 시간 초과로 red 였다. 이 시험은 `./decrypt` 만 가져오고 이번에 바꾼 파일을 가져오지 않는다. 다른 워커가 같은 기기에서 빌드하던 때라 CPU 부하로 본다. 다시 돌린 결과 `GATE_VERIFY_RESULT=green checks=5 sha=ae94ccb tree=45ede5d77a2e6b863717d35585b96a4508a40c7b tests=unset`.
- `verify_reported_tests.py`: `REPORTED_TESTS=green diff=2 missing=0`.

## N. Notes

- 입력 사본: `.planning/epics/order-excel-courier-converter-i4/context/TASK-0a.md`(ADR-0004 2절 「기능 이름 나누기」·「지표」·6절·7절 CIC-0020 「환경」). 스택 참고: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(스텁에는 화면 요소가 없어 이 문서를 쓰며 읽지 않았다).
- 조사 사실: ESLint 설정은 `no-console: error`, `@typescript-eslint/no-unused-vars` 의 `argsIgnorePattern: '^_'`, `ignores` 에 `.next/**`·`out/**`·`node_modules/**`·`.ultra/**`·`next-env.d.ts`. `tsconfig.json` 은 `allowJs: false`, `include` 에 `.mjs` 없음. 이 구현 문서를 쓰는 동안 qmd 인덱스가 0건이라 Read·Glob·단일 파일 Grep 으로 확인했다. graphify MCP 는 `CONNECTION_CLOSED` 연결 실패 상태다.
- `verify_gate_mapping.py order-excel-courier-converter-i4 TASK-0a` 결과는 이 문서를 쓴 직후 Bash 로 한 번 돌려 반환 보고에 적는다.
- 이 task 는 TASK-0d(인수 시험)가 컴파일되도록 새 심볼을 열어 두는 것이 목적이다. 새 이벤트 넷을 실제로 보내는 코드·`preset_preregister` 를 보내는 `submitPreregistration` 분기·「비워 두기」 자리 옮기기·`firestore.rules` 는 TASK-1, 배포 전 검사의 판정과 CLI 는 TASK-2 몫이다.
