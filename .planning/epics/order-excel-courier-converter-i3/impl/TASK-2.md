<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i3
task-id: TASK-2
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 글자 있는 Open Graph 이미지와 운영 주소 한곳 모으기, 배포 전 SEO 검사

## 판정 요약

- 만드는 것: 운영 주소를 읽는 `siteUrl` 을 `lib/site.ts` 하나로 모으고(기본값 `http://localhost:3000`), 루트 레이아웃이 `metadataBase` 를 만든다. `pageMetadata` 는 세 색인 페이지의 `openGraph.images` 를 `[OG_IMAGE]` 로, `twitter` 를 `summary_large_image` 로 바꾸고 글자 없는 옛 이미지 경로(`app/og.png`)와 전용 색을 지운다. 이어 DESIGN.md 「공유 이미지」 꼴의 1200×630 PNG 를 원본 HTML 과 playwright 렌더 스크립트로 만들어 커밋한다. 영향 파일 13개, batch 2개.
- 지금 판정할 것: task V·brief·청사진과 다르게 가는 결정은 없다. 아래 셋만 확인한다.
  - `seo.ts` 가 `siteUrl` 을 다시 내보내지 않는다. 오케스트레이터 메모는 `components/JsonLd.tsx` 가 `siteUrl` 을 쓴다고 보고 재내보내기를 권했지만, Read 로 확인하니 JsonLd 는 `PAGE_COPY`·`SERVICE_NAME`·`pageUrl` 만 가져온다. `siteUrl` 을 `lib/seo` 에서 가져오는 곳은 `app/robots.ts` 와 `lib/seo.test.ts` 둘뿐이라 둘 다 `lib/site` 로 옮기면 재내보내기가 필요 없고, 주소를 읽는 길이 하나로 남는다(A3).
  - `app/sitemap.ts`·`app/llms.txt/route.ts` 와 세 페이지 파일은 고치지 않는다. 앞의 둘은 `pageUrl` 만 쓰고 `pageUrl` 이 이제 `lib/site` 의 `siteUrl` 을 부르며, 세 페이지는 `export const metadata = pageMetadata('...')` 한 줄이라 `pageMetadata` 가 바뀌면 이미지가 들어간다(A2). task 2절은 이 파일들을 「고칠 파일」로 적었지만 목적(주소를 한 함수로 읽기, 세 페이지 metadata 에 이미지 들어가기)은 그대로 충족된다.
  - batch 1 은 파일 8개(수정 5·신규 1·삭제 2)로 SKILL 의 「5개 초과 시 분할」 기준을 넘긴다. 한 책임(주소 한곳 + 메타가 새 이미지를 가리키게 하기)이고 줄 수가 80줄 안팎이며 삭제 둘이 기계적이라 오케스트레이터 지시대로 둘로 나눈다. 쪼개길 원하면 삭제 두 파일과 `robots.ts` 를 별도 batch 로 뺀다.
- 남은 위험:
  - V8(TC-014, 운영 배포 뒤 카카오톡 링크 미리보기와 GA4 확인)은 task 가 스스로 이 task 에서 돌리지 않는다고 적어 `out-of-scope` 로 둔다. 이 task 로는 링크 미리보기에 이미지가 뜨는지 끝내 못 본다.
  - TC-009 화소 대조는 같은 기계·같은 chromium 판을 전제로 한다. 모노 글자 「B 수취인명」 의 영문 `B` 는 시스템 모노(Menlo 등)를 쓰므로 다른 OS 에서 찍은 PNG 와 화소가 조금 다를 수 있다. 어긋나는 것은 영문 한 글자 면적이라 허용 0.5% 안이다(5절 리스크 3).
  - `npm run og:image` 는 드레인 `allowlist` 가 이 접두를 받지 않으면 워커가 못 돌릴 수 있다(task N절). 못 돌리면 batch 2 는 blocker 로 보고한다.
  - 환경값 없이 빌드하면 sitemap·robots·`og:image` 가 `http://localhost:3000` 을 가리킨다(task 지킬 것). 운영 빌드의 `SDLC_SITE_URL` 은 S6 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 새 화면·뷰를 띄우는 task 가 아니다. Open Graph 이미지는 정적 파일이고 사용자가 앱 안에서 여는 컨테이너가 없어 라우트·모달·바텀시트 대안 비교는 해당 없다. 결함 수정 task 도 아니라 근본 원인 표는 뺀다.
- A2: 고치지 않는 파일. `app/sitemap.ts`·`app/llms.txt/route.ts` 는 `SITE_PATHS`·`PAGE_COPY`·`pageUrl` 만 쓴다(Read 로 확인). `pageUrl` 은 `siteUrl()` 을 부르므로 `lib/seo.ts` 가 `siteUrl` 을 `./site` 에서 가져오면 두 파일의 주소 출처도 `lib/site` 가 된다. `app/page.tsx`·`app/reverse/page.tsx`·`app/pricing/page.tsx` 는 `pageMetadata` 호출 한 줄뿐이라 바꾸지 않는다. `app/mappings/page.tsx` 는 task 가 그대로 두라고 했다(noindex, `openGraph` 없음. `metadataBase` 가 레이아웃에서 오므로 이미지가 생기지 않는다).
- A3: `lib/seo.ts` 는 `siteUrl` 정의와 `DEFAULT_SITE_URL` 상수를 지우고 `import { siteUrl } from './site'` 로만 쓴다(`pageUrl`·`pageMetadata` 안). 재내보내기 하지 않는다. 근거는 판정 요약 첫 항목이다. 재내보내기를 하면 같은 함수에 import 경로가 둘이 되어 「운영 주소는 `lib/site.ts` 하나에서만 읽는다」 가 흐려진다.
- A4: `pageMetadata` 에서 `metadataBase` 를 뺀다. ADR-0003 2절이 절대 주소를 `app/layout.tsx` 의 `metadataBase` 가 만든다고 정했고, 페이지 `openGraph` 는 레이아웃 것을 통째로 덮을 뿐 `metadataBase` 는 병합되어 남는다. `openGraph.images` 의 `/og-image.png` 같은 상대 주소는 이 `metadataBase` 로 절대 주소가 된다. `twitter.images` 도 같다.
- A5: `app/layout.tsx` 의 `metadata` 는 `{ title: '송장 엑셀 변환기', metadataBase: new URL(siteUrl()) }` 로 한다. `siteUrl` 은 `../lib/site` 에서 가져온다. 모듈 최상위에서 빌드 때 한 번 계산된다. `SDLC_SITE_URL` 이 스킴 없는 값이면 `new URL` 이 던져 빌드가 크게 실패한다. 조용히 잘못된 주소를 박느니 낫다고 보고 따로 막지 않는다.
- A6: `lib/site.ts` 본문은 task 값 그대로다.

  ```ts
  // 빌드 때 S6 가 넘기는 운영 주소. sitemap·robots·llms.txt·layout 이 이 함수 하나로 읽는다. 끝의 / 는 걷는다.
  export function siteUrl(): string {
    const value = process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL || 'http://localhost:3000'
    return value.replace(/\/+$/, '')
  }
  ```

  지금 `lib/seo.ts` 에 있는 함수와 같은 로직이고 기본값만 바뀐다. `||` 라서 빈 문자열은 다음 값으로 넘어간다.
