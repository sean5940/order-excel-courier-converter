# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. UX Key 와 보이는 문구는 `brief.md` 4.1~4.3 이다. ADR-0002 6절 시그니처 전체는 `context/TASK-0a.md` 2절에 있다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `epics/order-excel-courier-converter-i2/test-plan.md` | `165d01a69401c916df886869204cfd38474e961f` |
| Product `decisions/adr/0002-browser-decrypt-pair-store.md` | `82b6916f1adb22a6e155367c249ce9b6d21db1f0` |
| Product `epics/order-excel-courier-converter-i2/ux/keys.md` | `1486cb726e529b276f8a9ae17f3dce9dd4fc9d05` |

## 2. test-plan 머리말과 1절 범위와 전략(원문)

S3 설계에서 QA 가 쓴다. 입력은 spec(lite PRD), UXDR-0003, UX Key 레지스트리와 화면 명세의 보이는 문구, ADR-0002 6절 시그니처(여기 없는 심볼은 ADR-0001 6절), analytics-spec 이고 구현 코드는 보지 않는다.
lite 경로라 AC 마다 TC 한 줄을 두고(TC 번호 = AC 번호, 001~008), 지표 이벤트의 발생 조건을 따로 봐야 하는 것(009~011)과 사람만 볼 수 있는 것(012·013)을 더했다.
코드 앵커: 자동 TC 는 `apps/web/test/acceptance/` 아래 vitest 시험 이름 문자열 앞머리에 TC-ID 를 둔다. 예: `test('TC-order-excel-courier-converter-i2-001 맞는 암호로 암호 파일이 열려 변환된다', ...)`.
device_manual TC 는 사람이 남기는 서명(SGN)이 앵커다.

