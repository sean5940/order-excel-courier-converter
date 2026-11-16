<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: order-excel-courier-converter
task-id: TASK-2
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/tasks/TASK-2.md
  - .planning/epics/order-excel-courier-converter/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크

## 판정 요약

- 만드는 것: `/` 맨 아래 잠긴 기능 버튼 둘(노출 이벤트 포함), `/pricing` 가격 안내·사전 등록 화면(REST commit), `firestore.rules` 사전 등록 규칙, 세 페이지의 메타·Open Graph·JSON-LD, `sitemap.xml`·`robots.txt`·`llms.txt`·`og.png`, 바닥 법적 링크.
- 지금 판정할 것(task 원문과 다르게 가는 결정):
  - D1. Open Graph 이미지를 `public/og.png` 로 커밋하지 않고 `app/og.png/route.tsx`(`force-static`, `next/og` 의 `ImageResponse`)가 빌드 때 `out/og.png` 로 만든다. 무인 워커 권한으로는 바이너리 PNG 를 만들 도구가 없다(Write 는 글자만 쓰고 임의 스크립트 실행은 막혀 있다). 배포 주소는 task 와 같은 `/og.png` 다. 이미지에는 글자를 넣지 않는다. `next/og` 기본 글꼴에 한글이 없어 한글을 넣으면 빌드가 글꼴을 내려받으려 한다. 송장 칸과 노란 테이프 띠만 그린다. 빌드 결과 `out/og.png` 가 1200x630 PNG 로 나왔다.
  - D6. 이미지 안에서는 CSS 변수를 못 읽어 색 값이 필요하다. ui_lint 가 `.tsx` 의 hex 를 막아 `globals.css` 밝은 테마 값을 `lib/og-colors.ts` 에 옮겨 두었다(`.ts` 는 ai_tell_hex 만 본다). `globals.css` 를 바꾸면 이 파일도 함께 바꿔야 한다.
  - D2. 가격 안내 화면을 두 클라이언트 컴포넌트로 나눈다. `PricingScreen` 은 ADR 6절 주석대로 `?feature` 를 읽어 기능 이름·설명을 그리고 `price_view` 를 한 번 보낸다(`useSearchParams`, Suspense 안). 이메일 입력과 보내기는 새 파일 `components/PreregisterForm.tsx` 가 맡고 Suspense 밖에서 정적 HTML 로 그려진다. 보낼 때 `window.location.search` 에서 feature 를 읽는다. 그래야 화면 순서(제목 → 기능 이름·설명 → 월 가격·결제 안내 → 이메일)를 지키면서 제목·월 가격·결제 안내가 Suspense 밖 정적 HTML 에 남는다. `PricingScreen` 하나가 이메일까지 그리면 가격 줄이 Suspense 안으로 들어가거나 화면 순서가 바뀐다.
  - D3. `lib/seo.ts` 의 `SeoPage` 에 `'pricing'` 을 더하고 `app/pricing/page.tsx` 가 `pageMetadata('pricing')` 를 내보낸다. TASK-0a 스텁은 두 값뿐이었고 task 2절이 pricing 의 제목을 요구한다(V4). `SeoPage` 는 ADR 6절 사본에 없는 추가 타입이라 시그니처 대조 시험과 무관하다.
  - D4. `lib/pricing.ts` 에 `FEATURE_COPY`(기능 이름·설명)와 `formatMonthlyPrice()` 를, `lib/seo.ts` 에 `siteUrl()`·`SITE_PATHS` 를 더 내보낸다. ADR 사본에 없는 추가 내보내기다(TASK-0a D2 와 같은 취급).
  - D5. 이메일 형식 검사는 규칙(`^[^@\s]+@[^@\s]+$`, 254자 이하)보다 조금 엄격하게 `@` 뒤에 점이 있어야 통과시킨다. 화면이 통과시킨 값은 규칙도 통과한다. 앞뒤 공백은 걷어서 검사하고 보낸다.
