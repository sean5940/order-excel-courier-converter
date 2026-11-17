# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. 화면 문구·상태·UX Key 는 `brief.md` 4절, 디자인 토큰은 brief 4.6 이다.

## 1. 테스트 계획 1절 범위와 전략

원본: Product `epics/order-excel-courier-converter/test-plan.md` (git_blob `b4b2b1a31c4554eda08a7851537549bfc12bbaf9`)

- 모든 AC 를 인수 시험(integration)으로 본다. 시험은 CIC-0005 가 만든 정적 빌드 `apps/web/out/` 을 정적 서버로 띄우고 vitest 안에서 `playwright` chromium 으로 연다(ADR-0001 7절). 사전 등록은 Firestore 에뮬레이터(`demo-order-excel-courier-converter`)에 쓴다.
- 화면 요소는 `[data-ux-key="<Key>"]` 로만 찾는다. Key 는 `ux/keys.md` 의 값에서 `uxkey:` 를 뗀 것이다. 보이는 문구는 화면 명세 「보이는 문구」 표의 문구와 견준다. 열 맞추기 행은 Key 가 없으므로 `mapping_panel` 안에서 대상 열 이름 글자로 찾는다(keys.md N절).
- 내려받기는 `page.waitForEvent('download')` 로 받아 파일을 SheetJS(ADR-0001 의 CDN 판과 같은 판)로 node 에서 다시 읽어 셀 값과 셀 타입을 본다. 「내려받아지지 않는다」 는 해당 동작 뒤 5초 동안 download 이벤트가 0건인 것으로 본다.
- 시험 입력 파일은 시험 코드가 SheetJS 로 그 자리에서 만든다. 암호 걸린 파일만 SheetJS 로 만들 수 없어 고정 파일로 커밋한다(4절). 셀 값은 시험마다 다른 표지 문자열(예: 주문번호 `ORD-TC004-0001`, 수취인 `수취인TC004가`, 주소 `TC004로 1길`)을 써서 네트워크 기록에서 찾을 수 있게 한다.
- **GA4 수집 기록**(지표 이벤트를 보는 TC 의 공통 준비): 빌드는 `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 이다. 시험은 페이지를 열고 쿠키 동의 배너의 `[data-sdlc-consent=accept]` 를 누른다. `page.route` 로 `https://*.google-analytics.com/g/collect*`·`https://*.analytics.google.com/g/collect*` 요청을 가로채 URL 질의와 본문(줄마다 이벤트 하나)을 기록하고 204 로 답한다. 이벤트 이름은 `en`, 매개변수는 `ep.<키>`(문자열)·`epn.<키>`(숫자)로 읽는다. 기대 이벤트는 그 이름의 수집 요청이 15초 안에 기록되는 것으로 본다. gtag.js 자체(`https://www.googletagmanager.com/gtag/js*`)는 그대로 받는다.
- 단위 시험(CIC-0003, `apps/web/**/*.test.ts(x)`)은 구현 task 가 자유롭게 둔다. TC 로 세지 않는다.
- spec 에 NFR 이 없어 3절은 비어 있다.
- 각 TC 의 단언은 자기 화면과 자기 AC 의 관측값만 본다. 다른 task 가 채울 상수·함수 값을 공통 머리 단언으로 견주지 않는다.

## 2. 테스트 계획 2절 TC 원문(TASK-0d 가 쓰는 아홉. 이 task 의 스텁이 컴파일 대상이다)

이 task 는 인수 시험을 쓰지 않는다(QA 소유 경로라 TASK-0d 로 옮겼다). 아래 원문은 스텁과 공용 동의·지표가 무엇을 받쳐야 하는지 보이려고 둔다. 스텁 컴포넌트는 `data-ux-key` 를 달지 않아 이 시험들이 단언에서 실패해야 한다.

원본: Product `epics/order-excel-courier-converter/test-plan.md` (git_blob `b4b2b1a31c4554eda08a7851537549bfc12bbaf9`)

### TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다
verifies: AC-order-excel-courier-converter-001; observes: EVT-order-excel-courier-converter-01, EVT-order-excel-courier-converter-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트(localStorage 없음). GA4 수집 기록 준비. 주문 엑셀은 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 에 20행이고 연락처가 모두 `010` 으로 시작하는 문자열 셀이다. 택배사 견본은 머리글 행만 있는 `받는분성명·받는분전화번호·받는분주소·고객주문번호·품목명` 이다. 페이지 시작 전에 `addInitScript` 로 `[data-ux-key="ux.order_excel_courier_converter.01.progress"]` 가 DOM 에 나타난 적이 있는지 기록하는 MutationObserver 를 단다.
- 동작: `/` 를 열고 동의를 수락한다. `01.market_select` 에서 스마트스토어, `01.courier_select` 에서 CJ대한통운을 고른다. `01.order_upload`·`01.template_upload` 로 두 파일을 올린다. `01.mapping_panel` 에서 받는분성명←수취인명, 받는분전화번호←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호 를 고르고 `01.convert_button` 을 누른다.
- 관측 결과: 진행 표시 기록이 참이다. 내려받은 파일의 첫 행이 견본 머리글 다섯과 같은 순서이고 데이터 행이 20개이며, 행 i 의 받는분전화번호 셀이 원본 행 i 의 연락처와 글자 그대로 같고 `0` 으로 시작하며 셀 타입이 문자열(`t: 's'`)이다. 고객주문번호·받는분성명·받는분주소도 같은 행 원본 값과 같다. 수집 기록에 `upload_view`(`ep.direction=to_courier`)와 `convert_complete`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`, `ep.mapping_source=new`)가 각각 한 건 있다. 같은 페이지에 `01.privacy_note` 문구 「파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요.」 와 서비스 이름 「송장 엑셀 변환기」 가 보인다(release.json `/` 스모크 문구).

### TC-order-excel-courier-converter-002 송장 회신 파일이 마켓 일괄 발송 양식으로 바뀐다
verifies: AC-order-excel-courier-converter-002; observes: EVT-order-excel-courier-converter-01, EVT-order-excel-courier-converter-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 회신 파일은 머리글 `고객주문번호·받는분성명·운송장번호` 에 20행이고 운송장번호가 모두 채워져 있다(행마다 다른 값). 마켓 견본은 머리글 행만 있는 `주문번호·택배사·송장번호` 다.
- 동작: `/reverse` 를 열고 동의를 수락한다. `02.market_select` 에서 쿠팡, `02.courier_select` 에서 한진을 고르고 `02.reply_upload`·`02.template_upload` 로 두 파일을 올린다. `02.mapping_panel` 에서 주문번호←고객주문번호, 송장번호←운송장번호 를 고르고 `02.convert_button` 을 누른다.
- 관측 결과: 내려받은 파일의 첫 행이 `주문번호·택배사·송장번호` 이고 데이터 행이 20개이며 행 i 의 (주문번호, 송장번호) 쌍이 회신 파일 행 i 의 (고객주문번호, 운송장번호) 와 글자 그대로 같다. 수집 기록에 `upload_view`(`ep.direction=to_market`)와 `convert_complete`(`ep.direction=to_market`, `ep.market=coupang`, `ep.courier=hanjin`, `epn.row_count=20`)가 있다. 페이지에 단계 탭 문구 「송장을 마켓 양식으로」 가 보인다(release.json `/reverse` 스모크 문구).

### TC-order-excel-courier-converter-003 저장된 매핑이 탭을 닫았다 다시 연 뒤 자동 적용된다
verifies: AC-order-excel-courier-converter-003; observes: EVT-order-excel-courier-converter-02; oracle: integration

- 전제: TC-001 과 같은 파일과 매핑으로 한 브라우저 컨텍스트에서 변환을 한 번 마쳤다. GA4 수집 기록 준비.
- 동작: 그 페이지를 닫고 같은 컨텍스트에서 새 페이지로 `/` 를 연다. 선택 상자는 건드리지 않고 같은 머리글의 다른 주문 엑셀(10행)만 `01.order_upload` 로 올린다. 택배사 견본은 올리지 않는다. `01.convert_button` 을 누른다.
- 관측 결과: 업로드 직후 `01.saved_notice` 가 보이고 문구가 「저장해 둔 열 맞춤을 불러왔어요」 이며 `01.mapping_panel` 은 보이지 않고 `01.convert_button` 이 눌릴 수 있는 상태다. `01.market_select`·`01.courier_select` 의 값이 스마트스토어·CJ대한통운이다. 내려받은 파일이 견본 머리글 순서의 10행이다. 이번 변환의 `convert_complete` 수집 기록에 `ep.mapping_source=saved` 가 있다.

### TC-order-excel-courier-converter-004 셀 값을 담은 요청과 허용 밖 이벤트 매개변수가 없다
verifies: AC-order-excel-courier-converter-004; observes: EVT-order-excel-courier-converter-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 주문 엑셀과 회신 파일의 셀 값은 이 TC 표지(`ORD-TC004-…`·`수취인TC004…`·`010-4004-…`·`TC004로 …`)를 쓴다. `page.on('request')` 로 페이지가 낸 모든 요청의 URL·헤더·본문을 기록한다.
- 동작: `/` 에서 동의를 수락하고 TC-001 과 같은 순서로 주문→택배 변환을 한 번 한다. 이어서 `/reverse` 로 가서 TC-002 와 같은 순서로 회신→마켓 변환을 한 번 한다.
- 관측 결과: 기록한 요청 가운데 URL(퍼센트 디코딩 뒤)이나 본문에 표지 셀 값(수취인 이름·전화·주소·주문번호) 가운데 하나라도 든 요청이 0건이다. 수집 기록의 모든 이벤트에서 `ep.`·`epn.` 매개변수 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature` 밖에 없다. 수집 기록에 `convert_complete` 가 두 건(direction to_courier·to_market) 있다.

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

