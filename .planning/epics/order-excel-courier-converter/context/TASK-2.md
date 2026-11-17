# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 화면 문구·상태·UX Key 는 `brief.md` 4.1(잠긴 기능 절)·4.3·4.5, 디자인 토큰은 brief 4.6 이다. 시험 공통 전략과 ADR-0001 6절 전체는 `context/TASK-0a.md` 1·4절에 있다.

## 1. 이 task 가 green 으로 만드는 TC 원문

원본: Product `epics/order-excel-courier-converter/test-plan.md` (git_blob `b4b2b1a31c4554eda08a7851537549bfc12bbaf9`)

### TC-order-excel-courier-converter-005 잠긴 기능 버튼이 가격 안내로 이어진다
verifies: AC-order-excel-courier-converter-005; observes: EVT-order-excel-courier-converter-04, EVT-order-excel-courier-converter-05; oracle: integration

- 전제: 비운 브라우저 컨텍스트, 창 크기 390×844. GA4 수집 기록 준비.
- 동작: `/` 를 열고 동의를 수락한 뒤 `01.locked_multi_market`·`01.locked_bundle` 이 화면에 들어오도록 아래로 스크롤한다. `01.locked_multi_market` 을 누른다. `/` 로 돌아가 `01.locked_bundle` 을 누른다.
- 관측 결과: 스크롤 뒤 수집 기록에 `locked_feature_impression` 이 `ep.feature=multi_market`·`ep.feature=bundle` 로 각각 한 건 있다. 첫 클릭 뒤 주소가 `/pricing?feature=multi_market` 이고 `03.feature_name` 이 「여러 마켓 합치기」, `03.price` 가 「월 9,900원」 이며 `03.email_input` 이 보인다. 둘째 클릭 뒤 주소가 `/pricing?feature=bundle` 이고 `03.feature_name` 이 「묶음배송 합치기」, `03.price` 가 「월 9,900원」 이며 `03.email_input` 이 보인다. 수집 기록에 `price_view` 가 `ep.feature=multi_market`·`ep.feature=bundle` 로 각각 한 건 있다.

### TC-order-excel-courier-converter-006 사전 등록이 저장되고 형식 오류와 연결 실패를 알린다
verifies: AC-order-excel-courier-converter-006; observes: EVT-order-excel-courier-converter-06; oracle: integration

- 전제: Firestore 에뮬레이터가 비어 있다. 비운 브라우저 컨텍스트. GA4 수집 기록 준비. `page.on('request')` 로 `documents:commit` 요청 수를 센다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/pricing?feature=bundle` 을 열고 동의를 수락한다. `03.email_input` 에 `not-an-email` 을 넣고 `03.submit_button` 을 누른다. `03.email_error` 가 보이고 문구가 「이메일 형식을 확인해 주세요. 예: name@example.com」 이며 입력란 값이 `not-an-email` 그대로다. commit 요청이 0건이고 `preregister_submit` 수집 기록이 0건이다.
  2. `page.route` 로 `**/documents:commit*` 요청을 연결 실패(`route.abort('internetdisconnected')`)로 만든다. 입력란을 `tc006@example.com` 으로 바꾸고 보낸다. `03.network_error` 가 보이고 문구가 「보내지 못했어요. 연결을 확인하고 다시 보내 주세요.」 이며 `03.retry_button` 이 보이고 입력란 값이 `tc006@example.com` 그대로다. 에뮬레이터 문서 수가 0 이고 `preregister_submit` 수집 기록이 0건이다.
  3. 가로채기를 풀고 `03.retry_button` 을 누른다. `03.done_message` 가 보이고 문구가 「등록했어요. 출시되면 이 이메일로 알려 드릴게요.」 다.
  4. 에뮬레이터 REST(`GET http://127.0.0.1:8080/v1/projects/demo-order-excel-courier-converter/databases/(default)/documents/preregistrations`, 헤더 `Authorization: Bearer owner`)로 읽은 문서가 한 건이고 `email` 이 `tc006@example.com`, `feature` 가 `bundle` 이며 `createdAt` 이 타임스탬프다. 수집 기록에 `preregister_submit`(`ep.feature=bundle`)이 한 건 있고 이메일 값은 어떤 수집 요청에도 없다.

### TC-order-excel-courier-converter-010 운영 배포본에서 사전 등록 한 건이 저장되고 전환 이벤트가 잡힌다
verifies: AC-order-excel-courier-converter-006; observes: EVT-order-excel-courier-converter-06; oracle: device_manual; web-path: /pricing; phase: post_deploy

