<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0002]
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 두 번째 증분 인터페이스 스텁·시험 의존성·린트 규칙

## 1. 목적

ADR-0002 6절 시그니처대로 새 심볼을 스텁으로 더해 인수 시험(TASK-0d)이 컴파일되고 단언으로 실패할 대상을 준다. 시험 자료를 만들 devDependency 와 ESLint 규칙(CIC-0007)을 이 task 가 끝낸다. 기존 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0002 6절 공개 API 시그니처, 7절 CIC-0007(린트 규칙)·CIC-0009(`/mappings` 정적 HTML)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 아직 없다. 이전 증분 화면은 그대로 돈다. `npm run build` 로 `out/mappings/index.html` 이 생기고 필수 게이트가 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/package.json`·`apps/web/package-lock.json`(devDependency `xlsx-populate` 를 `1.21.0` 정확한 판으로 더한다)
  - `apps/web/types/xlsx-populate.d.ts`(새 파일, `declare module 'xlsx-populate'`. TASK-0d 가 쓰는 `fromDataAsync`·`fromBlankAsync`·`outputAsync({ password })` 를 타입 검사가 받게 한다)
  - `apps/web/eslint.config.mjs`(아래 규칙)
  - 스텁·타입 추가: `apps/web/lib/excel/decrypt.ts`(새 파일), `apps/web/lib/excel/read.ts`(`ReadError` 에 `encrypted_unsupported` 갈래만 더한다), `apps/web/lib/catalog.ts`(`pairLabel`), `apps/web/lib/mapping-store.ts`(v2 상수·타입·함수 스텁을 더한다), `apps/web/lib/analytics.ts`(`AnalyticsEvent` 유니온에 다섯 갈래), `apps/web/components/PasswordPanel.tsx`(새 파일), `apps/web/components/MappingsScreen.tsx`(새 파일), `apps/web/app/mappings/page.tsx`(새 경로)
  - 단위 시험: `apps/web/lib/api-shape.test.ts`(새 시그니처의 `expectTypeOf` 를 더한다)
- 스텁 규칙:
  - 시그니처는 context/TASK-0a.md 2절 ADR-0002 6절 사본 그대로다. 함수는 타입 기본값을 돌려준다: `encryptionKind` → `null`, `unlockWorkbook` → `{ ok: false, reason: 'unsupported' }`, `pairLabel` → `''`, `pairId` → `''`, `loadStore` → `{ ok: true, store: { version: 2, pairs: [] } }`, `listPairs` → `[]`, `getStoredMapping` → `null`, `savePairMapping`·`updatePairMapping`·`deletePairMapping` → `{ ok: false, reason: 'storage_unavailable' }`, `matchStored` → `{ kind: 'none' }`, `recordLocked` → 아무것도 안 함, `isLockedDay` → `false`.
  - 상수는 실값이다: `MAPPING_STORE_KEY = 'oecc.mappings.v2'`, `LOCKED_DAY_KEY = 'oecc.locked_day.v1'`(test-plan 이 이 값을 직접 쓴다).
  - 컴포넌트 스텁(`PasswordPanel`·`MappingsScreen`)은 `data-ux-key` 를 하나도 달지 않은 빈 `<div/>` 를 돌려준다(Key 는 구현 task 가 단다).
  - `app/mappings/page.tsx` 는 서버 컴포넌트로 `export const metadata`(제목 「저장한 열 맞춤」 이 든 title, description, `robots: { index: false, follow: true }`)를 내보내고 `<MappingsScreen />` 만 그린다. 머리 부분(돌아가기 링크·제목·저장 위치 안내)은 TASK-2 가 채운다. `app/sitemap.ts`·`app/llms.txt/route.ts` 는 고치지 않는다.
- 이전 동작을 지키는 규칙: `saveMapping`·`matchSaved`·`isEncryptedWorkbook` 과 그것을 쓰는 `ConvertScreen`·`components/convert/state.ts` 와 단위 시험은 이 task 에서 그대로 둔다. ADR-0002 가 없애라고 한 두 함수(`saveMapping`·`matchSaved`)는 화면을 새 저장본으로 옮기는 TASK-1 이 없앤다. 그래야 이 task 뒤에도 이전 증분 화면과 인수 시험이 지금처럼 돈다.
- ESLint(CIC-0007): `no-console` 을 `error` 로 더한다. `app/`·`components/`·`lib/` 의 `*.ts`·`*.tsx` 에서 `xlsx-populate` import 를 `no-restricted-imports` 로 막되 `**/*.test.ts`·`**/*.test.tsx` 와 `test/**` 는 뺀다(TASK-1 의 단위 시험과 TASK-0d 의 인수 시험이 시험 자료를 만든다). 이미 있는 `fetch`·`XMLHttpRequest`·`sendBeacon` 제한은 그대로다. 지금 코드에 `console` 호출이 있으면 이 task 가 지운다.
- 명시적 제외 (non-goals): 복호·짝 저장·화면 동작(TASK-1·TASK-2), 인수 시험과 그 도우미(TASK-0d, QA 소유), CI workflow(TASK-0c, 인프라 소유), `ultra.config.json`(추적하지 않는 파일, 고치지 않는다), 그 밖의 의존성 추가
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이전 증분 화면 `ConvertScreen`·`LockedFeatures`·`PricingScreen`·`ConsentBanner`, `lib/consent.ts`·`lib/analytics.ts` 의 `sanitizeParams`·`track` 동작, 이전 증분 인수 시험 `apps/web/test/acceptance/*.test.ts`(QA 소유, 고치지 않는다), `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx`(`lib/excel/read.test.ts` 가 읽는다)

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: npm 레지스트리의 `xlsx-populate@1.21.0`(MIT), SheetJS CDN 배포본(npm ci)

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i2` 다.

- [ ] V1: `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0006·0007).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0008). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `encryptionKind`·`unlockWorkbook`·`pairLabel`·`loadStore`·`savePairMapping`·`updatePairMapping`·`deletePairMapping`·`matchStored`·`recordLocked`·`isLockedDay` 의 `expectTypeOf` 가 있다.
- [ ] V3: `cd apps/web && npm ci && npm run build` 가 종료 코드 0 이고 `apps/web/out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(CIC-0009). `out/mappings/index.html` 에 `noindex` 가 든 robots meta 가 있고 `out/sitemap.xml`·`out/llms.txt` 에 `/mappings` 글자가 없다.
- [ ] V4: `apps/web/lib/`·`apps/web/components/`·`apps/web/app/mappings/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `saveMapping`·`matchSaved`·`isEncryptedWorkbook` 은 아직 남아 있다.
- [ ] V5: `apps/web/eslint.config.mjs` 에 `no-console` 이 `error` 로 있고 `xlsx-populate` 를 막는 `no-restricted-imports` 규칙이 있으며 그 규칙의 대상에서 `*.test.ts(x)`·`test/**` 가 빠져 있다. `apps/web/package.json` 의 `devDependencies` 에 `"xlsx-populate": "1.21.0"` 이 있고 `dependencies` 에는 없다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이다. `.github/` 와 `apps/web/test/` 아래 경로가 없다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- ADR-0002 6·7절 사본은 `context/TASK-0a.md` 에 있다. 여기 없는 심볼은 지금 Source 코드(ADR-0001 6절)가 정본이다.
- lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어(이전 증분 S4a 게이트 `task_owns_check` 지적) 인수 시험을 QA task TASK-0d 로 둔다. 이전 증분과 같은 꼴이다.
- 남은 위험: `xlsx-populate@1.21.0` 이 품은 옛 JSZip(ADR-0002 4절 A)은 devDependency 라 앱 번들에 들지 않는다. 린트 규칙이 앱 코드 import 를 막는다.