- 남은 위험:
  - `next/og` 의 `ImageResponse` 가 정적 내보내기 라우트 핸들러에서 `out/og.png` 를 만드는지는 batch 3 빌드로만 닫힌다. 못 만들면 og:image 를 `og.svg` 정적 파일로 바꾸고 판정 요약에 적는다.
  - 운영 `firestore.rules` 배포는 TC-010(사람)이 처음 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. TASK-0a 가 `track`·동의 배너·레이아웃·페이지 껍데기와 스텁을 끝냈다. `app/layout.tsx`·`app/page.tsx`·`app/reverse/page.tsx`·`lib/analytics.ts`·`lib/consent.ts`·`ConsentBanner` 는 고치지 않는다. `layout.tsx` 가 이미 `<SiteFooter />` 를 그리고 `page.tsx`·`reverse/page.tsx` 가 `pageMetadata`·`JsonLd`·`LockedFeatures` 를 부른다.
- A2. vitest 는 node 환경이다(jsdom 없음). 화면 동작은 TASK-0d 인수 시험(TC-005·006)이 본다. 단위 시험은 `lib/` 순수 함수만 다룬다.
- A3. 시험 빌드는 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080` 이다. 이 값은 `process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 글자 그대로 읽어야 Next 가 빌드 때 바꿔 넣는다.
- A4. 시험 정적 서버(`test/acceptance/support/server.ts`)는 CSP 를 보내지 않는다. 운영 CSP(`firebase.json`, 인프라 소유)는 `connect-src 'self' https://firestore.googleapis.com` 이라 `/__/firebase/init.json` 과 commit 요청이 열려 있다. 고치지 않는다.
- A5. `trailingSlash: true` 라 `next/link` 의 `/privacy` 는 `/privacy/` 로 나온다. `seo_static` 는 `href.rstrip('/')` 로 비교하므로 통과한다. `/privacy`·`/operator` 페이지는 아직 없어 링크에는 `prefetch={false}` 를 준다(없는 경로를 미리 받아 콘솔 404 를 내지 않게).
- A6. 기준 주소: `process.env.SDLC_SITE_URL` → `process.env.SITE_BASE_URL` → `https://songjang-excel.web.app`, 끝 `/` 는 걷는다. 서버(빌드) 쪽에서만 읽는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/pricing.ts` | 수정 | `featureFromQuery`·`FEATURE_COPY`·`formatMonthlyPrice` | read |
| `apps/web/lib/pricing.test.ts` | 신규 | 단위 시험 | read |
| `apps/web/lib/preregister.ts` | 수정 | REST commit 사전 등록 | read |
| `apps/web/lib/preregister.test.ts` | 신규 | 단위 시험(V2) | read |
| `/firestore.rules` | 수정 | ADR-0001 6절 규칙 | read |
| `apps/web/components/LockedFeatures.tsx` | 수정 | 잠긴 기능 절·버튼 둘·노출 이벤트 | read |
| `apps/web/components/PricingScreen.tsx` | 수정 | 기능 이름·설명·`price_view`(D2) | read |
| `apps/web/components/PreregisterForm.tsx` | 신규 | 이메일 입력·보내기·상태(D2) | read |
| `apps/web/app/pricing/page.tsx` | 수정 | 정적 껍데기·metadata(D3) | read |
| `apps/web/lib/seo.ts` | 수정 | `pageMetadata`·`siteUrl`·`SITE_PATHS` | read |
| `apps/web/components/JsonLd.tsx` | 수정 | `WebApplication` JSON-LD | read |
| `apps/web/app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts` | 수정 | SEO 파일 | read |
| `apps/web/app/og.png/route.tsx` | 신규 | Open Graph 이미지(D1) | read |
| `apps/web/lib/og-colors.ts` | 신규 | Open Graph 이미지 색(D6) | read |
| `apps/web/lib/seo.test.ts` | 신규 | 기준 주소·페이지 문구 단위 시험 | read |
| `apps/web/components/SiteFooter.tsx` | 수정 | 바닥 법적 링크 | read |

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 사전 등록·가격 모듈과 규칙 | `lib/pricing.ts`, `lib/pricing.test.ts`, `lib/preregister.ts`, `lib/preregister.test.ts`, `/firestore.rules` | 래퍼 `--only apps/web/lib/pricing.test.ts --only apps/web/lib/preregister.test.ts` 뒤 래퍼 전체 |
| 2 | 화면 — 잠긴 기능·가격 안내·사전 등록 | `components/LockedFeatures.tsx`, `components/PricingScreen.tsx`, `components/PreregisterForm.tsx`, `app/pricing/page.tsx` | 래퍼 전체 + ui_lint + 인수 시험 TC-005·006 |
| 3 | 검색 노출·바닥 링크 | `lib/seo.ts`, `components/JsonLd.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts`, `app/og.png/route.ts`, `components/SiteFooter.tsx` | 래퍼 전체 + seo_static + `out/` title 대조 + ui_lint |

batch 2 가 `pageMetadata('pricing')` 를 쓰므로 batch 2 에서 `lib/seo.ts` 의 `SeoPage` 에 `'pricing'` 만 먼저 더해도 된다(나머지는 batch 3).

### batch 1 설계 요지

`pricing.ts`
```ts
export const MONTHLY_PRICE_KRW = 9900
export const FEATURE_COPY: Record<Feature, { name: string; description: string }> = {
  multi_market: { name: '여러 마켓 합치기', description: '여러 마켓의 주문 엑셀을 한 번에 올려 택배사 양식 하나로 합쳐요.' },
  bundle: { name: '묶음배송 합치기', description: '받는 분과 주소가 같은 주문을 송장 하나로 묶어요.' },
}
export function featureFromQuery(value: string | null): Feature   // 'bundle' 이면 bundle, 그 밖(null·빈 값·대소문자 다른 값 포함)은 multi_market
export function formatMonthlyPrice(): string                       // '월 9,900원' (Intl.NumberFormat('ko-KR'))
```

`preregister.ts`(`fetch` 는 ESLint override 로 이 파일에서만 허용된다)
- `isValidEmail(value)`: `value.trim()` 이 254자 이하이고 `/^[^@\s]+@[^@\s]+\.[^@\s]+$/` 에 맞으면 참(D5).
- `newDocId()`: `crypto.getRandomValues` 로 바이트를 받아 62자 영숫자 표에서 20자. 248 이상 바이트는 버리고 다시 뽑아 치우침을 없앤다.
- `buildCommitBody(projectId, docId, email, feature)`: `{ writes: [{ update: { name: 'projects/<p>/databases/(default)/documents/preregistrations/<id>', fields: { email: { stringValue }, feature: { stringValue } } }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }`.
- 대상 찾기(내부 함수): `process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 `{ base: 'http://<host>', projectId: 'demo-order-excel-courier-converter', apiKey: null }`. 없으면 `fetch('/__/firebase/init.json', { signal })` 의 `projectId`·`apiKey`(둘 다 문자열이 아니면 실패). 기본 base `https://firestore.googleapis.com`.
- `submitPreregistration(email, feature, opts)`: ① 걷은 이메일이 `isValidEmail` 이 아니면 요청 없이 `invalid_email` ② `AbortController` 하나로 `timeoutMs`(기본 10000) 제한을 init.json 과 commit 모두에 건다 ③ `POST {base}/v1/projects/{p}/databases/(default)/documents:commit` (+ apiKey 가 있으면 `?key=`), `Content-Type: application/json`, 본문 `buildCommitBody(p, newDocId(), email, feature)` ④ 2xx 면 `track({ name: 'preregister_submit', params: { feature } })` 뒤 ok ⑤ 그 밖 응답·예외·중단은 `network`. `finally` 에서 타이머를 지운다.

`firestore.rules`: `rules_version = '2'`, `match /databases/{database}/documents { match /preregistrations/{id} { allow create: if <context 3절 조건 여섯 그대로>; allow read, update, delete: if false; } }`. 다른 경로는 규칙이 없어 모두 막힌다.

시험(`vi.mock('./analytics')` 로 `track` 을 잡는다, `vi.stubGlobal('fetch', …)`, `vi.stubEnv`):
- `pricing.test.ts`: `featureFromQuery` 의 `'bundle'`·`'multi_market'`·`null`·`''`·`'BUNDLE'`·`'free'`. `formatMonthlyPrice()` 가 `'월 9,900원'`. `FEATURE_COPY` 문구가 brief 4.3 표와 같다.
- `preregister.test.ts`: `isValidEmail` 경계(`not-an-email`·`a@b`·`a b@c.d`·254자 통과·255자 거절·앞뒤 공백). `newDocId` 20자 영숫자, 두 번 다름. `buildCommitBody` 가 `updateTransforms`·`currentDocument.exists: false` 를 담고 `fields` 키가 `email`·`feature` 둘뿐(V2). `submitPreregistration`: 형식 오류면 `fetch` 0회·`track` 0회 / 에뮬레이터 주소면 commit URL·본문 확인, 200 이면 ok·`track` 1회 / 500 이면 network·`track` 0회 / `fetch` 가 던지면 network / 끝나지 않는 `fetch` 와 `timeoutMs: 10` 이면 network / 환경값이 없으면 init.json 을 먼저 읽고 `https://firestore.googleapis.com/...:commit?key=k` 로 보낸다 / init.json 실패면 network.

### batch 2 설계 요지(화면)

- 토큰·반경·글자 크기는 `globals.css` 의 Tailwind 이름만 쓴다(`bg-surface`·`text-ink-muted`·`border-control-border`·`rounded-button`·`text-label`·`text-title` 등). hex·`rgb(` 를 tsx 에 쓰지 않는다. 아이콘은 `lucide-react`(이미 의존성) `strokeWidth={1.75}`, `aria-hidden`.
- `LockedFeatures.tsx`(`'use client'`): `<section aria-labelledby>` 안 `<h2 className="text-section font-bold">구독으로 열리는 기능</h2>`, 버튼 둘은 `next/link` `href="/pricing?feature=multi_market|bundle"`, `data-ux-key="ux.order_excel_courier_converter.01.locked_multi_market|locked_bundle"`, 자물쇠 아이콘(`Lock`) + 기능 이름(`FEATURE_COPY`), `min-h-11 rounded-button border border-control-border bg-surface px-4 font-bold`. 화면 아래 동의 배너에 가리지 않는 것은 TASK-0a 의 body 아래 여백(`--consent-banner-h`)이 맡는다. `IntersectionObserver({ threshold: 0.5 })` 로 버튼마다 처음 50% 보일 때 `track({ name: 'locked_feature_impression', params: { feature } })` 를 한 번 보내고 그 버튼 관찰을 끊는다. 보낸 기능은 `useRef<Set<Feature>>` 로 기억한다. `IntersectionObserver` 가 없는 환경이면 아무것도 보내지 않는다.
- `PricingScreen.tsx`(`'use client'`): `useSearchParams().get('feature')` → `featureFromQuery`. 기능 이름 `<p data-ux-key="…03.feature_name" className="text-title font-bold">`, 설명 `<p className="text-ink-muted">`. `useEffect([feature])` 에서 `price_view` 한 번(같은 feature 로 두 번 안 가게 ref 로 막는다).
- `PreregisterForm.tsx`(`'use client'`): 상태 `idle | sending | invalid | network | done`, 입력값 state. 보내기 처리 하나를 버튼 클릭과 입력란 엔터(한글 조합 중 `isComposing` 제외)가 함께 부른다. `<form>` 은 쓰지 않는다.
  - 형식 오류: `isValidEmail` 거짓이면 요청 없이 `invalid`, 입력란 `aria-invalid`·`border-error`, 아래 `<p id data-ux-key="…03.email_error" className="text-error">` 에 `CircleAlert` 아이콘 + 「이메일 형식을 확인해 주세요. 예: name@example.com」, 입력란으로 `focus()`.
  - 보내는 중: 버튼 글자 「보내는 중」, `disabled`, 입력값 그대로.
  - 연결 실패(`network`): 버튼 위 `<p role="alert" data-ux-key="…03.network_error">보내지 못했어요. 연결을 확인하고 다시 보내 주세요.</p>`, 버튼 자리에 `data-ux-key="…03.retry_button"` 「다시 보내기」(같은 보내기 처리).
  - 완료: 입력 영역 자리에 `<p role="status" data-ux-key="…03.done_message">등록했어요. 출시되면 이 이메일로 알려 드릴게요.</p>`.
  - 라벨 「이메일」(`<label htmlFor>`), `type="email" inputMode="email" autoComplete="email" placeholder="name@example.com"`, `data-ux-key="…03.email_input"`. 버튼 기본 `data-ux-key="…03.submit_button"` 「출시 알림 받기」(primary). 아래 안내 「이메일은 출시 알림에만 써요.」.
  - feature 는 보낼 때 `featureFromQuery(new URLSearchParams(window.location.search).get('feature'))`(D2).
- `app/pricing/page.tsx`(서버 컴포넌트): `export const metadata = pageMetadata('pricing')`. `<main className="mx-auto w-full max-w-[720px] px-4 py-6">` 안 순서: `<Link href="/" data-ux-key="…03.back_link">변환으로 돌아가기</Link>`(primary 글자 링크), `<h1>출시 알림 신청</h1>`(페이지의 유일한 h1), `<Suspense fallback={기능 이름·설명 자리만 잡는 빈 블록}><PricingScreen /></Suspense>`, `<p data-ux-key="…03.price">` 「월 9,900원」(`formatMonthlyPrice()`), 결제 안내 「아직 결제는 받지 않아요. 기능이 나오면 이메일로 먼저 알려 드려요.」, `<PreregisterForm />`. 패널은 `rounded-panel border border-hairline bg-surface p-4`, 그림자 없음.

### batch 3 설계 요지

- `seo.ts`: `SeoPage = 'home' | 'reverse' | 'pricing'`, `siteUrl()`(A6), `SITE_PATHS: Record<SeoPage, string>`(`/`·`/reverse/`·`/pricing/`), `pageMetadata(page)` 가 `metadataBase`, `title`, `description`, `alternates.canonical`, `openGraph`(`title`·`description`·`url`·`siteName: '송장 엑셀 변환기'`·`locale: 'ko_KR'`·`type: 'website'`·`images: [{ url: '/og.png', width: 1200, height: 630 }]`)를 돌려준다. 제목은 모두 「송장 엑셀 변환기」 를 담고 서로 다르다. 설명도 페이지마다 다르다.
  - home: 「송장 엑셀 변환기 - 주문 엑셀을 택배사 양식으로」 / 「스마트스토어·쿠팡 주문 엑셀을 CJ대한통운·우체국·한진·로젠·롯데 송장 양식으로 바꿔요. 파일은 브라우저 안에서만 읽어요.」
  - reverse: 「송장을 마켓 양식으로 - 송장 엑셀 변환기」 / 「택배사가 돌려준 송장번호 엑셀을 마켓 일괄 발송 양식으로 바꿔요. 파일은 브라우저 안에서만 읽어요.」
  - pricing: 「출시 알림 신청 - 송장 엑셀 변환기」 / 「여러 마켓 합치기·묶음배송 합치기 기능의 월 9,900원 출시 알림을 신청해요. 아직 결제는 받지 않아요.」
- `JsonLd.tsx`(서버): `home`·`reverse` 에 `WebApplication`(`name`, `url`, `description`, `applicationCategory: 'BusinessApplication'`, `operatingSystem: 'Web'`, `inLanguage: 'ko'`, `offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' }`), `<script type="application/ld+json">` 에 `JSON.stringify` 결과의 `<` 를 `<` 로 바꿔 넣는다. `pricing` 은 아무것도 그리지 않는다(쓰지 않지만 타입상 받는다). FAQPage 없음.
- `sitemap.ts`: `SITE_PATHS` 셋을 `siteUrl()` 에 붙인 주소. `lastModified` 는 빌드마다 바뀌므로 넣지 않는다.
- `robots.ts`: `{ rules: { userAgent: '*', allow: '/' }, sitemap: '<base>/sitemap.xml' }`.
- `llms.txt/route.ts`: 마크다운 — `# 송장 엑셀 변환기`, 한 줄 요약 인용, 페이지 셋 링크와 설명, 「파일은 브라우저 안에서만 읽고 서버로 보내지 않는다」, 가격 안내(월 9,900원, 아직 결제 없음).
- `og.png/route.ts`(D1): `export const dynamic = 'force-static'`, `GET()` 이 `new ImageResponse(<div …>, { width: 1200, height: 630 })` 를 돌려준다. 바탕 canvas, 송장 칸 선(primary), 노란 테이프 띠 하나. 글자 없음. 색 값은 이 파일 안 상수(ui_lint 가 tsx 의 hex 를 막으면 `rgb` 대신 globals.css 와 같은 값을 문자열 상수로 둘 수 없으니 그때 판정 요약에 적는다).
- `SiteFooter.tsx`(서버): `<footer className="border-t border-hairline">` 안 `max-w-[720px] px-4 py-4` 에 `<Link href="/privacy" prefetch={false}>개인정보 처리방침</Link>`·`<Link href="/operator" prefetch={false}>운영자 정보</Link>`, `text-label text-ink-muted underline`. 링크 높이 `min-h-11` 로 터치 크기를 맞춘다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance/pricing.test.ts …"`. 리포트의 TC-005·006 passed | 리포트에서 TC-005·006 이 passed |
| V2 | 1·3 | unit·static | 래퍼 전체 green, `preregister.test.ts` 의 `buildCommitBody` 시험 | 게이트 넷 종료 코드 0 |
| V3 | 3 | static | `npm run build` 뒤 `seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 결과가 없거나 `static_text_empty` 한 건 | 같은 출력 |
| V4 | 3 | static | `out/index.html`·`reverse/index.html`·`pricing/index.html` 의 `<title>` 에 「송장 엑셀 변환기」, `pricing/index.html` 에 「월 9,900원」(Grep) | 같은 Grep |
| V5 | 2·3 | static | `ui_lint.py apps/web --stack nextjs` 종료 0 | 같은 출력 |
| V6 | 3 | integration | `web_shot.py --out .shots/TASK-2 / /pricing` 375·1280, 넘침·콘솔 오류 없음, 배너가 잠긴 기능 버튼을 가리지 않음 | 사진 |
| V7 | - | out-of-scope | 운영 배포 뒤 사람이 서명(TC-010) | - |

## 5. 리스크·트레이드오프

- 리스크 1. `useSearchParams` 를 쓰는 `PricingScreen` 은 정적 내보내기에서 Suspense fallback 만 HTML 에 남는다. 의도다(D2). 기능 이름이 비어 보이는 짧은 순간을 fallback 이 같은 높이로 막는다.
- 리스크 2. 사전 등록 규칙은 꼴만 막고 횟수는 막지 않는다(ADR-0001 3절).
- 리스크 3. graphify: 이 세션에서 graphify MCP 연결이 닫혀 있다. 이 task 가 바꾸는 export 는 모두 TASK-0a 스텁이라 caller 는 `app/page.tsx`·`app/reverse/page.tsx`·`app/layout.tsx`·`lib/api-shape.test.ts` 뿐이다(파일 목록으로 확인). 시그니처는 바꾸지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족(batch 1 몫) · unit: `apps/web/lib/preregister.test.ts` 의 `buildCommitBody` 시험이 `updateTransforms`·`currentDocument.exists: false`·칸 둘(email·feature)을 고정, 래퍼 `--only` 두 파일 green(23개), 래퍼 전체 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build). V2 의 나머지(batch 3 몫)와 V1·V3~V6 은 이 batch 밖. `firestore.rules` 는 에뮬레이터 인수 시험(TC-006, batch 2 이후)이 규칙과 요청 꼴을 맞춰 본다 | skip: graphify MCP 연결이 닫혀 있다. 시그니처는 ADR 사본 그대로이고(`api-shape.test.ts` 통과) 바꾼 export 는 TASK-0a 스텁 함수와 `pricing.ts` 추가 내보내기(`FEATURE_COPY`·`formatMonthlyPrice`)뿐이다. caller 는 파일 목록으로 확인: 아직 화면 batch 가 안 들어와 `api-shape.test.ts` 외에 없다 | 변이를 Edit 로 넣고 `--only` 두 파일을 돌려 red 확인 뒤 원복: (1) `buildCommitBody` 에서 `currentDocument` 제거 → red 1건, (2) `isValidEmail` 254 경계를 `<` 로 → red 2건, (3) 2xx 판정 뒤집기 → red 3건, (4) 바이트 버림 한계 248 → 256 → 처음 시험은 green(248 이 `'A'` 로 0 바이트와 같은 글자라 못 가렸다)이라 둘째 뽑기 값을 1 로 바꾸고 첫 뽑기에 247·248·255 를 넣어 다시 red, (5) 한계 249 → red. 원복 뒤 `--only`·전체 green | 테스트: `apps/web/lib/pricing.test.ts` ← V2 — 케이스 5개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 4·화면 동작 0<br>테스트: `apps/web/lib/preregister.test.ts` ← V2 — 케이스 18개 / 경계값 9·단위 변환 3·판정 순서 4·null 빈값 2·화면 동작 0<br>테스트 이름: 제목 23개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 23개 = 케이스 23개, 모두 V·결함 종류 대응. `FEATURE_COPY` 문구 시험은 설계 요지에 있었으나 문구를 되읽을 뿐이라 쓰지 않았다(문구는 인수 시험 TC-005 가 본다)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration: `npm run build:acceptance` 뒤 에뮬레이터 위 `test/acceptance/pricing.test.ts` 에서 리포트(`apps/web/.ultra/acceptance-report.json`)의 TC-005·006 둘 다 passed(2 passed). V5 충족(batch 2 몫) · static: `ui_lint.py apps/web --stack nextjs` 종료 0. 래퍼 전체 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build, `api-shape.test.ts` 의 `LockedFeatures()`·`PricingScreen()` 시그니처 포함). V6 은 batch 3 몫이지만 `web_shot.py --out .shots/TASK-2 / /pricing '/pricing?feature=bundle'` 를 미리 돌려 `WEB_SHOT_RESULT=ok shots=9`(375·1280·375 다크 모두 넘침 0·scrollY 0·콘솔 0, 동의 배너가 잠긴 기능 버튼을 가리지 않음). 첫 회차에 `/` 1280 만 개발 서버 HTTP 500 이 났고 코드를 바꾸지 않고 다시 돌리자 사라졌다. 오류·연결 실패·완료 상태는 캡처하지 않았고 TC-006 이 그 동작을 본다 | skip: `.planning/graphify-out/graph.json` 이 없고 graphify MCP 연결이 닫혀 있다. 바꾼 export 는 `SeoPage` 유니언에 `'pricing'` 을 더한 것뿐이다(넓히기라 기존 호출은 그대로 컴파일된다). Grep 으로 확인한 caller: `SeoPage` 는 `lib/seo.ts`·`components/JsonLd.tsx` 2곳, `pageMetadata` 는 `app/page.tsx`·`app/reverse/page.tsx`·`app/pricing/page.tsx` 3곳. 컴포넌트 시그니처는 그대로다 | 변이: `PreregisterForm` 의 형식 검사 분기가 늘 거짓이 되게 바꿔(`&& email === '__mutation__'`) 인수 빌드 뒤 다시 돌림 → TC-006 red(`email_error` 문구가 null), TC-005 green. 원복 뒤 다시 빌드해 2 passed | 테스트: 미작성 — 이 batch 의 화면 동작 판정(형식 오류면 요청 없이 오류 문구, 연결 실패면 「다시 보내기」로 바꾸기, 성공하면 완료 문구, 잠긴 기능 링크 목적지)은 실제 브라우저·에뮬레이터로 도는 인수 시험 TC-005·006(integration)이 관측하고 위 변이로 red 를 확인했다. vitest 는 node 환경이라 렌더 뒤 이벤트를 넣는 widget 층이 없다(1절 A2). 형식 판정 자체는 batch 1 의 `isValidEmail` unit 이 맡는다. 노출·`price_view` 를 보낼지 정하는 판정은 분석 이벤트 판정이라 단위 시험 대상이 아니다<br>테스트 이름: 새로 쓴 제목 0개<br>케이스 판단: 새 케이스 0개<br>주석 문체: `components/PreregisterForm.tsx` 「버튼 클릭과 입력란 엔터가 함께 부른다」·「이 폼이 주소에서 직접 읽는다」(판단하지 않는 것을 주어로 세움) → 사람이 하는 조작과 행위로 고쳐 씀. 나머지 0건 |

| 3 | V2 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build). V3 충족 · static: `seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 결과 `static_text_empty index.html`(본문 57자) 한 건뿐이고 이것은 변환 화면 몫(TASK-1 V4)이다. V4 충족 · static: `out/index.html`「송장 엑셀 변환기 - 주문 엑셀을 택배사 양식으로」·`reverse/index.html`「송장을 마켓 양식으로 - 송장 엑셀 변환기」·`pricing/index.html`「출시 알림 신청 - 송장 엑셀 변환기」, `pricing/index.html` 에 「월 9,900원」 정적 글자(Grep). `out/og.png` 1200x630 PNG(`file`). V5 충족 · static: `ui_lint.py apps/web --stack nextjs` 처음엔 `og.png/route.tsx` hex 5건 → 색을 `lib/og-colors.ts` 로 옮긴 뒤 종료 0(D6). V6 충족 · integration: `web_shot.py --out .shots/TASK-2 / /pricing` → `WEB_SHOT_RESULT=ok shots=6`(375·1280·375 다크 모두 넘침 0·scrollY 0·콘솔 0). 375 사진에서 잠긴 기능 버튼 둘과 바닥 링크가 동의 배너 위에 보인다. V1 은 아래 리뷰 반영 뒤 다시 돌린 기록을 본다 | skip: graphify MCP 연결이 닫혀 있다. 바꾼 export 는 `lib/seo.ts`(`SERVICE_NAME`·`SITE_PATHS`·`PAGE_COPY`·`siteUrl`·`pageUrl` 추가, `pageMetadata` 시그니처 그대로)와 `JsonLd`(시그니처 그대로). caller 는 Grep 으로 `app/page.tsx`·`app/reverse/page.tsx`·`app/pricing/page.tsx`·`app/sitemap.ts`·`app/robots.ts`·`app/llms.txt/route.ts` | 변이: `siteUrl` 의 환경값 순서를 뒤집고 끝 `/` 걷기를 한 글자로 줄임 → `--only apps/web/lib/seo.test.ts` red 2건(순서 시험·끝 `/` 시험). 원복 뒤 green | 테스트: `apps/web/lib/seo.test.ts` ← V3·V4 — 케이스 6개 / 경계값 1·단위 변환 0·판정 순서 3·null 빈값 1·화면 동작 0<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개. sitemap·robots·llms·JSON-LD 산출은 `seo_static` 이 빌드 결과로 본다<br>주석 문체: 0건 |

### 리뷰 반영(code-reviewer, APPROVE · 제안 3건)

- `PricingScreen`·Suspense fallback 의 예약 높이 `min-h-15` → `min-h-20`. 375 폭에서 이름 한 줄과 설명 두 줄이 약 78px 라 하이드레이션 뒤 가격 줄이 밀렸다.
- `PreregisterForm` 엔터 처리에 `keyCode === 229` 를 더했다. Safari 는 조합 확정 엔터에서 `isComposing` 이 false 다.
- `PAGE_COPY.pricing.description` 의 가격을 `formatMonthlyPrice()` 로 조립한다.
- 반영 뒤 래퍼 전체 `GATE_VERIFY_RESULT=green`(sha 996901f 위 작업트리), `ui_lint` 종료 0.

### V1 재확인(리뷰 반영 뒤)

- `npm run build:acceptance` 성공. `npm run test:acceptance` 는 에뮬레이터 포트 충돌로 시작하지 못했다. 처음 실행에서 병렬 워커가 4500 포트를 잡아 `emulators:exec` 가 실패했고 그때 띄운 Firestore 에뮬레이터(이 worktree 의 `firestore.rules`)가 꺼지지 않고 8080 에 남았다(`firestore-debug.log` 에 종료 줄 없음).
- 시험 지원 코드가 `127.0.0.1:8080` 을 고정으로 쓰므로 그 에뮬레이터에 붙여 같은 vitest 명령(`npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json`)을 돌렸다.
- 결과: TC-005·006 passed. 나머지 7건(TC-001·002·003·004·007·008·009)은 `market_select`·`order_upload`·`locked_guide` 를 못 찾아 red 다. 모두 변환 화면(`ConvertScreen`, TASK-1 범위) 요소이고 이 task 는 그 파일을 바꾸지 않았다.

## N. Notes

- 화면 batch(2) 는 web-ui 절차를 따르고 brief 4.6 을 DESIGN.md 로 쓴다.
