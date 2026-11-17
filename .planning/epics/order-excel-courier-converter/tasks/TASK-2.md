<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: order-excel-courier-converter
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-order-excel-courier-converter-005, UX-order-excel-courier-converter-01, UX-order-excel-courier-converter-03]
tested-by: [TC-order-excel-courier-converter-005, TC-order-excel-courier-converter-006, TC-order-excel-courier-converter-010]
decided-by: [ADR-0001, UXDR-0002]
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크

## 1. 목적

잠긴 구독 기능 버튼에서 가격 안내로 가 이메일 사전 등록을 받는다(North Star MET-01 의 분자). 같은 task 가 웹 venture 기본 일(SEO 파일·지표 이벤트 가운데 가격 쪽 셋·바닥 법적 링크)을 맡는다. lite 상한(게이트 뺀 task 다섯)이라 따로 task 를 두지 않고 여기 묶었다.

- 연결되는 brief 능력 (Capability): REQ-005, 화면 UX-03 과 UX-01 의 잠긴 기능 버튼 둘, spec 5절 SEO, brief 4.3·4.5·4.6
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/` 맨 아래 잠긴 기능 버튼을 누르면 `/pricing?feature=…` 에서 월 9,900원과 결제 없음 안내를 보고 이메일을 남긴다. 형식 오류는 입력란 옆에, 연결 실패는 다시 보내기로 알린다. 세 페이지가 검색 엔진에 맞는 메타·sitemap·robots·llms.txt 를 갖고 첫 화면 바닥에 `/privacy`·`/operator` 링크가 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/LockedFeatures.tsx`(01 맨 아래 「구독으로 열리는 기능」 과 버튼 둘, IntersectionObserver 50% 로 버튼마다 `locked_feature_impression` 한 번)
  - `apps/web/components/PricingScreen.tsx`, `apps/web/app/pricing/page.tsx`(제목·월 가격·결제 안내는 Suspense 밖 정적 HTML, `?feature` 로 바뀌는 기능 이름·설명만 클라이언트. `<h1>` 은 화면 제목 「출시 알림 신청」 하나), `apps/web/lib/pricing.ts`, `apps/web/lib/preregister.ts`
  - `firestore.rules`(ADR-0001 6절 규칙 그대로)
  - 검색 노출: `apps/web/lib/seo.ts`(페이지마다 다른 title·description·Open Graph, 모든 title 에 「송장 엑셀 변환기」), `apps/web/components/JsonLd.tsx`(`/`·`/reverse` 에 `WebApplication`), `apps/web/app/sitemap.ts`·`apps/web/app/robots.ts`·`apps/web/app/llms.txt/route.ts`(모두 `dynamic = 'force-static'`, 기준 주소는 `SDLC_SITE_URL` → `SITE_BASE_URL` → `https://songjang-excel.web.app`), Open Graph 이미지 `apps/web/public/og.png`
  - 바닥 법적 링크: `apps/web/components/SiteFooter.tsx`(`/privacy`「개인정보 처리방침」·`/operator`「운영자 정보」 링크. 두 페이지 본문과 운영자 정보 값은 S6 가 배포 때 만든다. 이 task 는 값을 적지 않는다)
  - 단위 시험 `apps/web/lib/preregister.test.ts`·`apps/web/lib/pricing.test.ts`
