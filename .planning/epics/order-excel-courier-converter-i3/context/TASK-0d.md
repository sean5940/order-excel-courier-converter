# TASK-0d 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 시험이 import 하는 심볼의 시그니처(ADR-0003 6절)는 `context/TASK-0a.md` 2절에 원문이 있다. UX Key 레지스트리와 보이는 문구는 `brief.md` 4.1~4.3 이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `epics/order-excel-courier-converter-i3/test-plan.md` | `5664525ea50f2d27e4a0931b47725f96de0a925c` |
| Product `decisions/adr/0003-mapping-file-persist-og.md` | `c4b3280692f5d97e4facab91f35b1383e8c8d275` |
| Product `epics/order-excel-courier-converter-i3/ux/keys.md` | `7433e39ddc2bf71014aef75078561fa727aec169` |

## 2. 테스트 계획 머리말과 1절 범위와 전략(원문)

lite 경로라 AC 마다 TC 한 줄을 두고(TC 번호 = AC 번호, 001~008), 지표 이벤트의 발생 조건이나 두 번째 화면을 따로 봐야 하는 것(009~013)과 운영 배포 뒤에만 볼 수 있는 것(014)을 더했다.
코드 앵커: 자동 TC 는 `apps/web/test/acceptance/` 아래 vitest 시험 이름 문자열 앞머리에 TC-ID 를 둔다. 예: `test('TC-order-excel-courier-converter-i3-001 변환 결과에서 열 맞춤 파일을 내려받는다', ...)`.
device_manual TC 는 사람이 남기는 서명(SGN)이 앵커다.

- 모든 AC 를 자동 시험으로 본다. 인수 시험은 CIC-0015 가 만든 정적 빌드 `apps/web/out/` 을 정적 서버로 띄우고 vitest 안에서 `playwright` chromium 으로 연다(ADR-0003 7절). TC-009 하나만 golden(이미지 대조)이다.
- 화면 요소는 `[data-ux-key="<Key>"]` 로만 찾는다. 아래에서 `01.result_panel` 꼴은 이번 레지스트리 값 `ux.order_excel_courier_converter_i3.01.result_panel` 을 줄여 쓴 것이다. 이번 레지스트리에 다시 오르지 않은 이전 요소는 이전 증분 값을 쓰고 `i2:01.pair_select` 꼴(= `ux.order_excel_courier_converter_i2.01.pair_select`)로 줄여 쓴다(UXDR-0004 N절, keys.md N절). 보이는 문구는 화면 명세 UX-…-i3-01·02·03 「보이는 문구」 표와 견준다.
- 관리 화면 줄은 `03.mapping_row` 가운데 짝 이름(「스마트스토어와 CJ대한통운」·「쿠팡과 한진」·「쿠팡과 롯데」)과 방향(「주문을 택배 양식으로」·「송장을 마켓 양식으로」) 글자가 든 것으로 가린다(keys.md N절).
- **v2 저장본 심기**(이미 매핑을 저장한 브라우저): `page.addInitScript` 로 첫 문서 전에 localStorage 키 `oecc.mappings.v2` 에 값을 넣는다. 값은 `lib/mapping-store.ts` 의 `MappingStoreV2`(ADR-0002 6절) 타입으로 시험 코드가 타입 검사를 받으며 만든다. 열 맞춤은 `ColumnMapping`(ADR-0001 6절)이다.
- **시험이 만드는 열 맞춤 파일**: 꼴이 맞는 파일은 시험 코드가 `MappingFileV1` 타입 값을 만들어 `serializeMappingFile`(ADR-0003 6절)로 바이트를 얻는다. 꼴이 틀린 파일은 시험 안에서 바이트를 직접 만든다. 주문 엑셀·견본은 시험 코드가 SheetJS 로 그 자리에서 만든다(이전 증분과 같다).
- **열 맞춤 파일 내려받기 받기**: `page.waitForEvent('download')` 로 받아 바이트를 UTF-8 로 읽고 `JSON.parse` 한다. 「내려받아지지 않는다」 는 해당 동작 뒤 5초 동안 download 이벤트가 0건인 것이다. 결과 엑셀 내려받기와 열 맞춤 파일 내려받기는 download 의 `suggestedFilename` 확장자(`.xlsx`·`.json`)로 가린다.
- **다른 브라우저**: 같은 chromium 의 새 브라우저 문맥(저장소가 빈 문맥)이다(ADR-0003 CIC-0015 「환경」). 내려받은 열 맞춤 파일은 `03.import_input` 에 `setInputFiles` 로 넣는다.
- **GA4 수집 기록**(이벤트를 보는 TC 의 공통 준비): 이전 증분 계획 1절과 같다. 빌드는 `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 이고 시험은 페이지를 열어 `[data-sdlc-consent=accept]` 를 누른다. `page.route` 로 `https://*.google-analytics.com/g/collect*`·`https://*.analytics.google.com/g/collect*` 를 가로채 URL 질의와 본문(줄마다 이벤트 하나)을 기록하고 204 로 답한다. 이벤트 이름은 `en`, 매개변수는 `ep.<키>`(문자열)·`epn.<키>`(숫자)로 읽는다. 기대 이벤트는 그 이름이 15초 안에 기록되는 것이고 「0건」 은 해당 동작 뒤 15초 동안 기록되지 않는 것이다. 순서는 기록 순서로 본다. 페이지를 옮기거나 문맥을 닫기 전에 기대 이벤트가 기록되기를 기다린다(이전 증분 발견 문서 이동 경합).
- **영구화 요청 세기**(TC-007·012): 문맥의 `addInitScript` 로 첫 문서 전에 `navigator.storage.persisted`·`navigator.storage.persist` 를 시험 함수로 바꿔 부른 횟수를 `window.__persistCalls` 에 센다. 경우마다 돌려주는 값(false·true·예외)이나 함수 없음(`persist` 를 `undefined` 로)을 정한다.
- 시각은 Playwright `page.clock` 으로 정한다. 브라우저 문맥은 시간대 `Asia/Seoul` 이다.
- 단위 시험(CIC-0013: `buildMappingFile`·`parseMappingFile`·`importPairs`·`updatePairMapping` 시각 유지·`requestPersistenceOnce`·PNG IHDR)은 구현 task 가 자유롭게 둔다. TC 로 세지 않는다.
- spec 에 NFR 이 없어 3절은 비어 있다.
- 각 TC 의 단언은 자기 화면과 자기 AC(과 observes 로 이은 EVT)의 관측값만 본다. 다른 task 가 채울 상수·함수 값을 공통 머리 단언으로 견주지 않는다.