- 전제: S6 가 운영(Firebase Hosting `songjang-excel`, 프로젝트 `songjang-excel-sean5940`)에 배포했다. 운영 `firestore.rules` 가 함께 올라갔는지는 이 TC 가 처음 본다(ADR-0001 3절 Risks 넷째 줄).
- 동작: 운영 `/pricing?feature=multi_market` 을 열어 동의를 수락하고 시험용 이메일 하나로 「출시 알림 받기」 를 누른다.
- 관측 결과: 완료 문구가 보인다. Firebase 콘솔 Firestore `preregistrations` 에 그 이메일·`multi_market`·서버 시각 `createdAt` 문서가 한 건 생겼다. GA4 실시간 보고서에 `preregister_submit`(feature multi_market)이 보이고 주요 이벤트(전환)로 표시돼 있다. 확인 뒤 시험 문서는 콘솔에서 지우고 서명에 그 사실을 적는다.

## 2. ADR-0001 2절 해당 부분

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- **사전 등록**(AC-006): Firestore 웹 SDK 대신 REST `documents:commit` 을 `fetch` 로 부른다. SDK 는 연결이 끊기면 쓰기를 큐에 쥐고 나중에 보내 「다시 보내기」 와 겹쳐 두 건이 될 수 있어서다. `createDocument` 는 쓰지 않는다. 요청 본문이 Document 하나뿐이라 서버 시각 transform 을 실을 수 없고, 클라이언트가 보낸 시각은 규칙의 `request.time` 과 같을 수 없어 모든 생성이 거부되기 때문이다. commit 요청은 쓰기 하나를 담는다: `update`(이름 `projects/<p>/databases/(default)/documents/preregistrations/<클라이언트가 만든 20자 영숫자 id>`, 칸은 `email`·`feature` 둘), `updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }]`, `currentDocument: { exists: false }`. `exists: false` 라 이 쓰기는 규칙의 create 로 평가되고 transform 을 적용한 `request.resource.data.createdAt` 이 `request.time` 과 같다(웹 SDK 의 `serverTimestamp()` 도 같은 commit·transform 꼴로 보낸다). id 는 보낼 때마다 새로 만든다. 요청은 10초 제한이고 연결 실패·시간 초과·5xx 는 `network`, 형식 오류는 요청 전에 `invalid_email` 이다. 문서는 `preregistrations` 컬렉션에 `email`(문자열, 254자 이하)·`feature`(`multi_market`·`bundle`)·`createdAt`(서버 시각) 세 칸만 둔다. `firestore.rules` 는 이 세 칸만 가진 생성만 허용하고 읽기·고치기·지우기는 모두 막는다. 인수 시험(AC-006)이 에뮬레이터에 같은 commit 요청을 보내 생성이 허용되고 한 건이 남는지 보므로 규칙과 요청 꼴이 어긋나면 CIC-0005 에서 드러난다. 프로젝트 ID 와 API 키는 Firebase Hosting 이 내주는 `/__/firebase/init.json` 에서 읽고, 시험 빌드는 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST` 가 있으면 프로젝트 `demo-order-excel-courier-converter` 와 에뮬레이터 주소를 쓴다(등록부 3절 「Firestore 에뮬레이터」).
- **검색 노출**(spec 5절): 정적 내보내기라 `/`·`/reverse`·`/pricing` 의 제목·안내 문구가 HTML 본문에 들어간다. 페이지 껍데기는 서버 컴포넌트로 두고 파일 올리기·매핑만 클라이언트 컴포넌트로 둔다. 메타·Open Graph 는 각 `page.tsx` 의 `metadata`, schema.org 는 `/`·`/reverse` 에 `WebApplication` JSON-LD, `sitemap.xml`·`robots.txt` 는 `app/sitemap.ts`·`app/robots.ts`, `llms.txt` 는 `app/llms.txt/route.ts`(모두 `dynamic = 'force-static'`)가 빌드 때 만든다. 운영 주소는 S6 가 넘기는 `SDLC_SITE_URL` 을 읽고 없으면 `SITE_BASE_URL` 을 읽는다. 승인된 화면에 FAQ 가 없어 FAQPage JSON-LD 는 두지 않는다(N절 상류 확인 요청).
- **GA4 자동 수집 차단**(발췌): 사전 등록은 `<form>` 제출 대신 버튼 클릭(엔터 키는 같은 처리로 잇는다)으로 보낸다.

계획 메모(S4a 결정): `page.tsx` 의 `metadata` 는 TASK-0a 가 `lib/seo.ts` 의 `pageMetadata(...)` 를 내보내도록 껍데기를 만들었다. 이 task 는 `page.tsx` 를 고치지 않고 `lib/seo.ts`·`components/JsonLd.tsx` 를 채운다. 두 환경값이 모두 없으면 기준 주소는 `https://songjang-excel.web.app`(release.json `site`)이다.

## 3. ADR-0001 6절 이 task 가 채우는 시그니처

