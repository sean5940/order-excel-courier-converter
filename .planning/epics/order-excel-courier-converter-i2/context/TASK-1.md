# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 화면 문구·상태·UX Key 는 `brief.md` 4.1·4.2, UXDR 은 4.4·4.5, 디자인 토큰은 4.6 이다. 시험 공통 전략(GA4 수집 기록·Key 찾기·시험 자료)은 `context/TASK-0d.md` 2절, ADR-0002 6절 시그니처 전체는 `context/TASK-0a.md` 2절에 있다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `epics/order-excel-courier-converter-i2/test-plan.md` | `165d01a69401c916df886869204cfd38474e961f` |
| Product `decisions/adr/0002-browser-decrypt-pair-store.md` | `82b6916f1adb22a6e155367c249ce9b6d21db1f0` |
| Product `epics/order-excel-courier-converter-i2/analytics-spec.md` | `24fd36ac01e1ddd44edb8692b9c4c28f1b1a3cf2` |

## 2. 이 task 가 green 으로 만드는 TC 원문

### TC-order-excel-courier-converter-i2-001 맞는 암호로 암호 파일이 열려 변환까지 끝난다
verifies: AC-order-excel-courier-converter-i2-001; observes: EVT-order-excel-courier-converter-i2-01, EVT-order-excel-courier-converter-i2-02, EVT-order-excel-courier-converter-i2-03, EVT-order-excel-courier-converter-i2-04; oracle: integration

- 전제: 비운 브라우저 컨텍스트(localStorage 없음). GA4 수집 기록 준비. 주문 엑셀은 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 에 20행(연락처는 `010` 으로 시작하는 문자열 셀)이고 암호 `tc001-암호` 로 Agile 암호화한 `잠긴주문-TC001.xlsx` 다. 택배사 견본은 머리글 행만 있는 `받는분성명·받는분전화번호·받는분주소·고객주문번호·품목명` 이다. 페이지 시작 전에 `addInitScript` 로 `01.progress` 가 DOM 에 나타날 때의 글자를 모두 기록하는 MutationObserver 를 단다.
- 동작: `/` 를 열고 동의를 수락한다. `01.market_select` 에서 스마트스토어, `01.courier_select` 에서 CJ대한통운을 고른다. `01.order_upload` 로 암호 파일을 올린다. `01.password_input` 에 `tc001-암호` 를 넣고 `01.unlock_button` 을 누른다. `01.template_upload` 로 견본을 올리고 `01.mapping_panel` 에서 받는분성명←수취인명, 받는분전화번호←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호 를 고르고 `01.convert_button` 을 누른다.
- 관측 결과:
  - 암호 파일을 올린 직후 `01.password_panel` 이 보이고 `01.password_title` 이 「암호가 걸린 파일이에요」 이며 `01.mapping_panel`·`01.convert_button` 은 보이지 않는다. 수집 기록에 `file_locked`(`ep.direction=to_courier`, `ep.market=smartstore`)가 한 건 있다.
  - 「파일 열기」 뒤 진행 표시 기록에 「파일을 여는 중」 이 있다. 이어 `01.password_panel` 이 사라지고 수집 기록에 `file_unlocked`(`ep.direction=to_courier`, `ep.market=smartstore`)가 한 건 생긴다. `01.mapping_panel` 이 견본을 올린 뒤 보인다.
  - 내려받은 파일의 첫 행이 견본 머리글 다섯과 같은 순서이고 데이터 행이 20개이며, 행 i 의 받는분전화번호·고객주문번호·받는분성명·받는분주소가 원본 행 i 의 값과 글자 그대로 같다.
  - 수집 기록에 `convert_complete`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`, `ep.mapping_source=new`)가 한 건 있고 그 뒤에 `locked_convert`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`)가 한 건 있다. 시험이 끝날 때 `file_locked` 는 여전히 한 건이다(파일마다 한 번).
  - 같은 페이지에 서비스 이름 「송장 엑셀 변환기」 가 보인다(release.json `/` 스모크 문구).

