<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i2
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-order-excel-courier-converter-i2-002, REQ-order-excel-courier-converter-i2-004, UX-order-excel-courier-converter-i2-03]
tested-by: [TC-order-excel-courier-converter-i2-006, TC-order-excel-courier-converter-i2-007, TC-order-excel-courier-converter-i2-011, TC-order-excel-courier-converter-i2-013]
decided-by: [ADR-0002, UXDR-0003]
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 매핑 관리 화면·사전 등록 파생 이벤트·검색 노출과 통합 확인

## 1. 목적

저장한 열 맞춤을 `/mappings` 한 화면에서 보고 고치고 지우게 한다. 여러 마켓 합치기 사전 등록을 따로 세는 파생 이벤트와 `/` 의 검색어를 더한다. 마지막 구현 task 로서 이번 증분 인수 시험 전체와 S6 가 배포 전에 거르는 검사(`seo_static`·`ui_lint`)가 모두 0건인지 본다.

- 연결되는 brief 능력 (Capability): REQ-004(관리 화면), REQ-002(이벤트 매개변수, `multi_market_preregister`), 화면 UX-i2-03, ADR-0002 2절 「관리 화면 고치기」·「저장 공간 오류」·「지표」·「검색 노출」, spec 5절, brief 4.3·4.5
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 변환 화면의 「저장한 열 맞춤 관리」 로 `/mappings` 에 가서 짝·방향별 열 맞춤 목록을 보고, 줄 안에서 원본 열을 고쳐 저장하거나 지운다. 다 지우면 빈 상태와 변환 화면 링크가 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/mappings/page.tsx`(서버 컴포넌트 머리: `03.back_link`「변환으로 돌아가기」·`03.screen_title`「저장한 열 맞춤」·`03.storage_note` 를 정적 HTML 로, metadata 는 TASK-0a 가 둔 `noindex` 그대로)
  - `apps/web/components/MappingsScreen.tsx` 와 새 파일 `apps/web/components/mappings/**`(목록·고치기 패널·줄 안 지우기 확인·빈 상태·저장 공간 오류)
  - `apps/web/lib/preregister.ts`(성공이고 feature 가 multi_market 이면 `preregister_submit` 뒤 `multi_market_preregister` 한 번), `apps/web/lib/seo.ts`(`/` 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」)
  - 단위 시험: `apps/web/lib/preregister.test.ts`·`apps/web/lib/seo.test.ts`·`apps/web/components/mappings/*.test.ts`
- 지킬 것:
  - 목록·고치기·지우기는 TASK-1 이 채운 `loadStore`·`listPairs`·`updatePairMapping`·`deletePairMapping`·`pairLabel` 만 쓴다. 고치기 선택지는 그 매핑에 저장된 원본 머리글뿐이다. 한 번에 한 줄만 펼친다. 지우기는 대화 상자 없이 줄 안 확인이다. 두 방향을 다 지운 짝은 짝째 사라진다(`deletePairMapping`).
  - 목록은 클라이언트에서 그린다(저장본이 브라우저마다 다르다). `03.*` Key 는 ux/keys.md 그대로, 문구는 brief 4.3 「보이는 문구」 표 그대로다. 오류 색은 지우기 확인 버튼에만 쓴다.
  - `/mappings` 는 `sitemap.ts`·`llms.txt` 에 넣지 않는다. FAQ 를 두지 않는다(Product `release.seo_faq: false`).
  - 이벤트는 `track` 으로만 보낸다. 매개변수 키 허용 목록 여섯을 바꾸지 않는다.
- 명시적 제외 (non-goals): 변환 화면과 `lib/mapping-store.ts`·`lib/excel/**`(TASK-1. 이 task 가 저장본 함수의 결함을 찾으면 고치지 말고 PR 에 적는다), `lib/analytics.ts`·`lib/consent.ts`, `PricingScreen`·`PreregisterForm` 의 화면과 Key(그대로), 인수 시험 파일(QA 소유), CI workflow(인프라 소유), 의존성 추가, 저장본 내보내기·들여오기(spec 6절)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-1 의 변환 화면과 저장본, `/pricing` 사전 등록(TC-order-excel-courier-converter-006 이전 증분), `/reverse`·`/pricing` 의 SEO 메타·sitemap·robots·llms.txt·바닥 법적 링크

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브), TASK-1(저장본 v2 함수와 짝을 고르는 변환 화면. TC-006·007 이 관리 화면에서 고친·지운 결과를 변환 화면에서 확인한다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i2` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-006`·`007`·`011` 로 시작하는 시험이 모두 passed 다(integration 층).
- [ ] V2: 같은 리포트의 시험이 하나도 실패하지 않는다. 이번 증분 TC-i2-001~011 과 이전 증분 TC-order-excel-courier-converter-001·002·003·004·005·006·008·009 가 모두 passed 다(통합 흐름).
- [ ] V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 `multi_market_preregister` 가 feature multi_market 성공에서만 한 번 나는 시험과 `/` metadata 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 가 드는 시험이 있다.
- [ ] V4: `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 가 찾는 것이 0건이다(종료 코드 0). `out/mappings/index.html` 에 `noindex` 가 있고 `저장한 열 맞춤` 글자가 정적 HTML 에 들어 있으며 `out/sitemap.xml`·`out/llms.txt` 에 `/mappings` 가 없다.
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V6: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/mappings` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 빈 상태). 두 폭 모두 가로 넘침이 없다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/lib/mapping-store.ts`·`apps/web/lib/excel/` 아래 경로가 없다.
- [ ] V8: TC-order-excel-courier-converter-i2-013 은 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 서명한다(S5 가 배포 뒤로 넘긴다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC 원문(006·007·011·013)과 ADR-0002 2·6절 해당 부분 사본, analytics-spec EVT-07 사본은 `context/TASK-2.md` 에 있다. 화면 문구·상태·Key 는 brief 4.3, UXDR-0003 은 4.5, 디자인 토큰은 4.6 이다.
- 이 task 는 통합 흐름 task 라 TASK-1 에 기댄다(sdlc-plan 처리 절차 4: 통합 흐름 task 하나만 나머지에 기댈 수 있다). INDEX N절에 나란히 두지 못한 까닭을 적었다.
- 남은 위험: 개인 정보 보호 창 등에서 localStorage 가 막힌 오류 상태(UX-i2-03 error)는 자동 TC 가 없다. 단위 시험으로 `storage_unavailable` 갈래를 그리는지 본다.