### TC-order-excel-courier-converter-007 암호 걸린 주문 엑셀에 풀어 저장하는 안내가 보인다
verifies: AC-order-excel-courier-converter-007; oracle: integration

- 전제: 비운 브라우저 컨텍스트. 고정 파일 `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx`(암호로 보호한 OOXML, 4절).
- 동작: `/` 에서 `01.order_upload` 로 그 파일을 올린다.
- 관측 결과: `01.locked_guide` 가 보이고 `01.locked_title` 문구가 「암호가 걸린 파일이에요」 이며 패널 안에 「엑셀에서 파일을 열고 암호를 넣어요.」·「암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.」·「새로 저장한 파일을 여기에 다시 올려요.」 세 문장과 `01.reupload_button`(「파일 다시 올리기」)이 있다. `01.mapping_panel`·`01.convert_button` 이 DOM 에 보이지 않고, 택배사 견본까지 올려도 5초 동안 download 이벤트가 0건이다.

### TC-order-excel-courier-converter-008 읽을 수 없는 파일·빈 파일·빠진 열에 원인과 다시 올리기가 보인다
verifies: AC-order-excel-courier-converter-008; oracle: integration

- 전제: 비운 브라우저 컨텍스트. 입력 셋: (가) 글자 몇 줄을 담은 `orders.txt`, (나) 주문 엑셀 머리글만 있고 데이터 행이 0인 .xlsx, (다) TC-001 매핑으로 한 번 변환해 저장한 뒤 올릴, `수취인연락처` 열을 뺀 주문 엑셀 5행.
- 동작과 관측 결과:
  1. `/` 에서 (가) 를 `01.order_upload` 로 올린다. `01.error_panel` 이 보이고 `01.error_title` 이 「엑셀 파일이 아니에요」 이며 `01.reupload_button` 이 보인다.
  2. `01.reupload_button` 으로 (나) 를 올린다. `01.error_title` 이 「주문 행이 없어요」 다.
  3. 새 컨텍스트에서 TC-001 과 같은 변환을 한 번 마친 뒤 (다) 를 `01.order_upload` 로 올린다. `01.error_title` 이 「필요한 열을 찾지 못했어요」 이고 `01.error_panel` 글자에 「수취인연락처」 가 든다.
  4. 1~3 각각에서 `01.mapping_panel`·`01.convert_button` 이 보이지 않고 택배사 견본을 올려도 5초 동안 download 이벤트가 0건이다.

### TC-order-excel-courier-converter-009 첫 변환 다음 날부터 7일 안의 저장 매핑 변환에만 재변환 이벤트가 난다
verifies: AC-order-excel-courier-converter-003; observes: EVT-order-excel-courier-converter-03; oracle: integration

