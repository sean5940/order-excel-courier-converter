# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `epics/order-excel-courier-converter-i4/test-plan.md` | `134272e90b6dbf2facbf02652d3f42dd86626311` |
| Product `decisions/adr/0004-preset-offer-release-check.md` | `0cf672d95f06aa026e717c3a1be72529a56ffbfb` |
| Product `epics/order-excel-courier-converter-i4/analytics-spec.md` | `987d95d08ba90efbc7fb95a7c2398e720756fc26` |

## 2. test-plan 머리말과 1절 범위와 전략(원문)

lite 경로라 AC 마다 TC 한 줄을 두고(TC 번호 = AC 번호, 001~007), 배포 전에 자동으로 볼 수 있는 보조 관측(008~010)과 운영 배포 뒤에만 볼 수 있는 것(011)을 더했다.
코드 앵커: 자동 TC 는 `apps/web/test/acceptance/` 아래 vitest 시험 이름 문자열 앞머리에 TC-ID 를 둔다. 예: `test('TC-order-excel-courier-converter-i4-001 저장한 매핑이 없는 짝에서만 견본 매핑 버튼이 보인다', ...)`.
device_manual TC(006·011)는 사람이 남기는 서명(SGN)이 앵커다.

- 인수 시험은 ADR-0004 CIC-0020 이 만든 두 정적 빌드를 쓴다. 시험 빌드 `apps/web/out/`(에뮬레이터·시험 측정 ID, 운영 주소 없음)을 정적 서버로 띄우고 vitest 안에서 `playwright` chromium 으로 연다. 배포용 빌드 사본 `apps/web/.ultra/out-release/`(`SDLC_SITE_URL=https://songjang-excel.web.app`)는 파일로 읽는다(TC-005·008).
- 화면 요소는 `[data-ux-key="<Key>"]` 로만 찾는다. 아래에서 `01.preset_panel` 꼴은 이번 레지스트리 값 `ux.order_excel_courier_converter_i4.01.preset_panel` 을 줄여 쓴 것이다. 이번 레지스트리에 오르지 않은 이전 요소는 이전 증분 값을 쓴다(keys.md N절). `i2:01.pair_select` 는 `ux.order_excel_courier_converter_i2.01.pair_select`, `i3:01.convert_button` 은 `ux.order_excel_courier_converter_i3.01.convert_button` 꼴로 줄여 쓴다. 쓰는 이전 요소: `i2:01.pair_select`·`market_select`·`courier_select`·`order_upload`·`template_upload`·`mapping_panel`·`new_pair_note`·`saved_notice`, `i3:01.convert_button`·`progress`·`nav_reverse`.
- 열 맞추기 행의 원본 열 선택 상자는 Key 없이 `aria-label` 「<대상 열 이름>에 넣을 열」 로 찾는다(keys.md N절). 품목명 칸은 「품목명에 넣을 열」 이다.
- 보이는 문구는 화면 명세 UX-order-excel-courier-converter-i4-01 3절 표와 견준다.
- **새 짝 고르기**: `i2:01.pair_select` 가 보이면 「새 짝 만들기」 를 고른 뒤 `i2:01.market_select`·`i2:01.courier_select` 로 고른다. 저장한 짝이 없는 문맥에서는 `pair_select` 없이 두 선택 상자가 바로 보인다(이전 증분 명세).
- **v2 저장본 심기**(이미 매핑을 저장한 브라우저): `page.addInitScript` 로 첫 문서 전에 localStorage 키 `oecc.mappings.v2` 에 값을 넣는다. 값은 `lib/mapping-store.ts` 의 `MappingStoreV2`(ADR-0002 6절)를 시험 코드가 타입 검사를 받으며 만든다. 열 맞춤은 `ColumnMapping`(ADR-0001 6절)이다.
- **시험 파일**: 주문 엑셀·견본은 시험 코드가 SheetJS 로 그 자리에서 만든다. 기본 스마트스토어 주문 엑셀은 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 20행, 기본 CJ대한통운 견본은 머리글 행만 있는 `받는분성명·받는분전화번호·받는분주소·고객주문번호·품목명` 이다. 「기본 열 맞춤」 은 받는분성명←수취인명, 받는분전화번호←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호 이고 품목명 칸은 자동 제안 그대로 둔다.
- **GA4 수집 기록**(이벤트를 보는 TC 의 공통 준비): 이전 증분 계획 1절과 같다. 빌드는 `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 이고 시험은 페이지를 열어 `[data-sdlc-consent=accept]` 를 누른다. `page.route` 로 `https://*.google-analytics.com/g/collect*`·`https://*.analytics.google.com/g/collect*` 를 가로채 URL 질의와 본문(줄마다 이벤트 하나)을 기록하고 204 로 답한다. 이벤트 이름은 `en`, 매개변수는 `ep.<키>`(문자열)·`epn.<키>`(숫자)로 읽는다. 기대 이벤트는 그 이름이 15초 안에 기록되는 것이고 「0건」 은 해당 동작 뒤 15초 동안 기록되지 않는 것이다. 순서는 기록 순서로 본다. 페이지를 옮기거나 문맥을 닫기 전에 기대 이벤트가 기록되기를 기다린다.
- **사전 등록 저장소 읽기**: Firestore 에뮬레이터(프로젝트 `demo-order-excel-courier-converter`)의 `preregistrations` 컬렉션을 에뮬레이터 REST 로 `Authorization: Bearer owner` 를 달아 읽는다(규칙이 읽기를 막으므로 관리자 우회). 시험마다 시작 전에 에뮬레이터 REST 로 그 컬렉션을 비운다.
- **연결 끊기**: `browserContext.setOffline(true)` 로 끊고 `setOffline(false)` 로 잇는다.
- 시각은 Playwright `page.clock` 으로 정한다. 브라우저 문맥은 시간대 `Asia/Seoul` 이다.
- 단위 시험(ADR-0004 CIC-0018: `needsPresetOffer`·`presetButtonLabel`·`recordOffer`/`isOfferDay`·`buildCommitBody`·`sanitizeParams`·`suggestMapping`·`checkReleaseOutput`)은 구현 task 가 자유롭게 둔다. TC 로 세지 않는다.
- spec 에 NFR 이 없어 3절은 비어 있다.
- 각 TC 의 단언은 자기 화면과 자기 AC(과 observes 로 이은 EVT)의 관측값만 본다. 다른 task 가 채울 상수·함수 값을 공통 머리 단언으로 견주지 않는다.

