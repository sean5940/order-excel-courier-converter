<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: order-excel-courier-converter
task-id: TASK-0a
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 앱 뼈대·인터페이스 스텁·공용 동의/지표

## 판정 요약

- 만드는 것: `apps/web` 앱 뼈대(Next.js 15 정적 내보내기·Tailwind v4 토큰·ESLint 금지 규칙), ADR-0001 6절 시그니처 스텁, 그리고 두 구현 task 가 함께 쓰는 실구현 넷(`catalog`·`analytics`·`consent`·`ConsentBanner`). 페이지 셋은 `out/` 에 정적 HTML 로 나온다.
- 지금 판정할 것(task 원문과 다르게 가는 결정은 위치를 적는다):
  - D1. `test:acceptance` 스크립트의 실행 파일 이름을 `firebase-tools` 가 아니라 `firebase` 로 고친다. task 2절 「package.json 스크립트」 문구는 `firebase-tools emulators:exec …` 인데, 설치된 `firebase-tools` 패키지의 bin 은 `firebase` 하나뿐이라(`node_modules/firebase-tools/package.json` 의 `bin`) npm 스크립트 안에서는 `firebase-tools` 를 찾지 못한다. `npx firebase-tools …` 로 부르는 `ultra.config.json` 의 `tc_runners` 와는 영향이 없다.
  - D2. `track` 이 쓰는 동의 상태는 `analytics.ts` 가 모듈 안에 쥔다(`consent.ts` 가 `analytics.ts` 를 import 하는 한 방향). task 2절·ADR 6절에 없는 내보내기 `setAnalyticsGate`·`measurementId` 둘이 `analytics.ts` 에 늘어난다. V4 는 ADR 사본에 있는 이름·타입이 같은지를 보므로 추가 내보내기는 허용으로 읽었다.
  - D3. `gtag('config', …)` 에 `send_page_view: false` 를 준다. analytics-spec 의 이벤트 여섯 개에 `page_view` 가 없고, 자동 `page_view` 는 허용 목록 밖 정보(페이지 경로·제목)를 싣기 때문이다.
  - D4. ADR 6절의 `JSX.Element` 반환 타입은 React 19 타입에서 전역 `JSX` 가 없어져(`@types/react` 19.3.0, `JSX` 는 `React` 네임스페이스 안) 컴파일되지 않는다. 각 파일에서 `import type { JSX } from 'react'` 로 같은 이름을 쓴다.
  - D5. 2절 목록에 없는 단위 시험 둘을 더한다: `lib/consent.test.ts`(동의 판정·gtag 주입), `lib/api-shape.test.ts`(V4 를 기계로 받는 타입 수준 대조). V7 문구의 「그 디렉토리 안 단위 시험」 에 든다.
- 남은 위험:
  - 정확한 Node 판을 `.tool-versions` 에 박지 않는다(V6 이 java 줄만 요구하고, 워커 머신 asdf 에 어떤 Node 판이 깔렸는지 이 세션이 확인하지 못했다). 테스트 계획 4절은 「저장소 `.tool-versions` 가 정한 Node 판」 을 말하므로 TASK-0c(CI)나 뒤 후속에서 정해야 한다.
  - `trailingSlash: true` 가 `app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts` 산출 파일 이름(`sitemap.xml`·`robots.txt`·`llms.txt`)을 바꾸지 않는지는 batch 5 의 빌드로만 닫힌다.
  - V7 의 `git diff` 에는 이 문서와 자가검증 기록 같은 `.planning/` 하네스 산출물이 들 수 있다. 앱 파일 경로만 2절 목록과 대조하고 `.planning/` 접두 경로는 보고에 따로 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. 새 저장소라 기존 코드가 없다(`apps/web` 에는 `package.json`·`package-lock.json`·`node_modules` 뿐, 확인함). 영향 파일은 모두 신규이고 회귀 대상이 없다.
- A2. 의존성은 메인이 이미 설치했다(next 15.5.29, react 19.3.1, tailwindcss 4.3.5 + `@tailwindcss/postcss`, eslint 9 + `eslint-config-next` 15.5.29 + `@eslint/eslintrc`, typescript 5.9.3, vitest 3.2.7, playwright 1.55.0 고정, firebase-tools 15.36.0, officecrypto-tool 0.0.18, xlsx 0.20.3 CDN). 이 task 는 의존성을 더하지 않는다. `package.json` 은 scripts 의 D1 한 줄만 고치고 `package-lock.json` 은 건드리지 않는다(scripts 변경은 lock 에 영향이 없어 `npm ci` 가 그대로 통과한다).
- A3. 별칭(`@/`)을 쓰지 않는다. `tsconfig.json` 에 `paths` 를 두지 않고 모든 import 는 상대 경로다. vitest 는 설정 파일 없이 기본 node 환경으로 돈다(jsdom 없음). 그래서 `analytics`·`consent` 는 `window`·`document`·`Storage` 를 호출 시점에 `typeof` 가드와 인자로 받는다.
- A4. `next-env.d.ts` 는 next 가 생성하는 파일이라 `.gitignore` 에 넣고 커밋하지 않는다. CI 처럼 이 파일이 없는 상태에서도 `tsc --noEmit` 이 통과해야 하므로(CSS 부수효과 import 는 TS 가 오류로 보지 않는다) batch 1 에서 이 파일을 지운 채 tsc 를 한 번 돌려 확인한다.
- A5. `send_page_view` 는 false(D3). `upload_view`·`price_view` 는 화면이 `track` 으로 직접 보낸다.
- A6. `trailingSlash: true`, `output: 'export'`. `reverse/index.html`·`pricing/index.html` 이 나오려면 둘 다 필요하다(V3). `images.unoptimized` 는 `next/image` 를 쓰지 않으므로 두지 않는다.
- A7. 컨테이너 대안: 동의 배너는 `layout.tsx` 에 한 번 두는 화면 안 고정 요소다. 라우트·모달 라우트·바텀시트는 배제한다. 라우트로 만들면 세 페이지 정적 HTML 에 같이 들어가지 못하고, 모달은 포커스를 가둬 수락 전에는 변환 버튼이 눌리지 않는다(UXDR-0001 은 배너가 변환 버튼과 잠긴 기능 버튼을 가리지 않게 하라고 한다).
- A8. 동의 배너가 변환·잠긴 기능 버튼을 가리지 않게 하는 방법: 배너가 떠 있는 동안 배너 높이를 CSS 변수 `--consent-banner-h` 로 `document.documentElement` 에 쓰고, `globals.css` 가 `body { padding-bottom: var(--consent-banner-h, 0px) }` 로 그만큼 아래 여백을 준다. 배너를 닫으면(수락·거절) 변수를 지운다. 그러면 페이지 맨 아래(잠긴 기능 버튼·바닥글)가 배너 위까지 스크롤된다.
- A9. 동의 문구 한 줄: 「사용 통계를 위해 분석 쿠키를 써도 될까요? 파일 내용은 보내지 않아요.」 버튼은 accept 「분석 쿠키 허용」, reject 「거절」. 첫 줄이 사실이어야 한다 — 이벤트 매개변수 허용 목록에 파일 값이 없다(`sanitizeParams`).
- A10. 순환 import 회피: 한 방향만 둔다. `consent.ts` → `analytics.ts`. `analytics.ts` 는 `consent.ts` 를 import 하지 않고, 대신 동의 결과를 `setAnalyticsGate('granted' | 'denied')` 로 받아 모듈 안 상태(`unknown`·`granted`·`denied`)에 쥔다. 페이지 로드 직후 `track` 이 동의 판정보다 먼저 불려도(자식 effect 가 배너 effect 보다 먼저 도는 경우) 상태가 `unknown` 이라 큐에 쌓였다가 판정 뒤 흘러나간다.