## 3. 테스트 케이스(원문, TC-001~013)

### TC-order-excel-courier-converter-i3-001 변환 결과에서 저장된 모든 짝의 열 맞춤 파일을 내려받는다
verifies: AC-order-excel-courier-converter-i3-001; observes: EVT-order-excel-courier-converter-i3-01, EVT-order-excel-courier-converter-i3-02, EVT-order-excel-courier-converter-i3-06; oracle: integration

- 전제: 새 문맥에 v2 저장본을 심는다. 짝 쿠팡·한진 하나에 to_courier 열 맞춤(원본 머리글 `주문번호·받는사람·받는사람전화·받는사람주소`, 견본 머리글 `수하인명·수하인전화·수하인주소·주문번호`, 열 짝 수하인명←받는사람, 수하인전화←받는사람전화, 수하인주소←받는사람주소, 주문번호←주문번호). GA4 수집 기록 준비. 스마트스토어 주문 엑셀은 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 20행, CJ대한통운 견본은 머리글 행만 있는 `받는분성명·받는분전화번호·받는분주소·고객주문번호·품목명` 이다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/` 를 열고 동의를 수락한다. 변환 전에는 `01.result_panel`·`01.export_button` 이 보이지 않고 `mapping_export_offer` 가 0건이다.
  2. `i2:01.pair_select` 에서 「새 짝 만들기」 를 고르고 스마트스토어·CJ대한통운을 고른 뒤 주문 엑셀과 견본을 올려 받는분성명←수취인명, 받는분전화번호←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호 로 정하고 `01.convert_button` 을 누른다.
  3. `.xlsx` 결과 파일이 내려받아지고 `01.result_panel` 이 보인다. `01.result_title` 이 「변환한 파일을 내려받았어요」, `01.export_note` 가 「브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요.」, `01.export_button` 이 「열 맞춤 파일 내려받기」 다. 수집 기록에 `convert_complete`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `ep.mapping_source=new`) 뒤에 `mapping_export_offer`(`ep.place=result`, `epn.pair_count=2`)가 한 건 있다.
  4. 같은 페이지에서 같은 짝으로 주문 엑셀을 다시 올려 한 번 더 변환한다. `01.result_panel` 이 다시 보이지만 시험 전체에서 `mapping_export_offer` 는 여전히 한 건이다(페이지 로드 안 화면마다 한 번).
  5. `01.export_button` 을 누른다. `.json` 파일 하나가 내려받아지고 이름이 `열맞춤_` 으로 시작한다. 내용의 최상위 칸이 `format`·`version`·`pairs` 셋이고 `format` 이 `oecc-column-mappings`, `version` 이 1 이며 `pairs` 가 두 개다. 하나는 `market: smartstore`·`courier: cj` 에 `mappings.to_courier` 의 `pairs` 가 2단계에서 정한 네 짝(+ 품목명 `source: null`)이고 하나는 `market: coupang`·`courier: hanjin` 에 심은 열 맞춤과 같은 `sourceHeaders`·`targetHeaders`·`pairs` 다. 수집 기록에 `mapping_export`(`epn.pair_count=2`)가 한 건 있다. 화면 주소는 그대로 `/` 다.

### TC-order-excel-courier-converter-i3-002 관리 화면은 저장된 매핑이 있으면 내려받기와 들여오기를, 없으면 들여오기만 보인다
verifies: AC-order-excel-courier-converter-i3-002; observes: EVT-order-excel-courier-converter-i3-01, EVT-order-excel-courier-converter-i3-02; oracle: integration

- 전제: (가) TC-001 전제와 같은 v2 저장본(쿠팡·한진 to_courier)에 스마트스토어·CJ대한통운 짝의 to_courier·to_market 열 맞춤을 더 심은 문맥, (나) 아무것도 심지 않은 새 문맥. 둘 다 GA4 수집 기록 준비.
- 동작과 관측 결과:
  1. (가) 에서 `/mappings` 를 열고 동의를 수락한다. `03.screen_title` 이 「저장한 열 맞춤」 이다(release.json `/mappings` 스모크 문구). `03.transfer_panel` 안에 「열 맞춤 파일」 제목과 안내 「다른 브라우저나 PC 로 옮기려면 파일로 내려받아 그곳에서 들여오세요. 파일에는 열 이름만 담기고 주문 내용은 담기지 않아요.」 가 있고 `03.export_button`(「열 맞춤 파일 내려받기」)과 `03.import_button`(「열 맞춤 파일 들여오기」)이 함께 보인다. `03.mapping_row` 가 세 개다.
  2. 수집 기록에 `mapping_export_offer`(`ep.place=mappings`, `epn.pair_count=2`)가 한 건 있다. 15초를 더 기다려도 늘지 않는다.
  3. `03.export_button` 을 누르면 `.json` 파일 하나가 내려받아지고 그 `pairs` 가 두 개이며 스마트스토어·CJ대한통운 짝에 `to_courier`·`to_market` 이 둘 다 있다. `mapping_export`(`epn.pair_count=2`)가 한 건 기록된다.
  4. (나) 에서 `/mappings` 를 열고 동의를 수락한다. `03.empty_message` 가 「저장한 열 맞춤이 없어요」, `03.empty_link` 가 「주문을 택배 양식으로 변환하기」 로 보인다. `03.transfer_panel` 안에 안내 「다른 브라우저에서 내려받은 열 맞춤 파일이 있으면 여기로 들여오세요.」 와 `03.import_button` 이 보이고 `03.export_button` 은 DOM 에 없거나 보이지 않는다. (나) 의 수집 기록에 `mapping_export_offer` 가 0건이다.

### TC-order-excel-courier-converter-i3-003 다른 브라우저에서 들여온 열 맞춤으로 열 맞추기 없이 변환한다
verifies: AC-order-excel-courier-converter-i3-003; observes: EVT-order-excel-courier-converter-i3-02, EVT-order-excel-courier-converter-i3-03, EVT-order-excel-courier-converter-i3-04, EVT-order-excel-courier-converter-i3-06; oracle: integration

- 전제: 문맥 A 는 TC-001 의 1~2단계를 그대로 거쳐(쿠팡·한진 심기 + 스마트스토어·CJ대한통운 변환) 두 짝을 저장한 문맥이다. 문맥 B 는 아무것도 심지 않은 새 문맥이다. 둘 다 GA4 수집 기록 준비. 문맥 B 의 주문 엑셀은 TC-001 과 같은 머리글에 다른 값 12행이다.
- 동작: 문맥 A 에서 `01.export_button` 으로 열 맞춤 파일을 받는다. 문맥 B 에서 `/mappings` 를 열고 동의를 수락한 뒤 그 파일을 `03.import_input` 에 넣는다. `03.back_link` 로 `/` 로 간다. `i2:01.pair_select` 에서 「스마트스토어와 CJ대한통운」 을 고르고 주문 엑셀만 `i2:01.order_upload` 로 올린 뒤(견본은 올리지 않는다) `01.convert_button` 을 누른다.
- 관측 결과:
  - 들여온 직후 `03.import_result` 가 보이고 `03.import_result_title` 이 「짝 2개의 열 맞춤을 들여왔어요」, `03.import_result_detail` 이 「새로 더한 짝 2개, 바꾼 짝 0개예요. 파일에 없는 열 맞춤은 그대로 두었어요.」 다. `03.import_error` 는 보이지 않는다. `03.empty_message` 가 사라지고 `03.mapping_row` 가 두 개이며 「스마트스토어와 CJ대한통운」·「주문을 택배 양식으로」 줄과 「쿠팡과 한진」·「주문을 택배 양식으로」 줄이다.
  - 문맥 B 수집 기록에 `mapping_import`(`ep.result=ok`, `epn.pair_count=2`) 한 건과 그 뒤 `mapping_import_ok`(`epn.pair_count=2`) 한 건이 있다. `pair_add` 는 0건이다. 들여온 뒤 `03.export_button` 이 처음 보이므로 `mapping_export_offer`(`ep.place=mappings`, `epn.pair_count=2`)가 한 건 있다.
  - `/` 에서 `i2:01.pair_select` 선택지에 「스마트스토어와 CJ대한통운」·「쿠팡과 한진」 이 있다. 주문 엑셀을 올린 뒤 `i2:01.saved_notice` 가 「저장해 둔 열 맞춤을 불러왔어요」 로 보이고 `i2:01.mapping_panel` 은 보이지 않는다.
  - 내려받은 결과 엑셀의 첫 행이 CJ대한통운 견본 머리글 다섯이고 데이터 행이 12개이며 행 i 의 받는분전화번호가 원본 행 i 의 수취인연락처와 같다. 수집 기록에 `convert_complete`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=12`, `ep.mapping_source=saved`)가 한 건 있다.