### TC-order-excel-courier-converter-i2-002 틀린 암호와 풀 수 없는 암호 방식에 원인과 다음 행동이 보이고 내려받기가 없다
verifies: AC-order-excel-courier-converter-i2-002; observes: EVT-order-excel-courier-converter-i2-01, EVT-order-excel-courier-converter-i2-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 입력 둘: (가) TC-001 과 같은 꼴의 5행 주문 엑셀을 암호 `tc002-맞음` 으로 Agile 암호화한 `잠긴주문-TC002.xlsx`, (나) `EncryptionInfo` 판 3.2(Standard) 머리를 둔 컨테이너 `옛방식-TC002.xlsx`. 택배사 견본은 TC-001 과 같다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/` 를 열고 동의를 수락한 뒤 스마트스토어·CJ대한통운을 고르고 `01.template_upload` 로 견본을 먼저 올린다. `01.order_upload` 로 (가) 를 올리고 `01.password_input` 에 `tc002-틀림` 을 넣어 `01.unlock_button` 을 누른다.
  2. `01.password_error` 가 보이고 문구가 「암호가 맞지 않아요. 다시 넣어 주세요.」 다. `01.password_panel` 과 `01.password_input` 이 그대로 보이고 입력란 값이 빈 문자열이다. 파일 칸에 고른 파일 이름 「잠긴주문-TC002.xlsx」 가 남아 있다. `01.mapping_panel`·`01.convert_button` 이 보이지 않고 5초 동안 download 이벤트가 0건이다. `file_unlocked` 수집 기록이 0건이다.
  3. 같은 입력란에 `tc002-맞음` 을 넣고 `01.unlock_button` 을 누른다. `01.password_panel` 이 사라지고 `01.mapping_panel` 이 보이며 `file_unlocked` 가 한 건 생긴다(다시 넣을 수 있음).
  4. 새 브라우저 컨텍스트에서 `/` 를 열고 동의를 수락한 뒤 스마트스토어·CJ대한통운을 고르고 견본을 올린다. `01.order_upload` 로 (나) 를 올린다. 암호를 넣지 않은 채 `01.unsupported_guide` 가 보이고 `01.unsupported_title` 이 「이 파일의 암호 방식은 여기서 열 수 없어요」 이며 패널 안에 「엑셀에서 암호를 풀어 다시 저장하면 바로 변환할 수 있어요.」·「엑셀에서 파일을 열고 암호를 넣어요.」·「암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.」·「새로 저장한 파일을 여기에 다시 올려요.」 와 `01.reupload_button`(「파일 다시 올리기」)이 있다. `01.password_input`·`01.mapping_panel`·`01.convert_button` 이 보이지 않고 5초 동안 download 이벤트가 0건이다. 수집 기록에 `file_locked`(`ep.direction=to_courier`)가 한 건 있고 `file_unlocked` 는 0건이다.

### TC-order-excel-courier-converter-i2-003 암호와 셀 값이 요청·localStorage·이벤트 매개변수에 없다
verifies: AC-order-excel-courier-converter-i2-003; observes: EVT-order-excel-courier-converter-i2-01, EVT-order-excel-courier-converter-i2-02, EVT-order-excel-courier-converter-i2-04; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 주문 엑셀(TC-001 꼴 10행)과 송장 회신 파일(머리글 `고객주문번호·받는분성명·운송장번호` 10행)의 셀 값은 이 TC 표지(`ORD-TC003-…`·`수취인TC003…`·`010-3003-…`·`TC003로 …`·`TRK-TC003-…`)를 쓰고 둘 다 암호 `pw-TC003-열쇠` 로 Agile 암호화한다. 견본은 TC-001 의 택배사 견본과 머리글 행만 있는 마켓 견본 `주문번호·택배사·송장번호` 다. `page.on('request')` 로 페이지가 낸 모든 요청의 URL·헤더·본문을 기록한다(GA4 가로채기 요청 포함).
- 동작: `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운을 고른 뒤 암호 주문 엑셀을 올려 암호로 열고 견본을 올려 TC-001 과 같은 매핑으로 변환한다. `convert_complete` 가 기록되기를 기다린 뒤 `01.nav_reverse` 로 `/reverse` 로 간다. 「새 짝 만들기」(짝이 이미 있으므로)를 고르고 쿠팡·한진을 고른 뒤 암호 회신 파일을 올려 같은 암호로 열고 마켓 견본을 올려 주문번호←고객주문번호, 송장번호←운송장번호 로 변환한다. 끝나면 `page.evaluate` 로 localStorage·sessionStorage 의 모든 키와 값을 읽는다.
- 관측 결과:
  - 기록한 요청 가운데 URL(퍼센트 디코딩 뒤)·헤더·본문에 암호 `pw-TC003-열쇠`(원문과 퍼센트 인코딩 꼴)나 표지 셀 값(수취인 이름·전화·주소·주문번호·운송장번호) 가운데 하나라도 든 요청이 0건이다.
  - localStorage 의 어떤 키나 값에도 암호와 표지 셀 값이 없다. sessionStorage 도 같다.
  - 수집 기록의 모든 이벤트에서 `ep.`·`epn.` 매개변수 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature` 밖에 없다.
  - 수집 기록에 `file_locked`·`file_unlocked`·`convert_complete` 가 각각 두 건(direction to_courier·to_market) 있다. 두 번의 「파일 열기」 뒤 `01.password_input`·`02.password_input` 값이 빈 문자열이다.

### TC-order-excel-courier-converter-i2-004 두 번째 짝을 저장해도 첫 짝이 남고 고른 짝의 매핑이 적용된다
verifies: AC-order-excel-courier-converter-i2-004; observes: EVT-order-excel-courier-converter-i2-04, EVT-order-excel-courier-converter-i2-06; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 스마트스토어 주문 엑셀은 TC-001 머리글(암호 없음) 20행, 쿠팡 주문 엑셀은 머리글 `주문번호·받는사람·받는사람전화·받는사람주소·노출상품명` 15행이다. 택배사 견본은 CJ대한통운용 TC-001 견본과 한진용 `수하인명·수하인전화·수하인주소·주문번호` 둘이다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/` 에서 동의를 수락하고 `01.pair_select` 가 없는 것을 본 뒤 스마트스토어·CJ대한통운으로 TC-001 과 같은 매핑을 정해 변환한다. `pair_add` 수집 기록이 0건이다(첫 짝).
  2. `01.pair_select` 가 보이고 선택지에 「스마트스토어와 CJ대한통운」 과 「새 짝 만들기」 가 있다. 「새 짝 만들기」 를 고르고 쿠팡·한진을 고른 뒤 쿠팡 주문 엑셀과 한진 견본을 올린다. `01.new_pair_note` 가 「변환하면 이 짝의 열 맞춤이 새로 저장돼요. 저장한 다른 짝은 그대로 남아요.」 다. 수하인명←받는사람, 수하인전화←받는사람전화, 수하인주소←받는사람주소, 주문번호←주문번호 로 정해 변환한다. 수집 기록에 `pair_add`(`ep.market=coupang`, `ep.courier=hanjin`)가 한 건 있고 `convert_complete` 뒤에 기록된다.
  3. 페이지를 다시 연다. `01.pair_select` 선택지에 「스마트스토어와 CJ대한통운」·「쿠팡과 한진」·「새 짝 만들기」 가 있다. 「스마트스토어와 CJ대한통운」 을 고르고 스마트스토어 주문 엑셀(같은 머리글, 다른 표지 값 12행)만 `01.order_upload` 로 올린다. 견본은 올리지 않는다.
  4. `01.saved_notice` 가 「저장해 둔 열 맞춤을 불러왔어요」 로 보이고 `01.mapping_panel` 은 보이지 않으며 `01.template_upload`·`01.market_select` 가 보이지 않는다. `01.convert_button` 을 누르면 내려받은 파일 첫 행이 CJ대한통운 견본 머리글이고 데이터 행이 12개이며 행 i 의 받는분전화번호가 원본 행 i 의 수취인연락처와 같다. 이번 `convert_complete` 가 `ep.mapping_source=saved`·`ep.market=smartstore`·`ep.courier=cj` 다. 시험 전체에서 `pair_add` 는 한 건이다.

