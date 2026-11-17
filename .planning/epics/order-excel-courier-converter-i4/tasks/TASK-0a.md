<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: order-excel-courier-converter-i4
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 네 번째 증분 인터페이스 스텁·기능 이름 preset_mapping 타입·배포용 빌드 사본을 만드는 인수 시험 빌드 스크립트

## 1. 목적

ADR-0004 6절 시그니처대로 새 심볼을 스텁으로 더해 인수 시험(TASK-0d)이 컴파일되고 단언으로 실패할 대상을 준다. 사전 등록 기능 이름 타입을 넓히고(`PreregisterFeature`), 이벤트 값 거르기의 `feature` 열거값에 `preset_mapping` 을 더한다. 인수 시험 빌드 스크립트가 배포용 빌드 사본 `.ultra/out-release` 도 만들게 해 TC-005·008 이 읽을 산출물을 둔다. 화면 동작은 바꾸지 않는다.

- 연결되는 brief 능력 (Capability): ADR-0004 6절 공개 API 시그니처, 2절 「기능 이름 나누기」·「지표」(`sanitizeParams` 의 `feature` 열거값), 7절 CIC-0018(단위 시험)·CIC-0020(두 빌드)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 아직 없다. 이전 증분 화면이 그대로 돌고 필수 게이트가 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일(스텁): `apps/web/lib/preset.ts`, `apps/web/components/PresetOffer.tsx`, `apps/web/scripts/release-check.mjs`
  - 기존 파일에 더하기: `apps/web/lib/catalog.ts`(`PreregisterFeature`·`PRESET_MARKET_LABELS`·`PRESET_COURIER_LABELS`), `apps/web/lib/excel/convert.ts`(`EMPTY_SOURCE_LABEL` 상수만), `apps/web/lib/analytics.ts`(`AnalyticsEvent` 갈래 넷 더하기, `preregister_submit` 의 `feature` 를 `PreregisterFeature` 로, `sanitizeParams` 의 `feature` 열거값에 `preset_mapping`), `apps/web/lib/preregister.ts`(`buildCommitBody`·`submitPreregistration` 의 `feature` 인자 타입만 `PreregisterFeature` 로 넓힌다)
  - `apps/web/package.json`(`build:acceptance` 스크립트만, 아래 「인수 시험 빌드」)
  - 단위 시험: `apps/web/lib/api-shape.test.ts`(새 시그니처의 `expectTypeOf`), `apps/web/lib/analytics.test.ts`(`feature` 열거값을 통째로 견주는 시험을 셋으로)
- 스텁 규칙:
  - 시그니처는 context/TASK-0a.md 2절 ADR-0004 6절 사본 그대로다. 함수는 타입 기본값을 돌려준다: `needsPresetOffer` → `false`, `presetButtonLabel` → `''`, `recordOffer` → 아무것도 안 함, `isOfferDay` → `false`, `checkReleaseOutput` → `{ ok: true, origin: '' }`.
  - `scripts/release-check.mjs` 의 CLI 부분은 스텁 동안 아무것도 쓰지 않고 종료 코드 0 으로 끝난다(표준 출력·오류 없음). `console` 을 쓰지 않는다.
  - 상수는 실값이다: `OFFER_DAY_KEY = 'oecc.offer_day.v1'`, `EMPTY_SOURCE_LABEL = '비워 두기'`, `PRESET_MARKET_LABELS`·`PRESET_COURIER_LABELS`(`MARKET_LABELS`·`COURIER_LABELS` 와 같고 `other` 만 「기타 마켓」·「기타 택배사」). 테스트 계획과 화면 명세가 이 값을 쓴다.
  - `PresetOffer` 스텁은 `data-ux-key` 를 하나도 달지 않은 빈 `<div/>` 를 돌려주고 어디에도 마운트하지 않는다(화면에 붙이는 일은 TASK-1).
  - `AnalyticsEvent` 에 `preset_offer`·`preset_request`·`preset_preregister`·`offer_convert` 갈래를 더하되 이 이벤트를 보내는 코드는 두지 않는다. `ALLOWED_PARAM_KEYS` 는 아홉 그대로다.
  - `preregister.ts` 는 인자 타입만 넓힌다. `preset_preregister` 를 보내는 동작은 TASK-1 이다. 기존 `multi_market_preregister` 동작은 그대로다.
