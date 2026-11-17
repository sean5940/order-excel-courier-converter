<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i3
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0003]
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 세 번째 증분 인터페이스 스텁·허용 매개변수 아홉·글꼴 devDependency·린트 규칙

## 1. 목적

ADR-0003 6절 시그니처대로 새 심볼을 스텁으로 더해 인수 시험(TASK-0d)이 컴파일되고 단언으로 실패할 대상을 준다. 이벤트 허용 매개변수 목록을 아홉으로 늘리고, Open Graph 이미지를 구울 글꼴 devDependency 와 그 글꼴을 앱 코드에서 막는 ESLint 규칙(CIC-0012)을 이 task 가 끝낸다. 화면 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0003 6절 공개 API 시그니처, 2절 「지표」(매개변수 허용 목록 아홉), 7절 CIC-0012(`@fontsource/*` import 금지)·CIC-0013(허용 목록 단위 시험)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 아직 없다. 이전 증분 화면이 그대로 돌고 필수 게이트가 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일(스텁): `apps/web/lib/mapping-file.ts`, `apps/web/lib/persist.ts`, `apps/web/lib/site.ts`, `apps/web/lib/og.ts`, `apps/web/components/ExportOffer.tsx`, `apps/web/components/MappingTransfer.tsx`
  - 기존 파일에 더하기: `apps/web/lib/mapping-store.ts`(`savedPairCount`·`ImportSummary`·`importPairs`·`IMPORT_DAY_KEY`·`recordImport`·`isImportDay`), `apps/web/lib/analytics.ts`(아래 「허용 매개변수」)
  - `apps/web/package.json`·`apps/web/package-lock.json`(devDependency `@fontsource/noto-sans-kr` 를 캐럿 없는 정확한 판으로 더한다)
  - `apps/web/eslint.config.mjs`(아래 규칙)
  - 단위 시험: `apps/web/lib/api-shape.test.ts`(새 시그니처의 `expectTypeOf`, `ALLOWED_PARAM_KEYS` 아홉), `apps/web/lib/analytics.test.ts`(허용 목록을 통째로 견주는 시험을 아홉으로, 새 키 거르기 시험)
- 스텁 규칙:
  - 시그니처는 context/TASK-0a.md 2절 ADR-0003 6절 사본 그대로다. 함수는 타입 기본값을 돌려준다: `buildMappingFile` → `{ format: MAPPING_FILE_FORMAT, version: 1, pairs: [] }`, `serializeMappingFile` → `new Uint8Array()`, `mappingFileName` → `''`, `parseMappingFile`·`readMappingFile` → `{ ok: false, reason: 'invalid' }`, `exportAllMappings` → `{ ok: false, reason: 'empty' }`, `savedPairCount` → `0`, `importPairs` → `{ ok: false, reason: 'storage_unavailable' }`, `recordImport` → 아무것도 안 함, `isImportDay` → `false`, `requestPersistenceOnce` → `'unsupported'`(navigator 를 건드리지 않는다), `resetPersistenceOnceForTest` → 아무것도 안 함, `siteUrl`(lib/site.ts) → `''`.
  - 상수는 실값이다: `MAPPING_FILE_FORMAT = 'oecc-column-mappings'`, `MAPPING_FILE_VERSION = 1`, `MAPPING_FILE_MAX_BYTES = 1_048_576`, `IMPORT_DAY_KEY = 'oecc.import_day.v1'`, `OG_IMAGE`(사본 그대로). 테스트 계획이 이 값을 직접 쓴다.
  - 컴포넌트 스텁(`ExportOffer`·`MappingTransfer`)은 `data-ux-key` 를 하나도 달지 않은 빈 `<div/>` 를 돌려주고 어디에도 마운트하지 않는다(화면에 붙이는 일은 TASK-1).
  - `lib/site.ts` 의 `siteUrl` 스텁은 아무도 부르지 않는다. 지금 쓰는 `lib/seo.ts` 의 `siteUrl` 과 sitemap·robots·llms.txt·og.png 는 그대로 둔다(옮기는 일은 TASK-2).
