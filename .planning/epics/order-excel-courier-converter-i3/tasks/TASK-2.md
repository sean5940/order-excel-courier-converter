<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i3
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-order-excel-courier-converter-i3-005]
tested-by: [TC-order-excel-courier-converter-i3-008, TC-order-excel-courier-converter-i3-009, TC-order-excel-courier-converter-i3-014]
decided-by: [ADR-0003, UXDR-0004]
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 글자 있는 Open Graph 이미지와 운영 주소 한곳 모으기, 배포 전 SEO 검사

## 1. 목적

`/`·`/reverse`·`/pricing` 의 링크 미리보기에 「송장 엑셀 변환기」 글자가 든 1200×630 PNG 를 단다. PNG 는 원본 HTML 을 playwright chromium 으로 찍어 커밋하고 빌드는 그 파일을 정적으로 낸다. 운영 주소를 읽는 함수를 `lib/site.ts` 하나로 모으고 루트 레이아웃이 `metadataBase` 를 만든다. 글자 없는 옛 이미지 경로(`app/og.png`)를 걷어 낸다. S6 가 배포 전에 거르는 `seo_static`·`ui_lint` 가 0건인지 본다.

- 연결되는 brief 능력 (Capability): REQ-005, ADR-0003 2절 「Open Graph 이미지」·「검색 노출」, 6절 `lib/site.ts`·`lib/og.ts`·`app/layout.tsx`·세 페이지·`public/og-image.png`·`scripts/og-image/`, 7절 CIC-0013(PNG IHDR)·CIC-0014(빌드 산출물), brief 4.7 DESIGN.md 「공유 이미지 (Open Graph)」, spec 5절
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 세 색인 페이지 주소를 메신저에 붙이면 서비스 이름 글자가 든 미리보기 이미지가 뜬다. `/mappings` 는 이전처럼 noindex 이고 Open Graph 이미지가 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일: `apps/web/scripts/og-image/og-image.html`, `apps/web/scripts/og-image/render.mjs`, `apps/web/public/og-image.png`
  - 채울 스텁: `apps/web/lib/site.ts`(`siteUrl`: `SDLC_SITE_URL` → `SITE_BASE_URL` → `'http://localhost:3000'`, 끝 `/` 없음), `apps/web/lib/og.ts`(TASK-0a 가 둔 `OG_IMAGE` 상수를 쓴다)
  - 고칠 파일: `apps/web/lib/seo.ts`(`siteUrl` 정의를 지우고 `lib/site.ts` 것을 쓰며 `pageMetadata` 의 `openGraph.images` 를 `[OG_IMAGE]` 로, `twitter: { card: 'summary_large_image', images: [OG_IMAGE.url] }` 를 더한다), `apps/web/app/layout.tsx`(`metadataBase: new URL(siteUrl())`), `apps/web/app/page.tsx`·`apps/web/app/reverse/page.tsx`·`apps/web/app/pricing/page.tsx`(세 페이지 metadata 에 이미지·twitter 가 들어가는지 맞춘다), `apps/web/app/sitemap.ts`·`apps/web/app/robots.ts`·`apps/web/app/llms.txt/route.ts`(운영 주소를 `lib/site.ts` 의 `siteUrl` 로 읽는다), `apps/web/package.json`(스크립트 `"og:image": "node scripts/og-image/render.mjs"` 를 더한다)
  - 지울 파일: `apps/web/app/og.png/route.tsx`, `apps/web/lib/og-colors.ts`(옛 글자 없는 이미지와 그 전용 색. ADR-0003 2절 「기존 Open Graph 이미지 파일과 그 참조는 이 PNG 로 바꾼다」)
  - 단위 시험: `apps/web/lib/seo.test.ts`(기본 주소 기대값을 `http://localhost:3000` 으로, 이미지 기대값을 `/og-image.png` 로), `apps/web/lib/site.test.ts`·`apps/web/lib/og-image.test.ts`(새 파일. `public/og-image.png` 의 IHDR 이 1200×630 인 시험)
- 지킬 것:
  - 이미지 꼴은 DESIGN.md 「공유 이미지」(brief 4.7) 그대로다. canvas 바탕 전체, 왼쪽 여백 96px, 세 줄(서비스 이름 「송장 엑셀 변환기」 ink 700 약 104px, 설명 「주문 엑셀을 택배 양식으로, 송장을 마켓 양식으로」 ink-muted 약 40px, 노란 테이프 칩 「받는분성명」 과 모노 「B 수취인명」). 그림자·그라데이션·로고를 넣지 않는다. 글꼴은 devDependency `@fontsource/noto-sans-kr`(TASK-0a 가 더했다)의 woff2 를 `og-image.html` 이 상대 경로로 싣는다. 글자 「송장 엑셀 변환기」 는 한 요소에 정확히 그 글자만 둔다(TC-009).
  - `render.mjs` 는 이미 devDependency 인 `playwright` chromium 으로 창 1200×630·배율 1 에서 `document.fonts.ready` 뒤 찍어 `public/og-image.png` 에 쓴다. `console` 을 쓰지 않는다. 빌드와 CI 는 이 스크립트를 돌리지 않는다.
  - 운영 주소는 `lib/site.ts` 하나에서만 읽는다. 기본값이 바뀌므로 환경값 없이 빌드하면 sitemap·robots·`og:image` 가 `http://localhost:3000` 을 가리킨다. 운영 빌드는 S6 가 `SDLC_SITE_URL` 을 넘긴다(ADR-0003 3절 Risks).
  - 색인 대상·제목·설명·schema.org·sitemap 목록·llms.txt 내용은 그대로다(spec 5절). `/mappings` 의 metadata 는 고치지 않는다(noindex, 이미지 없음).
  - 이미지 원본과 렌더 스크립트의 색은 DESIGN.md 값이다. `ui_lint` 의 `ai_tell_hex` 근처 색을 쓰지 않는다.