- 전제: 브라우저 컨텍스트 시간대 `Asia/Seoul`. Playwright `page.clock` 으로 시계를 2026-12-01 10:00(KST)에 둔다. GA4 수집 기록 준비.
- 동작과 관측 결과:
  1. TC-001 과 같은 변환(새 매핑)을 한다. `repeat_convert` 수집 기록이 0건이다.
  2. 같은 날 21:00 으로 시계를 옮기고 저장된 매핑으로(고치지 않고) 다시 변환한다. `convert_complete`(`ep.mapping_source=saved`)는 나지만 `repeat_convert` 는 0건이다(첫 변환 날 당일).
  3. 2026-12-02 09:00 으로 옮겨 저장된 매핑으로 변환한다. `repeat_convert` 가 한 건이고 매개변수가 `ep.direction=to_courier`·`ep.market=smartstore`·`ep.courier=cj`·`epn.row_count=20` 이며 `convert_complete` 뒤에 기록된다.
  4. 2026-12-02 10:00 에 `01.edit_mapping` 으로 열 하나를 바꿔 변환한다. `convert_complete` 가 `ep.mapping_source=new` 이고 `repeat_convert` 는 이 단계에서 늘지 않는다.
  5. 2026-12-10 09:00(첫 변환 다음 날부터 7일이 지난 날)으로 옮겨 저장된 매핑으로 변환한다. `repeat_convert` 는 이 단계에서 늘지 않는다.

## 3. 테스트 계획 4절 실행 환경·5절 회귀 보존

원본: Product `epics/order-excel-courier-converter/test-plan.md` (git_blob `b4b2b1a31c4554eda08a7851537549bfc12bbaf9`)

- 테스트 루트: `apps/web/test/acceptance/`(자동 TC 전부). Product `pipeline.yaml` 의 `trace.test_roots` 는 지금 `["test/", "integration_test/"]` 라 이 루트를 덮지 못한다. S4b 전에 `apps/web/test/` 를 더해야 TC 앵커가 잡힌다(ADR-0001 N절과 같은 지적). QA 트랙은 pipeline.yaml 을 쓸 수 없어 여기 적는다.
- 실행 명령: ADR-0001 CIC-0005 그대로다(시험 빌드 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 뒤 `firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter` 안에서 `vitest run test/acceptance`). 리포트는 `apps/web/.ultra/acceptance-report.json`.
- 도구 판: Node 는 저장소 `.tool-versions` 가 정한 판, Java `zulu-21.54.109`(firebase-tools 15 요구), `playwright` chromium 은 `package.json` 에 고정한 판의 번들 브라우저, SheetJS 는 ADR-0001 의 CDN 판 `xlsx-0.20.3`.
- 브라우저 컨텍스트: 시간대 `Asia/Seoul`, 로캘 `ko-KR`, 창 390×844(TC-005) 또는 기본 1280×800. 시험마다 새 컨텍스트로 시작해 localStorage 를 비운다(TC-003·008·009 는 시험 안에서 같은 컨텍스트를 이어 쓴다).
- 네트워크: gtag.js 를 `www.googletagmanager.com` 에서 받으므로 시험 기계에 인터넷이 있어야 한다. GA4 수집 요청은 1절대로 가로채 외부로 나가지 않는다.
- 고정 파일: `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx` 는 표지 셀 값만 담은 작은 주문 엑셀을 암호(예: `tc007`)로 보호해 저장한 OOXML 이다. SheetJS 로는 암호 파일을 쓸 수 없어 엑셀이나 `msoffcrypto-tool` 로 만들어 커밋한다. 실제 주문 데이터를 넣지 않는다.

5절: 새 앱이라 보존할 기존 시험이 없다. 이번 에픽의 TC 는 모두 작성 task 에서 red 로 시작한다(`baseline: green` 없음).

## 4. ADR-0001 6절 공개 API 시그니처

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

경로는 Source 저장소 기준이다. 앱 루트는 `apps/web` 이다. 화면 요소는 `ux/keys.md` 의 Key 를 `data-ux-key` 속성으로 단다(접두 `uxkey:` 를 뗀 값). 기존 응답 타입이 없는 새 앱이라 필수 칸 추가가 인수 테스트를 깨는 경우는 없다.