### TC-order-excel-courier-converter-i2-005 송장 회신→마켓 변환에서 고른 짝의 매핑이 적용된다
verifies: AC-order-excel-courier-converter-i2-005; observes: EVT-order-excel-courier-converter-i2-04, EVT-order-excel-courier-converter-i2-06; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. CJ대한통운 회신 파일은 머리글 `고객주문번호·받는분성명·운송장번호` 20행, 한진 회신 파일은 머리글 `주문번호·수하인명·송장번호` 20행이다(두 짝이 서로 다른 머리글이라 다른 짝의 매핑이 적용되면 빠진 열 오류가 난다). 스마트스토어 마켓 견본은 `상품주문번호·택배사·송장번호`, 쿠팡 마켓 견본은 `주문번호·택배사·운송장번호` 의 머리글 행만 있는 파일이다.
- 동작: `/reverse` 를 열고 동의를 수락한다. 스마트스토어·CJ대한통운을 고르고 CJ 회신 파일과 스마트스토어 견본으로 상품주문번호←고객주문번호, 송장번호←운송장번호 를 정해 변환한다. 이어 「새 짝 만들기」 로 쿠팡·한진을 고르고 한진 회신 파일과 쿠팡 견본으로 주문번호←주문번호, 운송장번호←송장번호 를 정해 변환한다. 페이지를 다시 열어 `02.pair_select` 에서 「쿠팡과 한진」 을 고르고 한진 회신 파일(같은 머리글, 다른 표지 값 20행, 송장번호가 행마다 다르다)만 `02.reply_upload` 로 올린 뒤 `02.convert_button` 을 누른다.
- 관측 결과: 마지막 업로드 뒤 `02.saved_notice` 가 「저장해 둔 열 맞춤을 불러왔어요」 로 보이고 `02.mapping_panel`·`02.error_panel` 이 보이지 않는다. 내려받은 파일의 첫 행이 `주문번호·택배사·운송장번호` 이고 데이터 행이 20개이며 행 i 의 (주문번호, 운송장번호) 쌍이 회신 파일 행 i 의 (주문번호, 송장번호)와 글자 그대로 같다. 마지막 `convert_complete` 가 `ep.direction=to_market`·`ep.market=coupang`·`ep.courier=hanjin`·`ep.mapping_source=saved` 다. 수집 기록에 `pair_add`(`ep.market=coupang`, `ep.courier=hanjin`)가 한 건 있다. 페이지에 단계 탭 문구 「송장을 마켓 양식으로」 가 보인다(release.json `/reverse` 스모크 문구).