- 지킬 것:
  - 사전 등록은 ADR-0001 2절 「사전 등록」 그대로 REST `documents:commit` 을 `fetch` 로 부른다(`updateTransforms` `createdAt` `REQUEST_TIME`, `currentDocument.exists: false`, 문서 id 는 보낼 때마다 새 20자 영숫자, 10초 제한). 웹 SDK·`createDocument` 를 쓰지 않는다. 성공 응답 뒤에만 `preregister_submit` 을 보낸다.
  - 프로젝트 ID·API 키는 `/__/firebase/init.json` 에서 읽고 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 `demo-order-excel-courier-converter` 와 `http://<그 주소>` 를 쓴다.
  - 사전 등록은 `<form>` 제출이 아니라 버튼 클릭으로 보낸다(엔터 키는 같은 처리로 잇는다). 형식 오류면 입력란으로 포커스를 옮긴다.
  - `price_view` 는 `/pricing` 이 그려질 때 한 번, `feature` 는 `featureFromQuery`(모르는 값과 null 은 multi_market).
  - 보이는 문구는 brief 4.1(잠긴 기능 절)·4.3 「보이는 문구」 표 글자 그대로, `data-ux-key` 는 ux/keys.md 의 01 locked_*·03 Key 그대로다. 가격은 UXDR-0002 의 9,900원.
  - FAQPage JSON-LD 는 두지 않는다(승인된 화면에 FAQ 가 없다. ADR-0001 2절 「검색 노출」).
- 명시적 제외 (non-goals): 변환 화면(TASK-1), `lib/analytics.ts`·`lib/consent.ts`·`ConsentBanner`·`app/layout.tsx`·`app/page.tsx`·`app/reverse/page.tsx`(TASK-0a 가 끝냈다. 고치지 않는다), `/privacy`·`/operator` 페이지 본문, 실제 결제, 인수 시험 파일, 의존성 추가
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0c 의 CSP 헤더와 에뮬레이터 포트(인프라 소유 설정, 고치지 않는다), TASK-0a 의 `track`, TASK-0d 의 인수 시험(QA 소유, 고치지 않는다)

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: Firestore 에뮬레이터(Java 21, `.tool-versions`)

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 TC-order-excel-courier-converter-005·006 으로 시작하는 시험이 모두 passed 다(integration 층. 006 은 에뮬레이터 규칙이 commit 생성을 허용하고 한 건이 남는지 본다).
- [ ] V2: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 `buildCommitBody` 가 `updateTransforms`·`currentDocument.exists: false` 를 담고 `email`·`feature` 두 칸만 싣는 시험이 있다.
- [ ] V3: `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 가 내는 코드가 없거나 `static_text_empty` 한 건뿐이다. 그 한 건은 변환 화면 문구라 TASK-1 V4 가 닫는다. 이 확인으로 `sitemap_*`·`robots_*`·`llms_missing`·`title_missing`·`description_missing`·`og_missing`·`jsonld_missing`·`legal_link_missing`·`page_*` 가 모두 없다.
- [ ] V4: `apps/web/out/index.html`·`reverse/index.html`·`pricing/index.html` 의 `<title>` 에 「송장 엑셀 변환기」 가 들어 있고(release.json `service_name`, S6 `title_missing_service_name`) `pricing/index.html` 본문에 「월 9,900원」 이 정적 글자로 있다(release.json `/pricing` 스모크).
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V6: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/pricing` 을 375·1280 폭으로 찍어 PR 에 붙인다. 가로 넘침이 없고 동의 배너가 떠 있는 375 폭 사진에서 잠긴 기능 버튼 둘이 배너에 가려지지 않는다.
- [ ] V7: TC-order-excel-courier-converter-010 은 device_manual·`phase: post_deploy` 다. 이 task 에서는 돌리지 않고 운영 배포 뒤 사람이 서명한다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- TC 원문(005·006·010)과 ADR-0001 2절·6절 해당 부분 사본은 `context/TASK-2.md` 에 있다.
- `--no-faq` 를 쓰는 까닭: 승인된 설계가 FAQ 를 두지 않았다. S6 는 Product `pipeline.yaml` `release.seo_faq` 가 기본 true 면 `faq_missing` 을 낸다. INDEX N절 열린 점에 적었다.
- 남은 위험: 사전 등록 규칙은 꼴만 막고 횟수는 막지 않는다(ADR-0001 3절). 운영 규칙 배포는 TC-010 이 처음 본다.