- A7: `lib/seo.ts` 의 `pageMetadata` 는 이렇게 바뀐다. 이미지는 `import { OG_IMAGE } from './og'`(TASK-0a 가 둔 상수) 로 쓴다.

  ```ts
  openGraph: { title, description, url, siteName: SERVICE_NAME, locale: 'ko_KR', type: 'website', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE.url] },
  ```

  `OG_IMAGE` 는 `as const` 읽기 전용 객체라 Next 의 `OGImage`(`url`·`width`·`height`·`alt`·`type` 칸이 있다)에 대입된다. `tsc` 가 판정한다. `twitter.title`·`description` 은 task 가 정하지 않아 더하지 않는다.
- A8: `og-image.html` 꼴은 DESIGN.md 「공유 이미지」(brief 4.7) 그대로다. 아래 값으로 굳힌다. 모두 DESIGN.md 에 적힌 값이다.
  - 창 1200×630, 바탕 `#F4F6FA` 전체. `main` 이 1200×630 flex 열, 세로 가운데, 왼쪽 안쪽 여백 96px, 왼쪽 정렬.
  - `h1` 「송장 엑셀 변환기」: ink `#18213A`, 굵기 700, 104px, 줄 높이 1.25, 자간 0. 한 요소에 정확히 그 글자만 둔다(TC-009).
  - 설명 `p`: 「주문 엑셀을 택배 양식으로, 송장을 마켓 양식으로」, ink-muted `#4A556B`, 굵기 400, 40px, `white-space: nowrap`, 위 간격 24px.
  - 열 맞추기 `p`(위 간격 40px, flex·가운데 정렬·간격 20px): 칩 `span` 「받는분성명」(tape `#FFD84D` 바탕, ink 글자, radius 8px, 굵기 600, 36px, 안쪽 여백 14px 24px)과 `span` 「B 수취인명」(ink-muted, 36px, 굵기 400, `font-variant-numeric: tabular-nums`).
  - 글꼴: 본문은 `'Noto Sans KR', sans-serif`. 모노는 `ui-monospace, Menlo, 'Noto Sans KR', monospace`(시스템 모노에 한글 글리프가 없으면 Noto Sans KR 로 내려온다. 새 의존성을 들이지 않는다). `link rel="stylesheet"` 세 줄로 `../../node_modules/@fontsource/noto-sans-kr/{400,600,700}.css` 를 상대 경로로 싣는다(이 CSS 들이 `./files/*.woff2` 를 unicode-range 로 싣는다. 파일 세 개 실재는 Glob 으로 확인했다).
  - 그림자·그라데이션·로고·이모지를 넣지 않는다. 대비는 DESIGN.md 가 잰 값(ink/canvas 14.7:1, ink-muted/canvas 6.9:1, ink/tape 11.5:1)이다.
  - 가로 여유: `h1` 은 약 780px(오른쪽 끝 약 876px), 설명은 약 900px(오른쪽 끝 약 996px)로 1200 안에 든다. 세로는 세 줄 합이 약 330px 이라 630 안에 든다. 워커가 PNG 를 Read 로 열어 잘림이 없는지 눈으로 확인한다.
- A9: `render.mjs` 는 `import { chromium } from 'playwright'` 로 headless chromium 을 띄워 `viewport: { width: 1200, height: 630 }`·`deviceScaleFactor: 1` 컨텍스트에서 `og-image.html` 을 `file://` 로 연다(`fileURLToPath(new URL('./og-image.html', import.meta.url))` 와 `pathToFileURL`). `document.fonts.ready` 를 기다린 뒤 `document.fonts.check` 로 글꼴이 실렸는지 본다. 검사는 `700 104px "Noto Sans KR"`(대상 글자 「송장 엑셀 변환기」, 메모가 정한 검사), `400 40px "Noto Sans KR"`(설명 글자), `600 36px "Noto Sans KR"`(칩 글자) 셋이고 하나라도 false 면 `throw new Error(...)` 한다. 그 뒤 `page.screenshot({ path, type: 'png' })` 로 `public/og-image.png` 에 쓴다(`public/` 이 아직 없어 `mkdir(..., { recursive: true })` 를 먼저 부른다). `finally` 에서 `browser.close()`. `console` 을 쓰지 않는다(`eslint.config.mjs` 의 `no-console: error` 가 `.mjs` 에도 걸린다). 실패는 던진 예외가 노드 종료 코드 1 로 드러낸다.
- A10: 인수 시험 `test/acceptance/i3-og.test.ts` 는 QA 소유라 고치지 않는다. 시험은 `OG_SOURCE_HTML`(`apps/web/scripts/og-image/og-image.html`)·`OG_PNG_PATH`(`apps/web/public/og-image.png`)를 열고, `document.body` 의 모든 요소 중 글자가 정확히 「송장 엑셀 변환기」 인 가장 깊은 요소의 상자가 창 1200×630 안에 온전히 들어 `visibility`·`opacity` 로 숨지 않았는지, 찍은 화면과 PNG 의 화소 차(채널 차 16 초과)가 0.5% 이하인지 본다. A8 의 마크업이 이 조건을 만족한다(`h1` 하나가 해당, 조상 `main`·`body` 는 다른 글자가 섞여 후보가 아니다).
- A11: PNG 는 워커가 batch 2 안에서 `cd apps/web && npm run og:image` 를 한 번 돌려 만든다(chromium 은 인수 시험이 이미 쓰는 `chromium.launch` 와 같은 설치를 쓴다). V2(두 번 더 돌려 `git status --porcelain` 이 빈지)는 PNG 를 커밋한 뒤에만 의미가 있고 task 가 메인의 몫으로 정해 주었다. 워커는 커밋 전 한 번만 돌리고 PNG 를 Read 로 열어 본다.
- A12: batch 1 을 커밋한 시점부터 batch 2 를 커밋하기 전까지 세 페이지가 가리키는 `/og-image.png` 파일이 아직 없다. 같은 PR 안이고 배포 전이며 게이트 래퍼는 파일 존재를 보지 않는다. 순서를 뒤집으면(PNG 먼저) 이 task 가 「이미지 원본이 화면 메타에 닿는다」 를 batch 마다 보여 주지 못하므로 오케스트레이터가 정한 순서를 따른다.
- A13: 결함 종류 다섯 중 이 task 가 새로 쓰는 것은 `siteUrl` 의 환경값 우선순위와 빈 문자열 건너뛰기(판정 순서·null 빈값)다. 새 시험 파일 `lib/site.test.ts` 가 batch 1 에서 받는다. `lib/og-image.test.ts` 는 커밋한 PNG 가 1200×630 이라는 task V3 가 요구한 확인이다(batch 2). 렌더 스크립트와 HTML 은 판정 로직이 없는 정적 산출이라 단위 시험을 더하지 않고 인수 시험(TC-009)이 본다.
- A14: V7 은 코드 batch 커밋 범위의 `git diff --name-only origin/epic/order-excel-courier-converter-i3...HEAD` 로 대조한다. 이 구현 문서와 자가검증 기록(`.planning/` 아래)은 문서 커밋이라 대조에서 뺀다(TASK-0a 와 같은 관례).
- A15: ui_lint 점검. `ui_lint.py` 는 `.mjs`·`.ts` 에서 `ai_tell_hex`(F4F1EA·D97757·0B0B0B·111111 ± 8)를 줄 단위로 본다. `og-image.html` 은 훑는 확장자가 아니고 `render.mjs` 에는 색을 쓰지 않는다. 쓰는 DESIGN.md 색 중 가장 가까운 `#F4F6FA` 는 F4F1EA 와 채널 차가 5·16 이라 허용 8 을 넘어 걸리지 않는다(`og-colors.ts` 가 같은 값으로 이미 통과했다).