## 3. TC 원문

### TC-order-excel-courier-converter-i4-001 저장한 매핑이 없는 짝에서만 견본 매핑 버튼이 보이고 preset_offer 는 화면마다 한 번 나간다
verifies: AC-order-excel-courier-converter-i4-001; observes: EVT-order-excel-courier-converter-i4-01; oracle: integration

- 전제: (가) 아무것도 심지 않은 새 문맥, (나) 스마트스토어·CJ대한통운 짝의 to_courier 열 맞춤(기본 열 맞춤)을 v2 저장본으로 심은 문맥. 둘 다 GA4 수집 기록 준비. 기본 주문 엑셀, 쿠팡 주문 엑셀(같은 머리글 10행).
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. (가) 에서 `/` 를 열고 동의를 수락한다. 주문 엑셀을 올리기 전에는 `01.preset_panel` 이 보이지 않고 `preset_offer` 가 0건이다.
  2. 스마트스토어·CJ대한통운을 고르고 기본 주문 엑셀을 `i2:01.order_upload` 로 올린다(견본은 아직 올리지 않는다). `01.preset_panel` 이 보이고 그 안에 「이 짝은 저장한 열 맞춤이 없어요.」 가 있으며 `01.preset_offer_button` 글자가 「스마트스토어 → CJ대한통운 견본 매핑 받기(준비 중)」 다. 수집 기록에 `preset_offer`(`ep.market=smartstore`, `ep.courier=cj`)가 한 건 있다.
  3. 기본 CJ대한통운 견본을 `i2:01.template_upload` 로 올린다. `i2:01.mapping_panel` 이 보이고 `01.preset_panel` 은 계속 보이며 문서 순서상 `mapping_panel` 뒤에 있다. `preset_offer` 는 여전히 한 건이다.
  4. 같은 페이지에서 짝을 쿠팡·한진으로 바꾸고 쿠팡 주문 엑셀을 올린다. `01.preset_panel` 이 다시 보이고 `01.preset_offer_button` 글자가 「<쿠팡 선택지 문구> → <한진 선택지 문구> 견본 매핑 받기(준비 중)」 다(시험은 `i2:01.market_select`·`courier_select` 에서 고른 option 의 글자를 읽어 기대 문자열을 만든다). 시험 전체에서 `preset_offer` 는 여전히 한 건이다.
  5. (나) 에서 `/` 를 열고 동의를 수락한다. `i2:01.pair_select` 에서 저장한 짝 「스마트스토어와 CJ대한통운」 을 고르고 기본 주문 엑셀을 올린다. `i2:01.saved_notice` 가 보이고 `01.preset_panel` 은 보이지 않는다.
  6. (나) 에서 「새 짝 만들기」 로 스마트스토어·CJ대한통운을 다시 고르고 주문 엑셀을 올린다. `01.preset_panel` 이 보이지 않는다. (나) 의 수집 기록에 `preset_offer` 가 0건이다.