- 모든 AC 를 인수 시험(integration)으로 본다. 시험은 CIC-0010 이 만든 정적 빌드 `apps/web/out/` 을 정적 서버로 띄우고 vitest 안에서 `playwright` chromium 으로 연다(ADR-0002 7절). `localhost` 는 보안 문맥이라 `crypto.subtle` 이 있다.
- 화면 요소는 `[data-ux-key="<Key>"]` 로만 찾는다. Key 는 `ux/keys.md` 의 값에서 `uxkey:` 를 뗀 것이다. 아래에서 `01.order_upload` 꼴은 `ux.order_excel_courier_converter_i2.01.order_upload` 를 줄여 쓴 것이다. 보이는 문구는 화면 명세(UX-…-i2-01·02·03) 「보이는 문구」 표와 견준다.
- 열 맞추기 행(`01.mapping_panel`·`02.mapping_panel`)과 관리 화면 고치기 행(`03.edit_panel`)은 Key 가 없으므로 패널 안에서 대상 열 이름 글자로 행을 찾고 그 행의 선택 상자를 고른다. 관리 화면 줄은 `03.mapping_row` 가운데 짝 이름(「스마트스토어와 CJ대한통운」)과 방향(「주문을 택배 양식으로」·「송장을 마켓 양식으로」) 글자가 든 것으로 가린다(keys.md N절).
- 저장한 짝 고르기는 `01.pair_select`·`02.pair_select` 에서 짝 이름 글자 선택지를 고른다. 새 짝은 「새 짝 만들기」 를 고른 뒤 `market_select`·`courier_select` 로 고른다(UXDR-0003 2절).
- 내려받기는 `page.waitForEvent('download')` 로 받아 SheetJS(ADR-0001 의 판)로 node 에서 다시 읽어 셀 값을 본다. 「내려받아지지 않는다」 는 해당 동작 뒤 5초 동안 download 이벤트가 0건인 것으로 본다.
- **시험 입력 파일**: 암호 없는 파일은 시험 코드가 SheetJS 로 그 자리에서 만든다. Agile 암호 파일은 SheetJS 로 만든 바이트를 devDependency `xlsx-populate`(Node)로 읽어 `outputAsync({ password })` 로 시험 안에서 만든다(ADR-0002 2절 「시험 자료」). 풀 수 없는 방식 파일은 `XLSX.CFB` 로 `EncryptionInfo`(판 3.2, Standard)와 `EncryptedPackage` 스트림을 둔 컨테이너를 만든다. 셀 값과 암호는 시험마다 다른 표지 문자열(예: 주문번호 `ORD-TC003-0001`, 수취인 `수취인TC003가`, 암호 `pw-TC003-열쇠`)을 써서 네트워크 기록과 저장소에서 찾을 수 있게 한다. 암호에 한글을 섞어 UTF-16LE 처리까지 본다.
- **v1 저장본 심기**(TC-006·007): 이전 증분 판에서 저장한 브라우저는 `page.addInitScript` 로 첫 문서 전에 localStorage 에 v1 값을 넣어 만든다. 키는 `lib/mapping-store.ts` 의 `mappingStorageKey(direction)`, 값은 같은 파일이 유지하는 `SavedMapping`(ADR-0001 6절 v1 꼴)로 시험 코드가 타입 검사를 받으며 만든다. v2 키 `oecc.mappings.v2` 는 넣지 않는다.
- **GA4 수집 기록**(지표 이벤트를 보는 TC 의 공통 준비): 빌드는 `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 이다. 시험은 페이지를 열고 쿠키 동의 배너의 `[data-sdlc-consent=accept]` 를 누른다. `page.route` 로 `https://*.google-analytics.com/g/collect*`·`https://*.analytics.google.com/g/collect*` 요청을 가로채 URL 질의와 본문(줄마다 이벤트 하나)을 기록하고 204 로 답한다. 이벤트 이름은 `en`, 매개변수는 `ep.<키>`(문자열)·`epn.<키>`(숫자)로 읽는다. 기대 이벤트는 그 이름의 수집 요청이 15초 안에 기록되는 것으로 본다. 「0건」 은 해당 동작 뒤 15초 동안 그 이름이 기록되지 않는 것이다. 이벤트 순서는 기록 순서로 본다.
- **문서 이동 경합**(이전 증분 발견 2026-11-17 TASK-1 PR #5): 내려받기 직후 다른 주소로 `page.goto` 하면 gtag 가 묶어 둔 이벤트가 빠질 수 있다. 이벤트를 단언하는 시험은 페이지를 옮기기 전에 기대 이벤트가 기록될 때까지 기다린다. 앱에 묶음 비우기를 요구하지 않는다.
- 단위 시험(CIC-0008, `apps/web/**/*.test.ts(x)`, Agile 복호·저장본 v2·`matchStored` 등)은 구현 task 가 자유롭게 둔다. TC 로 세지 않는다.
- spec 에 NFR 이 없어 3절은 비어 있다.
- 각 TC 의 단언은 자기 화면과 자기 AC(과 observes 로 이은 EVT)의 관측값만 본다. 다른 task 가 채울 상수·함수 값을 공통 머리 단언으로 견주지 않는다.

## 3. TC 원문(001~011)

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

### TC-order-excel-courier-converter-i2-006 옮겨 온 매핑이 관리 화면에 보이고 고친 매핑이 다음 변환에 쓰인다
verifies: AC-order-excel-courier-converter-i2-006; observes: EVT-order-excel-courier-converter-i2-04; oracle: integration

- 전제: 새 브라우저 컨텍스트에 v1 저장본 하나를 심는다(1절). 방향 to_courier, 마켓 스마트스토어, 택배사 CJ대한통운, 원본 머리글 `주문번호·수취인명·수취인연락처·수취인연락처2·배송지주소`, 견본 머리글 `받는분성명·수취인 전화·받는분주소·고객주문번호`, 열 짝 받는분성명←수취인명, 수취인 전화←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호. GA4 수집 기록 준비. 주문 엑셀은 같은 원본 머리글 10행이고 수취인연락처와 수취인연락처2 는 행마다 서로 다른 값이다.
- 동작: `/mappings` 를 연다. 「스마트스토어와 CJ대한통운」·「주문을 택배 양식으로」 줄의 `03.edit_button` 을 누른다. `03.edit_panel` 의 「수취인 전화」 행 선택 상자를 「수취인연락처2」 로 바꾸고 `03.save_button` 을 누른다. `03.back_link` 로 `/` 로 간다. `01.pair_select` 에서 「스마트스토어와 CJ대한통운」 을 고르고(이미 골라져 있으면 그대로) 주문 엑셀만 올려 `01.convert_button` 을 누른다.
- 관측 결과:
  - `/mappings` 에서 `03.screen_title` 이 「저장한 열 맞춤」 이고(release.json `/mappings` 스모크 문구) `03.mapping_row` 가 정확히 한 개이며 그 줄에 「스마트스토어와 CJ대한통운」 과 「주문을 택배 양식으로」 가 있다.
  - 저장 뒤 `03.edit_panel` 이 보이지 않는다.
  - `/` 에서 `01.pair_select` 선택지에 「스마트스토어와 CJ대한통운」 이 있고 업로드 뒤 `01.saved_notice` 가 보이며 `01.mapping_panel` 은 보이지 않는다.
  - 내려받은 파일의 「수취인 전화」 열 행 i 가 원본 행 i 의 수취인연락처2 값과 같고 수취인연락처 값과 다르다. 수집 기록에 `convert_complete`(`ep.direction=to_courier`, `epn.row_count=10`)가 한 건 있다.

### TC-order-excel-courier-converter-i2-007 지운 매핑은 다시 쓰이지 않고 마지막까지 지우면 빈 상태가 보인다
verifies: AC-order-excel-courier-converter-i2-007; oracle: integration

- 전제: 새 브라우저 컨텍스트에 v1 저장본 둘을 심는다. 둘 다 스마트스토어·CJ대한통운이다. to_courier 는 원본 머리글 `가열·나열·다열`, 견본 머리글 `A칸·B칸·C칸`, 열 짝 A칸←다열, B칸←가열, C칸←나열. to_market 은 원본 머리글 `고객주문번호·운송장번호`, 견본 머리글 `주문번호·송장번호`, 열 짝 주문번호←고객주문번호, 송장번호←운송장번호. 머리글을 이름이 겹치지 않게 지어 저장본이 아니면 저 열 짝이 채워질 까닭이 없게 했다. 주문 엑셀은 `가열·나열·다열` 5행, 견본은 `A칸·B칸·C칸` 머리글 행만 있다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/mappings` 를 연다. `03.mapping_row` 가 두 개다.
  2. 「주문을 택배 양식으로」 줄의 `03.delete_button` 을 누른다. 그 줄 안에 `03.delete_confirm` 이 보이고 `03.delete_question` 이 「이 열 맞춤을 지울까요?」 다. `03.keep_button` 을 누르면 확인이 닫히고 줄이 두 개 그대로다. 다시 `03.delete_button` 을 누르고 `03.confirm_delete_button` 을 누른다. `03.mapping_row` 가 한 개이고 남은 줄에 「송장을 마켓 양식으로」 가 있으며 「주문을 택배 양식으로」 글자가 든 줄이 없다.
  3. 남은 줄도 같은 방법으로 지운다. `03.mapping_row` 가 0개이고 `03.empty_message` 가 「저장한 열 맞춤이 없어요」 이며 `03.empty_link` 가 「주문을 택배 양식으로 변환하기」 로 보인다. `03.empty_link` 를 누르면 주소가 `/` 다.
  4. `/` 에서 `01.pair_select` 가 보이지 않는다. 스마트스토어·CJ대한통운을 고르고 주문 엑셀과 견본을 올린다. `01.saved_notice` 가 보이지 않고 `01.mapping_panel` 이 보인다. 패널의 A칸·B칸·C칸 행 가운데 지운 매핑의 원본 열(A칸←다열, B칸←가열, C칸←나열)이 채워진 행이 하나도 없다.
  5. 페이지를 다시 열고 `/mappings` 를 열어도 `03.empty_message` 가 보인다(지운 매핑이 v1 에서 되살아나지 않는다).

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

### TC-order-excel-courier-converter-i2-011 여러 마켓 합치기 사전 등록에만 multi_market_preregister 가 난다
verifies: AC-order-excel-courier-converter-i2-003; observes: EVT-order-excel-courier-converter-i2-07; oracle: integration

- 전제: Firestore 에뮬레이터가 비어 있다. 비운 브라우저 컨텍스트. GA4 수집 기록 준비. `/pricing` 화면과 Key 는 이전 증분 그대로다(`ux.order_excel_courier_converter.03.*`, keys.md N절).
- 동작과 관측 결과:
  1. `/pricing?feature=bundle` 을 열고 동의를 수락한 뒤 `03.email_input` 에 `tc011-b@example.com` 을 넣고 보낸다. `03.done_message` 가 보인 뒤 `preregister_submit`(`ep.feature=bundle`)이 한 건이고 `multi_market_preregister` 는 0건이다.
  2. 새 컨텍스트에서 `/pricing?feature=multi_market` 을 열고 동의를 수락한 뒤 `tc011-m@example.com` 으로 보낸다. `preregister_submit`(`ep.feature=multi_market`) 뒤에 `multi_market_preregister`(`ep.feature=multi_market`)가 한 건 기록된다.
  3. 두 이벤트의 매개변수 키가 `feature` 하나뿐이고 어떤 수집 요청에도 두 이메일 값이 없다.

## 4. test-plan 4절 실행 환경(원문)

- 테스트 루트: `apps/web/test/acceptance/`(자동 TC 전부). Product `pipeline.yaml` 의 `trace.test_roots` 는 지금 `["test/", "integration_test/"]` 라 이 루트를 덮지 못한다. S4b 전에 `apps/web/test/` 를 더해야 TC 앵커가 잡힌다(ADR-0002 N절과 같은 지적). QA 트랙은 pipeline.yaml 을 쓸 수 없어 여기 적는다.
- 실행 명령: ADR-0002 CIC-0010 그대로다(시험 빌드 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter` 안에서 `vitest run test/acceptance`). 리포트는 `apps/web/.ultra/acceptance-report.json`.
- 도구 판: Node 는 저장소 `.tool-versions` 가 정한 판(20 이상, `globalThis.crypto.subtle` 필요), Java `zulu-21.54.109`, `playwright` chromium 은 `package.json` 에 고정한 판의 번들 브라우저, SheetJS 는 ADR-0001 의 판, `xlsx-populate@1.21.0`(devDependency, 시험 자료 만들기 전용).
- 브라우저 컨텍스트: 시간대 `Asia/Seoul`, 로캘 `ko-KR`, 창 1280×800. 시험마다 새 컨텍스트로 시작해 localStorage 를 비운다(TC-002·004·005·007·008·009·010 은 시험 안에서 같은 컨텍스트를 이어 쓰고 TC-002 4단계와 TC-011 2단계만 새 컨텍스트를 연다).
- 네트워크: gtag.js 를 `www.googletagmanager.com` 에서 받으므로 시험 기계에 인터넷이 있어야 한다. GA4 수집 요청은 1절대로 가로채 외부로 나가지 않는다. 에뮬레이터 포트 8080 이 다른 에뮬레이터에 잡혀 있으면 기동이 실패한다(이전 증분 발견 2026-11-16 TASK-0c). 시험 기계에서 포트를 비우고 돌린다.
- 시험 자료: 암호 파일은 모두 시험 안에서 만든다(1절). 이전 증분이 커밋한 고정 파일 `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx` 는 이번 계획이 쓰지 않는다. 실제 주문 데이터·실제 판매자 암호를 저장소에 넣지 않는다(TC-012 는 사람 손에서만).
- 사람 TC: TC-012 는 S4b 머지 뒤 S5 전에 로컬 빌드나 미리보기 배포로, TC-013 은 운영 배포 뒤 데스크톱 Chrome 최신판으로 확인하고 서명한다.