```text
apps/web/lib/catalog.ts
  export const MARKETS = ['smartstore', 'coupang', '11st', 'gmarket', 'auction', 'other'] as const
  export type Market = (typeof MARKETS)[number]
  export const MARKET_LABELS: Record<Market, string>   // 스마트스토어·쿠팡·11번가·G마켓·옥션·기타
  export const COURIERS = ['cj', 'epost', 'hanjin', 'logen', 'lotte', 'other'] as const
  export type Courier = (typeof COURIERS)[number]
  export const COURIER_LABELS: Record<Courier, string> // CJ대한통운·우체국·한진·로젠·롯데·기타
  export type Direction = 'to_courier' | 'to_market'
  export type Feature = 'multi_market' | 'bundle'

apps/web/lib/excel/read.ts
  export type SheetData = { fileName: string; headers: string[]; rows: string[][] }
  export type ReadError =
    | { kind: 'not_excel' }
    | { kind: 'encrypted' }
    | { kind: 'no_rows' }
  export type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: ReadError }
  export function isEncryptedWorkbook(data: ArrayBuffer): boolean
  export function parseDataFile(data: ArrayBuffer, fileName: string): ReadResult          // 주문 엑셀·송장 회신 파일. 행 0 이면 no_rows
  export function parseTemplateFile(data: ArrayBuffer, fileName: string):
    { ok: true; headers: string[] } | { ok: false; error: Exclude<ReadError, { kind: 'no_rows' }> }  // 견본은 머리글 행만 있어도 된다
  export async function readFile(file: File, as: 'data'): Promise<ReadResult>
  export async function readFile(file: File, as: 'template'): Promise<ReturnType<typeof parseTemplateFile>>

apps/web/lib/excel/convert.ts
  export type MappingPair = { target: string; source: string | null }   // target 은 견본 머리글, source 는 원본 머리글(null 이면 빈 칸)
  export type ColumnMapping = { sourceHeaders: string[]; targetHeaders: string[]; pairs: MappingPair[] }
  export function suggestMapping(sourceHeaders: string[], targetHeaders: string[]): ColumnMapping
  export function findMissingColumns(mapping: ColumnMapping, sourceHeaders: string[]): string[]
  export function convertRows(sheet: SheetData, mapping: ColumnMapping): string[][]      // 첫 행은 targetHeaders, 이후 원본 행 순서 그대로
  export async function convertInChunks(sheet: SheetData, mapping: ColumnMapping,
    onProgress: (done: number, total: number) => void, chunkSize?: number /* 기본 500 */): Promise<string[][]>
  export function writeWorkbook(aoa: string[][]): Uint8Array                              // .xlsx, 모든 셀 t:'s' 서식 '@'
  export function resultFileName(direction: Direction, now: Date): string                 // 예: 택배사업로드_20261116.xlsx, 마켓발송_20261116.xlsx

apps/web/lib/download.ts
  export function downloadBytes(bytes: Uint8Array, fileName: string): void               // Blob URL + <a download>

apps/web/lib/mapping-store.ts
  export type SavedMapping = { version: 1; direction: Direction; market: Market; courier: Courier;
    mapping: ColumnMapping; savedAt: string }
  export function mappingStorageKey(direction: Direction): string                         // 'oecc.mapping.v1.' + direction
  export function loadMapping(direction: Direction, storage?: Storage): SavedMapping | null  // 깨진 JSON·다른 version 은 null
  export function saveMapping(entry: SavedMapping, storage?: Storage): void                // 그 방향의 이전 값을 덮어쓴다
  export type SavedMatch =
    | { kind: 'none' }
    | { kind: 'applied'; mapping: ColumnMapping }
    | { kind: 'missing'; columns: string[] }
  export function matchSaved(saved: SavedMapping | null, market: Market, courier: Courier,
    sourceHeaders: string[]): SavedMatch
  export const FIRST_CONVERT_KEY = 'oecc.first_convert.v1'
  export function recordConvert(now: Date, storage?: Storage): { isRepeatWithin7Days: boolean }
    // 첫 변환 날(Asia/Seoul 날짜)을 한 번 적고, now 가 그 다음 날부터 7일 안이면 true

apps/web/lib/analytics.ts
  export const ALLOWED_PARAM_KEYS = ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature'] as const
  export type MappingSource = 'saved' | 'new'
  export type AnalyticsEvent =
    | { name: 'upload_view'; params: { direction: Direction } }
    | { name: 'convert_complete'; params: { direction: Direction; market: Market; courier: Courier; row_count: number; mapping_source: MappingSource } }
    | { name: 'repeat_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
    | { name: 'locked_feature_impression'; params: { feature: Feature } }
    | { name: 'price_view'; params: { feature: Feature } }
    | { name: 'preregister_submit'; params: { feature: Feature } }
  export function sanitizeParams(params: Record<string, unknown>): Record<string, string | number>  // 허용 키·열거값·0 이상 정수만 남긴다
  export function track(event: AnalyticsEvent): void   // 측정 ID 가 없거나 거절이면 버리고, 동의 전이면 메모리에 쥔다

apps/web/lib/consent.ts
  export type ConsentState = 'unknown' | 'granted' | 'denied'
  export const CONSENT_STORAGE_KEY = 'oecc.consent.v1'
  export function getConsent(storage?: Storage): ConsentState
  export function setConsent(state: Exclude<ConsentState, 'unknown'>, storage?: Storage): void  // granted 면 gtag.js 를 불러오고 쥔 이벤트를 보낸다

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

apps/web/components/ConvertScreen.tsx
  export function ConvertScreen(props: { direction: Direction }): JSX.Element
    // UX-01(to_courier)·UX-02(to_market) 의 상태 empty·default·loading·error·locked·saved 를 그린다

apps/web/components/LockedFeatures.tsx
  export function LockedFeatures(): JSX.Element        // 01 맨 아래 잠긴 기능 버튼 둘, 화면에 50% 이상 보이면 버튼마다 locked_feature_impression 한 번

apps/web/components/PricingScreen.tsx
  export function PricingScreen(): JSX.Element         // UX-03, ?feature 를 읽고 그릴 때 price_view 한 번

apps/web/components/ConsentBanner.tsx
  export function ConsentBanner(): JSX.Element | null  // 수락 [data-sdlc-consent=accept], 거절 [data-sdlc-consent=reject]

apps/web/app/page.tsx              // '/', <ConvertScreen direction="to_courier" />, 열리면 upload_view
apps/web/app/reverse/page.tsx      // '/reverse', <ConvertScreen direction="to_market" />, 열리면 upload_view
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

계획 메모(이 사본 밖, S4a 결정): `upload_view` 는 `ConvertScreen` 이 마운트될 때 보낸다(TASK-1). 페이지 껍데기는 `lib/seo.ts` 의 `pageMetadata` 와 `components/JsonLd.tsx`·`components/SiteFooter.tsx` 를 쓰고 그 셋은 TASK-0a 가 스텁, TASK-2 가 채운다. 이 셋은 6절에 없는 내부 모듈이다.

## 5. ADR-0001 2절 「동의」·「지표」·「GA4 자동 수집 차단」·「변환」 원문

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- **변환**: SheetJS 를 CDN 배포본 `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` 로 고정한다. npm 레지스트리의 `xlsx@0.18.5` 는 알려진 취약점(프로토타입 오염 CVE-2023-30533, ReDoS CVE-2024-22363)이 고쳐지지 않은 판이라 쓰지 않는다. 읽을 때는 셀의 표시 문자열(`raw: false`, 빈 칸은 `''`)을 쓰고 쓸 때는 모든 셀을 문자열 셀(`t: 's'`, 서식 `@`)로 만든다. 그래서 `010…` 전화번호의 앞자리 0 이 남는다(AC-001).
- **지표**(REQ-004, AC-004): 이벤트는 `lib/analytics.ts` 의 `track` 하나로만 보낸다. 매개변수는 키 허용 목록(`direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature`) 밖을 버리고 값은 정해진 열거값과 정수만 받는다. 마켓·택배사 값은 선택 상자의 고정 slug 다(spec N. Notes). 측정 ID 는 release.json `analytics.measurement_env` 인 `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 로 빌드 때 받고 코드에 적지 않는다. 비어 있으면 `track` 은 아무것도 하지 않는다.
- **동의**: 동의 전에는 GA4 를 부르지 않는다. gtag.js 는 쿠키 동의 배너에서 수락한 뒤에만 불러온다. 수락 전에 생긴 이벤트는 그 페이지 메모리에만 쥐었다가 수락하면 보내고 거절하면 버린다(저장하지 않는다). 동의 값은 localStorage `oecc.consent.v1` 에 둔다. 배너의 수락 버튼은 `data-sdlc-consent="accept"`, 거절 버튼은 `data-sdlc-consent="reject"` 를 단다(S6 스모크 계약). 배너는 화면 아래에 겹치되 변환 버튼과 잠긴 기능 버튼을 가리지 않는다(UXDR-0001). gtag 설정은 `allow_google_signals: false`, `allow_ad_personalization_signals: false` 다.
- **GA4 자동 수집 차단**: 향상된 측정(스크롤·파일 내려받기·양식 상호작용·외부 링크)은 허용 목록 밖 매개변수(`percent_scrolled`·`file_name`·`form_id` 등)를 보낸다. 운영 웹 스트림에서 향상된 측정을 끈다(N절). 코드에서도 기대지 않게 내려받기는 확장자 없는 Blob URL 로 하고 사전 등록은 `<form>` 제출 대신 버튼 클릭(엔터 키는 같은 처리로 잇는다)으로 보낸다.