### TC-order-excel-courier-converter-i4-002 견본 매핑 받기를 눌러도 같은 화면에서 변환을 그대로 마친다
verifies: AC-order-excel-courier-converter-i4-002; observes: EVT-order-excel-courier-converter-i4-01, EVT-order-excel-courier-converter-i4-02, EVT-order-excel-courier-converter-i4-06; oracle: integration

- 전제: 새 문맥. GA4 수집 기록 준비. 기본 주문 엑셀(20행)과 기본 CJ대한통운 견본.
- 동작: `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운을 골라 주문 엑셀만 올린다. `01.preset_offer_button` 을 누른다. 이어 견본을 올리고 기본 열 맞춤으로 정해 `i3:01.convert_button` 을 누른다.
- 관측 결과:
  - 누른 뒤 `page.url()` 의 경로가 `/` 그대로이고 `01.preset_offer_button` 이 보이지 않는다. 같은 `01.preset_panel` 안에 `01.preset_note` 가 「견본 매핑은 아직 준비 중이에요. 준비되면 이메일로 알려 드릴게요.」 로, 라벨 「이메일」 인 `01.email_input`, 글자 「알림 받기」 인 `01.email_submit` 이 보이고 포커스가 `01.email_input` 에 있다.
  - 수집 기록에 `preset_request`(`ep.market=smartstore`, `ep.courier=cj`)가 한 건 있다.
  - 누르기 전에 고른 마켓·택배사 선택값과 올린 주문 엑셀 이름 표시가 누른 뒤에도 같다(페이지 다시 그리기 없음: 누르기 전 `window.__tc002 = 1` 을 심어 두고 누른 뒤에도 남아 있다).
  - 변환하면 `.xlsx` 결과 파일이 내려받아지고 첫 행이 견본 머리글 다섯, 데이터 행이 20개다. 수집 기록에 `convert_complete`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`, `ep.mapping_source=new`)가 한 건 있다. 시험 전체에서 `preset_request` 는 한 건이다.

### TC-order-excel-courier-converter-i4-003 이메일이 견본 매핑 항목으로 한 건 저장되고 형식 오류·연결 끊김을 그 자리에서 처리한다
verifies: AC-order-excel-courier-converter-i4-003; observes: EVT-order-excel-courier-converter-i4-03, EVT-order-excel-courier-converter-i4-04; oracle: integration