## 2. 영향 파일

task 2절 「영향 모듈·디렉토리」 에서 A2 의 이유로 뺀 5개(`app/sitemap.ts`·`app/llms.txt/route.ts`·세 페이지)를 제외한 13개다. 기존 파일은 Read 로, 새 파일은 Glob 으로 이름이 아직 없음을 확인했다. qmd 는 이 저장소 색인이 비어 있어(문서 0건) 쓰지 못했고 Grep·Read 로 확인했다. `apps/web/public/`·`apps/web/scripts/` 는 아직 없는 디렉토리라 새 파일을 만들 때 생긴다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/site.ts` | 수정 | 스텁 `siteUrl`(`''` 반환)을 A6 본문으로 채운다 | read |
| `apps/web/lib/site.test.ts` | 신규 | `siteUrl` 의 기본값·우선순위·빈값·끝 `/` 걷기 시험(seo.test 의 `siteUrl` 시험을 옮기고 새 기본값에 맞춘다) | read |
| `apps/web/lib/seo.ts` | 수정 | `siteUrl`·`DEFAULT_SITE_URL` 정의 삭제, `./site`·`./og` import, `pageMetadata` 의 `metadataBase` 삭제와 `images`·`twitter` 교체 | read |
| `apps/web/lib/seo.test.ts` | 수정 | `siteUrl` 시험을 site.test 로 옮기고 `pageUrl`·`pageMetadata`(세 페이지 이미지·twitter·`metadataBase` 없음) 기대값 갱신 | read |
| `apps/web/app/layout.tsx` | 수정 | `metadata` 에 `metadataBase: new URL(siteUrl())` | read |
| `apps/web/app/robots.ts` | 수정 | `siteUrl` import 를 `../lib/seo` 에서 `../lib/site` 로 | read |
| `apps/web/app/og.png/route.tsx` | 삭제 | 글자 없는 옛 `next/og` 이미지 경로(ADR-0003 2절). 지우면 `out/og.png` 가 생기지 않는다 | read |
| `apps/web/lib/og-colors.ts` | 삭제 | 위 route 전용 색. 쓰는 곳은 route 뿐이다(Grep 확인) | read |
| `apps/web/scripts/og-image/og-image.html` | 신규 | 이미지 원본(A8). 인수 시험 TC-009 이 `file://` 로 연다 | read |
| `apps/web/scripts/og-image/render.mjs` | 신규 | 원본을 chromium 으로 찍어 PNG 를 쓰는 스크립트(A9) | read |
| `apps/web/public/og-image.png` | 신규 | 1200×630 PNG. 빌드가 정적 파일로 `out/og-image.png` 에 낸다 | read |
| `apps/web/lib/og-image.test.ts` | 신규 | 커밋한 PNG 의 서명·IHDR 너비·높이가 1200·630 이고 `OG_IMAGE` 와 같음(CIC-0013) | read |
| `apps/web/package.json` | 수정 | `scripts` 에 `"og:image": "node scripts/og-image/render.mjs"` 한 줄 | read |

이미 있어 쓰기만 하는 것: `apps/web/lib/og.ts` 의 `OG_IMAGE`(TASK-0a 가 사본 값 그대로 둠, 고치지 않는다), `apps/web/package.json` 의 devDependency `@fontsource/noto-sans-kr` 5.3.1·`playwright` 1.55.0, `apps/web/eslint.config.mjs` 의 `@fontsource/*` 제한(앱 코드 `app/`·`components/`·`lib/` 의 `*.ts(x)` 에만 걸리고 `scripts/` 의 `.mjs` 와 HTML 은 해당 없다).

**손대지 말 것**: `apps/web/components/**`(특히 `JsonLd.tsx`, `SiteFooter.tsx`)·`apps/web/lib/mapping-*.ts`·`apps/web/lib/persist.ts`·`apps/web/lib/analytics.ts`·`apps/web/app/mappings/**`(TASK-1 몫이고 V7 이 막는다), `apps/web/lib/og.ts`·`apps/web/app/sitemap.ts`·`apps/web/app/llms.txt/route.ts`·`apps/web/app/page.tsx`·`apps/web/app/reverse/page.tsx`·`apps/web/app/pricing/page.tsx`(A2), `apps/web/lib/seo.ts` 의 `PAGE_COPY`·`SITE_PATHS`·`SERVICE_NAME`·`pageUrl` 본문 꼴(제목·설명·canonical·경로 목록은 spec 5절 그대로), `apps/web/next.config.ts`(`output: 'export'`·`trailingSlash`), `apps/web/eslint.config.mjs`·`apps/web/package-lock.json`·`apps/web/test/`(QA 소유)·`.github/`·`ultra.config.json`. 런타임 의존성을 더하지 않는다.

## 3. Commit 로드맵

