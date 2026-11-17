# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. ADR-0003 6절 시그니처 전체 원문은 `context/TASK-0a.md` 2절에 있다(같은 blob). 이미지 꼴의 정본은 `brief.md` 4.7 DESIGN.md 「공유 이미지 (Open Graph)」 다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0003-mapping-file-persist-og.md` | `c4b3280692f5d97e4facab91f35b1383e8c8d275` |
| Product `epics/order-excel-courier-converter-i3/test-plan.md` | `5664525ea50f2d27e4a0931b47725f96de0a925c` |
| Product `epics/order-excel-courier-converter-i3/prd.md` | `86cc094542f00efe7d021d6061b13dd78f9a5a3a` |
| Product `epics/order-excel-courier-converter-i3/release.json` | `375e3841bb74dfed208a29d2a1c5b64ee0f997d0` |

## 2. ADR-0003 2절 해당 문단(원문)

- **Open Graph 이미지**(REQ-order-excel-courier-converter-i3-005, AC-order-excel-courier-converter-i3-008): DESIGN.md Components 「공유 이미지」 꼴의 1200×630 PNG 하나를 `apps/web/public/og-image.png` 로 커밋한다. 이 PNG 는 `apps/web/scripts/og-image/og-image.html` 을 `node scripts/og-image/render.mjs` 가 이미 devDependency 인 playwright chromium 으로 1200×630·배율 1 로 찍어 만든다. 글꼴은 DESIGN.md 대로 Noto Sans KR(OFL)을 devDependency `@fontsource/noto-sans-kr` 의 woff2 로 싣는다. 빌드나 CI 는 이 스크립트를 돌리지 않고 커밋한 PNG 를 정적 파일로 낸다. 기존 Open Graph 이미지 파일과 그 참조는 이 PNG 로 바꾼다. `/`·`/reverse`·`/pricing` 의 `metadata.openGraph.images` 와 `metadata.twitter`(`summary_large_image`)에 `OG_IMAGE` 를 넣는다. Next 는 페이지 `openGraph` 가 레이아웃 것을 통째로 덮으므로 세 페이지에 각각 넣는다. 절대 주소는 `app/layout.tsx` 의 `metadataBase` 가 만든다. 그 값은 `siteUrl()`(S6 가 넘기는 `SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000`)이다. sitemap·robots·llms.txt 가 운영 주소를 읽는 곳도 이 함수 하나로 모은다. `/mappings` 는 이전처럼 noindex 이고 Open Graph 이미지를 달지 않는다.
- **검색 노출**(spec 5절): 색인 대상과 제목·설명·schema.org·sitemap·robots·llms.txt 는 ADR-0001·0002 그대로다. 정적 내보내기라 세 페이지 본문이 HTML 에 있다. 새로 더하는 것은 `og:image`·`og:image:width`·`og:image:height`·`og:image:alt`·`twitter:card` 메타뿐이고 빌드 때 `metadata` 가 만든다.

ADR-0003 3절 Risks 의 해당 줄(원문): `metadataBase` 가 빈 운영 주소로 빌드돼 `og:image` 가 localhost 를 가리킨다 | 링크 미리보기에 이미지가 안 뜬다 | S6 가 `SDLC_SITE_URL` 을 넘긴다. AC-order-excel-courier-converter-i3-008 은 배포된 HTML 을 읽어 본다

## 3. ADR-0003 6절 해당 부분(원문 발췌)

```text
apps/web/lib/site.ts                    // 새 파일. sitemap·robots·llms.txt·layout 이 운영 주소를 이 함수 하나로 읽는다
  export function siteUrl(): string       // SDLC_SITE_URL → SITE_BASE_URL → 'http://localhost:3000', 끝 '/' 없음

apps/web/lib/og.ts                      // 새 파일
  export const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: '송장 엑셀 변환기', type: 'image/png' } as const

apps/web/app/layout.tsx              // export const metadata 에 metadataBase: new URL(siteUrl())
apps/web/app/page.tsx                // '/', metadata.openGraph.images [OG_IMAGE], twitter { card: 'summary_large_image', images: [OG_IMAGE.url] }
apps/web/app/reverse/page.tsx        // '/reverse', 위와 같다
apps/web/app/pricing/page.tsx        // '/pricing', 위와 같다
apps/web/app/mappings/page.tsx       // 그대로(noindex, Open Graph 이미지 없음)
apps/web/public/og-image.png         // 1200×630 PNG, DESIGN.md 「공유 이미지」 꼴
apps/web/scripts/og-image/og-image.html, render.mjs
  // node scripts/og-image/render.mjs → public/og-image.png. 사람이·task 가 손으로 돌리고 CI 는 돌리지 않는다. console 을 쓰지 않는다
```