### TC-order-excel-courier-converter-i2-008 열이 빠진 파일에서 새 매핑으로 넘어가 저장본이 바뀐다
verifies: AC-order-excel-courier-converter-i2-008; observes: EVT-order-excel-courier-converter-i2-04, EVT-order-excel-courier-converter-i2-06; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. TC-001 꼴(암호 없음) 주문 엑셀과 택배사 견본. 열이 빠진 파일은 `수취인연락처` 대신 `휴대폰` 열을 둔 `주문번호·수취인명·휴대폰·배송지주소·상품명` 8행이다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운으로 TC-001 과 같은 매핑을 정해 변환한다.
  2. 같은 짝(「스마트스토어와 CJ대한통운」)으로 열이 빠진 파일을 `01.order_upload` 로 올린다. `01.error_panel` 이 보이고 `01.error_title` 이 「필요한 열을 찾지 못했어요」 이며 패널 글자에 「수취인연락처」 가 든다. `01.remap_button` 이 「열 맞춤 새로 정하기」, `01.reupload_button` 이 「파일 다시 올리기」 로 보인다. `01.convert_button` 이 보이지 않는다.
  3. `01.remap_button` 을 누른다. 견본을 다시 올리지 않았는데 `01.mapping_panel` 이 견본 머리글(받는분성명·받는분전화번호·받는분주소·고객주문번호·품목명) 행으로 보인다. 받는분전화번호←휴대폰 과 나머지 열을 정해 변환한다. 내려받은 파일 행 i 의 받는분전화번호가 원본 행 i 의 휴대폰 값과 같다. 이번 `convert_complete` 가 `ep.mapping_source=new` 이고 시험 전체에서 `pair_add` 가 0건이다(같은 짝을 바꿈).
  4. 페이지를 다시 열고 같은 짝으로 열이 빠진 그 파일을 다시 올린다. `01.error_panel` 이 보이지 않고 `01.saved_notice` 가 보이며 `01.mapping_panel` 이 보이지 않는다. 변환하면 받는분전화번호가 휴대폰 값이고 `convert_complete` 가 `ep.mapping_source=saved` 다.

### TC-order-excel-courier-converter-i2-009 첫 변환 다음 날부터 7일 안의 저장 매핑 변환에만 재변환 이벤트가 난다
verifies: AC-order-excel-courier-converter-i2-004; observes: EVT-order-excel-courier-converter-i2-04, EVT-order-excel-courier-converter-i2-05; oracle: integration

- 전제: 브라우저 컨텍스트 시간대 `Asia/Seoul`. Playwright `page.clock` 으로 시계를 2026-12-01 10:00(KST)에 둔다. GA4 수집 기록 준비. 파일은 TC-001 꼴(암호 없음)이다.
- 동작과 관측 결과:
  1. 스마트스토어·CJ대한통운으로 새 매핑을 정해 변환한다. `repeat_convert` 가 0건이다.
  2. 같은 날 21:00 으로 옮겨 `01.pair_select` 의 「스마트스토어와 CJ대한통운」 으로(고치지 않고) 다시 변환한다. `convert_complete`(`ep.mapping_source=saved`)는 나지만 `repeat_convert` 는 0건이다(첫 변환 날 당일).
  3. 2026-12-02 09:00 으로 옮겨 같은 짝으로 변환한다. `repeat_convert` 가 한 건이고 `ep.direction=to_courier`·`ep.market=smartstore`·`ep.courier=cj`·`epn.row_count=20` 이며 그 `convert_complete` 뒤에 기록된다.
  4. 2026-12-02 10:00 에 `01.edit_mapping` 으로 열 하나를 바꿔 변환한다. `convert_complete` 가 `ep.mapping_source=new` 이고 `repeat_convert` 는 이 단계에서 늘지 않는다.
  5. 2026-12-10 09:00(첫 변환 다음 날부터 7일이 지난 날)으로 옮겨 같은 짝으로 변환한다. `repeat_convert` 는 이 단계에서 늘지 않는다.

### TC-order-excel-courier-converter-i2-010 암호 파일을 고른 날의 변환에만 locked_convert 가 난다
verifies: AC-order-excel-courier-converter-i2-001; observes: EVT-order-excel-courier-converter-i2-01, EVT-order-excel-courier-converter-i2-03; oracle: integration