## 2. 영향 파일

새 저장소라 신규 파일이 대부분이다. 아래 중 기존에 있는 것은 `apps/web/package.json` 하나뿐이다(Read 로 확인). 신규 파일의 경로는 task 2절 목록을 읽어 옮겼고 이 저장소에 같은 이름의 다른 파일이 없음을 `apps/web` 전체 목록으로 확인했다. 앱 루트는 `apps/web`, 저장소 루트 파일은 맨 앞에 `/` 를 붙였다. 출처는 qmd 가 새 저장소에서 0건이라 전부 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/package.json` | 수정 | `test:acceptance` 의 `firebase-tools` → `firebase`(D1). 나머지 스크립트·의존성은 그대로 | read |
| `apps/web/tsconfig.json` | 신규 | include `**/*.ts`·`**/*.tsx`(TASK-0d 시험도 타입 검사에 듦), 별칭 없음, next 플러그인 | read |
| `apps/web/next.config.ts` | 신규 | `output: 'export'`, `trailingSlash: true` | read |
| `apps/web/postcss.config.mjs` | 신규 | `@tailwindcss/postcss` 한 줄 | read |
| `apps/web/eslint.config.mjs` | 신규 | flat config, `eslint-config-next` + CIC-0002 금지 규칙 | read |
| `apps/web/app/globals.css` | 신규 | Tailwind v4 + brief 4.6 토큰(CSS 변수·`@theme`), shadcn 호환 별칭 | read |
| `/.gitignore` | 신규 | 아래 줄 | read |
| `/.tool-versions` | 신규 | `java zulu-21.54.109` 한 줄 | read |
| `/firestore.rules` | 신규 | `rules_version = '2'` 전부 거부 스텁 | read |
| `apps/web/lib/catalog.ts` | 신규 | 실값 상수·타입(ADR 6절) | read |
| `apps/web/lib/analytics.ts` | 신규 | `sanitizeParams`·`track` 실구현, 동의 전 큐, Window 타입 선언 | read |
| `apps/web/lib/consent.ts` | 신규 | localStorage 동의, gtag.js 주입 | read |
| `apps/web/lib/analytics.test.ts` | 신규 | V2: 허용 밖 키·열거 밖 값 제거, 동의 전 보류 | read |
| `apps/web/lib/consent.test.ts` | 신규 | 동의 판정·gtag 설정 값·한 번만 주입(D5) | read |
| `apps/web/lib/excel/read.ts` | 신규 | 스텁(ADR 6절) | read |
| `apps/web/lib/excel/convert.ts` | 신규 | 스텁 | read |
| `apps/web/lib/download.ts` | 신규 | 스텁 | read |
| `apps/web/lib/mapping-store.ts` | 신규 | 스텁 | read |
| `apps/web/lib/preregister.ts` | 신규 | 스텁 | read |
| `apps/web/lib/pricing.ts` | 신규 | 스텁(상수 9900 은 값 그대로) | read |
| `apps/web/lib/seo.ts` | 신규 | 스텁 `pageMetadata` | read |
| `apps/web/components/ConsentBanner.tsx` | 신규 | 실구현 | read |
| `apps/web/components/ConvertScreen.tsx` | 신규 | 스텁 | read |
| `apps/web/components/LockedFeatures.tsx` | 신규 | 스텁 | read |
| `apps/web/components/PricingScreen.tsx` | 신규 | 스텁 | read |
| `apps/web/components/SiteFooter.tsx` | 신규 | 스텁 | read |
| `apps/web/components/JsonLd.tsx` | 신규 | 스텁 | read |
| `apps/web/app/layout.tsx` | 신규 | 최종 꼴: `lang="ko"`, `<ConsentBanner/>`·`<SiteFooter/>` 자리 | read |
| `apps/web/app/page.tsx` | 신규 | 최종 꼴 껍데기 | read |
| `apps/web/app/reverse/page.tsx` | 신규 | 최종 꼴 껍데기 | read |
| `apps/web/app/pricing/page.tsx` | 신규 | `Suspense` 로 감싼 `<PricingScreen/>` 스텁 | read |
| `apps/web/app/sitemap.ts` | 신규 | 스텁(`dynamic = 'force-static'`) | read |
| `apps/web/app/robots.ts` | 신규 | 스텁(`force-static`) | read |
| `apps/web/app/llms.txt/route.ts` | 신규 | 스텁(`force-static`) | read |
| `apps/web/lib/api-shape.test.ts` | 신규 | V4 타입 수준 대조(D5) | read |

`/.gitignore` 줄: `node_modules`·`.next`·`out`·`.ultra`·`firestore-debug.log`(task 지정) + `next-env.d.ts`·`*.tsbuildinfo`·`.env*.local`(2절 `.gitignore` 항목 안의 줄 추가).

**손대지 말 것**: `apps/web/package-lock.json`(메인이 `npm install` 로 만든 것, 의존성 불변), `ultra.config.json`(추적하지 않는 파일), `.github/**`·`firebase.json`·`.firebaserc`(TASK-0c 인프라 소유), `apps/web/test/**`(TASK-0d QA 소유. ESLint 설정에서 이 경로를 규칙에서 빼는 것만 한다), `README.md`, `.planning/**`(이 문서 제외).

## 3. Commit 로드맵

파일 수가 5개를 넘는 batch 가 둘(1·3)이다. 둘 다 한 책임이고 파일 하나하나가 10~40줄 설정·스텁이라 쪼개도 독립으로 검증할 단위가 안 나온다(스텁은 서로를 import 하고 tsc 가 한 번에 본다). 줄 수가 200 을 넘으면 워커가 `globals.css` 를 따로 커밋한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 설정·도구(빌드·린트·타입·테마·저장소 환경) | `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/next.config.ts`, `apps/web/postcss.config.mjs`, `apps/web/eslint.config.mjs`, `apps/web/app/globals.css`, `/.gitignore`, `/.tool-versions`, `/firestore.rules` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter` 의 tsc·eslint(이 시점에 build 는 `app/` 가 없어 실패해도 된다. 래퍼가 마지막 게이트까지 가므로 앞 셋만 확인하고 build 실패는 batch 4 에서 닫는다). ESLint 프로브는 4절 V1 batch 1 행 |
| 2 | 공용 실구현(catalog·analytics·consent) | `apps/web/lib/catalog.ts`, `apps/web/lib/analytics.ts`, `apps/web/lib/consent.ts`, `apps/web/lib/analytics.test.ts`, `apps/web/lib/consent.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter --only apps/web/lib/analytics.test.ts --only apps/web/lib/consent.test.ts`. 결함 종류(경계값·null 빈값·판정 순서)를 쓰므로 두 시험이 이 batch 의 포함 파일이다 |
| 3 | 인터페이스 스텁(lib) | `apps/web/lib/excel/read.ts`, `apps/web/lib/excel/convert.ts`, `apps/web/lib/download.ts`, `apps/web/lib/mapping-store.ts`, `apps/web/lib/preregister.ts`, `apps/web/lib/pricing.ts`, `apps/web/lib/seo.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter` 의 tsc·eslint(스텁의 미사용 인자가 `no-unused-vars` 에 걸리지 않는지) |
| 4 | 화면 — 동의 배너 실구현·컴포넌트 스텁·레이아웃·페이지 껍데기 | `apps/web/components/ConsentBanner.tsx`, `apps/web/components/ConvertScreen.tsx`, `apps/web/components/LockedFeatures.tsx`, `apps/web/components/PricingScreen.tsx`, `apps/web/components/SiteFooter.tsx`, `apps/web/components/JsonLd.tsx`, `apps/web/app/layout.tsx`, `apps/web/app/page.tsx`, `apps/web/app/reverse/page.tsx`, `apps/web/app/pricing/page.tsx` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter`(build 까지 green) + `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` |
| 5 | SEO 라우트 스텁·V4 대조 시험·최종 게이트 | `apps/web/app/sitemap.ts`, `apps/web/app/robots.ts`, `apps/web/app/llms.txt/route.ts`, `apps/web/lib/api-shape.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter` 전체 + `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` + `out/` 파일 여섯 확인 + V7 `git diff --name-only` 대조 |

### batch 1 설계 요지

- `next.config.ts`: `const nextConfig: NextConfig = { output: 'export', trailingSlash: true }`.
- `tsconfig.json`: `create-next-app` 꼴(target ES2017, lib dom·dom.iterable·esnext, strict, noEmit, esModuleInterop, module esnext, moduleResolution bundler, resolveJsonModule, isolatedModules, jsx preserve, incremental, `plugins: [{ name: 'next' }]`), `include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"]`, `exclude: ["node_modules", "out"]`. `npm run build` 가 이 파일을 다시 쓰면(`reconfigured your tsconfig.json` 메시지) 다시 쓴 판을 받아 batch 1 에 합친다. 빌드가 매번 이 파일을 바꾸게 두지 않는다.
- `eslint.config.mjs`(type module 이라 ESM): `FlatCompat` 로 `next/core-web-vitals`·`next/typescript` 를 확장한다. 순서: ① `ignores`(`.next/**`·`out/**`·`node_modules/**`·`.ultra/**`·`next-env.d.ts`) ② 확장 ③ 공통 규칙 객체 ④ override.
  - `@typescript-eslint/no-unused-vars` 는 `argsIgnorePattern: '^_'`·`varsIgnorePattern: '^_'`(스텁 인자는 `_` 로 시작).
  - `no-restricted-globals`: `fetch`·`XMLHttpRequest`. `no-restricted-properties`: `window`·`globalThis`·`self` 각각의 `fetch`·`XMLHttpRequest`, `navigator.sendBeacon`. `no-restricted-syntax`: `MemberExpression[property.name='sendBeacon']`(`window.navigator.sendBeacon` 사슬까지 잡는다).
  - override ① `files: ['lib/preregister.ts', 'lib/consent.ts']` 에서 위 세 규칙을 `off`. override ② `files: ['test/**']` 에서 세 규칙을 `off`.
- ESLint 프로브(규칙이 실제로 걸리는지): 파일을 만들지 않고 stdin 으로 돌린다. `cd apps/web && echo "export const a = () => fetch('/x')" | npx eslint --stdin --stdin-filename lib/zz-probe.ts` 가 `no-restricted-globals` 로 실패하고, 같은 입력의 `--stdin-filename lib/consent.ts` 는 통과하며, `navigator.sendBeacon('/x')`·`window.fetch('/x')` 입력은 `lib/zz-probe.ts` 에서 실패한다. `eslint` 가 `fetch` 를 미선언 전역으로 보고 `no-restricted-globals` 가 못 잡으면 `languageOptions.globals` 에 `fetch: 'readonly'` 와 `XMLHttpRequest: 'readonly'` 를 선언하고 다시 돌린다(선언돼야 ESLint 가 그 참조를 전역 변수로 묶는다).
- `globals.css`: `@import "tailwindcss";` 다음에 `:root` 라이트 값, `@media (prefers-color-scheme: dark)` 안 `:root` 다크 값, `@theme inline` 으로 Tailwind 색·반경·서체·글자 크기를 CSS 변수에 연결한다. 값은 brief 4.6 표 그대로다.
  - 색 변수(라이트/다크): `--canvas` #F4F6FA/#11151F, `--surface` #FFFFFF/#1A2030, `--ink` #18213A/#E8ECF4, `--ink-muted` #4A556B/#A7B0C2, `--primary` #2347A8/#8FA8FF, `--on-primary` #FFFFFF/#11151F, `--control-border` #6B7690/#7C879C, `--hairline` #C9D0DC/#1A2030(다크는 「surface 와 canvas 차이로 대신」 이라 선 색을 surface 와 같게 해 눈에 안 띄게 한다), `--tape` #FFD84D/#FFD84D, `--on-tape` #18213A/#11151F, `--error` #B3261E/#FF8A80.
  - `@theme inline`: `--color-canvas` 등 위 변수 11개, shadcn 호환 별칭(`--color-background`=canvas, `--color-foreground`=ink, `--color-card`=surface, `--color-muted-foreground`=ink-muted, `--color-primary-foreground`=on-primary, `--color-border`=hairline, `--color-input`=control-border, `--color-ring`=primary, `--color-destructive`=error). 반경 `--radius-input` 8px·`--radius-button` 10px·`--radius-panel` 12px·`--radius-chip` 4px. 서체 `--font-sans`(Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, sans-serif)·`--font-mono`(ui-monospace, SFMono-Regular, Menlo, Consolas, monospace). 글자 크기 `--text-label` 13px·`--text-input` 15px·`--text-body` 16px·`--text-section` 17px·`--text-title` 20px. 그림자·웹 글꼴 없음.
  - `@layer base`: `html { color-scheme: light dark }`, `body { background: var(--canvas); color: var(--ink); font-family: var(--font-sans); font-size: 16px; letter-spacing: 0; padding-bottom: var(--consent-banner-h, 0px) }`, `:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px }`.
  - `ui_lint` 는 `app/globals.css` 를 테마 파일로 보아 hex 를 허용한다. `ai_tell_hex`(F4F1EA·D97757·0B0B0B·111111 과 채널당 8 이내)에는 `#11151F`·`#F4F6FA` 가 걸리지 않는다(채널 차 14·16).
- `package.json`: scripts 의 `test:acceptance` 를 `firebase emulators:exec --only firestore --project demo-order-excel-courier-converter "vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"` 로 고친다(D1). 다른 줄은 손대지 않는다.

### batch 2 설계 요지

`analytics.ts`
```ts
export const ALLOWED_PARAM_KEYS = ['direction','market','courier','row_count','mapping_source','feature'] as const
export type MappingSource = 'saved' | 'new'
export type AnalyticsEvent = /* ADR 6절 유니온 그대로 */
declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }
export function measurementId(): string   // process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? ''  (호출 때마다 읽는다)
export function sanitizeParams(params: Record<string, unknown>): Record<string, string | number>
export function track(event: AnalyticsEvent): void
export function setAnalyticsGate(next: 'granted' | 'denied'): void
```
- `sanitizeParams`: 입력의 자기 키만 훑어 `ALLOWED_PARAM_KEYS` 안인 것만 본다. 값 판정: `direction` ∈ {to_courier, to_market}, `market` ∈ `MARKETS`, `courier` ∈ `COURIERS`, `mapping_source` ∈ {saved, new}, `feature` ∈ {multi_market, bundle}(모두 문자열이어야 함), `row_count` 는 `Number.isInteger(v) && v >= 0` 인 number 만(문자열 `'20'`·1.5·-1·NaN·Infinity 는 버림). 결과는 새 객체에 담는다(`file_name`·`percent_scrolled` 같은 키와 `__proto__` 는 읽지도 않는다).
- `track`: ① `measurementId()` 가 비면 버린다 ② 게이트 `denied` 면 버린다 ③ `unknown` 이면 큐(상한 50, 넘으면 그 이벤트를 버린다)에 쥔다 ④ `granted` 면 `window.gtag('event', name, sanitizeParams(params))`. `window` 나 `window.gtag` 가 없으면 버린다(서버 렌더·시험).
- `setAnalyticsGate('granted')`: 게이트를 올리고 큐를 들어온 순서대로 보낸 뒤 비운다. `'denied'`: 게이트를 내리고 큐를 비운다. 큐는 모듈 메모리뿐이고 저장소에 쓰지 않는다.

`consent.ts`
```ts
export type ConsentState = 'unknown' | 'granted' | 'denied'
export const CONSENT_STORAGE_KEY = 'oecc.consent.v1'
export function getConsent(storage?: Storage): ConsentState
export function setConsent(state: Exclude<ConsentState, 'unknown'>, storage?: Storage): void
export function applyStoredConsent(storage?: Storage): ConsentState   // 재방문용(추가 내보내기, D2 와 같은 취급)
```
- 저장소는 인자가 없으면 `typeof localStorage !== 'undefined'` 일 때 `localStorage`, 접근이 던지면(사생활 모드) 없는 것으로 본다. `getConsent`: 저장값이 정확히 `'granted'`·`'denied'` 가 아니면 `'unknown'`, `getItem` 이 던져도 `'unknown'`.
- `setConsent(state)`: 저장소에 쓰고(던지면 무시) `apply(state)`. `applyStoredConsent`: `getConsent` 가 `unknown` 이 아니면 `apply`, 값을 돌려준다. `apply('granted')`: `loadGtag(measurementId())` 뒤 `setAnalyticsGate('granted')`. `apply('denied')`: `setAnalyticsGate('denied')`.
- `loadGtag(id)`: id 가 비었거나 `document` 가 없으면 아무것도 안 한다. 모듈 플래그로 한 번만 돈다. 순서: `window.dataLayer ??= []`, `window.gtag` 정의(함수 안에서 `dataLayer.push(arguments)` — gtag.js 는 배열이 아니라 `arguments` 객체를 명령으로 읽으므로 이 줄에만 `// eslint-disable-next-line prefer-rest-params` 와 이유 주석), `gtag('js', new Date())`, `gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false })`, 마지막에 `<script async src="https://www.googletagmanager.com/gtag/js?id=<encodeURIComponent(id)>">` 를 `document.head` 에 붙인다. 인라인 스크립트는 만들지 않는다(CSP `script-src` 가 gtm 주소만 열어 두므로).
- 큐 비우기는 `config` 가 `dataLayer` 에 들어간 뒤에 한다(`config` → 큐의 `event` 순).