- 전제: Firestore 에뮬레이터 `preregistrations` 가 비어 있다. 문맥 셋 (가)(나)(다), 모두 새 문맥이고 GA4 수집 기록 준비. 각 문맥에서 `/` 를 열어 동의를 수락하고 스마트스토어·CJ대한통운으로 기본 주문 엑셀을 올린 뒤 `01.preset_offer_button` 을 누른 상태에서 시작한다.
- 동작과 관측 결과:
  1. (가) `01.email_input` 에 `tc003-ok@example.com` 을 넣는다. 사전 등록 commit 요청(에뮬레이터 `…/documents:commit`)을 `page.route` 로 2초 붙잡아 둔 채 `01.email_submit` 을 누른다. 붙잡힌 동안 `01.email_submit` 글자가 「보내는 중」 이고 `disabled`(또는 `aria-disabled="true"`)이며, 그 사이 한 번 더 눌러도 commit 요청 수가 1 이다. 요청을 놓아 준 뒤 `01.preset_done` 이 「알림을 신청했어요」, `01.preset_done_detail` 이 「견본 매핑이 준비되면 이메일로 알려 드릴게요. 지금은 위에서 열을 맞춰 변환하면 돼요.」 로 보이고 `01.email_input` 은 보이지 않는다. 저장소에 `email` 이 `tc003-ok@example.com`, `feature` 가 `preset_mapping` 인 문서가 한 건 있다. 수집 기록 순서가 `preregister_submit`(`ep.feature=preset_mapping`) → `preset_preregister`(`ep.feature=preset_mapping`)이고 둘 다 한 건이며 `multi_market_preregister` 는 0건이다.
  2. (나) `01.email_input` 에 `tc003-bad@example` 를 넣고 `01.email_submit` 을 누른다. `01.email_error` 가 「이메일 형식이 맞지 않아요. @ 뒤 주소까지 모두 넣어 주세요.」 로 보이고 `01.email_input` 의 `aria-describedby` 가 그 요소의 id 를 포함하며 입력값이 그대로이고 포커스가 입력란에 있다. commit 요청이 0건이고 저장소의 `tc003-bad@example` 문서가 0건이며 (나) 의 `preregister_submit` 이 0건이다.
  3. (다) 연결을 끊고 `01.email_input` 에 `tc003-retry@example.com` 을 넣어 `01.email_submit` 을 누른다. 10초 안에 `01.send_error` 가 「보내지 못했어요. 인터넷 연결을 확인하고 다시 보내 주세요.」 로, `01.retry_button` 이 「다시 보내기」 로 보이고 `01.email_input` 값이 `tc003-retry@example.com` 그대로다. 저장소에 그 이메일 문서가 0건이다. 연결을 잇고 `01.retry_button` 을 누르면 `01.preset_done` 이 보이고 저장소에 그 이메일·`feature: preset_mapping` 문서가 정확히 한 건 있다.
  4. 끝에 저장소 전체 문서가 두 건(가·다)이다.

### TC-order-excel-courier-converter-i4-004 견본 매핑 흐름의 이벤트와 요청에 셀 값·머리글·파일 이름이 없고 이메일은 사전 등록 요청에만 있다
verifies: AC-order-excel-courier-converter-i4-004; observes: EVT-order-excel-courier-converter-i4-01, EVT-order-excel-courier-converter-i4-02, EVT-order-excel-courier-converter-i4-03, EVT-order-excel-courier-converter-i4-04; oracle: integration

- 전제: 새 문맥. GA4 수집 기록 준비. `page.on('request')` 로 페이지가 낸 모든 요청의 URL·헤더·본문을 기록한다(GA4 가로채기 요청과 에뮬레이터 commit 요청 포함). 주문 엑셀 이름은 `주문-TC004표지.xlsx`, 머리글은 `주문번호TC004·수취인명TC004·수취인연락처TC004·배송지주소TC004·상품명TC004` 10행이고 셀 값은 이 TC 표지(`ORD-TC004-…`·`수취인TC004…`·`010-4004-…`·`TC004로 …`·`상품TC004…`)를 쓴다. 견본 이름은 `견본-TC004표지.xlsx`, 머리글은 기본 CJ대한통운 견본과 같다. 이메일은 `tc004-mail@example.com`.
- 동작: `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운으로 주문 엑셀을 올린다(TC-001 2단계). `01.preset_offer_button` 을 누른다(TC-002). 이메일을 넣어 알림 받기로 등록한다(TC-003 1단계, 붙잡기 없이). 견본을 올려 열을 맞추고 변환한다.
- 관측 결과:
  - 수집 기록의 `preset_offer`·`preset_request` 의 `ep.`·`epn.` 매개변수 키가 `market`·`courier` 둘뿐이다.
  - 수집 기록의 모든 이벤트의 매개변수 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature`·`place`·`pair_count`·`result` 아홉 밖에 없다.
  - 요청 기록 가운데 URL(퍼센트 디코딩 뒤)·헤더·본문에 표지 셀 값, 표지 머리글 글자(`TC004` 가 든 머리글), 두 파일 이름이 든 요청이 0건이다.
  - `tc004-mail@example.com`(퍼센트 인코딩 꼴 포함)이 든 요청이 정확히 하나이고 그 요청이 에뮬레이터 `…/documents:commit` POST 다.