- 전제: 브라우저 컨텍스트 시간대 `Asia/Seoul`. `page.clock` 으로 2026-12-01 23:50(KST)에 둔다. GA4 수집 기록 준비. TC-001 꼴 암호 주문 엑셀과 같은 머리글의 암호 없는 주문 엑셀.
- 동작과 관측 결과:
  1. 스마트스토어·CJ대한통운을 고르고 암호 없는 주문 엑셀로 새 매핑을 정해 변환한다. `convert_complete` 는 나지만 `locked_convert` 는 0건이다(그날 `file_locked` 없음).
  2. 23:55 에 같은 짝으로 암호 주문 엑셀을 올린다. `file_locked` 가 한 건 생긴다. 암호를 넣어 열지 않고 `01.reupload_button`(「다른 파일 올리기」)으로 암호 없는 주문 엑셀을 올려 변환한다. `locked_convert` 가 한 건이고 그 `convert_complete` 뒤에 기록된다(같은 날 암호 파일을 골랐다).
  3. 2026-12-02 00:05 로 옮겨 암호 없는 주문 엑셀로 같은 짝을 변환한다. `locked_convert` 는 이 단계에서 늘지 않는다(Asia/Seoul 날짜가 바뀌었다).
  4. 시험이 끝날 때 localStorage 의 `oecc.locked_day.v1` 값이 `2026-12-01` 꼴 날짜 문자열 하나다.

### TC-order-excel-courier-converter-i2-012 스마트스토어에서 내려받은 실제 암호 주문 엑셀이 열린다
verifies: AC-order-excel-courier-converter-i2-001; oracle: device_manual; web-path: /

- 전제: 사람이 스마트스토어 판매자센터(발주확인/발송관리)에서 자기 판매자 암호로 내려받은 실제 주문 엑셀 하나. 파일과 암호는 저장소·서명·스크린샷에 남기지 않는다. 확인은 S4b 구현이 머지된 정적 빌드를 로컬에서 띄운 `/`(또는 미리보기 배포)에서 데스크톱 Chrome 최신판으로 한다. 자동 시험은 xlsx-populate 가 만든 Agile 파일만 보므로 실제 파일의 암호 방식(venture-brief A-order-excel-courier-converter-i2-10, ADR-0002 3절 Risks 첫 줄)은 이 TC 만 본다.
- 동작: 마켓 스마트스토어, 쓰는 택배사를 고르고 그 파일을 올린다. 암호 패널이 보이면 판매자 암호를 넣어 「파일 열기」 를 누르고 택배사 견본으로 변환한다.
- 관측 결과: 암호 패널(「암호가 걸린 파일이에요」)이 보이고 「풀 수 없는 방식」 안내가 아니다. 맞는 암호로 열려 열 맞추기 단계로 넘어가고 내려받은 엑셀의 행 수가 원본 주문 수와 같다. 서명에는 결과(열림·unsupported·틀린 암호로 판정됨 가운데 하나)와 확인한 날짜만 적는다. unsupported 면 fail 로 서명하고 ADR-0002 4절 B(Standard 지원)를 결정으로 올린다.

## 3. ADR-0002 2절 결정(원문, 이 task 에 해당하는 항목)

**결정**: 암호 해제는 새 라이브러리 없이 `lib/excel/decrypt.ts` 가 ECMA-376 Agile 복호를 Web Crypto(SHA-512·AES-CBC)로 직접 하고 컨테이너는 이미 고정한 SheetJS 의 `XLSX.CFB` 로 읽으며, 매핑 저장은 짝(마켓·택배사) 단위의 localStorage 키 하나 `oecc.mappings.v2` 로 바꾸고 v1 저장본은 처음 읽을 때 옮긴다.