원본: 같은 파일 (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`). 6절 전체는 `context/TASK-0a.md` 4절이다.

```text
apps/web/lib/preregister.ts
  export function isValidEmail(value: string): boolean
  export type PreregisterResult = { ok: true } | { ok: false; reason: 'invalid_email' | 'network' }
  export async function submitPreregistration(email: string, feature: Feature,
    opts?: { timeoutMs?: number /* 기본 10000 */ }): Promise<PreregisterResult>
    // POST {base}/v1/projects/{projectId}/databases/(default)/documents:commit?key={apiKey}
    //   body: { writes: [{ update: { name, fields: { email, feature } },
    //                      updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
    //                      currentDocument: { exists: false } }] }
    // base 는 운영이면 https://firestore.googleapis.com, NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST 가 있으면 http://<그 주소>
    // 2xx 면 ok, 그 밖·시간 초과·연결 실패는 network. 성공하면 track({ name: 'preregister_submit', params: { feature } }) 를 부른다
  export function buildCommitBody(projectId: string, docId: string, email: string, feature: Feature): unknown
  export function newDocId(): string                   // 20자 영숫자

apps/web/lib/pricing.ts
  export const MONTHLY_PRICE_KRW = 9900                // UXDR-0002
  export function featureFromQuery(value: string | null): Feature  // 모르는 값과 null 은 'multi_market'

apps/web/components/LockedFeatures.tsx
  export function LockedFeatures(): JSX.Element        // 01 맨 아래 잠긴 기능 버튼 둘, 화면에 50% 이상 보이면 버튼마다 locked_feature_impression 한 번

apps/web/components/PricingScreen.tsx
  export function PricingScreen(): JSX.Element         // UX-03, ?feature 를 읽고 그릴 때 price_view 한 번

apps/web/app/pricing/page.tsx      // '/pricing', <PricingScreen /> 를 Suspense 로 감싼다. 제목·월 가격·결제 안내는 두 기능이 같아
                                   // Suspense 밖 정적 HTML 에 두고 ?feature 에 따라 바뀌는 기능 이름·설명만 클라이언트가 채운다
apps/web/app/sitemap.ts            // export const dynamic = 'force-static'; export default function sitemap(): MetadataRoute.Sitemap
apps/web/app/robots.ts             // export const dynamic = 'force-static'; export default function robots(): MetadataRoute.Robots
apps/web/app/llms.txt/route.ts     // export const dynamic = 'force-static'; export function GET(): Response

firestore.rules
  match /databases/{db}/documents/preregistrations/{id}
    allow create: if request.resource.data.keys().hasOnly(['email', 'feature', 'createdAt'])
                     && request.resource.data.keys().hasAll(['email', 'feature', 'createdAt'])
                     && request.resource.data.email is string && request.resource.data.email.size() <= 254
                     && request.resource.data.email.matches('^[^@\\s]+@[^@\\s]+$')
                     && request.resource.data.feature in ['multi_market', 'bundle']
                     && request.resource.data.createdAt == request.time
      // createdAt 은 commit 의 updateTransforms(setToServerValue: REQUEST_TIME)로만 채워진다.
      // 클라이언트 timestampValue 로는 이 조건을 맞출 수 없어 createDocument 경로는 막힌다(의도)
    allow read, update, delete: if false
```

## 4. 지표 이벤트 명세 EVT-04·05·06 세는 시점

원본: Product `epics/order-excel-courier-converter/analytics-spec.md` (git_blob `64afb515f6f6b964728a37a1581954ea2a967815`)

- EVT-04 `locked_feature_impression`: 매개변수 `feature`. 세는 시점: `/` 맨 아래 「여러 마켓 합치기」·「묶음배송 합치기」 버튼이 각각 화면에 50% 이상 처음 보일 때 버튼마다 페이지 보기당 한 번(IntersectionObserver).
- EVT-05 `price_view`: 매개변수 `feature`(`?feature=` 값. 없거나 모르는 값이면 multi_market, UX-03 1절). 세는 시점: `/pricing` 이 그려질 때 페이지 보기마다 한 번.
- EVT-06 `preregister_submit`(conversion true, collects preregister_email): 매개변수 `feature`. 세는 시점: 사전 등록 이메일 저장(Firestore 생성)이 성공 응답을 받은 직후 한 번(spec 4절). 형식 오류·연결 실패면 보내지 않는다. 이메일 값은 Firestore 에만 저장하고 이벤트에는 싣지 않는다.

## 5. release.json 에서 이 task 가 맞출 값

원본: Product `epics/order-excel-courier-converter/release.json` (git_blob `c32d6705a633307bc83480fc167769ebc2c76c50`)

- `service_name`: 「송장 엑셀 변환기」(S6 `seo_static` 이 index title 에 이 이름이 있는지 본다)
- `site`: `songjang-excel`, `build.output_dir`: `apps/web/out`
- 스모크: `/` 「송장 엑셀 변환기」, `/reverse` 「송장을 마켓 양식으로」, `/pricing` 「월 9,900원」