## 4. ADR-0003 7절 해당 체크(원문 발췌)

- CIC-0013 단위 시험: … `public/og-image.png` 의 IHDR 1200×630 을 본다.
- CIC-0014 정적 빌드: 명령 `cd apps/web && npm ci && npm run build`. 필수: 예. `out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생기고 세 색인 페이지 HTML 에 `og:image` 메타가 들어간다.

## 5. PRD(spec) 해당 항목(원문)

### REQ-order-excel-courier-converter-i3-005 링크 미리보기에 서비스 이름이 든 이미지를 보인다
pursues: HYP-order-excel-courier-converter-i3-01; priority: should; scope: in

색인되는 페이지의 링크를 메신저·커뮤니티에 붙이면 시스템은 서비스 이름 글자가 든 브랜드 이미지를 Open Graph 이미지로 내줘야 한다.

### AC-order-excel-courier-converter-i3-008 색인 페이지가 글자 있는 Open Graph 이미지를 가리킨다
refines: REQ-order-excel-courier-converter-i3-005; priority: should

배포된 사이트에서 `/`·`/reverse`·`/pricing` 의 HTML 을 받으면 페이지마다 `og:image` 가 같은 사이트의 절대 주소 PNG 를 가리키고 그 주소가 200 으로 1200×630 이미지를 돌려주며, 그 이미지에 「송장 엑셀 변환기」 글자가 보인다.

spec 5절 SEO(원문): 색인 대상(`/`·`/reverse`·`/pricing`)과 제목·설명은 이전 증분 그대로 두고 세 페이지에 글자 있는 Open Graph 이미지만 달며, 브라우저마다 내용이 다른 `/mappings` 는 noindex 를 유지한다.

release.json(원문 발췌): `"service_name": "송장 엑셀 변환기"`, `"build": {"command": "cd apps/web && npm ci && npm run build", "output_dir": "apps/web/out", "cwd": "."}`, 스모크 `/` 의 `expect_text` 「송장 엑셀 변환기」, `/reverse` 의 「송장을 마켓 양식으로」(둘 다 TC-008).

## 6. 이 task 가 green 으로 만드는 TC(원문)

### TC-order-excel-courier-converter-i3-008 색인 페이지가 같은 사이트 절대 주소의 1200×630 Open Graph 이미지를 가리킨다
verifies: AC-order-excel-courier-converter-i3-008; oracle: integration

- 전제: CIC-0015 가 만든 정적 빌드 `apps/web/out/` 을 정적 서버로 띄운다. 빌드가 받은 운영 주소는 `SDLC_SITE_URL`(없으면 `SITE_BASE_URL`, 둘 다 없으면 `http://localhost:3000`, ADR-0003 `siteUrl`)이고 시험은 같은 규칙으로 기대 출처를 정한다. S6 스모크에서는 배포된 주소가 기대 출처다.
- 동작: `/`·`/reverse`·`/pricing`·`/mappings` 의 HTML 을 HTTP 로 받아 `<meta>` 를 읽는다. 각 `og:image` 값의 경로를 정적 서버(스모크에서는 배포 주소)에 요청한다.
- 관측 결과:
  - 세 색인 페이지마다 `og:image` 가 하나 있고 값이 `http(s)://` 로 시작하는 절대 주소이며 출처가 기대 출처와 같고 경로가 `/og-image.png` 다. `og:image:width` 가 1200, `og:image:height` 가 630, `twitter:card` 가 `summary_large_image` 다.
  - 그 경로 요청이 200 이고 `content-type` 이 `image/png` 이며 본문 PNG 의 IHDR 이 1200×630 이다.
  - `/mappings` HTML 에는 `og:image` 가 없고 robots 메타에 `noindex` 가 있다.
  - `/` HTML 에 「송장 엑셀 변환기」, `/reverse` HTML 에 「송장을 마켓 양식으로」 가 있다(release.json `/`·`/reverse` 스모크 문구).