두 batch 모두 커밋 메시지 끝(Co-Authored-By 와 같은 문단)에 긴 꼴 `Refs: TASK-order-excel-courier-converter-i3-2` 를 둔다(앞선 task 에서 짧은 꼴 `Refs: TASK-0d` 가 `refs_unqualified` 로 막혔다). 커밋은 포함 파일만 `git add` 한다(`out/`·`.ultra/`·`.next/` 는 더하지 않는다). 검증은 게이트 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3` 로만 돈다(`~` 를 풀지 않는다). 테스트 러너·tsc·eslint 를 직접 부르지 않는다. 작업 중 점검은 `--only <시험 파일>` 이고 커밋 전에는 `--only` 없이 전체를 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 운영 주소 한곳 모으기와 메타가 새 이미지를 가리키게 하기 | `apps/web/lib/site.ts`, `apps/web/lib/site.test.ts`, `apps/web/lib/seo.ts`, `apps/web/lib/seo.test.ts`, `apps/web/app/layout.tsx`, `apps/web/app/robots.ts`, `apps/web/app/og.png/route.tsx`(삭제), `apps/web/lib/og-colors.ts`(삭제) | 새 시험 파일: `apps/web/lib/site.test.ts`(결함 종류 중 판정 순서·null 빈값을 이 batch 가 새로 쓴다). 작업 중 `--only apps/web/lib/site.test.ts`·`--only apps/web/lib/seo.test.ts`, 커밋 전 전체 래퍼. 이어 Grep `og-colors\|og\.png` 를 `apps/web/app`·`apps/web/lib`·`apps/web/components` 에서 찾아 0줄 |
| 2 | 이미지 원본·렌더 스크립트·PNG와 IHDR 시험 | `apps/web/scripts/og-image/og-image.html`, `apps/web/scripts/og-image/render.mjs`, `apps/web/public/og-image.png`, `apps/web/lib/og-image.test.ts`, `apps/web/package.json` | 새 시험 파일: `apps/web/lib/og-image.test.ts`. 순서: html → render.mjs → package.json 스크립트 → `cd apps/web && npm run og:image` 한 번 → PNG 를 Read 로 열어 눈으로 확인 → og-image.test.ts → 커밋 전 전체 래퍼. 래퍼 끝의 `npm ci && npm run build` 가 `out/og-image.png` 를 낸다(이어 Glob 으로 확인) |

### batch 1 상세

`lib/site.ts`: A6 의 본문으로 바꾼다(한 줄 스텁 파일 전체 교체).

`lib/seo.ts`: 위쪽 import 에 두 줄을 더하고 아래를 바꾼다.

```ts
import { OG_IMAGE } from './og'
import { siteUrl } from './site'
```

- `const DEFAULT_SITE_URL = ...` 줄과 `// 빌드 때 S6 가 넘기는 ...` 주석, `export function siteUrl()` 블록 전체를 지운다. `pageUrl` 은 그대로 `siteUrl() + SITE_PATHS[page]` 다(import 한 `siteUrl` 을 쓴다).
- `pageMetadata` 에서 `metadataBase: new URL(siteUrl()),` 줄을 지우고 `images: [...]` 를 A7 의 두 줄(`images: [OG_IMAGE]`, `twitter: {...}`)로 바꾼다. 주석이나 문자열에 옛 경로 글자(`og` 와 `.png` 를 붙인 꼴)를 남기지 않는다(V4 의 Grep 이 0줄이어야 한다).

`app/layout.tsx`: `import { siteUrl } from '../lib/site'` 를 더하고 `metadata` 를 `{ title: '송장 엑셀 변환기', metadataBase: new URL(siteUrl()) }` 로 바꾼다. 위 주석 「페이지가 pageMetadata 로 덮어쓰기 전의 바탕 제목」 은 `metadataBase` 도 레이아웃이 둔다는 말을 더해 한 줄로 고친다. `RootLayout` 본문은 그대로다.

`app/robots.ts`: 2번째 줄 `import { siteUrl } from '../lib/seo'` 를 `'../lib/site'` 로 바꾼다. 나머지는 그대로다.

`app/og.png/route.tsx`·`lib/og-colors.ts`: 삭제한다. `app/og.png/` 디렉토리가 비면 같이 사라진다. 삭제 뒤 `OG_COLORS`·`og-colors` 를 가져오는 곳이 0곳인지 Grep 으로 본다(지금은 route 하나뿐이다).

`lib/site.test.ts`(새 파일, 기존 `seo.test.ts` 의 `siteUrl` 시험을 옮긴 꼴. 시험 이름은 동료에게 말하듯 쓴다):

```ts
import { afterEach, describe, expect, it, vi } from 'vitest'
import { siteUrl } from './site'
```

- `환경값이 없으면 로컬 주소를 쓴다`: `SDLC_SITE_URL`·`SITE_BASE_URL` 을 `''` 로 stub → `http://localhost:3000`.
- `SDLC_SITE_URL 이 SITE_BASE_URL 보다 먼저다`: 둘 다 값이 있을 때 앞의 것.
- `SDLC_SITE_URL 이 비면 SITE_BASE_URL 을 쓴다`.
- `끝의 / 를 여러 개여도 걷는다`: `https://a.example//` → `https://a.example`.
- `afterEach(() => { vi.unstubAllEnvs() })` 는 기존 `seo.test.ts` 와 같다.

`lib/seo.test.ts`: `siteUrl` 의 import 와 `describe('siteUrl')` 를 지운다(site.test 로 옮김). 위에서 `OG_IMAGE` 를 `./og` 에서 가져온다. 기존 시험 문장·단언은 지우지 않는다.

- `describe('pageUrl')` 새로 둔다: `SDLC_SITE_URL` 을 `https://a.example//` 로 stub 하고 `pageUrl('home')` = `https://a.example/`, `pageUrl('pricing')` = `https://a.example/pricing/`(기존 「끝의 / 를 걷어 페이지 주소에 / 가 겹치지 않는다」 시험의 `pageUrl` 단언을 그대로 옮긴다). `SDLC_SITE_URL` 이 `https://a.example` 이고 `SITE_BASE_URL` 이 비었을 때 `pageUrl('reverse')` 가 `https://a.example/reverse/` 인 한 줄도 둔다.
- `pageMetadata` 의 마지막 시험 「Open Graph 주소와 canonical 이 그 페이지 주소다」 는 이미지 단언을 `toEqual([OG_IMAGE])` 로 바꾼다.
- 새 시험 `세 색인 페이지 모두 같은 공유 이미지와 큰 이미지 카드를 단다`: `PAGES` 를 돌며 `meta.openGraph?.images` 가 `[OG_IMAGE]`, `meta.twitter` 가 `objectContaining({ card: 'summary_large_image', images: [OG_IMAGE.url] })`. TC-008 의 시험 문장과 어긋나지 않게 이름을 지었다.
- 새 시험 `페이지 metadata 가 metadataBase 를 따로 정하지 않는다`: `PAGES` 모두 `meta.metadataBase` 가 `undefined`(레이아웃이 가진다는 ADR-0003 6절).
- 레이아웃의 `metadataBase` 는 단위 시험으로 닿지 않는다. `layout.tsx` 를 시험이 가져오면 `ConsentBanner`·`globals.css` 까지 끌려와 vitest 환경이 무거워지고 얻는 것이 적다. 대신 batch 2 의 빌드 산출물 검사(V4: `og:image` 값이 `http://localhost:3000/og-image.png`)가 `metadataBase` 의 실제 효과를 판정한다.