- 허용 매개변수(ADR-0003 2절 「지표」·6절): `ALLOWED_PARAM_KEYS` 끝에 `'place', 'pair_count', 'result'` 를 덧붙여 아홉으로 만들고 `ExportPlace`·`ImportResult` 타입과 `AnalyticsEvent` 의 다섯 갈래(`mapping_export_offer`·`mapping_export`·`mapping_import`·`mapping_import_ok`·`import_convert`)를 더한다. `sanitizeParams` 는 `place` 를 `result`·`mappings`, `result` 를 `ok`·`invalid` 만 남기고 `pair_count` 는 0 이상 정수만 남긴다. 지금 `sanitizeParams` 는 `row_count` 밖의 키를 `ENUM_VALUES[key]` 로 찾으므로 새 키를 목록에만 넣으면 예외가 난다. 세 키의 거르기를 함께 넣는다. 기존 여섯 키의 동작은 그대로다.
- ESLint(CIC-0012): `app/`·`components/`·`lib/` 의 `*.ts`·`*.tsx`(`**/*.test.ts(x)` 제외)에서 `@fontsource/*` import 를 `no-restricted-imports` 로 막는 줄을 더한다. 이미 있는 네트워크 API 제한·`no-console`·`xlsx-populate` 제한은 그대로다.
- 명시적 제외 (non-goals): 열 맞춤 파일·들여오기·영구화·결과 패널·관리 화면 패널(TASK-1), Open Graph PNG·`scripts/og-image/`·사이트 주소 옮기기·페이지 metadata(TASK-2), 인수 시험과 그 도우미(TASK-0d, QA 소유), CI workflow(TASK-0c, 인프라 소유), `ultra.config.json`(추적하지 않는 파일, 고치지 않는다), 그 밖의 의존성 추가
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 이전 증분 화면 `ConvertScreen`·`MappingsScreen`·`LockedFeatures`·`PricingScreen`·`ConsentBanner`, `lib/analytics.ts` 의 `track`·동의 큐, `lib/mapping-store.ts` 의 v2 함수 동작, `lib/seo.ts`·`app/og.png/route.tsx`, 이전 증분 인수 시험 `apps/web/test/acceptance/*.test.ts`(QA 소유, 고치지 않는다)

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: npm 레지스트리의 `@fontsource/noto-sans-kr`(OFL), SheetJS CDN 배포본(npm ci)

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i3` 다.

- [ ] V1: `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0011·0012).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0013). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `buildMappingFile`·`parseMappingFile`·`readMappingFile`·`exportAllMappings`·`importPairs`·`savedPairCount`·`recordImport`·`isImportDay`·`requestPersistenceOnce`·`siteUrl`(lib/site.ts)·`ExportOffer`·`MappingTransfer` 의 `expectTypeOf` 가 있고 `ALLOWED_PARAM_KEYS` 의 타입이 아홉 원소 튜플과 같다. `lib/analytics.test.ts` 에 `sanitizeParams({ place: 'result', pair_count: 2, result: 'ok' })` 가 세 값을 남기고 `place: 'x'`·`pair_count: -1`·`pair_count: 1.5`·`result: 'x'` 를 버리는 시험이 있다.
- [ ] V3: `cd apps/web && npm ci && npm run build` 가 종료 코드 0 이다(CIC-0014). `apps/web/out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(이전과 같다).
- [ ] V4: `apps/web/lib/`·`apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. 사본의 새 함수·상수·타입마다 export 가 있다. `grep -rn "<ExportOffer\|<MappingTransfer" apps/web/app apps/web/components` 결과가 0줄이다(아직 마운트하지 않는다).
- [ ] V5: `apps/web/eslint.config.mjs` 에 `@fontsource` 를 막는 `no-restricted-imports` 항목이 있고 그 대상이 `app/`·`components/`·`lib/` 이며 `*.test.ts(x)` 가 빠져 있다. `apps/web/package.json` 의 `devDependencies` 에 `@fontsource/noto-sans-kr` 가 `^`·`~` 없는 판으로 있고 `dependencies` 에는 없다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이다. `.github/`·`apps/web/test/`·`apps/web/app/` 아래 경로가 없다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- ADR-0003 6절 사본과 2절 「지표」 사본은 `context/TASK-0a.md` 에 있다. 여기 없는 심볼은 지금 Source 코드(ADR-0001·0002 6절)가 정본이다.
- lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어 인수 시험을 QA task TASK-0d 로 둔다(이전 두 증분과 같은 꼴).
- `siteUrl` 은 이미 `lib/seo.ts` 에 있다(기본값 `https://songjang-excel.web.app`). ADR-0003 6절은 이 함수를 새 파일 `lib/site.ts` 로 모으고 기본값을 `http://localhost:3000` 으로 정했다. 이 task 는 새 파일에 스텁만 두고 옮기기는 TASK-2 가 한다.
- 남은 위험: 허용 목록을 아홉으로 늘리는 것은 이전 증분 인수 시험 가운데 「여섯 안」 을 보는 것(`privacy.test.ts`, TC-…-i2-003)과 어긋나지 않는다. 새 키를 실제로 보내는 코드가 아직 없어서다. 그 시험을 아홉으로 옮기는 일은 TASK-0d 다.