- **암호 방식 판별**(AC-order-excel-courier-converter-i2-001·002): `encryptionKind(data)` 가 파일을 CFB 로 열어 `EncryptionInfo` 스트림 머리 판(major 4, minor 4, flags 0x40)이면 `agile`, `EncryptionInfo`·`EncryptedPackage` 가 있지만 판이 다르거나(Standard 3.2·4.2, Extensible) 머리를 읽을 수 없거나, `.xls` 의 `Workbook` 스트림에 FILEPASS 레코드가 있으면 `unsupported`, 암호가 없으면 `null` 이다. 판별은 암호를 받기 전에 하므로 `unsupported` 는 바로 안내 패널을 보인다(UX-01 unsupported). `crypto.subtle` 이 없는 환경(보안 문맥이 아닌 주소)도 `unsupported` 로 본다.
- **Agile 복호**: 순서는 MS-OFFCRYPTO 2.3.4.10~2.3.4.15 다. `EncryptionInfo` 의 XML 에서 `keyData`(saltValue·blockSize 16·keyBits 256·hashAlgorithm SHA512)와 `p:encryptedKey`(spinCount·saltValue·encryptedVerifierHashInput·encryptedVerifierHashValue·encryptedKeyValue)를 읽는다. H0 = SHA-512(salt + 암호 UTF-16LE), Hn = SHA-512(n 의 LE32 + Hn-1) 를 spinCount 번 돈 뒤 블록 키 셋(`fea7d2763b4b9e79`·`d7aa0f6d3061344e`·`146e0be7abacd0d6`)으로 각각 키를 만들어 검증값 둘과 패키지 키를 푼다. 검증 입력을 SHA-512 한 값이 검증 해시와 다르면 `wrong_password` 다. 패키지는 앞 8바이트가 원래 길이(LE64)이고 4096바이트 조각마다 IV = SHA-512(keyData.salt + 조각 번호 LE32) 앞 16바이트로 푼다. 다 풀면 원래 길이로 자르고 그 바이트를 기존 `parseDataFile` 에 넘긴다. 무결성 HMAC(`dataIntegrity`)은 검사하지 않는다(엑셀이 만든 파일을 사용자가 직접 올리는 경로라 위변조 탐지의 이득이 없다).
- **Web Crypto 의 CBC 덧붙임 처리**: Web Crypto 의 AES-CBC 복호는 PKCS#7 덧붙임을 요구하는데 Agile 조각에는 덧붙임이 없다. 조각마다 마지막 암호문 블록을 IV 로 16바이트 `0x10` 을 AES-CBC 암호화한 결과의 앞 16바이트를 뒤에 붙여 복호하면 덧붙임 블록이 정상으로 벗겨지고 원래 평문만 남는다. 이 처리는 `decrypt.ts` 안의 내부 함수 하나에 모은다.
- **암호 다루기**(REQ-order-excel-courier-converter-i2-002, AC-order-excel-courier-converter-i2-003): 암호 입력란은 비제어 입력(`ref`)이고 「파일 열기」 를 누른 순간 값을 읽어 `unlockWorkbook` 에 넘긴 뒤 성공·실패와 상관없이 입력란을 비운다. 암호는 React 상태·localStorage·sessionStorage·URL·이벤트·콘솔 어디에도 두지 않는다. 풀린 바이트와 셀 값도 지금처럼 메모리에만 둔다. 복호는 네트워크를 쓰지 않으므로 CSP(`connect-src`)는 ADR-0001 그대로다. ESLint 에 `no-console`(error)을 더해 암호·셀 값이 콘솔로 새는 경로를 막는다.
- **여는 중 표시**(AC-order-excel-courier-converter-i2-001): spinCount 100000 의 해시 반복은 `await crypto.subtle.digest` 를 차례로 부르므로 메인 스레드를 오래 막지 않는다. 그동안 암호 패널은 「파일을 여는 중」 진행 표시를 보인다. 시간 기준값은 두지 않는다(spec N절).
- **짝 저장본 v2**(AC-order-excel-courier-converter-i2-004·005): 키 `oecc.mappings.v2` 하나에 `{ version: 2, pairs: [...] }` 를 둔다. 짝 id 는 `<market>:<courier>` 이고 짝마다 방향별 저장 매핑(원본 머리글·견본 머리글·열 짝 목록, ADR-0001 의 `ColumnMapping` 그대로)과 마지막으로 쓴 시각을 둔다. 변환을 마치면 그 짝·그 방향 매핑을 저장(있으면 바꾸고 없으면 더함)하고 마지막으로 쓴 시각을 고친다. 셀 값은 지금처럼 저장하지 않는다. 짝 수에 상한은 없다.
- **`pair_add` 조건**(AC-order-excel-courier-converter-i2-004): `savePairMapping` 이 저장 전에 매핑이 하나라도 있는 짝이 하나 이상 있었고 이번 저장으로 새 짝이 생겼을 때만 `pairAdded: true` 를 돌려주고 화면이 그때 `pair_add` 를 한 번 보낸다. 이미 있는 짝에 다른 방향을 더하거나 같은 짝을 바꾸면 보내지 않는다(UX-02 default).
- **v1 옮기기**(REQ-order-excel-courier-converter-i2-005, AC-order-excel-courier-converter-i2-006): `loadStore` 가 v2 키가 없을 때만 v1 두 키(ADR-0001 6절 `SavedMapping` 꼴)를 읽어 각각 그 마켓·택배사 짝의 그 방향으로 옮기고(두 방향이 같은 짝이면 한 짝으로 합친다, 마지막으로 쓴 시각은 `savedAt`) v2 를 쓴다. v1 키는 지우지 않는다. 배포를 되돌리면 이전 판이 v1 을 그대로 읽게 하려는 것이다. v2 가 한 번 생기면 다시 옮기지 않으므로 관리 화면에서 지운 매핑이 v1 에서 되살아나지 않는다(AC-order-excel-courier-converter-i2-007).
- **저장 공간 오류**(UX-03 error): localStorage 접근이 예외를 던지면(개인 정보 보호 창, 사이트 데이터 차단, 용량 초과) 저장 함수는 `{ ok: false, reason: 'storage_unavailable' }` 를 돌려준다. 변환 화면은 변환과 내려받기를 그대로 하고 저장만 건너뛴다(ADR-0001 과 같다). 관리 화면은 오류 패널을 보인다. v2 JSON 이 깨졌으면 빈 저장본으로 읽고 다음 저장 때 덮는다.
- **저장한 매핑 적용과 빠진 열**(AC-order-excel-courier-converter-i2-004·005·008): 고른 짝에 그 방향 매핑이 있으면 `matchStored(stored, 올린 파일 머리글)` 이 저장한 원본 열이 모두 있으면 `applied`, 빠진 열이 있으면 `missing`(빠진 열 이름 목록)이다. 열이 더 있거나 순서만 달라도 `applied` 다(UX-01 N절). 「열 맞춤 새로 정하기」 는 저장한 견본 머리글과 올린 파일 머리글로 `suggestMapping` 을 다시 돌려 열 맞추기 패널을 연다. 변환을 마치면 그 짝·그 방향 매핑이 새것으로 바뀌고 `mapping_source` 는 new 다.
- **짝 이름**: 「<마켓>와 <택배사>」 의 조사는 고정 목록 라벨마다 받침으로 미리 정한 값을 쓴다(`pairLabel`, 스마트스토어와·쿠팡과·11번가와·G마켓과·옥션과·기타와).
- **지표**(AC-order-excel-courier-converter-i2-003, analytics-spec): 이벤트는 여전히 `lib/analytics.ts` 의 `track` 하나로만 보내고 매개변수 키 허용 목록 여섯(ADR-0001)은 바꾸지 않는다. 새 이벤트는 `file_locked`·`file_unlocked`·`pair_add` 와 판정용 파생 이벤트 `locked_convert`·`multi_market_preregister` 다. `file_locked` 는 `encryptionKind` 가 `null` 이 아닌 파일을 고를 때마다 한 번이고 market 은 고른 짝의 마켓, 짝이 없으면 마켓 선택 상자 값, 그것도 없으면 `other` 다. `locked_convert` 는 `file_locked` 를 보낸 날(Asia/Seoul 날짜, localStorage `oecc.locked_day.v1` 에 날짜만 적는다)과 같은 날 변환을 마칠 때 `convert_complete` 바로 뒤에 보낸다. MET-order-excel-courier-converter-i2-01 의 분자 「file_locked 사용자 가운데 같은 날 convert_complete 를 보낸 사용자」 를 GA4 사용자 수로 그대로 세려는 것이다(ADR-0001 의 `repeat_convert` 와 같은 방식). `multi_market_preregister` 는 `preregister_submit` 이 feature multi_market 으로 성공했을 때 바로 뒤에 한 번 더 보낸다(MET-order-excel-courier-converter-i2-04 분자).
- **동의**: ADR-0001 그대로다. 동의 전에는 GA4 를 부르지 않고 새 이벤트도 같은 메모리 큐를 탄다.
- **UX Key**: 코드의 `data-ux-key` 는 이번 증분 레지스트리(`ux.order_excel_courier_converter_i2.*`) 값으로 바꾼다. 요소 하나에 값이 하나라 이전 증분 Key 를 쓰는 인수 시험은 옮겨야 한다(UXDR-0003 N절). 잠긴 기능 버튼 둘과 `/pricing` 은 이전 Key 를 그대로 둔다.
- **시험 자료**: Agile 암호 파일은 Node 에서 devDependency `xlsx-populate@1.21.0`(MIT)의 `outputAsync({ password })` 로 시험 때 만든다. 이 패키지는 앱 번들에 들지 않는다(ESLint `no-restricted-imports` 로 `app/`·`components/`·`lib/` 에서 막는다). 풀 수 없는 방식 파일은 `XLSX.CFB` 로 `EncryptionInfo` 머리를 Standard(3.2)로 쓴 컨테이너를 만든다. 단위 시험의 `unlockWorkbook` 은 Node 20 이상의 `globalThis.crypto.subtle` 로 돈다.