### TC-order-excel-courier-converter-i3-009 Open Graph 이미지에 「송장 엑셀 변환기」 글자가 보인다
verifies: AC-order-excel-courier-converter-i3-008; oracle: golden

- 전제: 커밋된 `apps/web/public/og-image.png` 와 그 원본 `apps/web/scripts/og-image/og-image.html`(ADR-0003 2절·6절). playwright chromium, 창 1200×630, 배율 1.
- 동작: `og-image.html` 을 `file://` 로 열고 `document.fonts.ready` 를 기다린 뒤 화면을 찍는다.
- 관측 결과:
  - 그 페이지에 글자가 정확히 「송장 엑셀 변환기」 인 요소가 있고 그 요소의 상자가 0×0 이 아니며 1200×630 창 안에 온전히 들고 `visibility`·`opacity` 로 숨지 않았다.
  - 찍은 화면과 `public/og-image.png` 를 화소로 견줘 채널 차가 16 을 넘는 화소가 전체의 0.5% 이하다(같은 원본에서 렌더한 PNG 를 커밋했다는 대조).

### TC-order-excel-courier-converter-i3-014 운영에서 새 이벤트가 허용 매개변수로 잡히고 mapping_export 가 전환이며 링크 미리보기에 이미지가 뜬다
verifies: AC-order-excel-courier-converter-i3-006, AC-order-excel-courier-converter-i3-008; observes: EVT-order-excel-courier-converter-i3-01, EVT-order-excel-courier-converter-i3-02, EVT-order-excel-courier-converter-i3-03; oracle: device_manual; web-path: /, /mappings; phase: post_deploy

- 전제: S6 가 운영(Firebase Hosting `songjang-excel`, 프로젝트 `songjang-excel-sean5940`)에 배포했고 운영 측정 ID 로 GA4 에 이벤트와 전환을 걸었다. 운영 측정 ID·전환 표시·외부 메신저의 링크 미리보기는 시험 측정 ID 와 로컬 서버를 쓰는 자동 TC 가 볼 수 없다.
- 동작: GA4 관리 화면에서 `mapping_export` 가 주요 이벤트(전환)인지 본다. 운영 `/` 에서 동의를 수락하고 표지 값만 담은 시험 엑셀로 변환한 뒤 `열 맞춤 파일 내려받기` 를 누르고, 다른 브라우저에서 운영 `/mappings` 로 그 파일을 들여온다. 개발자 도구 네트워크 탭과 GA4 실시간(DebugView)을 함께 본다. 운영 `/` 주소를 카카오톡(나와의 채팅)에 붙인다.
- 관측 결과: `mapping_export` 가 전환이다. 실시간 보고서에 `mapping_export_offer`·`mapping_export`·`mapping_import` 가 보이고 수집 요청의 매개변수 키가 아홉 허용 키 밖에 없으며 시험 셀 값이 든 요청이 없다. 링크 미리보기에 「송장 엑셀 변환기」 글자가 든 이미지가 뜬다. 서명에 이 사실과 확인 날짜만 적는다.

## 7. 지금 Source 의 상태(S4a 조사, 참고)

- `apps/web/lib/seo.ts` 에 `siteUrl()` 이 있다(기본값 `https://songjang-excel.web.app`). `pageMetadata` 가 페이지마다 `metadataBase`·`openGraph.images: [{ url: '/og.png', … }]` 를 낸다. `app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts`·`components/JsonLd.tsx` 가 `lib/seo.ts` 의 `siteUrl`·`pageUrl` 을 쓴다.
- `apps/web/app/og.png/route.tsx` 가 `next/og` 로 글자 없는 이미지를 만들고 `apps/web/lib/og-colors.ts` 가 그 전용 색이다.
- `apps/web/lib/seo.test.ts` 가 기본값 `https://songjang-excel.web.app` 과 `/og.png` 를 단언한다.
- `apps/web/app/layout.tsx` 의 metadata 는 `{ title: '송장 엑셀 변환기' }` 하나다.