### TC-order-excel-courier-converter-i3-004 들여온 짝은 같은 짝·방향만 바꾸고 나머지는 자리와 함께 남는다
verifies: AC-order-excel-courier-converter-i3-004; observes: EVT-order-excel-courier-converter-i3-03, EVT-order-excel-courier-converter-i3-06; oracle: integration

- 전제: 새 문맥에 v2 저장본을 심는다. (1) 스마트스토어·CJ대한통운 to_courier: 원본 머리글 `가열·나열·다열`, 견본 머리글 `A칸·B칸·C칸`, 열 짝 A칸←가열, B칸←나열, C칸←다열(열 맞춤 X). 같은 짝의 to_market: 원본 `고객주문번호·운송장번호`, 견본 `주문번호·송장번호`, 열 짝 주문번호←고객주문번호, 송장번호←운송장번호. (2) 쿠팡·롯데 to_courier: 원본 `라열·마열`, 견본 `D칸·E칸`, 열 짝 D칸←라열, E칸←마열. 저장 시각은 (1) 이 (2) 보다 최근이라 목록에서 (1) 의 줄이 위다. 들여올 파일은 스마트스토어·CJ대한통운 to_courier 하나만 든 `MappingFileV1` 이고 같은 머리글에 열 짝만 A칸←다열, B칸←가열, C칸←나열(열 맞춤 Y)이다. GA4 수집 기록 준비. 주문 엑셀은 `가열·나열·다열` 5행, `라열·마열` 5행 둘이다.
- 동작: `/mappings` 를 열고 동의를 수락해 `03.mapping_row` 의 글자를 위에서부터 기록한다. 파일을 `03.import_input` 에 넣는다. 다시 줄 글자를 기록한다. `03.back_link` 로 `/` 에 가서 「스마트스토어와 CJ대한통운」 으로 `가열·나열·다열` 엑셀을, 이어 「쿠팡과 롯데」 로 `라열·마열` 엑셀을 올려 각각 변환한다.
- 관측 결과:
  - `03.import_result_title` 이 「짝 1개의 열 맞춤을 들여왔어요」, `03.import_result_detail` 이 「새로 더한 짝 0개, 바꾼 짝 1개예요. 파일에 없는 열 맞춤은 그대로 두었어요.」 다. `mapping_import`(`ep.result=ok`, `epn.pair_count=1`)가 한 건 있다.
  - 들여오기 전과 뒤의 `03.mapping_row` 가 세 줄로 같고 줄 순서(짝 이름·방향)도 같다. 「스마트스토어와 CJ대한통운」·「송장을 마켓 양식으로」 줄이 남아 있다.
  - 스마트스토어·CJ대한통운 변환에서 `i2:01.saved_notice` 가 보이고 내려받은 엑셀의 A칸 행 i 가 원본 행 i 의 다열, B칸 이 가열, C칸 이 나열 값이다(Y 가 쓰였다).
  - 쿠팡·롯데 변환에서 `i2:01.saved_notice` 가 보이고 D칸 행 i 가 라열, E칸 이 마열 값이다(심은 열 맞춤 그대로). 두 `convert_complete` 가 모두 `ep.mapping_source=saved` 다.