`analytics.test.ts`(node 환경, `vi.resetModules()` 후 `await import('./analytics')` 로 모듈 상태를 매 시험 새로 만든다. `vi.stubEnv('NEXT_PUBLIC_GA4_MEASUREMENT_ID', 'G-TEST000000')`, `globalThis.window` 에 `{ gtag: vi.fn() }` 를 `as unknown as Window & typeof globalThis` 로 심고 끝에 지운다)
- `sanitizeParams`: 전부 유효한 `convert_complete` 매개변수 → 그대로. `file_name`·`percent_scrolled`·`form_id` 키 → 빠짐. `direction: 'sideways'`·`market: 'naver'`·`courier: 'ups'`·`mapping_source: 'old'`·`feature: 'free'` → 각각 빠짐. `row_count`: 0·20 유지, `-1`·`1.5`·`NaN`·`'20'`·`null` 빠짐. 허용 키라도 객체 값은 빠짐.
- `track` 판정 순서: 측정 ID 없음 → `setAnalyticsGate('granted')` 뒤에도 `gtag` 0회. ID 있고 게이트 `unknown` → `gtag` 0회, 이어 `granted` → 보류 이벤트가 들어온 순서대로 `('event', name, sanitized)` 로 나가고 허용 밖 키는 빠진 채다. `granted` 뒤 새 이벤트는 바로 나간다. `denied` → 보류 폐기, 이후 `track` 도 0회, 그 뒤 `granted` 를 눌러도 폐기분은 안 나간다. 큐 상한 50 을 넘는 이벤트는 버려진다.