### TC-order-excel-courier-converter-i4-005 운영 주소 없이 만든 빌드는 배포 전 검사에서 멈추고 운영 주소로 만든 빌드는 그 주소만 가리킨다
verifies: AC-order-excel-courier-converter-i4-005; oracle: integration

- 전제: CIC-0020 준비 단계가 만든 시험 빌드 `apps/web/out/`(운영 주소 환경값 없음)과 배포용 빌드 사본 `apps/web/.ultra/out-release/`(`SDLC_SITE_URL=https://songjang-excel.web.app`). 시험은 `apps/web` 에서 자식 프로세스로 검사를 부른다.
- 동작과 관측 결과:
  1. 환경에서 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 지우고 `node scripts/release-check.mjs out` 을 돌린다. 종료 코드가 1 이고 표준 오류에 「운영 주소가 비었습니다」 가 든다.
  2. `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `node scripts/release-check.mjs out` 을 돌린다(운영 주소 없이 만든 빌드를 운영 주소로 검사). 종료 코드가 1 이고 표준 오류에 「운영 주소 없이 만든 빌드입니다」 가 든다.
  3. `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `node scripts/release-check.mjs .ultra/out-release` 를 돌린다. 종료 코드가 0 이고 표준 출력에 「운영 주소 https://songjang-excel.web.app 확인」 이 든다.
  4. `.ultra/out-release` 를 시험이 직접 읽는다. `sitemap.xml` 의 모든 `<loc>` 과 `robots.txt` 의 `Sitemap:` 줄이 `https://songjang-excel.web.app/` 으로 시작한다. `index.html`·`reverse/index.html`·`pricing/index.html` 마다 `og:image` 메타가 하나 있고 `content` 가 `https://songjang-excel.web.app/` 으로 시작한다. 그 디렉토리 아래 글자 파일(`.html`·`.xml`·`.txt`·`.json`·`.js`·`.css`·`.webmanifest`) 어디에도 `localhost`·`127.0.0.1`·`0.0.0.0` 을 호스트로 가리키는 주소가 0건이다.
  5. `index.html` 에 「송장 엑셀 변환기」, `reverse/index.html` 에 「송장을 마켓 양식으로」 가 있다(release.json `/`·`/reverse` 스모크 문구).

### TC-order-excel-courier-converter-i4-007 품목명은 상품명으로 미리 채워 변환되고 「비워 두기」 를 고르면 빈 열로 나오며 원본 열 없이 저장된다
verifies: AC-order-excel-courier-converter-i4-007; oracle: integration

- 전제: 문맥 (가)(나), 둘 다 새 문맥. 기본 주문 엑셀(상품명 열에 `상품-1`…`상품-20`)과 기본 CJ대한통운 견본(품목명 열 포함).
- 동작과 관측 결과:
  1. (가) `/` 에서 스마트스토어·CJ대한통운으로 주문 엑셀과 견본을 올린다. 「품목명에 넣을 열」 선택 상자의 선택된 option 글자가 상품명 열을 가리킨다(글자에 `상품명` 이 든다). 그 선택 상자의 마지막 option 이 글자 「비워 두기」, `value` 빈 문자열이다.
  2. (가) 품목명 칸을 고치지 않고 받는분성명·받는분전화번호·받는분주소·고객주문번호만 기본 열 맞춤으로 정해 변환한다. 결과 엑셀의 품목명 열 행 i 가 원본 행 i 의 상품명 값이다.
  3. (나) 같은 두 파일을 올리고 기본 열 맞춤으로 정한 뒤 「품목명에 넣을 열」 에서 「비워 두기」 를 골라 변환한다. 결과 엑셀의 품목명 열이 20행 모두 빈 칸이다(셀이 없거나 빈 문자열). 이어 localStorage `oecc.mappings.v2` 를 읽어 `MappingStoreV2` 로 풀면 스마트스토어·CJ대한통운 짝 to_courier 열 맞춤의 `pairs` 가운데 대상이 `품목명` 인 짝의 `source` 가 null 이다.

### TC-order-excel-courier-converter-i4-008 배포용 빌드의 공유 이미지가 1200×630 이고 원본에 서비스 이름 글자가 온전히 보인다
verifies: AC-order-excel-courier-converter-i4-006; oracle: integration; baseline: green

