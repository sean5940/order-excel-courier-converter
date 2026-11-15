# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 사본마다 원본 경로와 입력 매니페스트의 `git_blob` 을 적었다. 화면 문구·상태·UX Key 는 `brief.md` 4절이다. 시험이 컴파일될 대상인 ADR-0001 6절 시그니처 전체는 `context/TASK-0a.md` 4절이다.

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

## 2. 테스트 계획 2절 TC 원문(이 task 가 쓰는 아홉)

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

계획 메모(S4a 결정): 무인 워커는 엑셀이나 Python 패키지를 설치할 수 없어 TASK-0a 가 `apps/web/package.json` devDependency 로 넣은 `officecrypto-tool`(npm)로 고정 파일을 만든다. 만든 스크립트를 함께 커밋해 다시 만들 수 있게 한다. 시험 빌드 환경값은 `apps/web/package.json` 스크립트 `build:acceptance` 안에, 에뮬레이터 감싸기는 `test:acceptance` 안에 있다(TASK-0a). V 줄에는 환경값 접두를 쓰지 않는다.

## 4. ADR-0001 2절 「입력 오류」(고정 파일이 걸려야 할 판정)

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- **입력 오류**(AC-007·008): 파일을 SheetJS 로 열기 전에 CFB 컨테이너에 `EncryptionInfo`·`EncryptedPackage` 가 있는지 보고, SheetJS 가 암호 오류를 던져도 `encrypted` 로 분류한다. 엑셀로 읽히지 않으면 `not_excel`, 머리글 아래 행이 0 이면 `no_rows`, 저장한 매핑의 원본 열이 없으면 `missing_columns`(빠진 열 이름 목록)다. 어느 오류든 변환 함수를 부르지 않아 결과 파일이 생기지 않는다. 암호를 브라우저에서 푸는 기능은 다음 증분이다(spec 6절).

## 5. ADR-0001 7절 CIC-0005(인수 시험 job)

원본: 같은 파일 (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- 명령: `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
- 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다.
- 환경: `firebase-tools` 15 는 Java 21 이상이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(등록부 3절). 에뮬레이터 로그 `firestore-debug.log` 를 `.gitignore` 에 넣는다. 브라우저 시험은 vitest 안에서 `playwright` 라이브러리의 chromium 으로 `out/` 을 띄운 정적 서버를 연다.