- 인수 시험 빌드(ADR-0004 7절 CIC-0020 「환경」): `apps/web/package.json` 의 `build:acceptance` 를 두 빌드로 바꾼다. 먼저 `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `next build` 를 돌려 `out` 을 `.ultra/out-release` 로 복사하고(`rm -rf .ultra/out-release && mkdir -p .ultra && cp -R out .ultra/out-release`), 이어 지금처럼 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 next build` 로 `out/` 을 채운다. 환경값은 이 스크립트 안에 두고 V 줄에는 접두를 쓰지 않는다. `test:acceptance` 는 그대로다.
- 명시적 제외 (non-goals): 견본 매핑 패널을 화면에 붙이기·이벤트 보내기·`firestore.rules`·「비워 두기」 선택지 자리 옮기기(TASK-1), 배포 전 검사의 실제 판정(TASK-2), 인수 시험과 그 도우미(TASK-0d, QA 소유), CI workflow(TASK-0c, 인프라 소유), `ultra.config.json`(추적하지 않는 파일, 고치지 않는다), 의존성 추가, `lib/site.ts`(그대로)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `ConvertScreen`·`MappingPanel`(빈 선택지 글자는 이미 `COMMON_COPY.blankOption` = 「비워 두기」)·`PreregisterForm`·`PricingScreen`·`LockedFeatures`, `featureFromQuery`·`locked_feature_impression`·`price_view` 가 `Feature`(`multi_market`·`bundle`)만 받는 것, `track`·동의 큐, `sanitizeParams` 의 다른 여덟 키 동작, 이전 증분 인수 시험(QA 소유, 고치지 않는다)

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i4` 다.

- [ ] V1: `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0016·0017).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이다(CIC-0018). 이 명령이 인수 시험을 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, vitest 꼴 `--exclude 'test/acceptance/**'` 가 `--exclude-tags acceptance` 에 해당한다). TASK-0d 의 red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. `lib/api-shape.test.ts` 에 `needsPresetOffer`·`presetButtonLabel`·`recordOffer`·`isOfferDay`·`PresetOffer`·`buildCommitBody`·`submitPreregistration`(`feature: PreregisterFeature`)의 `expectTypeOf` 가 있고 `PreregisterFeature` 가 `'multi_market' | 'bundle' | 'preset_mapping'`, `Feature` 가 여전히 `'multi_market' | 'bundle'` 이다. `lib/analytics.test.ts` 에 `sanitizeParams({ feature: 'preset_mapping' })` 이 그 값을 남기는 시험이 있다.
- [ ] V3: `cd apps/web && npm ci && npm run build` 가 종료 코드 0 이다(CIC-0019). `apps/web/out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(이전과 같다).
- [ ] V4: `cd apps/web && npm run build:acceptance` 가 종료 코드 0 이고 그 뒤 `apps/web/.ultra/out-release/sitemap.xml` 의 `<loc>` 이 `https://songjang-excel.web.app/` 으로 시작하며 `apps/web/out/index.html` 이 있다.
- [ ] V5: `apps/web/lib/`·`apps/web/components/`·`apps/web/scripts/release-check.mjs` 의 export 이름과 타입이 context/TASK-0a.md 2절 사본과 같다. `grep -rn "<PresetOffer" apps/web/app apps/web/components` 결과가 0줄이다(아직 마운트하지 않는다). `grep -rn "preset_offer\|preset_request\|preset_preregister\|offer_convert" apps/web/components apps/web/app` 결과가 0줄이다(아직 보내지 않는다).
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이다. `.github/`·`apps/web/test/`·`apps/web/app/`·`firestore.rules` 경로가 없다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- ADR-0004 6절 사본과 2절 해당 부분 사본은 `context/TASK-0a.md` 에 있다. 여기 없는 심볼은 지금 Source 코드(ADR-0001~0003 6절)가 정본이다.
- lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어 인수 시험을 QA task TASK-0d 로 둔다(이전 세 증분과 같은 꼴).
- `build:acceptance` 를 두 빌드로 바꾸는 까닭: 인수 시험 실행기(`ultra.config.json` `tc_runners` 의 준비 단계)가 이 스크립트를 부른다고 보고, 드레인 설정을 고치지 않고도 TC-005·008 이 읽을 `.ultra/out-release` 가 생기게 하려는 것이다. CI 의 acceptance job 은 TASK-0c 가 ADR-0004 CIC-0020 명령 그대로 맞춘다. 둘이 같은 산출물을 만든다.
- 남은 위험: `feature` 열거값을 늘리는 것은 이전 증분 단위 시험 가운데 `sanitizeParams` 의 `feature` 열거값을 통째로 견주는 것과 어긋난다. 그 시험은 이 task 가 같은 PR 에서 셋으로 고친다(ADR-0004 6절 머리말).