`consent.test.ts`(같은 방식. 가짜 `document = { createElement: () => ({}), head: { appendChild: vi.fn() } }`, 가짜 `Storage` 는 `Map` 기반 객체)
- `getConsent`: 빈 저장소·`'maybe'`·`getItem` 이 던지는 저장소 → `unknown`, `'granted'`·`'denied'` → 그대로.
- `setConsent('granted', storage)`: 저장소에 `'granted'`, `document.head.appendChild` 정확히 1회(src 가 `https://www.googletagmanager.com/gtag/js?id=G-TEST000000` 로 시작), `window.dataLayer` 안에 `['js', Date]`·`['config', 'G-TEST000000', { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false }]` 가 이 순서로 있음(항목은 `Array.from` 으로 읽는다). 한 번 더 호출해도 `appendChild` 는 1회. 동의 전에 `track` 한 이벤트가 `dataLayer` 의 `config` 뒤 `event` 로 들어감.
- `setConsent('denied', storage)`: 저장소에 `'denied'`, `appendChild` 0회, 보류 이벤트 폐기. 측정 ID 가 비면 `granted` 여도 `appendChild` 0회.
- `applyStoredConsent`: 저장값 `granted` → 주입 1회, 빈 저장소 → 아무 일 없음(`unknown` 반환).