### TC-order-excel-courier-converter-i3-005 꼴이 틀린 파일은 저장된 매핑을 바꾸지 않고 원인을 보인다
verifies: AC-order-excel-courier-converter-i3-005; observes: EVT-order-excel-courier-converter-i3-03; oracle: integration

- 전제: TC-004 전제와 같은 v2 저장본. GA4 수집 기록 준비. 들여올 파일 여섯을 시험 안에서 만든다: (가) SheetJS 로 만든 주문 엑셀 `주문-TC005.xlsx`, (나) 0바이트 `빈파일.json`, (다) `{"hello":"world"}` 인 `다른꼴.json`, (라) 꼴은 맞지만 `version` 이 2 인 파일, (마) 꼴은 맞지만 짝 하나의 `courier` 칸이 빠진 파일, (바) 1,048,577 바이트(공백으로 채운) 파일.
- 동작: `/mappings` 를 열고 동의를 수락한 뒤 `03.mapping_row` 글자와 localStorage `oecc.mappings.v2` 원문을 기록한다. 여섯 파일을 차례로 `03.import_input` 에 넣고 매번 아래를 본다. 끝으로 TC-004 의 Y 파일을 넣는다.
- 관측 결과:
  - 매번 `03.import_error` 가 보이고 `03.import_error_title` 이 「이 변환기에서 내려받은 열 맞춤 파일이 아니에요」, `03.import_error_detail` 이 「「열 맞춤 파일 내려받기」 로 받은 파일을 다시 골라 주세요. 저장한 열 맞춤은 바꾸지 않았어요.」 다. `03.import_result` 는 보이지 않고 `03.import_button` 이 계속 보인다.
  - 매번 `03.mapping_row` 글자·순서와 `oecc.mappings.v2` 원문이 처음 기록과 같다. 페이지를 다시 열어도 같다.
  - 수집 기록에 `mapping_import`(`ep.result=invalid`, `epn.pair_count=0`)가 여섯 건이고 `mapping_import_ok` 는 0건이다.
  - 마지막에 맞는 파일을 넣으면 `03.import_error` 가 사라지고 `03.import_result` 가 보인다(같은 버튼으로 다시 고를 수 있다).