- 전제: `apps/web/.ultra/out-release/` 와 커밋된 `apps/web/public/og-image.png`, 그 원본 `apps/web/scripts/og-image/og-image.html`(ADR-0003 2절·6절). 이번 증분은 이미지를 새로 만들지 않아 지금 동작이 그대로인지 보는 TC 다.
- 동작: `.ultra/out-release/index.html` 의 `og:image` 값에서 경로를 떼어 `.ultra/out-release/` 아래 그 파일을 읽는다. playwright chromium 창 1200×630, 배율 1 로 `og-image.html` 을 `file://` 로 열고 `document.fonts.ready` 를 기다린다.
- 관측 결과: 그 경로가 `/og-image.png` 이고 파일이 PNG 이며 IHDR 이 1200×630 이고 바이트가 `public/og-image.png` 와 같다. `og:image:width` 가 1200, `og:image:height` 가 630 이다. 원본 페이지에 글자가 정확히 「송장 엑셀 변환기」 인 요소가 있고 그 상자가 0×0 이 아니며 1200×630 창 안에 온전히 들고 `visibility`·`opacity` 로 숨지 않았다.

### TC-order-excel-courier-converter-i4-009 안내를 본 날 새 매핑으로 끝낸 변환에만 offer_convert 가 난다
verifies: AC-order-excel-courier-converter-i4-002; observes: EVT-order-excel-courier-converter-i4-01, EVT-order-excel-courier-converter-i4-05, EVT-order-excel-courier-converter-i4-06; oracle: integration