- 명시적 제외 (non-goals): 열 맞춤 파일·결과 패널·관리 화면·영구화(TASK-1), `apps/web/components/**`·`apps/web/lib/mapping-*.ts`·`apps/web/lib/persist.ts`·`apps/web/app/mappings/**`(TASK-1), `lib/analytics.ts`, 인수 시험 파일(QA 소유), CI workflow(인프라 소유), 런타임 의존성 추가
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 세 페이지의 제목·설명·canonical·JSON-LD(`JsonLd`), sitemap·robots·llms.txt 의 경로 목록, 바닥 법적 링크(`SiteFooter`), `/mappings` noindex 와 sitemap·llms.txt 제외, `next.config.ts` 의 정적 내보내기·`trailingSlash`

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지. TASK-0a 의 `OG_IMAGE`·`lib/site.ts` 스텁·`@fontsource/noto-sans-kr` devDependency·린트 규칙과 TASK-0d 의 TC-008·009 시험이 들어와 있다)
- 외부 자원·결정: 운영 빌드의 `SDLC_SITE_URL`(S6 가 넘긴다)

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i3` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i3-008`(integration)·`TC-order-excel-courier-converter-i3-009`(golden)로 시작하는 시험이 모두 passed 다.
- [ ] V2: 골든 재현성. `cd apps/web && npm run og:image` 를 두 번 돌린 뒤 `git status --porcelain apps/web/public/og-image.png` 출력이 비어 있다(커밋한 PNG 와 같은 원본·같은 기계에서 다시 찍어도 바이트가 같다). 바이트가 달라지면 그 사실과 두 번째 렌더의 TC-009 화소 대조 결과를 PR 본문에 적는다.
- [ ] V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `siteUrl` 이 환경값이 없으면 `http://localhost:3000`, `SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저, 끝 `/` 를 걷는 시험, `pageMetadata` 세 페이지의 `openGraph.images` 가 `OG_IMAGE` 이고 `twitter.card` 가 `summary_large_image` 인 시험, `public/og-image.png` 의 IHDR 너비·높이가 1200·630 인 시험.
- [ ] V4: V3 의 빌드 뒤 `apps/web/out/og-image.png` 가 있고 `apps/web/out/og.png` 가 없다. `out/index.html`·`out/reverse/index.html`·`out/pricing/index.html` 마다 `og:image` 값이 `http://localhost:3000/og-image.png` 이고 `og:image:width` 1200·`og:image:height` 630·`twitter:card` `summary_large_image` 가 있다. `out/mappings/index.html` 에는 `og:image` 가 없고 `noindex` 가 있다. `grep -rn "og-colors\|og\.png" apps/web/app apps/web/lib apps/web/components` 결과가 0줄이다.
- [ ] V5: V3 의 빌드 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url http://localhost:3000 --no-faq` 가 찾는 것이 0건이다(종료 코드 0). 환경값 없이 빌드해 운영 주소 기본값이 `http://localhost:3000` 이라 그 주소로 견준다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/components/`·`apps/web/app/mappings/` 경로와 `apps/web/lib/mapping-` 로 시작하는 경로가 없다.
- [ ] V8: TC-order-excel-courier-converter-i3-014 는 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 카카오톡 링크 미리보기와 GA4 실시간 보고서로 확인해 서명한다(S5 가 배포 뒤로 넘긴다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC 원문(008·009·014)과 ADR-0003 2절 「Open Graph 이미지」·「검색 노출」, 6절 해당 부분, 7절 CIC-0013·0014 사본은 `context/TASK-2.md` 에 있다. 이미지 꼴은 brief 4.7 DESIGN.md 「공유 이미지」 다.
- TASK-1 과 나란히 돈다. 두 task 의 2절 경로가 겹치지 않게 갈랐다. TC-008·009 는 열 맞춤 파일 기능과 상관없이 green 이 된다. `ui_lint` 는 줄 단위 검사라 두 task 가 각자 0건이면 합친 뒤에도 0건이다.
- `seo_static` 의 `--no-faq`: 승인된 화면에 FAQ 가 없어 JSON-LD 는 `WebApplication` 만 싣는다(`components/JsonLd.tsx` 주석, 이전 증분과 같다). release.json 에 FAQ 요구 칸이 없다.
- `npm run og:image` 는 새 V 명령이다. 드레인 `allowlist` 가 이 접두를 받지 않으면 단계 루프 `ultra_config_check` 가 WARNING 으로 알린다(INDEX N절 열린 점).
- 남은 위험: TC-009 화소 대조는 같은 기계·같은 chromium 판을 전제로 한다. 글꼴 woff2 를 못 읽으면 대체 글꼴로 찍혀 커밋 PNG 와 어긋난다. `og-image.html` 이 `document.fonts.check` 로 Noto Sans KR 이 실렸는지 확인하고 찍게 한다.