6절 시그니처는 `context/TASK-0a.md` 2절이다. 이 task 가 채우는 것: `decrypt.ts` 전부, `read.ts` 의 두 갈래와 `isEncryptedWorkbook`, `mapping-store.ts` 의 v2 함수 전부·`recordLocked`·`isLockedDay`·`saveMapping`·`matchSaved` 없애기, `catalog.ts` 의 `pairLabel`, `ConvertScreen`·`PasswordPanel`.

## 4. analytics-spec 이벤트(원문, EVT-01~06)

모든 이벤트는 `apps/web/lib/analytics.ts` 의 `track` 하나로만 보낸다(ADR-0002 6절). 매개변수 키는 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature` 여섯 밖에 없다(AC-order-excel-courier-converter-i2-003).
값은 모두 고정 열거값이거나 0 이상 정수다. 암호·파일 이름·머리글·셀 값·이메일은 어떤 이벤트에도 싣지 않는다.

### EVT-order-excel-courier-converter-i2-01 암호 걸린 파일을 골랐다
instruments: MET-order-excel-courier-converter-i2-01; event-name: file_locked; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`(`/` 는 to_courier, `/reverse` 는 to_market)·`market`(고른 짝의 마켓, 짝이 없으면 마켓 선택 상자 값, 그것도 없으면 `other`).
세는 시점: 고른 파일의 암호 표지를 알아챈 순간(`encryptionKind` 가 `agile` 이나 `unsupported`) 파일을 고를 때마다 한 번. 이때 이 브라우저에 그날 날짜(Asia/Seoul)를 `oecc.locked_day.v1` 에 적는다(EVT-03 의 조건). 날짜 밖의 값은 적지 않는다.