- 전제: 문맥 (가)(나), 둘 다 새 문맥이고 시간대 `Asia/Seoul`. `page.clock` 으로 2026-12-01 09:00(KST)에 둔다. GA4 수집 기록 준비. 기본 주문 엑셀·견본.
- 동작과 관측 결과(문맥마다 한 시험 안에서 차례로):
  1. (가) `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운으로 주문 엑셀을 올린다. `preset_offer` 가 한 건이고 localStorage `oecc.offer_day.v1` 값이 `2026-12-01` 이다. 견본을 올려 기본 열 맞춤으로 변환한다. 수집 기록 순서가 `convert_complete`(`ep.mapping_source=new`) → `offer_convert`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`)다.
  2. (가) 10:00 에 같은 페이지에서 같은 짝으로 주문 엑셀을 다시 올려 고치지 않고 변환한다(이제 저장 매핑이 있어 `01.preset_panel` 이 없고 `i2:01.saved_notice` 가 보인다). `convert_complete` 가 `ep.mapping_source=saved` 이고 `offer_convert` 는 이 단계에서 늘지 않는다.
  3. (나) `page.clock` 을 2026-12-01 23:50 에 둔다. `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운으로 주문 엑셀만 올린다(`preset_offer` 한 건, `oecc.offer_day.v1` 이 `2026-12-01`). 시계를 2026-12-02 00:10 으로 옮긴 뒤 `i3:01.nav_reverse` 로 `/reverse` 에 가서 「새 짝 만들기」 로 스마트스토어·CJ대한통운을 골라 회신 파일(머리글 `고객주문번호·받는분성명·운송장번호` 5행)과 마켓 견본(`상품주문번호·택배사·송장번호` 머리글 행만)을 올리고 상품주문번호←고객주문번호, 송장번호←운송장번호 로 정해 변환한다. `convert_complete`(`ep.direction=to_market`, `ep.mapping_source=new`)가 기록되고 `offer_convert` 는 0건이다(Asia/Seoul 날짜가 바뀌었다).
  4. (나) 같은 시각에 `/` 로 돌아가 「새 짝 만들기」 로 쿠팡·한진을 골라 주문 엑셀을 올린다. `01.preset_panel` 이 보이고 `oecc.offer_day.v1` 이 `2026-12-02` 로 바뀐다. 견본을 올려 기본 열 맞춤과 같은 대상 열로 정해 변환하면 `convert_complete`(`ep.mapping_source=new`) 뒤에 `offer_convert`(`ep.direction=to_courier`, `ep.market=coupang`, `ep.courier=hanjin`)가 한 건 기록된다.

### TC-order-excel-courier-converter-i4-010 주문→택배 매핑이 없으면 송장 회신 쪽만 저장된 짝·기타 짝에도 안내가 보이고 /reverse 에는 안내가 없다
verifies: AC-order-excel-courier-converter-i4-001; observes: EVT-order-excel-courier-converter-i4-01; oracle: integration

- 전제: 스마트스토어·CJ대한통운 짝의 to_market 열 맞춤만 v2 저장본으로 심은 문맥. GA4 수집 기록 준비. 기본 주문 엑셀, 회신 파일·마켓 견본(TC-009 4단계와 같은 꼴).
- 동작과 관측 결과:
  1. `/reverse` 에서 동의를 수락하고 「새 짝 만들기」 로 쿠팡·롯데를 골라 회신 파일과 마켓 견본을 올린다. `[data-ux-key="ux.order_excel_courier_converter_i4.01.preset_panel"]` 이 DOM 에 없고 `preset_offer` 가 0건이다.
  2. `/` 에서 「새 짝 만들기」 로 스마트스토어·CJ대한통운을 골라 주문 엑셀을 올린다. `01.preset_panel` 이 보이고 `01.preset_offer_button` 글자가 「스마트스토어 → CJ대한통운 견본 매핑 받기(준비 중)」 다. `preset_offer`(`ep.market=smartstore`, `ep.courier=cj`)가 한 건이다.
  3. 같은 페이지에서 마켓 선택 상자의 `other` 값과 택배사 선택 상자의 `other` 값을 골라 주문 엑셀을 다시 올린다. `01.preset_offer_button` 글자가 「기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)」 다. `preset_offer` 는 여전히 한 건이다.

## 4. test-plan 4절 실행 환경(원문)

- 테스트 루트: `apps/web/test/acceptance/`(자동 TC 전부). Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 없으면 S4b 전에 더해야 TC 앵커가 잡힌다(ADR-0004 N절). QA 트랙은 pipeline.yaml 을 쓸 수 없어 여기 적는다.
- 실행 명령: ADR-0004 CIC-0020 그대로다(배포용 빌드를 `.ultra/out-release` 로 옮긴 뒤 시험 빌드 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000`, 그다음 `npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter` 안에서 `vitest run test/acceptance`). 리포트는 `apps/web/.ultra/acceptance-report.json`.
- 도구 판: Node 는 저장소 `.tool-versions` 판, Java `zulu-21.54.109`, `playwright` chromium 은 `package.json` 고정 판의 번들 브라우저, SheetJS 는 ADR-0001 의 판.
- 브라우저 문맥: 시간대 `Asia/Seoul`, 로캘 `ko-KR`, 창 1280×800(TC-008 은 1200×630). `acceptDownloads: true`. 시험마다 새 문맥으로 시작한다(TC-001·007·009 는 문맥 둘, TC-003 은 셋).
- 네트워크: gtag.js 를 `www.googletagmanager.com` 에서 받으므로 시험 기계에 인터넷이 있어야 한다. GA4 수집 요청은 1절대로 가로채 외부로 나가지 않는다. 에뮬레이터 포트 8080 을 비우고 돌린다. TC-003 (다) 는 문맥만 오프라인으로 바꾸고 기계 연결은 건드리지 않는다.
- 시험 자료: 엑셀은 모두 시험 안에서 만든다. 실제 주문 데이터와 실제 이메일을 저장소에 넣지 않는다.
- 사람 TC: TC-006·011 은 운영 배포 뒤 데스크톱 Chrome 최신판으로 확인하고 서명한다.

## 5. test-plan 5절 회귀 보존(원문)