### batch 2 상세

`scripts/og-image/og-image.html`: A8 의 값으로 쓴다. 뼈대(주석·스타일 세부는 워커가 A8 값에 맞춰 채운다).

```html
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <title>공유 이미지 원본</title>
  <link rel="stylesheet" href="../../node_modules/@fontsource/noto-sans-kr/400.css">
  <link rel="stylesheet" href="../../node_modules/@fontsource/noto-sans-kr/600.css">
  <link rel="stylesheet" href="../../node_modules/@fontsource/noto-sans-kr/700.css">
  <style>/* A8 의 크기·색·글꼴 */</style>
</head>
<body>
  <main>
    <h1>송장 엑셀 변환기</h1>
    <p class="desc">주문 엑셀을 택배 양식으로, 송장을 마켓 양식으로</p>
    <p class="pair"><span class="chip">받는분성명</span><span class="col">B 수취인명</span></p>
  </main>
</body>
</html>
```

`<title>` 글자는 「송장 엑셀 변환기」 와 다르게 둔다(인수 시험은 `body` 안만 찾지만 헷갈리지 않게). 이 HTML 은 `@fontsource` import 제한(앱 코드 전용)과 무관하다.

`scripts/og-image/render.mjs`: A9 의 순서대로 쓴다. 파일 맨 위 한 줄 주석에 「사람이·task 가 손으로 돌리는 스크립트이고 CI 는 돌리지 않는다」 를 적는다. `console`·`process.exit` 를 쓰지 않는다. 경로는 `import.meta.url` 로 만든다(실행 위치에 상관없이 `apps/web` 의 `public/og-image.png` 에 쓴다).

`package.json`: `scripts` 의 `"test": ...` 줄 다음에 `"og:image": "node scripts/og-image/render.mjs"` 를 더한다(앞 줄 끝에 쉼표). 다른 줄·`devDependencies` 는 건드리지 않는다. lock 은 바뀌지 않는다.

`public/og-image.png`: `cd apps/web && npm run og:image` 의 산출물이다. 손으로 고치거나 다른 도구로 다시 압축하지 않는다. 래퍼를 돌리기 전에 Read 로 이미지를 열어 세 줄이 보이고 글자가 잘리지 않았는지, 노란 칩이 한 곳뿐인지 눈으로 본다. 글자가 기본 글꼴(고딕이 아닌 모양)로 찍혔으면 `render.mjs` 의 `document.fonts.check` 가 이미 던졌어야 한다. 던지지 않고 이상하면 blocker 로 보고한다.

`lib/og-image.test.ts`(새 파일):

```ts
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { OG_IMAGE } from './og'
```

- `PNG_PATH = fileURLToPath(new URL('../public/og-image.png', import.meta.url))` 로 읽는다(`lib/` 기준 상대).
- `커밋한 공유 이미지는 PNG 이고 1200×630 이다`: 앞 8바이트가 PNG 서명(`89 50 4E 47 0D 0A 1A 0A`), 12~15번째 바이트가 `IHDR`, `readUInt32BE(16)` = 1200, `readUInt32BE(20)` = 630.
- `공유 이미지 크기가 OG_IMAGE 상수와 같다`: IHDR 의 너비·높이가 `OG_IMAGE.width`·`OG_IMAGE.height` 와 같다. PNG 를 다시 찍다 크기가 달라지거나 상수만 바뀌는 어긋남을 이 시험이 잡는다.
- 이 파일은 `lib/` 아래 `*.test.ts` 라 ESLint 의 앱 import 제한 밖이다. `ui_lint` 는 이 줄들에 색·문구가 없어 걸리지 않는다.

## 4. 검증 매핑