## 5. test-plan 5절 회귀 보존(원문)

- 이전 증분 인수 시험(`epics/order-excel-courier-converter/test-plan.md` 의 TC-order-excel-courier-converter-001~009)은 같은 `apps/web/test/acceptance/` 에 있고 CIC-0010 이 함께 돌린다. 이번 증분은 코드의 `data-ux-key` 를 새 접두 `ux.order_excel_courier_converter_i2.*` 로 바꾸므로(ADR-0002 2절 「UX Key」, UXDR-0003 N절) 그 시험이 찾는 Key 를 이번 레지스트리 값으로 옮겨야 한다. 옮기는 task 는 S4a 계획이 정한다. 잠긴 기능 버튼 둘과 `/pricing` Key 는 그대로라 TC-…-005·006 은 옮길 것이 없다.
- 동작이 바뀌어 옮길 때 단언도 바꿔야 하는 이전 시험:
  - TC-order-excel-courier-converter-007(암호 파일에 풀어 저장 안내): Agile 암호 파일은 이제 암호 패널이 뜬다. 같은 안내는 풀 수 없는 방식에서만 보이며 이 계획의 TC-002 4단계가 그것을 본다. 이전 시험은 이 계획 TC-002 로 대체하고 지운다.
  - TC-order-excel-courier-converter-003(저장 매핑 자동 적용): 저장한 짝이 있으면 마켓·택배사 선택 상자가 숨으므로 「선택 상자 값이 스마트스토어·CJ대한통운」 단언을 「`01.pair_select` 에 그 짝이 골라져 있다」 로 바꾼다.
  - TC-order-excel-courier-converter-008 3단계(빠진 열): 제목과 빠진 열 이름 단언은 그대로 맞고 이제 `01.remap_button` 도 보인다. 단언을 바꿀 필요는 없다.