- 이전 증분 인수 시험(TC-order-excel-courier-converter-001~009, -i2-001~011, -i3-001~014 의 자동 TC)은 같은 `apps/web/test/acceptance/` 에 있고 CIC-0020 이 함께 돌린다.
- **TC-order-excel-courier-converter-i3-001 품목명**(spec N절, ADR-0004 2절 「품목명」): 구현은 자동 제안(품목명 ← 상품명) 그대로다. 그 시험 2단계에 「품목명에 넣을 열」 에서 「비워 두기」 를 고르는 동작을 더해 5단계의 품목명 `source: null` 기대를 지킨다. 이전 계획 원문 2단계에 이 동작이 글자로 없던 점(i3 발견 TASK-3 PR #19)을 이 줄로 닫는다. 같은 꼴로 품목명 `source: null` 이나 빈 품목명 열을 기대하는 이전 시험이 있으면 같은 동작을 더한다.
- **TC-order-excel-courier-converter-i3-008 기대 출처**(ADR-0004 2절): `og:image` 출처는 운영 주소를 넘긴 `.ultra/out-release` 에서만 보고 기대 출처는 `https://songjang-excel.web.app` 이다. 시험 빌드 `out/` 의 `localhost` 출처를 기대하는 단언과 `SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000` 순으로 기대 출처를 정하는 단언은 없앤다. `/mappings` noindex 단언은 그대로다.
- **허용 매개변수 아홉으로 옮기기**(ADR-0004 6절 머리말, i3 발견 TASK-0a PR #15): 인수 시험 `privacy.test.ts` 가 자체 상수로 보는 허용 키 여섯을 이 계획 TC-004 의 아홉 목록으로 바꾼다. 같은 꼴 단언이 다른 이전 시험에 있으면 함께 옮긴다.
- **변환 화면에 패널이 끼는 이전 시험**: 새 짝으로 주문 엑셀을 올리는 이전 시험(TC-order-excel-courier-converter-001 꼴, -i2·-i3 의 새 짝 흐름)에서 이제 `01.preset_panel` 과 `preset_offer` 가 생긴다. 이전 시험이 「변환 뒤 수집 기록의 마지막 이벤트」 나 「이벤트 수 전체」 를 단언하면 이제 `preset_offer`·`offer_convert` 가 끼어 이름으로 찾도록 바꾼다. 화면 요소 순서(열 맞추기 패널 다음이 변환 버튼)를 단언하는 시험이 있으면 그 사이에 패널이 올 수 있게 바꾼다.
- **`/pricing` 사전 등록**: `Feature` 와 잠긴 기능 이벤트는 바뀌지 않는다(ADR-0004 2절 「기능 이름 나누기」). TC-order-excel-courier-converter-i3-013 의 `multi_market_preregister` 단언과 첫 증분 사전 등록 시험은 그대로 green 이어야 한다.
- **옮기는 task**: 위 이전 시험 고치기는 QA 인수 시험 task 몫이다. 어느 task 가 맡을지는 S4a 계획이 정한다.
- 이번 에픽의 TC 는 TC-008 을 빼면 모두 이번 증분이 더하는 동작(견본 매핑 패널·`preset_mapping` 저장·파생 이벤트·배포 전 검사·「비워 두기」 선택지)을 단언하므로 작성 task 에서 red 로 시작한다. TC-008 은 이미지를 바꾸지 않는 이번 증분에서 지금 동작이 그대로인지 보므로 `baseline: green` 이다.

## 6. ADR-0004 2절 「TC-…-i3-008 의 기대 출처」(원문)

- **TC-order-excel-courier-converter-i3-008 의 기대 출처**(spec N절이 넘긴 것): 운영 주소를 넘긴 빌드에서만 `og:image` 출처를 본다. 기대 출처는 그 빌드에 넘긴 `SDLC_SITE_URL` 값이다. 인수 시험 준비 단계가 `SDLC_SITE_URL=https://songjang-excel.web.app` 로 따로 만든 배포용 빌드 사본(`.ultra/out-release`, 7절 CIC-0020)을 읽는다. 환경값 없는 빌드의 `localhost` 출처를 기대하는 단언은 더 두지 않는다.

## 7. analytics-spec 매개변수 표(원문)

| 매개변수 | 값 |
|---|---|
| direction | `to_courier`(주문 → 택배사 양식), `to_market`(송장 회신 → 마켓 양식) |
| market | `smartstore`·`coupang`·`11st`·`gmarket`·`auction`·`other` |
| courier | `cj`·`epost`·`hanjin`·`logen`·`lotte`·`other` |
| row_count | 결과 엑셀의 데이터 행 수(머리글 제외, 정수) |
| mapping_source | `saved`(저장한 매핑을 고치지 않고 씀), `new`(새로 정하거나 고침) |
| feature | `multi_market`, `bundle`, `preset_mapping`(견본 매핑 알림, 이번 증분에 더한 값) |
| place | `result`, `mappings` |
| pair_count | 마켓·택배사 짝 수(0 이상 정수) |
| result | `ok`, `invalid` |