V 번호는 task 의 V1~V8 이다. V8 은 task 가 스스로 이 task 에서 돌리지 않는다고 적어 `out-of-scope` 이다. 게이트 래퍼 한 줄이 tsc·eslint·vitest·`npm ci && npm run build` 를 돌린다. 나머지 V(인수 시험·`og:image` 두 번 실행·빌드 산출물 grep·`seo_static`·`ui_lint`)는 메인이 돌린다. 워커는 batch 안에서 Read·Glob·Grep 으로 사전 대조만 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | 메인이 `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance`. `test/acceptance/i3-og.test.ts` 의 TC-008(정적 서버에서 세 색인 페이지 `og:image` 절대 주소·크기·`twitter:card`·PNG 200·`/mappings` noindex)과 TC-009(원본 HTML 의 제목 요소 상자·PNG 화소 대조)가 `.ultra/acceptance-report.json` 에서 passed. 두 batch 가 모두 들어가야 TC-008 의 PNG 요청과 TC-009 의 파일이 맞으므로 batch 2 에 배정한다 | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i3-008`(integration)·`TC-order-excel-courier-converter-i3-009`(golden)로 시작하는 시험이 모두 passed 다. |
| V2 | 2 | integration | PNG 를 커밋한 뒤 메인이 `cd apps/web && npm run og:image` 를 두 번 돌리고 `git status --porcelain apps/web/public/og-image.png` 가 비는지 본다(실제 chromium 렌더와 파일 쓰기라 integration). 바이트가 다르면 `git checkout -- apps/web/public/og-image.png` 로 되돌리고 그 사실과 두 번째 렌더의 TC-009 화소 대조 결과를 PR 본문에 적는다 | 골든 재현성. `cd apps/web && npm run og:image` 를 두 번 돌린 뒤 `git status --porcelain apps/web/public/og-image.png` 출력이 비어 있다(커밋한 PNG 와 같은 원본·같은 기계에서 다시 찍어도 바이트가 같다). 바이트가 달라지면 그 사실과 두 번째 렌더의 TC-009 화소 대조 결과를 PR 본문에 적는다. |
| V3 | 1 | unit | `lib/site.test.ts`(기본 `http://localhost:3000`·`SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저·빈 값 건너뛰기·끝 `/` 걷기)와 `lib/seo.test.ts`(세 페이지 `openGraph.images` 가 `[OG_IMAGE]`·`twitter.card` 가 `summary_large_image`·`metadataBase` 없음). 래퍼의 vitest 줄이 `--exclude 'test/acceptance/**'` 로 돌고 `.ultra/test-report.json` 을 만든다 | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `siteUrl` 이 환경값이 없으면 `http://localhost:3000`, `SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저, 끝 `/` 를 걷는 시험, `pageMetadata` 세 페이지의 `openGraph.images` 가 `OG_IMAGE` 이고 `twitter.card` 가 `summary_large_image` 인 시험, `public/og-image.png` 의 IHDR 너비·높이가 1200·630 인 시험. |
| V3 | 1 | static | batch 1 커밋 전 래퍼의 `npx tsc --noEmit`·`npx eslint .` 가 종료 코드 0(`seo.ts` 의 `OG_IMAGE` 대입 타입, `layout.tsx`·`robots.ts` 의 import, 삭제 뒤 끊긴 import 가 없는지) | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `siteUrl` 이 환경값이 없으면 `http://localhost:3000`, `SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저, 끝 `/` 를 걷는 시험, `pageMetadata` 세 페이지의 `openGraph.images` 가 `OG_IMAGE` 이고 `twitter.card` 가 `summary_large_image` 인 시험, `public/og-image.png` 의 IHDR 너비·높이가 1200·630 인 시험. |
| V3 | 2 | unit | `lib/og-image.test.ts`: 서명·`IHDR`·너비 1200·높이 630, `OG_IMAGE` 와 같음. 같은 래퍼 vitest 줄 | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `siteUrl` 이 환경값이 없으면 `http://localhost:3000`, `SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저, 끝 `/` 를 걷는 시험, `pageMetadata` 세 페이지의 `openGraph.images` 가 `OG_IMAGE` 이고 `twitter.card` 가 `summary_large_image` 인 시험, `public/og-image.png` 의 IHDR 너비·높이가 1200·630 인 시험. |
| V3 | 2 | static | batch 2 커밋 전 래퍼의 `npx tsc --noEmit`·`npx eslint .` 가 종료 코드 0(`render.mjs` 가 `no-console`·`no-unused-vars` 에 안 걸리는지) | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `siteUrl` 이 환경값이 없으면 `http://localhost:3000`, `SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저, 끝 `/` 를 걷는 시험, `pageMetadata` 세 페이지의 `openGraph.images` 가 `OG_IMAGE` 이고 `twitter.card` 가 `summary_large_image` 인 시험, `public/og-image.png` 의 IHDR 너비·높이가 1200·630 인 시험. |
| V3 | 2 | integration | 래퍼 마지막 줄 `cd apps/web && npm ci && npm run build` 가 종료 코드 0. `npm ci` 는 package.json 의 scripts 한 줄만 바뀌어 lock 과 그대로 맞는다 | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `siteUrl` 이 환경값이 없으면 `http://localhost:3000`, `SDLC_SITE_URL` 이 `SITE_BASE_URL` 보다 먼저, 끝 `/` 를 걷는 시험, `pageMetadata` 세 페이지의 `openGraph.images` 가 `OG_IMAGE` 이고 `twitter.card` 가 `summary_large_image` 인 시험, `public/og-image.png` 의 IHDR 너비·높이가 1200·630 인 시험. |
| V4 | 1 | static | Grep `og-colors\|og\.png` 를 `apps/web/app`·`apps/web/lib`·`apps/web/components` 에서 찾아 0줄(삭제와 seo.ts 정리 직후 batch 1 에서 확인) | `grep -rn "og-colors\|og\.png" apps/web/app apps/web/lib apps/web/components` 결과가 0줄이다. |
| V4 | 2 | integration | 래퍼 빌드 뒤 Glob 으로 `apps/web/out/og-image.png` 있고 `apps/web/out/og.png` 없음, 메인이 `out/index.html`·`out/reverse/index.html`·`out/pricing/index.html` 에서 `og:image` 값 `http://localhost:3000/og-image.png`·`og:image:width` 1200·`og:image:height` 630·`twitter:card` `summary_large_image` 를, `out/mappings/index.html` 에서 `og:image` 없음·`noindex` 를 grep 으로 확인. 워커 환경에 `SDLC_SITE_URL`·`SITE_BASE_URL` 이 없는지 먼저 본다(있으면 기대 주소가 달라진다) | V3 의 빌드 뒤 `apps/web/out/og-image.png` 가 있고 `apps/web/out/og.png` 가 없다. `out/index.html`·`out/reverse/index.html`·`out/pricing/index.html` 마다 `og:image` 값이 `http://localhost:3000/og-image.png` 이고 `og:image:width` 1200·`og:image:height` 630·`twitter:card` `summary_large_image` 가 있다. `out/mappings/index.html` 에는 `og:image` 가 없고 `noindex` 가 있다. `grep -rn "og-colors\|og\.png" apps/web/app apps/web/lib apps/web/components` 결과가 0줄이다. |
| V5 | 2 | static | V3 의 빌드 뒤 메인이 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url http://localhost:3000 --no-faq`(종료 코드 0, 찾는 것 0건) | V3 의 빌드 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url http://localhost:3000 --no-faq` 가 찾는 것이 0건이다(종료 코드 0). 환경값 없이 빌드해 운영 주소 기본값이 `http://localhost:3000` 이라 그 주소로 견준다. |
| V6 | 2 | static | 메인이 worktree 루트에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0. 워커는 사전에 `render.mjs`·새 `.ts` 시험에 `ai_tell_hex` 색과 `...`·영문 대문자 문구가 없는지 본다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V7 | 2 | static | 두 batch 코드 커밋 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i3...HEAD` 출력이 2절 표 13개 경로의 부분집합이고 `apps/web/test/`·`.github/`·`apps/web/components/`·`apps/web/app/mappings/` 경로와 `apps/web/lib/mapping-` 로 시작하는 경로가 없는지 대조. `.planning/` 문서 커밋은 대조에서 뺀다(A14) | `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/components/`·`apps/web/app/mappings/` 경로와 `apps/web/lib/mapping-` 로 시작하는 경로가 없다. |
| V8 | 2 | out-of-scope | task V8 이 스스로 「이 task 에서 돌리지 않고 운영 배포 뒤 사람이 카카오톡 링크 미리보기와 GA4 실시간 보고서로 확인해 서명한다(S5 가 배포 뒤로 넘긴다)」 고 적었다. device_manual·`phase: post_deploy` 라 이 task 에서 검증하지 않는다 | TC-order-excel-courier-converter-i3-014 는 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 카카오톡 링크 미리보기와 GA4 실시간 보고서로 확인해 서명한다(S5 가 배포 뒤로 넘긴다). |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): graphify skip 사유: graphify MCP 가 연결 실패(`CONNECTION_CLOSED`)라 Grep 으로 갈음했다. 바뀌는 공용 심볼은 `lib/seo.ts` 의 `siteUrl`(삭제)·`pageUrl`(본문 그대로)·`pageMetadata`(내용 변경)다. Grep 으로 호출부를 열거했다. `siteUrl` 을 `lib/seo` 에서 가져오던 곳은 `app/robots.ts`·`lib/seo.test.ts` 둘이고 batch 1 이 둘 다 `lib/site` 로 옮긴다(호출부 2, 삭제 뒤 끊기는 import 없음). `pageUrl` 은 `components/JsonLd.tsx`·`app/sitemap.ts`·`app/llms.txt/route.ts` 셋이 쓰고 시그니처·반환 꼴이 그대로다. `pageMetadata` 는 세 페이지 파일이 쓰고 반환 객체에서 `metadataBase` 가 빠지고 `images` 가 바뀌고 `twitter` 가 더해질 뿐이다. 호출부가 5 이하이고 시그니처가 그대로라 batch 분할이나 호환 전략이 필요 없다. 대조: 호출 0 으로 판정한 심볼은 없고 `pageUrl` 은 Grep 이 실제 호출부 셋을 찾았다. 새로 쓰는 `lib/site.ts` 의 `siteUrl` 을 가져오는 곳은 `lib/api-shape.test.ts`(타입 단언)와 batch 1 이 더하는 곳(`seo.ts`·`layout.tsx`·`robots.ts`·`site.test.ts`)뿐이다.
- 리스크 2(`metadataBase` 이동의 부작용): `pageMetadata` 에서 `metadataBase` 를 빼면 레이아웃 것에 기댄다. 레이아웃이 `metadataBase` 를 못 만들면 상대 이미지 주소가 해석되지 않고 Next 가 빌드 때 경고하거나 `localhost` 로 푼다. 대응: batch 2 의 V4 grep 이 세 페이지의 `og:image` 가 `http://localhost:3000/og-image.png` 인지 본다. `/mappings` 는 `metadataBase` 가 레이아웃에서 와도 `openGraph` 가 없어 이미지가 생기지 않는다(V4 가 `og:image` 없음을 본다).
- 리스크 3(렌더 재현성과 TC-009): 같은 기계·같은 chromium 판에서도 글꼴을 못 읽으면 대체 글꼴로 찍혀 커밋 PNG 와 어긋난다. 대응: `render.mjs` 가 세 굵기의 `document.fonts.check` 로 막고 던진다(A9). 모노 글자는 시스템 모노를 쓰므로 OS 가 다르면 영문 `B` 와 공백 모양이 다를 수 있다. 모노 구간은 높이 약 40px·너비 약 250px 안이라 전체 화소의 약 1.3% 이내인데 그중 달라지는 것은 영문 한 글자 안팎이라 0.5% 허용에 든다. 대체 글꼴 위험이 더 크고 가드가 그것을 막는다.
- 리스크 4(`file://` 글꼴 로드): `og-image.html` 은 `file://` 에서 상대 경로로 woff2 를 읽는다. chromium 은 `file://` 페이지가 이웃 `file://` 글꼴을 읽는 것을 허용하지만 다른 엔진은 막을 수 있다. 렌더 스크립트와 인수 시험은 둘 다 chromium 이라 해당 없다. 대응: 글꼴이 못 실리면 `document.fonts.check` 가 false 라 스크립트가 던진다.
- 리스크 5(기본 주소 변경): 기본값이 `https://songjang-excel.web.app` 에서 `http://localhost:3000` 으로 바뀌어 환경값 없이 빌드한 산출물(`out/`)은 운영에 올리면 안 된다. 대응: task 가 정한 대로 S6 가 `SDLC_SITE_URL` 을 넘긴다(ADR-0003 3절 Risks). 이 task 의 V4·V5 가 `localhost` 기준으로 견주는 까닭이다. 로컬 확인 때 셸에 `SDLC_SITE_URL`·`SITE_BASE_URL` 이 남아 있으면 기대 주소가 어긋나므로 batch 2 의 V4 사전 대조가 환경값 부재를 먼저 본다.
- 리스크 6(`out/` 에 옛 파일이 남음): 삭제한 route 의 `out/og.png` 가 이전 빌드 폴더에 남아 있으면 V4 의 「`out/og.png` 가 없다」 가 틀어질 수 있다. 대응: 래퍼 끝의 `npm ci && npm run build` 는 `output: 'export'` 로 `out/` 을 새로 만든다. 남아 보이면 `out/` 을 지우고(gitignore 대상) 다시 빌드한다.
- 리스크 7(PNG 바이너리 커밋): diff 로 리뷰할 수 없다. 대응: 원본 HTML 과 렌더 스크립트가 같이 커밋되어 누구나 다시 찍어 견줄 수 있고(V2), TC-009 화소 대조와 `lib/og-image.test.ts` 가 크기·내용을 지킨다. PNG 를 압축 도구로 다시 쓰지 않는다(A11).
- 리스크 8(batch 1 이 5파일 기준 초과): 8개지만 줄 수가 작고 삭제 둘은 되돌리기 쉽다. batch 1 만 되돌려도 `seo.ts` 가 옛 `/og.png` 를 다시 가리킬 뿐 빌드는 깨지지 않는다.
- 트레이드오프: `siteUrl` 재내보내기를 두지 않아 import 한 줄이 늘어난 대신 주소를 읽는 길이 하나다(A3). 레이아웃 `metadataBase` 를 단위 시험이 아닌 빌드 산출물 검사로 보는 것은 시험 비용 대비 얻는 것을 따진 선택이다(batch 1 상세).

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
| 1 | V3 충족 · unit apps/web/lib/site.test.ts·apps/web/lib/seo.test.ts, static 래퍼의 `npx tsc --noEmit`·`npx eslint .`, 래퍼 vitest·`npm ci && npm run build` 모두 통과<br>V4 batch 1 몫 충족 · static Grep `og-colors\|og\.png\|OG_COLORS` 를 `apps/web` 의 `app`·`lib`·`components` 에서 찾아 0줄(빌드 산출물 대조는 batch 2)<br>V1·V2·V5·V6·V7 은 batch 2 또는 메인 몫이라 이 batch 에서 돌리지 않음. V8 out-of-scope<br>래퍼 끝 줄: `GATE_VERIFY_RESULT=green checks=5 sha=f1ff04b tree=c4f746fc14fc3498772694e337f0a51d8acddacf tests=unset` | skip: graphify MCP 가 `CONNECTION_CLOSED` 라 연결이 안 됨. Grep 으로 갈음 — 삭제한 `lib/seo` 의 `siteUrl` 은 호출부 2곳(`app/robots.ts`·`lib/seo.test.ts`)이 `lib/site` 로 옮겨 끊긴 import 0, `lib/api-shape.test.ts` 는 이미 `lib/site` 를 본다. `pageUrl` 시그니처 그대로(호출부 `JsonLd.tsx`·`sitemap.ts`·`llms.txt/route.ts` 3). `pageMetadata` 호출부 세 페이지 3, 반환 꼴만 바뀜. caller 5 이하 | `lib/site.ts` 의 환경값 순서와 기본값을 옛 꼴(`SITE_BASE_URL` 먼저, 기본 `https://songjang-excel.web.app`)로 임시 되돌려 `--only apps/web/lib/site.test.ts` 를 돌림 → 2건 실패(기본 로컬 주소·SDLC_SITE_URL 우선) 확인 뒤 복구. 복구 뒤 전체 래퍼 green. `seo.ts` 의 `images`·`twitter` 되돌리기는 안 돌림(같은 단언을 `toEqual([OG_IMAGE])` 로 두 시험이 중복해서 봄) | - 테스트: apps/web/lib/site.test.ts ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>- 테스트: apps/web/lib/seo.test.ts ← V3 — 이번에 더하거나 바꾼 케이스 5개(pageUrl 2·기존 Open Graph 주소 시험의 이미지 단언 1·새 이미지·카드 시험 1·metadataBase 없음 시험 1) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(metadataBase 없음)·화면 동작 0. 나머지 둘은 위 판정에 안 드는 메타 값 대조(이미지·카드 값 단언)로 V3 의 지목된 단위 시험 요구를 채움<br>- 테스트 이름: 제목 9개 대조(site.test 4·seo.test 새·바뀐 5), 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V3 대응. site.test 는 seo.test 에서 옮긴 siteUrl 시험 4개를 옛 「끝의 / 를 걷어」 시험 하나가 `siteUrl`·`pageUrl` 두 결과를 보던 것을 둘로 나눔(siteUrl 은 site.test, pageUrl 은 seo.test)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit apps/web/lib/og-image.test.ts, static 래퍼의 `npx tsc --noEmit`·`npx eslint .`, 래퍼 vitest·`npm ci && npm run build` 모두 통과<br>V4 batch 2 몫 일부 · 래퍼 빌드 뒤 Glob 으로 `apps/web/out/og-image.png` 있음, `out/og.png` 없음. `og:image` 값·`twitter:card` grep 은 메인 몫이라 이 batch 에서 안 돌림<br>V6 충족(사전) · static `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0, 출력 없음(og-image.html 색은 훑는 확장자가 아니라 걸리지 않음)<br>V2 재현성은 해시 비교 불가: Bash allowlist 가 `git hash-object`·`shasum` 을 거부해 두 렌더의 해시를 못 쟀다. 한 번만 렌더했고 메인이 `git status --porcelain` 로 본다<br>V1·V5·V7 은 메인 몫, V8 out-of-scope<br>PNG 는 `npm run og:image` 로 생성, Read 로 열어 세 줄(제목 700·설명 400·노란 칩과 모노 「B 수취인명」)이 잘림 없이 보이는 것 확인<br>래퍼 끝 줄: `GATE_VERIFY_RESULT=green checks=5 sha=d4f93e9 tree=253a22af84b59958478744fdc037ed2857320daa tests=unset` | skip: 공용 심볼 변경 없음(신규 파일과 scripts 한 줄뿐, export 변경 0) | `lib/og-image.test.ts` 의 높이 기대값을 630 에서 631 로 임시로 바꿔 `--only apps/web/lib/og-image.test.ts` 를 돌림 → 1건 실패(`expected 630 to be 631`) 확인 뒤 되돌림. 복구 뒤 전체 래퍼 green | - 테스트: apps/web/lib/og-image.test.ts ← V3 — 케이스 2개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 0 (PNG 헤더의 바이트를 읽어 너비·높이 숫자로 바꾸는 판정 1개와, 그 숫자를 OG_IMAGE 상수와 견주는 판정 1개. 뒤의 것은 헤더 읽기만 같고 결과가 다름)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 둘 다 V3 의 「IHDR 너비·높이 1200·630」 대응. 두 번째는 상수만 바뀌거나 PNG 만 바뀌는 어긋남을 잡아 첫 번째와 결과가 다름<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 입력 사본: `.planning/epics/order-excel-courier-converter-i3/context/TASK-2.md`(ADR-0003 2절 「Open Graph 이미지」·「검색 노출」, 6절 해당 부분, 7절 CIC-0013·0014, TC-008·009·014 원문). 이미지 꼴의 정본은 brief 4.7 DESIGN.md 「공유 이미지 (Open Graph)」 다. 스택 참고: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(화면 요소가 없는 정적 이미지라 이 문서를 쓰며 읽지 않았다).
- 이 문서를 쓰는 동안 Bash 가 막혀 있어 `python3 ~/.ai-config/scripts/verify_gate_mapping.py order-excel-courier-converter-i3 TASK-2` 를 돌리지 못했다. 게이트 칸은 `unit`·`static`·`integration` 과 사유를 적은 `out-of-scope`(V8) 뿐이고 V1~V8 모두 행이 있음을 손으로 확인했다. 오케스트레이터가 한 번 돌려 `GATE_MAPPING=green` 을 확인한다. V8 때문에 red 가 나면 `out-of-scope` 행이 warn 으로 세어지는 것이 정상 경로다.
- 영향 파일 탐색에 qmd 를 쓰지 못했다(이 저장소 색인 0건). `Grep`(심볼 `siteUrl`·`pageUrl`·`pageMetadata`·`og-colors`·`metadataBase`)과 `Read`·`Glob` 으로 갈음했고, 표의 기존 파일 경로는 모두 Read 로 열어 실재를 확인했다.
- 인수 시험이 쓰는 경로·기대는 `test/acceptance/support/html.ts` 의 `OG_SOURCE_HTML`·`OG_PNG_PATH`·`expectedSiteOrigin`(`SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000`, 끝 `/` 걷기)와 `i3-og.test.ts` 를 Read 로 확인했다. `siteUrl` 의 우선순위가 이 시험의 기대 출처 규칙과 같다.
- `npm run og:image` 는 새 V 명령이다. 드레인 `allowlist` 가 이 접두를 받지 않으면 단계 루프 `ultra_config_check` 가 WARNING 으로 알린다(task N절). 워커가 이 명령을 실행하지 못하면 batch 2 를 중단하고 blockers 로 보고한다.