### TC-order-excel-courier-converter-i3-006 열 맞춤 파일·요청·이벤트에 셀 값이 없다
verifies: AC-order-excel-courier-converter-i3-006; observes: EVT-order-excel-courier-converter-i3-01, EVT-order-excel-courier-converter-i3-02, EVT-order-excel-courier-converter-i3-03, EVT-order-excel-courier-converter-i3-04; oracle: integration

- 전제: 새 문맥 A·B. GA4 수집 기록 준비. 두 문맥 모두 `page.on('request')` 로 페이지가 낸 모든 요청의 URL·헤더·본문을 기록한다(GA4 가로채기 요청 포함). 주문 엑셀은 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 10행이고 셀 값은 이 TC 표지(`ORD-TC006-…`·`수취인TC006…`·`010-6006-…`·`TC006로 …`·`상품TC006…`)를 쓴다. 회신 파일은 머리글 `고객주문번호·받는분성명·운송장번호` 10행, 표지 `TRK-TC006-…`. 견본은 TC-001 의 CJ대한통운 견본과 머리글 행만 있는 마켓 견본 `주문번호·택배사·송장번호` 다.
- 동작: 문맥 A 의 `/` 에서 동의를 수락하고 스마트스토어·CJ대한통운으로 TC-001 과 같은 매핑을 정해 변환한다. `01.nav_reverse` 로 `/reverse` 에 가서 같은 짝으로 회신 파일을 주문번호←고객주문번호, 송장번호←운송장번호 로 변환한 뒤 `02.export_button` 으로 열 맞춤 파일을 받는다. 문맥 B 의 `/mappings` 에서 동의를 수락하고 그 파일을 들여온다. 받은 파일 바이트를 문자열로 기록해 둔다.
- 관측 결과:
  - 받은 열 맞춤 파일 안에 표지 셀 값(주문번호·수취인 이름·전화·주소·상품명·운송장번호) 가운데 어느 것도 없다. 파일의 짝 객체 칸이 `market`·`courier`·`mappings` 셋이고 열 맞춤 칸이 `sourceHeaders`·`targetHeaders`·`pairs` 셋이다(시각·파일 이름·행 수 칸이 없다).
  - 두 문맥의 요청 기록 가운데 URL(퍼센트 디코딩 뒤)·헤더·본문에 표지 셀 값이나 열 맞춤 파일 원문(또는 그 안의 `oecc-column-mappings` 문자열)이 든 요청이 0건이다.
  - 수집 기록의 `mapping_export_offer`·`mapping_export`·`mapping_import`·`mapping_import_ok` 의 `ep.`·`epn.` 매개변수 키가 `place`·`pair_count`·`result` 밖에 없다. 수집 기록의 모든 이벤트의 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature`·`place`·`pair_count`·`result` 아홉 밖에 없다.

### TC-order-excel-courier-converter-i3-007 변환해 매핑을 저장할 때 영구화를 한 번 요청하고 거부·미지원에도 변환이 끝난다
verifies: AC-order-excel-courier-converter-i3-007; oracle: integration

- 전제: 영구화 요청 세기(1절)를 문맥마다 다르게 단 네 문맥: (가) `persisted()` 가 false, `persist()` 가 false, (나) `persisted()` 가 false, `persist()` 가 예외, (다) `persist` 가 `undefined`(`persisted()` 는 false), (라) `persisted()` 가 true. 주문 엑셀·견본은 TC-001 과 같다.
- 동작: 문맥마다 `/` 를 열어 스마트스토어·CJ대한통운으로 TC-001 과 같은 매핑을 정해 변환하고, (가) 는 같은 페이지에서 같은 짝으로 한 번 더 변환한다. 이어 `01.mappings_link` 로 `/mappings` 에 간다.
- 관측 결과:
  - 모든 문맥에서 `.xlsx` 결과 파일이 내려받아지고 `01.result_panel` 이 「변환한 파일을 내려받았어요」 로 보이며 `01.export_button` 이 보인다. `i2:01.error_panel` 이 보이지 않고 페이지 콘솔에 잡히지 않은 오류(`pageerror`)가 0건이다. 화면에 영구화를 묻는 대화 상자나 허용·거부 문구가 없다(`page.on('dialog')` 0건).
  - `/mappings` 에서 「스마트스토어와 CJ대한통운」·「주문을 택배 양식으로」 줄이 `03.mapping_row` 에 보인다.
  - (가) 에서 `persist` 호출 수가 두 번 변환한 뒤에도 1 이다. (나) 에서 1 이다. (라) 에서 0 이다.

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

### TC-order-excel-courier-converter-i3-010 송장 회신→마켓 변환 결과에서도 열 맞춤 파일을 내려받는다
verifies: AC-order-excel-courier-converter-i3-001; observes: EVT-order-excel-courier-converter-i3-01, EVT-order-excel-courier-converter-i3-02, EVT-order-excel-courier-converter-i3-06; oracle: integration

- 전제: 새 문맥에 TC-001 의 v2 저장본(쿠팡·한진 to_courier)을 심는다. GA4 수집 기록 준비. CJ대한통운 회신 파일은 머리글 `고객주문번호·받는분성명·운송장번호` 10행, 스마트스토어 마켓 견본은 `상품주문번호·택배사·송장번호` 머리글 행만 있다.
- 동작: `/reverse` 를 열고 동의를 수락한다. 「새 짝 만들기」 로 스마트스토어·CJ대한통운을 고르고 회신 파일과 견본을 올려 상품주문번호←고객주문번호, 송장번호←운송장번호 로 정해 `02.convert_button` 을 누른다. `02.export_button` 을 누른다.
- 관측 결과:
  - `.xlsx` 결과 파일이 내려받아지고 `02.result_panel` 이 보인다. `02.result_title` 이 「변환한 파일을 내려받았어요」, `02.export_note` 가 TC-001 3단계와 같은 안내, `02.export_button` 이 「열 맞춤 파일 내려받기」 다.
  - 수집 기록에 `convert_complete`(`ep.direction=to_market`) 뒤 `mapping_export_offer`(`ep.place=result`, `epn.pair_count=2`)가 한 건 있다.
  - 내려받은 `.json` 파일의 `pairs` 가 두 개이고 스마트스토어·CJ대한통운 짝에 `mappings.to_market` 이 있으며 쿠팡·한진 짝은 `to_courier` 다. `mapping_export`(`epn.pair_count=2`)가 한 건 있다.

### TC-order-excel-courier-converter-i3-011 들여온 날 저장 매핑으로 끝낸 변환에만 import_convert 가 난다
verifies: AC-order-excel-courier-converter-i3-003; observes: EVT-order-excel-courier-converter-i3-03, EVT-order-excel-courier-converter-i3-04, EVT-order-excel-courier-converter-i3-05, EVT-order-excel-courier-converter-i3-06; oracle: integration

- 전제: 새 문맥, 시간대 `Asia/Seoul`. `page.clock` 으로 2026-12-01 09:00(KST)에 둔다. GA4 수집 기록 준비. 들여올 파일은 스마트스토어·CJ대한통운 to_courier 하나(TC-001 2단계의 열 맞춤)를 든 `MappingFileV1` 이다. 주문 엑셀은 TC-001 꼴이다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/` 에서 동의를 수락하고 쿠팡·한진으로 새 매핑을 정해 변환한다(들여오기 전). `import_convert` 가 0건이다.
  2. 09:30 에 `/mappings` 에서 파일을 들여온다. `mapping_import`(`ep.result=ok`) 뒤 `mapping_import_ok`(`epn.pair_count=1`)가 한 건 기록되고 localStorage `oecc.import_day.v1` 값이 `2026-12-01` 이다.
  3. 10:00 에 `/` 에서 「스마트스토어와 CJ대한통운」 으로 같은 머리글 주문 엑셀을 올려 고치지 않고 변환한다. `convert_complete`(`ep.mapping_source=saved`) 뒤에 `import_convert`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`)가 한 건 기록된다.
  4. 11:00 에 같은 짝에서 `i2:01.edit_mapping` 으로 열 하나를 바꿔 변환한다. `convert_complete` 가 `ep.mapping_source=new` 이고 `import_convert` 는 이 단계에서 늘지 않는다.
  5. 2026-12-02 09:00 으로 옮겨 같은 짝으로 고치지 않고 변환한다. `import_convert` 는 이 단계에서 늘지 않는다(Asia/Seoul 날짜가 바뀌었다).

### TC-order-excel-courier-converter-i3-012 영구화가 거부돼도 다음 날 저장 매핑 변환에 repeat_convert 가 그대로 난다
verifies: AC-order-excel-courier-converter-i3-007; observes: EVT-order-excel-courier-converter-i3-01, EVT-order-excel-courier-converter-i3-06, EVT-order-excel-courier-converter-i3-07; oracle: integration

- 전제: 새 문맥, 시간대 `Asia/Seoul`, `page.clock` 2026-12-01 10:00(KST). 영구화 요청 세기에서 `persisted()` false, `persist()` false. GA4 수집 기록 준비. 파일은 TC-001 꼴이다.
- 동작과 관측 결과:
  1. 스마트스토어·CJ대한통운으로 새 매핑을 정해 변환한다. 수집 기록 순서가 `convert_complete` → `mapping_export_offer`(`ep.place=result`, `epn.pair_count=1`)이고 `repeat_convert` 는 0건이다. `persist` 호출 수가 1 이다.
  2. 2026-12-02 09:00 으로 옮겨 페이지를 다시 열고 같은 짝으로 고치지 않고 변환한다. 수집 기록 순서가 `convert_complete`(`ep.mapping_source=saved`) → `repeat_convert`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`) → `mapping_export_offer`(`ep.place=result`) 이다. 새 페이지 로드라 `persist` 호출 수가 이 페이지에서 다시 1 이다.

