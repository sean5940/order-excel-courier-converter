<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: order-excel-courier-converter
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 앱 뼈대·인터페이스 스텁·공용 동의/지표

## 1. 목적

ADR-0001 6절 시그니처대로 앱 뼈대와 스텁을 만들어 인수 시험(TASK-0d)이 컴파일되고 단언으로 실패할 대상을 준다. 뒤 구현 task 둘(TASK-1·TASK-2)이 서로 기대지 않고 나란히 돌 수 있게 두 task 가 함께 쓰는 파일(레이아웃·페이지 껍데기·동의 배너·지표 함수)을 이 task 가 끝까지 만든다.

- 연결되는 brief 능력 (Capability): ADR-0001 6절 공개 API 시그니처 전부, 7절 필수 CI 체크(CIC-0001~0004)가 돌 수 있는 앱
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 아직 없다. `npm run build` 로 `/`·`/reverse`·`/pricing` 정적 HTML 이 나오고 필수 게이트가 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/package.json`·`apps/web/package-lock.json`·`apps/web/next.config.ts`·`apps/web/tsconfig.json`·`apps/web/eslint.config.mjs`·`apps/web/postcss.config.mjs`·`apps/web/app/globals.css`(Tailwind + shadcn 테마 변수, brief 4.6 DESIGN.md 색·서체·radius 토큰)
  - `apps/web/lib/catalog.ts`(실값), `apps/web/lib/analytics.ts`·`apps/web/lib/consent.ts`·`apps/web/components/ConsentBanner.tsx`(실구현, 아래)
  - 스텁: `apps/web/lib/excel/read.ts`·`apps/web/lib/excel/convert.ts`·`apps/web/lib/download.ts`·`apps/web/lib/mapping-store.ts`·`apps/web/lib/preregister.ts`·`apps/web/lib/pricing.ts`·`apps/web/lib/seo.ts`·`apps/web/components/ConvertScreen.tsx`·`apps/web/components/LockedFeatures.tsx`·`apps/web/components/PricingScreen.tsx`·`apps/web/components/SiteFooter.tsx`·`apps/web/components/JsonLd.tsx`·`apps/web/app/sitemap.ts`·`apps/web/app/robots.ts`·`apps/web/app/llms.txt/route.ts`·`apps/web/app/pricing/page.tsx`
  - 껍데기(최종 꼴): `apps/web/app/layout.tsx`(`<ConsentBanner/>` 와 `<SiteFooter/>` 자리), `apps/web/app/page.tsx`·`apps/web/app/reverse/page.tsx`(서버 컴포넌트. `<h1>` 서비스 이름 「송장 엑셀 변환기」 하나, 그 아래 `<ConvertScreen direction=…/>`, `/` 는 그 아래 `<LockedFeatures/>`. `metadata` 는 `lib/seo.ts` 의 `pageMetadata('home'|'reverse')` 를 그대로 내보내고 `<JsonLd page=…/>` 를 둔다)
  - `firestore.rules`(전부 거부 스텁. 실제 규칙은 TASK-2)
  - `.tool-versions`(`java zulu-21.54.109`, 등록부 3절), `.gitignore`(`node_modules`·`.next`·`out`·`.ultra`·`firestore-debug.log`)
  - 단위 시험 하나 이상: `apps/web/lib/analytics.test.ts`(sanitizeParams·동의 전 보류)
- 실구현 범위(스텁이 아니다): `lib/catalog.ts` 상수, `lib/analytics.ts`(`sanitizeParams`·`track`, 동의 전 메모리 보류, 측정 ID `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 가 비면 버림), `lib/consent.ts`(localStorage `oecc.consent.v1`, granted 면 gtag.js 를 불러오고 `allow_google_signals: false`·`allow_ad_personalization_signals: false` 로 설정한 뒤 보류 이벤트 전송, denied 면 보류 폐기), `ConsentBanner`(수락 `[data-sdlc-consent=accept]`·거절 `[data-sdlc-consent=reject]`, 화면 아래 고정, 버튼 문구는 「분석 쿠키 허용」·「거절」처럼 행동을 말한다. 「확인」 단독 금지). 이 넷은 TASK-1·TASK-2 의 TC 가 모두 기대므로 여기서 끝낸다.
- 스텁 규칙: ADR-0001 6절 시그니처 그대로, 타입 기본값을 돌려준다(빈 배열·`null`·`{ ok: false, error: { kind: 'not_excel' } }`·`{ kind: 'none' }` 등). 컴포넌트 스텁은 `data-ux-key` 를 하나도 달지 않은 빈 `<div/>` 를 돌려준다(Key 는 구현 task 가 단다).
- 의존성 고정: `xlsx` 는 `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`(npm 레지스트리 `xlsx@0.18.5` 금지), `playwright`(정확한 판 고정, TASK-0d 의 인수 시험이 쓴다), `vitest`, `firebase-tools` 15 계열, `officecrypto-tool`(TASK-0d 가 암호 고정 파일을 만들 devDependency), Next.js·React·Tailwind·shadcn 기반 패키지. 뒤 task 는 의존성을 더하지 않는다.
- package.json 스크립트: `build`(`next build`), `build:acceptance`(`NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 next build`), `test:acceptance`(`firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`). 환경값은 이 스크립트 안에만 둔다. `test:acceptance` 는 TASK-0c 의 Firebase 설정과 TASK-0d 의 시험이 들어온 뒤에 돈다.
- `tsconfig.json` 은 include 를 `**/*.ts`·`**/*.tsx` 로 두어 TASK-0d 가 쓸 인수 시험도 타입 검사에 든다.
- ESLint: CIC-0002 대로 `fetch`·`XMLHttpRequest`·`navigator.sendBeacon` 을 `lib/preregister.ts`·`lib/consent.ts` 밖에서 막는다. 앱 루트의 시험 디렉토리(인수 시험)는 이 규칙에서 뺀다(인수 시험이 에뮬레이터 REST 를 부른다).
- 명시적 제외 (non-goals): 변환·매핑 저장·가격 안내·사전 등록·SEO 파일·바닥 법적 링크의 실제 동작(TASK-1·TASK-2), CI workflow 와 Firebase 설정 파일(TASK-0c, 인프라 소유), 인수 시험과 그 도우미·고정 파일(TASK-0d, QA 소유), `ultra.config.json`(추적하지 않는 파일, S4a 가 만들었다)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음(새 저장소)

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: SheetJS CDN 배포본 접근(npm ci), 워커 머신 asdf 의 `java zulu-21.54.109`

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter` 다.

- [ ] V1: `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0001·0002).
- [ ] V2: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이고 실행 시험이 1개 이상이며 `sanitizeParams` 가 허용 밖 키(`file_name`)와 열거 밖 값을 버리는 시험이 있다(CIC-0003). 이 명령이 인수 시험을 CI 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, `--exclude-tags acceptance` 에 해당하는 vitest 꼴 `--exclude 'test/acceptance/**'`). red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다.
- [ ] V3: `cd apps/web && npm run build` 가 종료 코드 0 이고 `apps/web/out/` 에 `index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(CIC-0004. 스텁 내용이어도 된다).
- [ ] V4: `apps/web/lib/` 와 `apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 4절의 ADR-0001 6절 사본과 같다. 사본의 함수마다 export 가 있고 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다(동의 배너 문구 포함).
- [ ] V6: `.tool-versions` 에 `java zulu-21.54.109` 줄이 있고 `.gitignore` 에 `firestore-debug.log` 줄이 있으며 `firestore.rules` 가 `rules_version = '2'` 의 전부 거부 스텁이다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이거나 그 디렉토리 안 단위 시험이다. CI·Firebase 설정 파일(인프라 소유)과 인수 시험 디렉토리(QA 소유) 경로가 없다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- 테스트 계획 1·4절, ADR 6·7절 사본은 `context/TASK-0a.md` 에 있다.
- 공용 동의·지표를 이 task 에서 끝내는 까닭: 자동 TC 아홉 가운데 일곱이 GA4 수집 기록을 본다. 두 구현 task 가운데 하나에 두면 다른 task 의 TC 가 혼자 green 이 될 수 없다(plan-qa-07). 이 task 는 TASK-0m 을 거쳐 두 구현 task 의 선행이다.
- lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 인수 시험 디렉토리를 QA 소유로 두어(S4a 게이트 `task_owns_check` 반복 1 지적) 인수 시험을 QA task TASK-0d 로 옮겼다. 묶음 task 수는 그대로 다섯이다.
- 남은 위험: 운영 GA4 웹 스트림의 향상된 측정은 코드로 막지 못한다. TC-011(배포 뒤 서명)이 본다.