- 이번 에픽의 TC 는 모두 지금 동작을 바꾸는 AC 를 보므로 작성 task 에서 red 로 시작한다(`baseline: green` 없음).

## 6. ADR-0002 해당 부분(원문)

- **시험 자료**: Agile 암호 파일은 Node 에서 devDependency `xlsx-populate@1.21.0`(MIT)의 `outputAsync({ password })` 로 시험 때 만든다. 이 패키지는 앱 번들에 들지 않는다(ESLint `no-restricted-imports` 로 `app/`·`components/`·`lib/` 에서 막는다). 풀 수 없는 방식 파일은 `XLSX.CFB` 로 `EncryptionInfo` 머리를 Standard(3.2)로 쓴 컨테이너를 만든다. 단위 시험의 `unlockWorkbook` 은 Node 20 이상의 `globalThis.crypto.subtle` 로 돈다.
- **암호 방식 판별**(AC-order-excel-courier-converter-i2-001·002): `encryptionKind(data)` 가 파일을 CFB 로 열어 `EncryptionInfo` 스트림 머리 판(major 4, minor 4, flags 0x40)이면 `agile`, `EncryptionInfo`·`EncryptedPackage` 가 있지만 판이 다르거나(Standard 3.2·4.2, Extensible) 머리를 읽을 수 없거나, `.xls` 의 `Workbook` 스트림에 FILEPASS 레코드가 있으면 `unsupported`, 암호가 없으면 `null` 이다. 판별은 암호를 받기 전에 하므로 `unsupported` 는 바로 안내 패널을 보인다(UX-01 unsupported). `crypto.subtle` 이 없는 환경(보안 문맥이 아닌 주소)도 `unsupported` 로 본다.
- **UX Key**: 코드의 `data-ux-key` 는 이번 증분 레지스트리(`ux.order_excel_courier_converter_i2.*`) 값으로 바꾼다. 요소 하나에 값이 하나라 이전 증분 Key 를 쓰는 인수 시험은 옮겨야 한다(UXDR-0003 N절). 잠긴 기능 버튼 둘과 `/pricing` 은 이전 Key 를 그대로 둔다.
- 6절 v1 꼴 유지 심볼(원문): `// 유지: SavedMapping(v1 꼴), mappingStorageKey, loadMapping(v1 읽기, 옮기기에만 쓴다), FIRST_CONVERT_KEY, recordConvert`

## 7. 이 task 의 시험 파일 배치(계획)

| TC | 시험 파일(예) | green 으로 만드는 task |
|---|---|---|
| 001·002·003·010 | `i2-unlock.test.ts` | TASK-1 |
| 004·005·008·009 | `i2-pairs.test.ts` | TASK-1 |
| 006·007 | `i2-mappings.test.ts` | TASK-2 |
| 011 | `i2-preregister.test.ts` | TASK-2 |