### TC-order-excel-courier-converter-i3-013 열 맞춤 파일을 받은 뒤 여러 마켓 합치기 사전 등록에 multi_market_preregister 가 난다
verifies: AC-order-excel-courier-converter-i3-006; observes: EVT-order-excel-courier-converter-i3-02, EVT-order-excel-courier-converter-i3-08; oracle: integration

- 전제: Firestore 에뮬레이터가 비어 있다. TC-002 (가) 와 같은 v2 저장본을 심은 문맥. GA4 수집 기록 준비. `/pricing` 화면과 Key 는 이전 증분 그대로다(`ux.order_excel_courier_converter.03.*`).
- 동작: `/mappings` 에서 동의를 수락하고 `03.export_button` 으로 파일을 받는다. 같은 문맥에서 `/pricing?feature=multi_market` 을 열어 `ux.order_excel_courier_converter.03.email_input` 에 `tc013-m@example.com` 을 넣고 보낸다.
- 관측 결과: 수집 기록 순서가 `mapping_export`(`epn.pair_count=2`) → `preregister_submit`(`ep.feature=multi_market`) → `multi_market_preregister`(`ep.feature=multi_market`)다. 뒤의 두 이벤트의 매개변수 키가 `feature` 하나뿐이고 어떤 수집 요청에도 이메일 값이 없다.