3절 Risks 둘째 줄: 스크립트 공격으로 셀 값이 밖으로 나간다 → `firebase.json` 응답 헤더에 `Content-Security-Policy`(`connect-src 'self' https://firestore.googleapis.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`)를 둔다.

계획 메모(S4a 결정): `firebase.json` 은 인프라 소유라 TASK-0c 가 만든다. 이 task 의 gtag.js 로드와 수집 요청은 위 CSP 안에서 돌아야 한다(`script-src` 에 `https://www.googletagmanager.com`, `connect-src` 에 GA4 주소).

## 6. ADR-0001 7절 CI 체크(명령)와 N절 로컬 게이트

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- CIC-0001 타입 검사: `cd apps/web && npx tsc --noEmit`. `AnalyticsEvent` 유니온이 허용 밖 매개변수 키를 컴파일 단계에서 막는다.
- CIC-0002 린트: `cd apps/web && npx eslint .`. ESLint `no-restricted-imports`·`no-restricted-globals` 로 `fetch`·`XMLHttpRequest`·`navigator.sendBeacon` 을 `lib/preregister.ts`·`lib/consent.ts` 밖에서 쓰지 못하게 한다.
- CIC-0003 단위 시험: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`. 인수 시험(`test/acceptance/`)을 뺀다.
- CIC-0004 정적 빌드: `cd apps/web && npm run build`. `out/` 에 `index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다.
- CIC-0005 acceptance 인수 시험(비필수): `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
  - 환경: `firebase-tools` 15 는 Java 21 이상이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(등록부 3절). 에뮬레이터 로그 `firestore-debug.log` 를 `.gitignore` 에 넣는다. 브라우저 시험은 vitest 안에서 `playwright` 라이브러리의 chromium 으로 `out/` 을 띄운 정적 서버를 연다.
- N절 로컬 게이트 맞춤: 로컬 게이트는 이 스택의 `["cd apps/web && npx tsc --noEmit", "cd apps/web && npx eslint .", "cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json"]` 로 맞춘다. 테스트 게이트는 인수 시험을 뺀 꼴이다.

이 task 는 CIC-0005 의 환경값을 `apps/web/package.json` 스크립트 `build:acceptance` 안에 두고 에뮬레이터 감싸기를 `test:acceptance` 스크립트로 둔다(task V 와 `ultra.config.json` `tc_runners` 가 쓴다. 환경값 접두는 V 줄에 쓰지 않는다).

## 7. 지표 이벤트 명세 매개변수 표

원본: Product `epics/order-excel-courier-converter/analytics-spec.md` (git_blob `64afb515f6f6b964728a37a1581954ea2a967815`)

| 매개변수 | 값 |
|---|---|
| direction | `to_courier`(주문 → 택배사 양식), `to_market`(송장 회신 → 마켓 양식) |
| market | `smartstore`·`coupang`·`11st`·`gmarket`·`auction`·`other` |
| courier | `cj`·`epost`·`hanjin`·`logen`·`lotte`·`other` |
| row_count | 결과 엑셀의 데이터 행 수(머리글 제외, 정수) |
| mapping_source | `saved`(저장한 매핑을 고치지 않고 씀), `new`(새로 정하거나 고침) |
| feature | `multi_market`(여러 마켓 합치기), `bundle`(묶음배송 합치기) |

2절: GA4 를 쓰므로 쿠키 동의 배너가 늘 들어간다. 동의 전에는 gtag.js 를 불러오지 않고 어떤 이벤트도 보내지 않는다. 거절하면 끝까지 보내지 않는다. 동의 전에 생긴 이벤트(대개 첫 `upload_view`·`price_view`)는 그 페이지 메모리에만 쥐었다가 수락하면 보내고 거절하거나 페이지를 떠나면 버린다. 저장소에 남기지 않는다. 배너의 수락 버튼은 `data-sdlc-consent="accept"` 를 단다. S6 스모크가 이 버튼을 누른 뒤 `upload_view`·`price_view` 를 센다.