### batch 3 스텁 규칙

- 각 파일의 시그니처는 `context/TASK-0a.md` 4절 사본을 한 글자도 바꾸지 않고 옮긴다(타입 별칭 포함). 반환은 타입 기본값이다. 미사용 인자는 `_` 로 시작하는 이름으로 받는다(시그니처의 타입은 그대로). 각 스텁 맨 위에 한 줄 주석: 「스텁 — 뒤 구현 task 가 채운다」.
- `read.ts`: `isEncryptedWorkbook` → `false`, `parseDataFile`·`parseTemplateFile` → `{ ok: false, error: { kind: 'not_excel' } }`, `readFile` 은 사본의 오버로드 둘(`'data'`·`'template'`)을 선언하고 구현은 `{ ok: false, error: { kind: 'not_excel' } }` 를 돌려준다. `import type { ... } from` 는 쓰지 않는 타입을 들이지 않는다.
- `convert.ts`: `suggestMapping` → `{ sourceHeaders, targetHeaders, pairs: [] }`, `findMissingColumns` → `[]`, `convertRows` → `[]`, `convertInChunks` → `[]`(async), `writeWorkbook` → `new Uint8Array(0)`, `resultFileName` → `''`. `Direction` 은 `../catalog`, `SheetData` 는 `./read` 에서 `import type`.
- `download.ts`: `downloadBytes` → 아무것도 안 함. `mapping-store.ts`: `mappingStorageKey` → `'oecc.mapping.v1.' + direction`(사본 주석의 값), `loadMapping` → `null`, `saveMapping` → 아무것도 안 함, `matchSaved` → `{ kind: 'none' }`, `FIRST_CONVERT_KEY = 'oecc.first_convert.v1'`, `recordConvert` → `{ isRepeatWithin7Days: false }`. 타입 `SavedMapping`·`SavedMatch` 포함.
- `preregister.ts`: `isValidEmail` → `false`, `submitPreregistration` → `{ ok: false, reason: 'network' }`(async), `buildCommitBody` → `null`, `newDocId` → `''`. 이 파일엔 `fetch` 가 아직 없다(ESLint override 로 풀려 있어 뒤 task 가 쓸 수 있다).
- `pricing.ts`: `MONTHLY_PRICE_KRW = 9900`, `featureFromQuery` → `'multi_market'`.
- `seo.ts`: `export type SeoPage = 'home' | 'reverse'`, `pageMetadata(_page: SeoPage): Metadata`(`import type { Metadata } from 'next'`) → `{}`.

### batch 4 설계 요지(화면)

- 컴포넌트 스텁 5개(`ConvertScreen`·`LockedFeatures`·`PricingScreen`·`SiteFooter`·`JsonLd`)는 `data-ux-key` 가 없는 `<div />` 를 돌려준다. 각 파일 첫 줄 `import type { JSX } from 'react'`(D4). `ConvertScreen` 은 `(_props: { direction: Direction })`, `JsonLd` 는 `(_props: { page: SeoPage })`.
- `layout.tsx`(서버 컴포넌트): `import './globals.css'`, `export const metadata: Metadata = { title: '송장 엑셀 변환기' }`(페이지가 `pageMetadata` 로 덮어쓰기 전의 바탕 제목), `<html lang="ko"><body className="flex min-h-dvh flex-col"><div className="flex-1">{children}</div><SiteFooter /><ConsentBanner /></body></html>`.
- `page.tsx`·`reverse/page.tsx`(서버 컴포넌트): `export const metadata = pageMetadata('home' | 'reverse')`. 본문은 `<main className="mx-auto w-full max-w-[720px] px-4 py-6">`(데스크톱 최대 720·폰 가장자리 16) 안에 `<h1>`(「송장 엑셀 변환기」, 20px·700), `<ConvertScreen direction="to_courier" | "to_market" />`, `/` 만 그 아래 `<LockedFeatures />`, 마지막 `<JsonLd page="home" | "reverse" />`. `reverse` 는 `LockedFeatures` 가 없다(brief 4.4: 잠긴 기능 버튼은 01 맨 아래). `h1` 은 페이지당 하나.
- `pricing/page.tsx`: `import { Suspense } from 'react'`, `<Suspense fallback={null}><PricingScreen /></Suspense>`. `metadata` 는 이 task 에서 내보내지 않는다(layout 의 바탕 제목을 쓴다. TASK 뒤 구현이 정한다). 서버 컴포넌트.
- `ConsentBanner.tsx`(`'use client'`):
  - 상태 `visible`(처음 `false`). 마운트 effect 한 번: `setVisible(applyStoredConsent() === 'unknown')`. 서버 렌더와 첫 클라이언트 렌더가 둘 다 `null` 이라 hydration 불일치가 없다. 재방문(`granted` 저장)이면 이 effect 안에서 gtag.js 를 불러오고 큐를 흘린다. React StrictMode 의 이중 effect 는 `applyStoredConsent` 가 멱등(주입 한 번 가드)이라 안전하다.
  - 높이 effect: `visible` 이 참이면 `ResizeObserver` 로 배너 요소 `offsetHeight` 를 `document.documentElement.style.setProperty('--consent-banner-h', `${h}px`)` 로 쓰고, 정리 때 `removeProperty`. (A8)
  - 요소: `<div role="region" aria-label="분석 쿠키 동의" className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-surface">` 안 `mx-auto max-w-[720px] p-4` 에 문구 `<p className="text-label text-ink-muted">`, 버튼 둘 행. accept: `type="button" data-sdlc-consent="accept"`, `bg-primary text-on-primary rounded-button font-bold min-h-11 px-4`, 문구 「분석 쿠키 허용」. reject: `data-sdlc-consent="reject"`, `border border-control-border bg-surface text-ink rounded-button font-bold min-h-11 px-4`, 문구 「거절」. 클릭 → `setConsent('granted' | 'denied')` 뒤 `setVisible(false)`. 이모지·아이콘·장식 없음. 색은 클래스 토큰만 쓰고 hex·`rgb(` 를 tsx 에 쓰지 않는다(`ui_lint raw_color`).
  - `data-ux-key` 는 달지 않는다(배너는 UX Key 레지스트리 밖. S6 스모크 계약은 `data-sdlc-consent`).