TC-014(device_manual·`phase: post_deploy`)는 사람이 운영 배포 뒤 서명하는 TC 라 이 task 가 쓰지 않는다.

## 4. 테스트 계획 4절 실행 환경(원문)

- 테스트 루트: `apps/web/test/acceptance/`(자동 TC 전부). Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 없으면 S4b 전에 더해야 TC 앵커가 잡힌다(ADR-0003 N절). QA 트랙은 pipeline.yaml 을 쓸 수 없어 여기 적는다.
- 실행 명령: ADR-0003 CIC-0015 그대로다(시험 빌드 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080`·`NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 뒤 `npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter` 안에서 `vitest run test/acceptance`). 리포트는 `apps/web/.ultra/acceptance-report.json`.
- 도구 판: Node 는 저장소 `.tool-versions` 판, Java `zulu-21.54.109`, `playwright` chromium 은 `package.json` 고정 판의 번들 브라우저, SheetJS 는 ADR-0001 의 판. TC-009 의 화소 대조는 같은 기계·같은 chromium 판을 전제로 한다(CI 는 로컬에서 돈다).
- 브라우저 문맥: 시간대 `Asia/Seoul`, 로캘 `ko-KR`, 창 1280×800(TC-009 는 1200×630). 다운로드를 받도록 `acceptDownloads: true`. 시험마다 새 문맥으로 시작한다(TC-003·006 은 문맥 둘, TC-002·007 은 경우마다 문맥 하나).
- 네트워크: gtag.js 를 `www.googletagmanager.com` 에서 받으므로 시험 기계에 인터넷이 있어야 한다. GA4 수집 요청은 1절대로 가로채 외부로 나가지 않는다. 에뮬레이터 포트 8080 을 비우고 돌린다.
- 시험 자료: 엑셀과 열 맞춤 파일은 모두 시험 안에서 만든다. 실제 주문 데이터를 저장소에 넣지 않는다.
- 사람 TC: TC-014 는 운영 배포 뒤 데스크톱 Chrome 최신판과 카카오톡으로 확인하고 서명한다.