### EVT-order-excel-courier-converter-i2-02 맞는 암호로 파일이 열렸다
instruments: MET-order-excel-courier-converter-i2-01; event-name: file_unlocked; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`·`market`(EVT-01 과 같은 규칙).
세는 시점: 「파일 열기」 뒤 복호가 성공해 매핑 단계로 넘어갈 때 한 번. 틀린 암호·풀 수 없는 방식이면 보내지 않는다. MET-01 이 어디서 막히는지 가르는 보조 분해에만 쓴다.

### EVT-order-excel-courier-converter-i2-03 암호 파일을 고른 날 변환을 끝냈다
instruments: MET-order-excel-courier-converter-i2-01; event-name: locked_convert; trigger-path: /; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: `direction`·`market`·`courier`·`row_count`.
세는 시점: 변환을 마쳐 `convert_complete` 를 보낸 바로 뒤, 이 브라우저에 적힌 `file_locked` 날짜가 오늘(Asia/Seoul)이면 한 번 더 보낸다. MET-01 의 분자 「file_locked 사용자 가운데 같은 날 convert_complete 를 보낸 사용자」 를 GA4 사용자 수로 그대로 세려고 둔 파생 이벤트다(ADR-0002 2절). North Star(MET-01)의 분자라 GA4 전환으로 표시한다.

### EVT-order-excel-courier-converter-i2-04 변환을 끝냈다(결과 엑셀 내려받기 시작)
instruments: MET-order-excel-courier-converter-i2-02, MET-order-excel-courier-converter-i2-03; event-name: convert_complete; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`·`market`·`courier`·`row_count`·`mapping_source`.
세는 시점: 이전 증분과 같다. 변환 버튼으로 결과 엑셀 내려받기가 시작된 직후 한 번. 짝을 고르고 저장한 매핑을 고치지 않고 쓰면 `mapping_source` 가 saved, 새로 정하거나 「열 맞춤 새로 정하기」 로 바꾸면 new 다. `/reverse` 에서도 같은 이름으로 난다.

### EVT-order-excel-courier-converter-i2-05 첫 변환 다음 날부터 7일 안에 저장된 매핑으로 다시 변환했다
instruments: MET-order-excel-courier-converter-i2-03; event-name: repeat_convert; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`·`market`·`courier`·`row_count`.
세는 시점: 이전 증분과 같다. `convert_complete` 의 `mapping_source` 가 saved 이고 `oecc.first_convert.v1` 의 첫 변환 날 다음 날부터 7일 안이면 `convert_complete` 바로 뒤에 한 번.

### EVT-order-excel-courier-converter-i2-06 두 번째 이후 마켓·택배사 짝을 저장했다
instruments: MET-order-excel-courier-converter-i2-02, MET-order-excel-courier-converter-i2-04; event-name: pair_add; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `market`·`courier`(새로 저장된 짝).
세는 시점: 변환을 마쳐 매핑을 저장할 때 저장 전 이 브라우저에 짝이 하나 이상 있었고 이번 저장으로 새 짝이 생겼으면 한 번(`savePairMapping` 의 `pairAdded`). 첫 짝 저장, 이미 있는 짝에 다른 방향을 더한 것, 같은 짝을 바꾼 것은 세지 않는다(spec N. Notes). 이전 증분 저장본을 옮길 때는 보내지 않는다. `/reverse` 에서도 같은 이름으로 난다.

동의(analytics-spec 2절 원문): 동의 전에 생긴 이벤트(암호 파일을 바로 올린 첫 방문자의 `file_locked` 등)는 그 페이지 메모리에만 쥐었다가 수락하면 보내고 거절하거나 페이지를 떠나면 버린다. `oecc.locked_day.v1` 의 날짜 기록은 이벤트가 아니라 같은 브라우저의 판정 조건이라 동의와 상관없이 적고 서버로 보내지 않는다.