### batch 5 설계 요지

- `sitemap.ts`: `export const dynamic = 'force-static'`, `export default function sitemap(): MetadataRoute.Sitemap { return [] }`. `robots.ts`: `force-static`, `{ rules: { userAgent: '*', allow: '/' } }`. `llms.txt/route.ts`: `force-static`, `export function GET(): Response { return new Response('# 송장 엑셀 변환기\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }) }`(빈 본문은 내보내기가 파일을 안 만들 수 있어 한 줄을 둔다).
- `api-shape.test.ts`: vitest 의 `expectTypeOf` 로 사본의 항목을 타입 수준에서 대조한다. 런타임 import 없이 `typeof import('./excel/read')['parseDataFile']` 꼴(컴포넌트·페이지도 `../components/…`·`../app/…`)을 쓰므로 시험은 아무것도 실행하지 않지만 시그니처가 다르면 `tsc --noEmit` 이 깨진다. 항목: 사본에 나온 함수·상수·타입 전부(catalog·read·convert·download·mapping-store·analytics·consent·preregister·pricing), `readFile` 은 오버로드라 `toBeFunction()` 만, 컴포넌트 넷은 `Parameters`·`ReturnType` 비교, `sitemap`·`robots`·`GET` 반환 타입. 시험 본문은 `it('ADR-0001 6절 시그니처와 같다', () => { … })` 한 개이고 `expectTypeOf(...).toEqualTypeOf<...>()` 줄이 나열된다.

## 4. 검증 매핑

web 스택이라 게이트 이름을 이렇게 읽는다: `unit` = vitest(node), `static` = tsc·eslint·ui_lint·파일 내용 대조·git diff 대조, `integration` = 실제 `npm ci`·`next build` 가 만드는 파일. `widget` 은 쓰지 않는다(이 앱에 컴포넌트 렌더 시험 환경이 없고, 배너·화면의 동작 단언은 TASK-0d 의 인수 시험이 가진다). 이 task 에 `device` 와 `out-of-scope` 는 없다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 래퍼 첫 게이트 `cd apps/web && npm ci --prefer-offline` 가 `package.json` scripts 수정(D1) 뒤에도 lock 과 맞아 종료 코드 0 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0001·0002). |
| V1 | 1 | static | `next-env.d.ts` 를 지운 상태에서 `npx tsc --noEmit` 0. ESLint 프로브 4건(stdin): `lib/zz-probe.ts` 의 `fetch('/x')`·`window.fetch('/x')`·`navigator.sendBeacon('/x')`·`new XMLHttpRequest()` 는 규칙 위반으로 실패, `lib/consent.ts`·`lib/preregister.ts`·`test/zz-probe.ts` 이름의 같은 입력은 통과 | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0001·0002). |
| V1 | 5 | static | 최종 래퍼 전체에서 tsc·eslint 종료 코드 0(스텁 인자 규칙, 컴포넌트·시험 파일 포함) | `cd apps/web && npm ci --prefer-offline`, `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .` 가 모두 종료 코드 0 이다(CIC-0001·0002). |
| V2 | 2 | unit | `lib/analytics.test.ts`·`lib/consent.test.ts` 를 `--only` 로 돌려 종료 코드 0. 허용 밖 키 `file_name`, 열거 밖 값(`direction: 'sideways'` 등)이 `sanitizeParams` 결과에서 빠지고 동의 전 이벤트가 보류된다. 래퍼 전체(batch 5)에서 `.ultra/test-report.json` 의 실행 시험이 1개 이상이고 `--exclude 'test/acceptance/**'` 가 걸린다 | `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 종료 코드 0 이고 실행 시험이 1개 이상이며 `sanitizeParams` 가 허용 밖 키(`file_name`)와 열거 밖 값을 버리는 시험이 있다(CIC-0003). 이 명령이 인수 시험을 CI 필수 체크와 로컬 게이트에서 빼는 명령이다(lite, `--exclude-tags acceptance` 에 해당하는 vitest 꼴 `--exclude 'test/acceptance/**'`). red 인 인수 시험이 들어와도 이 게이트는 green 이어야 한다. |
| V3 | 4 | integration | 래퍼 마지막 게이트 `cd apps/web && npm ci && npm run build` 0, `apps/web/out/index.html`·`reverse/index.html`·`pricing/index.html` 존재 | `cd apps/web && npm run build` 가 종료 코드 0 이고 `apps/web/out/` 에 `index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(CIC-0004. 스텁 내용이어도 된다). |
| V3 | 5 | integration | 같은 빌드 뒤 `Glob apps/web/out/**` 로 여섯 파일(`index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt`) 모두 존재. 어느 하나라도 빠지면 `trailingSlash`·라우트 파일 이름을 고쳐 다시 빌드 | `cd apps/web && npm run build` 가 종료 코드 0 이고 `apps/web/out/` 에 `index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 있다(CIC-0004. 스텁 내용이어도 된다). |
| V4 | 5 | static | `lib/api-shape.test.ts` 가 사본 항목마다 `expectTypeOf` 로 인자·반환 타입을 대조하고, 래퍼의 `tsc --noEmit` 이 0 이다. 이어서 `context/TASK-0a.md` 4절 사본의 `export` 줄과 `Grep '^export' apps/web/lib apps/web/components apps/web/app` 결과를 이름 단위로 맞대어 사본의 함수·상수마다 export 가 있는지 확인한다 | `apps/web/lib/` 와 `apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 4절의 ADR-0001 6절 사본과 같다. 사본의 함수마다 export 가 있고 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다. |
| V4 | 5 | unit | 위 `api-shape.test.ts` 가 vitest 래퍼 전체에서 통과(런타임에서 시험이 로드되고 import 오류가 없다) | `apps/web/lib/` 와 `apps/web/components/` 의 export 이름과 타입이 context/TASK-0a.md 4절의 ADR-0001 6절 사본과 같다. 사본의 함수마다 export 가 있고 `cd apps/web && npx tsc --noEmit` 이 종료 코드 0 이다. |
| V5 | 4 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0(배너 문구 「분석 쿠키 허용」·「거절」 은 `vague_cta` 목록 `확인`·`submit`·`click here` 에 걸리지 않고, tsx 에 hex·`rgb(`·`...`·화살표 끝 문구 없음). batch 5 에서 한 번 더 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다(동의 배너 문구 포함). |
| V6 | 1 | static | 저장소 루트에서 `Grep -x 'java zulu-21.54.109' .tool-versions`, `Grep -x 'firestore-debug.log' .gitignore`, `firestore.rules` 를 Read 해 첫 줄이 `rules_version = '2';` 이고 `match /{document=**}` 안 규칙이 `allow read, write: if false;` 하나뿐임을 확인 | `.tool-versions` 에 `java zulu-21.54.109` 줄이 있고 `.gitignore` 에 `firestore-debug.log` 줄이 있으며 `firestore.rules` 가 `rules_version = '2'` 의 전부 거부 스텁이다. |
| V7 | 5 | static | `git diff --name-only origin/epic/order-excel-courier-converter...HEAD` 출력의 앱 파일 경로를 2절 표와 한 줄씩 맞댄다. 표 밖 경로, `.github/`·`firebase.json`·`.firebaserc`, `apps/web/test/` 가 있으면 되돌린다. `.planning/` 접두 경로는 앱 파일이 아니라 하네스 산출물이므로 보고에 따로 적는다 | `git diff --name-only epic/order-excel-courier-converter...HEAD` 의 경로가 모두 2절 「영향 모듈·디렉토리」 에 적은 파일이거나 그 디렉토리 안 단위 시험이다. CI·Firebase 설정 파일(인프라 소유)과 인수 시험 디렉토리(QA 소유) 경로가 없다. |