## 5. 테스트 계획 5절 회귀 보존(원문)

- 이전 증분 인수 시험(TC-order-excel-courier-converter-001~009, TC-order-excel-courier-converter-i2-001~011)은 같은 `apps/web/test/acceptance/` 에 있고 CIC-0015 가 함께 돌린다.
- **Key 옮기기**: 이번 증분은 레지스트리에 다시 올린 이전 요소(단계 탭 `nav_order`·`nav_reverse`, `mappings_link`, `convert_button`, `progress`, 03 의 `back_link`·`screen_title`·`mapping_list`·`mapping_row`·`edit_button`·`delete_button`·`empty_message`·`empty_link`)의 `data-ux-key` 를 `ux.order_excel_courier_converter_i3.*` 로 바꾼다(UXDR-0004 N절, ADR-0003 2절 「UX Key」). 이전 시험 가운데 이 Key 를 찾는 것은 새 값으로 옮긴다. 옮기는 task 는 S4a 계획이 정한다. 다시 올리지 않은 요소(`pair_select`·`order_upload`·암호 패널·열 맞추기 패널·오류 패널·`saved_notice`·고치기 패널·지우기 확인 등)는 이전 값 그대로라 옮길 것이 없다.
- **허용 매개변수 아홉으로 옮기기**: TC-order-excel-courier-converter-i2-003 의 「모든 이벤트의 키가 여섯 안」 단언은 결과 패널이 `mapping_export_offer` 를 보내면서 깨진다. 같은 증분에서 이 계획 TC-006 의 아홉 목록으로 바꾼다(ADR-0003 6절 머리말). 첫 증분 시험에 같은 꼴 단언이 있으면 함께 옮긴다.
- **결과 패널이 끼는 이전 시험**: 결과 패널은 변환 뒤 짝 선택을 바꾸지 않으므로 TC-order-excel-courier-converter-i2-008·010 의 「방금 쓴 짝을 고른 채 둔다」 가정은 그대로다(ADR-0003 N절). 이전 시험이 「변환 뒤 수집 기록의 마지막 이벤트」 를 단언하면 이제 그 뒤에 `mapping_export_offer` 가 올 수 있어 이름으로 찾도록 바꾼다.
- **`updatePairMapping` 시각 유지**(ADR-0003 2절): 관리 화면에서 고친 줄이 위로 올라가지 않는 동작은 단위 시험(CIC-0013)이 본다. TC-order-excel-courier-converter-i2-006 이 줄 순서를 단언하지 않으므로 단언을 바꿀 필요는 없다.
- 이번 에픽의 TC 는 모두 이번 증분이 더하는 동작(결과 패널·열 맞춤 파일·영구화 요청·Open Graph 이미지·파생 이벤트)이나 그 순서를 단언하므로 작성 task 에서 red 로 시작한다(`baseline: green` 없음). TC-012·013 도 `mapping_export_offer`·`mapping_export` 를 단언에 넣어 처음부터 green 이 되지 않는다.

참고(S4a 조사): 첫 증분 시험의 같은 꼴 단언은 `privacy.test.ts`(TC-order-excel-courier-converter-004)의 `ALLOWED_PARAM_KEYS` 여섯이다.

## 6. ADR-0003 7절 CIC-0015 「환경」(원문)

- 환경: ADR-0002 CIC-0010 과 같다(`.tool-versions` 의 Java 21, `firestore-debug.log` gitignore, vitest 안 playwright chromium 이 `out/` 정적 서버를 연다). 「다른 브라우저」 는 같은 chromium 의 새 브라우저 문맥(저장소가 빈 문맥)으로 만든다. 영구화 시험은 문맥의 init script 로 `navigator.storage.persisted`·`persist` 를 바꿔 부른 횟수를 센다. 내려받은 매핑 파일은 playwright 의 download 이벤트로 받아 내용을 읽고 그 파일을 새 문맥의 `03.import_input` 에 넣는다.