## 5. 리스크·트레이드오프

- 리스크 1. `no-restricted-globals` 가 미선언 전역 `fetch` 를 못 잡을 수 있다. 대응: batch 1 의 stdin 프로브가 실제로 실패하는지 본 뒤에야 batch 를 마친다. 못 잡으면 `languageOptions.globals` 에 두 전역을 `readonly` 로 선언한다.
- 리스크 2. `next build` 가 `tsconfig.json` 을 다시 쓰거나 `next-env.d.ts` 를 만든다. 대응: Next 가 기대하는 항목(`plugins`·include 둘)을 처음부터 넣고, 다시 쓰면 그 판을 batch 1 에 합친다. `next-env.d.ts` 는 `.gitignore` 라 diff 에 안 든다.
- 리스크 3. 큐 상한 50 은 근거 없는 숫자다. 동의 전에는 이벤트가 몇 건뿐이라 넘을 일이 없고, 메모리가 무한히 느는 것을 막으려고 둔다. 시험이 경계를 고정한다.
- 리스크 4. `consent.ts` 는 `fetch` 를 쓰지 않는데 ESLint override 로 풀려 있다(task 2절 지정). 이 task 에서는 gtag.js 주입만 하고, 뒤 task 가 여기에 네트워크 호출을 넣지 않는지는 리뷰가 본다.
- 리스크 5. gtag.js 는 `www.googletagmanager.com` 에서 받으므로 CSP(TASK-0c 의 `firebase.json`)가 `script-src`·`connect-src` 를 열어야 한다. 인라인 스크립트가 없어 `unsafe-inline` 은 필요 없다.
- 리스크 6. 공용 심볼 fan-in: 이 task 가 만드는 `track`·`sanitizeParams`·`setConsent`·`ConsentBanner` 는 전부 신규라 기존 caller 가 0 이고, 뒤 구현 task 둘이 호출하는 쪽이다. graphify skip 사유: 새 저장소(코드 0줄)라 `.planning/graphify-out/graph.json` 이 없고 이 세션에서 graphify MCP 연결이 닫혀 있다. 대조군 질의는 할 수 없다. 뒤 task 가 이 시그니처를 바꾸면 안 된다는 점은 `api-shape.test.ts` 가 막는다.
- 트레이드오프. 스텁 컴포넌트가 `data-ux-key` 없는 `<div />` 라 `/` 는 제목과 배너만 보인다. 인수 시험이 단언에서 실패해야 하므로 의도된 모습이다. `SeoPage` 에 `/pricing` 은 넣지 않는다(뒤 task 가 필요하면 `seo.ts` 를 고친다).

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족(batch 1 몫) · integration: 래퍼 `npm ci --prefer-offline` 0 · static: 래퍼 tsc 0·eslint 0, ESLint 프로브(래퍼 eslint 게이트에 임시 파일을 넣어 확인): `lib/zz-probe.ts` 의 `fetch`·`window.fetch`·`navigator.sendBeacon`·`new XMLHttpRequest()`·`window.navigator.sendBeacon` 5건이 모두 규칙 위반으로 실패, `test/zz-probe.ts` 의 같은 입력은 통과, `lib/preregister.ts` 에 `fetch` 한 줄을 임시로 넣었을 때 통과(consent.ts 는 같은 `files` 배열이라 따로 안 쳤다). V6 충족 · static: `.tool-versions` 에 `java zulu-21.54.109`, `.gitignore` 에 `firestore-debug.log`, `firestore.rules` 가 `rules_version = '2';` 와 `allow read, write: if false;` 하나. 래퍼 전체 결과 `GATE_VERIFY_RESULT=green`(batch 1 시점 첫 실행은 vitest 가 시험 파일 0개라 red 였고 build 는 ok. batch 2 시험이 들어와 green) | skip: 새 저장소(코드 0줄)라 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결이 닫혀 있다. 공용 심볼 변경 없음(전부 신규) | 해당 없음(설정·도구 batch). 대신 ESLint 프로브로 규칙이 실제로 걸리는지 확인 | 미작성 — 설정 파일 batch 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)에 해당하는 판정이 없다 |
| 2 | V2 충족 · unit `apps/web/lib/analytics.test.ts`·`apps/web/lib/consent.test.ts` 래퍼 `--only` 로 `GATE_PARTIAL_RESULT=green`(23개 시험 통과). `sanitizeParams` 가 허용 밖 키(`file_name`)와 열거 밖 값(`direction: 'sideways'` 등)을 버리고 동의 전 이벤트를 보류하는 시험 포함. 래퍼 전체(`--only` 없이)도 `GATE_VERIFY_RESULT=green`(npm ci·tsc·eslint·vitest·build 모두 ok) | skip: 새 저장소(코드 0줄)라 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결이 닫혀 있다. 이 batch 의 공용 심볼은 전부 신규라 기존 caller 0 | 변이 셋을 Edit 로 넣어 `--only` 를 돌렸다. `row_count` 판정 `value >= 0` → `> 0`, 큐 상한 `< PENDING_LIMIT` → `<= PENDING_LIMIT`, `loadGtag` 의 `gtagLoaded` 가드 제거. 3건 실패(23개 중 3개 red, 50건 상한 시험·두 번 허용 시험 포함) 확인 뒤 원복해 green 복귀 | 테스트: `apps/web/lib/analytics.test.ts` ← V2 — 케이스 12개 / 경계값 4·단위 변환 0·판정 순서 6·null 빈값 2·화면 동작 0<br>테스트: `apps/web/lib/consent.test.ts` ← V2 — 케이스 11개 / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 5·화면 동작 0 (나머지 2개는 허용·거절이 저장소에 `granted`·`denied` 로 적히는지 보는 케이스로, 5종 어디에도 못 넣었다. 재방문 때 `getConsent` 가 읽는 값이라 ADR 동의 계약의 관측점으로 남겼다)<br>테스트 이름: 제목 23개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 23개 = 케이스 23개, 2개는 결함 종류 미대응(위 저장 케이스), 나머지는 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족(batch 3 몫) · static: 래퍼 tsc 0·eslint 0. 스텁의 미사용 인자가 모두 `_` 로 시작해 `no-unused-vars` 에 걸리지 않았다. 시그니처는 `context/TASK-0a.md` 4절 사본의 타입 별칭·함수 인자·반환을 옮겼고, 다른 점은 `import type` 으로 `Direction`·`Market`·`Courier`·`Feature`·`ColumnMapping`·`SheetData` 를 들인 것뿐. 래퍼 전체 `GATE_VERIFY_RESULT=green` | skip: 새 저장소(코드 0줄)라 `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결이 닫혀 있다. 이 batch 의 공용 심볼은 전부 신규라 기존 caller 0 | 해당 없음(스텁 batch) | 미작성 — 스텁이 고정된 기본값(`false`·`[]`·`null`)만 돌려줘 판정이 없다. 시그니처 대조는 batch 5 `api-shape.test.ts` 몫 |
| 4 | V3 충족(batch 4 몫) · integration: 래퍼 마지막 게이트 `cd apps/web && npm ci && npm run build` ok, Glob 으로 `apps/web/out/index.html`·`reverse/index.html`·`pricing/index.html` 존재 확인. V5 충족 · static: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 0(출력 없음). 래퍼 전체 `GATE_VERIFY_RESULT=green checks=5 sha=a768e79 tree=8eeb390b9889346992177483f1681b986e9e29d9`. 빌드 뒤 `tsconfig.json` 은 다시 쓰이지 않았다(`git status` 변경 없음). 화면 띄워 보기: 개발 서버(`npm run dev`)와 `out/` 정적 서버 실행이 무인 권한에서 거부돼 375·1280 캡처·Tab 이동·다크 전환을 하지 못했다. 대신 `out/` HTML 을 읽어 `<html lang="ko">`, `/`·`/reverse` 에 `h1` 하나씩, `data-ux-key` 0개, 서버 렌더에 배너 없음(첫 렌더 `null`)을 확인했다 | skip: `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결이 닫혀 있다. 이 batch 의 export 는 전부 신규라 기존 caller 0 | 해당 없음(시험을 쓰지 않은 batch) | 테스트: 미작성 — 배너의 조건부 렌더 판정은 `applyStoredConsent() === 'unknown'` 비교 하나라 추출 문턱(분기 3개 이상)에 못 미친다. 저장값 판정 자체는 batch 2 `consent.test.ts` 가 `getConsent`·`applyStoredConsent` 케이스로 가진다. 렌더 뒤 클릭을 단언할 widget 환경(jsdom·testing-library)이 없고 의존성 추가가 금지라, 배너 클릭 동작은 4절 표대로 TASK-0d 인수 시험 몫이다<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 충족(batch 5 몫) · static: 최종 래퍼 tsc ok·eslint ok(컴포넌트·라우트·시험 파일 포함). V2 충족(batch 5 몫) · unit: 래퍼 vitest 게이트가 `--exclude 'test/acceptance/**'` 로 돌았고 `apps/web/.ultra/test-report.json` 에 `numTotalTests` 24·`numPassedTests` 24. V3 충족 · integration: build ok 뒤 Glob 으로 `apps/web/out/` 의 `index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 여섯 모두 존재(`trailingSlash: true` 가 SEO 라우트 파일 이름을 바꾸지 않음). V4 충족 · static: `api-shape.test.ts` 가 사본의 함수·상수·타입을 `expectTypeOf` 로 대조하고 래퍼 tsc ok, 이어서 `Grep '^export'`(lib·components·app) 결과를 사본과 이름 단위로 맞대 사본 항목 전부 export 있음 확인 · unit: 같은 시험이 vitest 리포트에 실려 통과. V5 충족 · static: ui_lint 종료 0. V7 충족 · static: `git diff --name-only origin/epic/order-excel-courier-converter...HEAD` 22개 경로와 아직 커밋 안 한 batch 4·5 경로 14개가 모두 task 2절 「영향 모듈·디렉토리」 목록 안이다(`apps/web/package-lock.json` 은 task 2절에 있다. `api-shape.test.ts` 는 `lib` 안 단위 시험, D5). `.github/`·`firebase.json`·`.firebaserc`·`apps/web/test/` 경로 없음. `.planning/` 경로는 `.planning/.edit-scope.txt`·`.planning/epics/order-excel-courier-converter/impl/TASK-0a.md`(둘 다 미추적). 최종 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=a768e79 tree=0aba0684d201ef81bb9fc1ed94f3d08aa34ff552 tests=unset` | skip: `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결이 닫혀 있다. 이 batch 의 export 는 전부 신규라 기존 caller 0 | 변이 둘을 Edit 로 넣고 래퍼 전체를 돌렸다. `ConvertScreen` 인자 `direction: Direction` → `Direction \| string`, `llms.txt/route.ts` 의 `GET(): Response` → `async GET(): Promise<Response>`. tsc 게이트가 `lib/api-shape.test.ts` 135·150행에서 실패해 `GATE_VERIFY_RESULT=red`. 원복 뒤 green(tree `8156f42` 가 변이 전과 같음) | 테스트: `apps/web/lib/api-shape.test.ts` ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (결함 종류가 아니라 V4 가 요구한 시그니처 대조라 D5 계획대로 남겼다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음(계획의 「ADR-0001 6절 시그니처와 같다」 를 「lib·components·SEO 라우트의 export 이름과 타입이 ADR-0001 6절 사본과 같다」 로 고쳐 무엇이 같은지 적었다)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 결함 종류 미대응 1개 — V4 의 유일한 기계 관측점이라 남겼다. 기대 타입은 구현에서 끌어오지 않고 사본을 손으로 옮겼다<br>주석 문체: `apps/web/lib/api-shape.test.ts:22` 「tsc 가 깨진다」 → 「tsc --noEmit 이 이 파일에서 오류를 낸다」 로 고친 뒤 직역·의인화·자리 0건 |

## N. Notes

- 구현 순서는 batch 번호 그대로다(batch 5 의 `api-shape.test.ts` 는 앞 batch 파일이 모두 있어야 컴파일된다).
- batch 1 시점에는 `app/` 가 없어 래퍼의 마지막 게이트(build)가 실패한다. 래퍼 결과 줄은 red 로 나와도 앞 게이트(npm ci·tsc·eslint)가 통과했으면 batch 1 은 완료다. batch 4 부터는 전체 green 을 요구한다.
- `lib/utils.ts`·shadcn `components.json`·`components/ui/*` 는 2절 목록 밖이라 만들지 않는다(V7). `clsx` 등 설치만 된 패키지는 이 task 에서 import 하지 않는다.
- 후속 task: 이벤트는 `track` 만 쓰고, 동의·gtag.js 주입은 이 task 가 끝냈으니 고치지 않는다.
