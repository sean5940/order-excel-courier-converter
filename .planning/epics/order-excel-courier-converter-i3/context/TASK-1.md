# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. ADR-0003 6절 시그니처 원문은 `context/TASK-0a.md` 2절에 있다(같은 blob). 화면 문구·상태·Key 는 `brief.md` 4.1~4.3, UXDR-0004 는 4.6, DESIGN.md 는 4.7 이다. 테스트 계획 1절(공통 준비: v2 저장본 심기·GA4 수집 기록·영구화 요청 세기)은 `context/TASK-0d.md` 2절에 있다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0003-mapping-file-persist-og.md` | `c4b3280692f5d97e4facab91f35b1383e8c8d275` |
| Product `epics/order-excel-courier-converter-i3/test-plan.md` | `5664525ea50f2d27e4a0931b47725f96de0a925c` |
| Product `epics/order-excel-courier-converter-i3/analytics-spec.md` | `420bf0824ed993e25974074f55f096c6d5b22fb9` |
| Product `epics/order-excel-courier-converter-i3/prd.md` | `86cc094542f00efe7d021d6061b13dd78f9a5a3a` |

## 2. ADR-0003 2절 Decision(원문, 이 task 몫)

**결정**: 내려받기는 `lib/mapping-file.ts` 가 짝 저장본 v2 에서 마켓·택배사·방향별 머리글·열 대응만 골라 꼴 판 1 JSON(`열맞춤_YYYYMMDD.json`)으로 만들고, 들여오기는 1 MiB 상한과 칸 하나하나의 엄격한 꼴 검사를 모두 통과한 파일만 `importPairs` 가 짝·방향 단위로 v2 저장본에 합치며, 저장소는 localStorage 그대로 두고 변환을 마쳐 저장할 때 `navigator.storage.persist()` 를 페이지 로드마다 많아야 한 번 부른다.

부연:

- **파일 꼴**(REQ-order-excel-courier-converter-i3-001·003): 최상위는 `{ "format": "oecc-column-mappings", "version": 1, "pairs": [...] }` 세 칸뿐이다. 짝마다 `{ "market", "courier", "mappings": { "to_courier"?: ColumnMapping, "to_market"?: ColumnMapping } }` 이고 ColumnMapping 은 ADR-0001 꼴 그대로 `sourceHeaders`·`targetHeaders`·`pairs`(`{ target, source }`) 셋이다. 저장 시각(`savedAt`·`lastUsedAt`)·내보낸 시각·짝 id·파일 이름·행 수는 담지 않는다. spec 이 허용한 「열 머리글·열 대응·짝·방향·파일 꼴 판」 밖의 값이 없다. `buildMappingFile` 은 저장본 객체를 펼쳐 넣지 않고 위 칸만 이름으로 골라 옮긴다. 그래서 저장본에 뒷날 칸이 늘어도 파일로 새지 않는다. 짝 순서는 `listPairs` 순서(마지막으로 쓴 시각 내림차순)다. 사람이 열어 볼 수 있게 들여쓰기 2칸 UTF-8 JSON 이다.
- **파일 이름과 내려받기**: `열맞춤_<Asia/Seoul YYYYMMDD>.json`. 이전 증분 결과 파일 이름(`택배사업로드_20261116.xlsx`)과 같은 한글 접두 꼴이다. 내려받기는 ADR-0001 의 `downloadBytes`(Blob URL + `<a download>`) 그대로라 네트워크를 쓰지 않는다. 파일은 서버로 가지 않는다.
- **어디서 눌러도 전부**: `exportAllMappings` 가 누른 순간 저장본을 다시 읽어(다른 탭에서 바뀌었을 수 있다) 매핑이 하나 이상인 모든 짝을 담는다. 짝이 0 이면 내려받지 않고 `empty` 다(버튼은 그때 숨어 있어 화면에서는 나지 않는다). 저장소가 막히면 `storage_unavailable` 이다.
- **들여오기 꼴 검사**(REQ-order-excel-courier-converter-i3-002, AC-order-excel-courier-converter-i3-005): `readMappingFile` 이 `file.size` 가 0 이거나 1 MiB(1,048,576 바이트)를 넘으면 읽지 않고 `invalid` 다. 읽은 바이트는 `TextDecoder('utf-8', { fatal: true })` 와 `JSON.parse` 로 연다(엑셀 .xlsx 는 ZIP 이라 여기서 떨어진다). 그다음 아래를 모두 본다. 하나라도 어기면 파일 전체가 `invalid` 이고 저장본에 아무것도 쓰지 않는다(부분 들여오기 없음, spec N절).
  - 최상위가 객체이고 칸이 정확히 `format`·`version`·`pairs` 셋이다. `format` 이 `oecc-column-mappings`, `version` 이 정수 1 이다. 이 판이 모르는 꼴 판(2 이상 등)은 꼴이 틀린 파일이다(spec N절).
  - `pairs` 가 길이 1~36 배열이다(마켓 6 × 택배사 6). 짝마다 칸이 정확히 `market`·`courier`·`mappings` 셋이고 `market` 은 `MARKETS`, `courier` 는 `COURIERS` 안의 값이며 같은 `market:courier` 가 두 번 나오지 않는다.
  - `mappings` 가 객체이고 칸이 `to_courier`·`to_market` 의 부분집합이며 하나 이상이다.
  - ColumnMapping 마다 칸이 정확히 셋이고 `sourceHeaders`·`targetHeaders` 는 길이 1~1000 의 문자열 배열(문자열마다 256자 이하)이며 `pairs` 는 `targetHeaders` 와 길이가 같고 i 번째의 `target` 이 `targetHeaders[i]` 와 같으며 `source` 는 `null` 이거나 `sourceHeaders` 안의 값이다.
  - 칸 이름을 정확히 맞추므로 `__proto__`·`constructor` 같은 칸이 든 파일과, 셀 값을 담을 수 있는 다른 칸이 든 파일은 들어오지 않는다.
- **합치기**(AC-order-excel-courier-converter-i3-003·004): `importPairs` 는 파일의 짝마다 이 브라우저에 같은 `market:courier` 짝이 있으면 파일에 든 방향만 파일의 ColumnMapping 으로 바꾸고(그 짝의 다른 방향은 남긴다) `replaced` 로 센다. 없으면 새 짝으로 더하고 `added` 로 센다. 파일에 없는 짝·방향은 손대지 않는다. 바꾼 짝의 `lastUsedAt` 은 그대로 둬 목록의 원래 자리를 지킨다(UXDR-0004 N절, ADR-0002 2절). 새 짝의 `lastUsedAt` 과 들여온 방향의 `savedAt` 은 들여온 시각이다. `pairCount = added + replaced` 는 파일의 짝 수다. 저장은 저장본 키 하나에 한 번 쓴다. 쓰기가 예외를 내면 `storage_unavailable` 이고 저장본은 그대로다. 들여오기는 `pair_add` 를 보내지 않는다(spec N절).
- **들여온 매핑의 쓰임**(AC-order-excel-courier-converter-i3-003): 들여온 짝은 v2 저장본의 보통 짝이라 변환 화면의 「저장한 짝」·`matchStored` 가 그대로 쓴다. 같은 머리글이면 `applied` 로 열 맞추기 없이 채워지고 `mapping_source` 는 saved 다. 머리글이 다르면 이전 증분의 `missing` 경로다.
- **저장 영구화**(REQ-order-excel-courier-converter-i3-004, AC-order-excel-courier-converter-i3-007): 변환을 마쳐 `savePairMapping` 이 성공하면 `requestPersistenceOnce()` 를 기다리지 않고 부른다. 이 함수는 페이지 로드마다 한 번만 실제로 일한다(모듈 안 플래그). `navigator.storage?.persisted` 가 true 를 돌려주면 `persist()` 를 부르지 않는다. `persist` 가 없으면 아무것도 하지 않는다. `persist()` 가 false 를 돌려주거나 예외를 내도 삼키고 던지지 않는다. 결과는 화면·이벤트·저장소 어디에도 쓰지 않는다(spec N절). 변환·결과 엑셀 내려받기·저장은 이 함수보다 먼저 끝나 있어 거부와 상관없다. 들여오기 때는 부르지 않는다(spec 이 변환 때로 정했다).
- **저장소는 localStorage 그대로**(spec N절의 IndexedDB 판단): Storage 표준에서 localStorage 와 IndexedDB 는 같은 사이트 저장 버킷이라 영구화와 지우기가 함께 걸린다. IndexedDB 로 옮겨도 Safari 7일 삭제를 피한다는 근거가 없고(A-order-excel-courier-converter-i3-04), 저장본 읽기가 비동기로 바뀌어 변환 화면·관리 화면·옮기기 코드가 모두 흔들린다. 그래서 옮기지 않고 사라질 때를 대비해 내려받기를 함께 둔다(4절 A).
- **`updatePairMapping` 맞춤**(spec N절 이전 증분 발견): 관리 화면 고치기는 ADR-0002 2절대로 열 짝 목록만 바꾸고 `lastUsedAt` 과 `savedAt` 을 그대로 둔다. 지금 구현이 시각을 바꿔 고친 줄이 위로 올라가는 것은 이번 증분 task 가 고친다. 시그니처는 그대로다.
- **지표**(REQ-order-excel-courier-converter-i3-003, AC-order-excel-courier-converter-i3-006, analytics-spec): 이벤트는 여전히 `lib/analytics.ts` 의 `track` 하나로만 보낸다. 매개변수 허용 목록에 `place`(`result`·`mappings`)·`pair_count`(0 이상 정수)·`result`(`ok`·`invalid`) 셋을 더해 아홉이다. 새 이벤트는 `mapping_export_offer`·`mapping_export`·`mapping_import` 와 판정용 파생 이벤트 `mapping_import_ok`·`import_convert` 다.
  - `mapping_export_offer` 를 세는 범위는 **페이지 로드 안의 화면 한 벌**이다. `ConvertScreen`·`MappingsScreen` 이 각자 마운트 동안 한 번만 보낸다(ref 플래그). 결과 패널은 변환을 마친 뒤 저장된 짝이 하나 이상이면 처음 보일 때 `place: result`, 관리 화면은 내려받기 버튼이 처음 보일 때(처음부터 있거나 빈 상태에서 들여오기로 생길 때) `place: mappings` 다. `pair_count` 는 그때 저장된 짝 수다.
  - `mapping_export` 는 파일 내려받기를 시작한 직후 `pair_count`(파일의 짝 수)로 보낸다.
  - `mapping_import` 는 꼴 검사·합치기 뒤 `result: ok`(`pair_count` 는 파일의 짝 수)나 `result: invalid`(`pair_count: 0`)로 한 번 보낸다. 꼴은 맞았지만 저장이 막혀 실패한 경우는 어느 쪽도 아니라 보내지 않는다.
  - `mapping_import_ok` 는 `mapping_import` 의 `result` 가 ok 일 때 바로 뒤에 한 번 더 보낸다(MET-order-excel-courier-converter-i3-02 분모). 이때 이 브라우저 localStorage `oecc.import_day.v1` 에 Asia/Seoul 날짜만 적는다.
  - `import_convert` 는 변환을 마쳐 `convert_complete` 의 `mapping_source` 가 saved 이고 `oecc.import_day.v1` 날짜가 오늘이면 `convert_complete` 뒤에 한 번 보낸다(MET-order-excel-courier-converter-i3-02 분자). ADR-0002 의 `locked_convert` 와 같은 방식이다.
  - 변환 완료 순서: `savePairMapping` → `requestPersistenceOnce`(기다리지 않음) → `convert_complete` → (`repeat_convert`) → (`locked_convert`) → (`import_convert`) → (`pair_add`) → 결과 패널 → (`mapping_export_offer`).
- **동의**: ADR-0001 그대로다. 동의 전에는 GA4 를 부르지 않고 새 이벤트도 같은 메모리 큐를 탄다. `oecc.import_day.v1` 은 이벤트가 아니라 같은 브라우저의 판정 조건이라 동의와 상관없이 적고 서버로 보내지 않는다.
- **UX Key**: 이번 증분 레지스트리에 오른 요소는 코드의 `data-ux-key` 를 `ux.order_excel_courier_converter_i3.*` 로 바꾸고 다시 올리지 않은 요소는 이전 값 그대로 둔다(UXDR-0004 N절). 들여오기 파일 입력(`03.import_input`)은 `type="file"`·`accept="application/json,.json"` 이다. `accept` 는 고르기 창의 거르기일 뿐이고 판정은 꼴 검사가 한다.

(같은 절의 「Open Graph 이미지」·「검색 노출」 문단은 TASK-2 몫이라 `context/TASK-2.md` 에 있다.)

## 3. analytics-spec 이벤트(원문, 이 task 가 내는 것)

### EVT-order-excel-courier-converter-i3-01 매핑 내보내기 버튼을 봤다
instruments: MET-order-excel-courier-converter-i3-01; event-name: mapping_export_offer; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `place`(`/`·`/reverse` 의 결과 패널은 result, `/mappings` 는 mappings)·`pair_count`(그때 저장된 짝 수).
세는 시점: 저장된 짝이 하나 이상인 상태에서 내보내기 버튼이 처음 보일 때. 세는 범위는 페이지 로드 안의 화면 한 벌이다. 변환 화면은 같은 페이지에서 두 번째 변환을 마쳐 결과 패널이 다시 보여도 보내지 않는다. 관리 화면은 열 때 저장된 짝이 있으면 한 번, 빈 상태에서 들여오기로 버튼이 처음 생기면 그때 한 번이다. 저장 공간이 막혀 내보낼 매핑이 없으면 보내지 않는다. 페이지를 새로 열면 다시 셀 수 있고 지표는 사용자 수로 센다.

### EVT-order-excel-courier-converter-i3-02 매핑 파일 내려받기를 시작했다
instruments: MET-order-excel-courier-converter-i3-01, MET-order-excel-courier-converter-i3-04; event-name: mapping_export; trigger-path: /; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: `pair_count`(파일에 담은 짝 수).
세는 시점: 결과 패널이나 관리 화면의 「열 맞춤 파일 내려받기」 를 눌러 파일 내려받기가 시작된 직후 한 번. 누를 때마다 난다. North Star(MET-01)의 분자라 GA4 전환으로 표시한다.

### EVT-order-excel-courier-converter-i3-03 매핑 파일을 들여오려 했다
instruments: MET-order-excel-courier-converter-i3-02; event-name: mapping_import; trigger-path: /mappings; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `result`·`pair_count`(ok 면 파일의 짝 수, invalid 면 0).
세는 시점: 관리 화면에서 파일을 골라 꼴 검사(와 ok 면 합치기)를 마친 직후 한 번. 꼴은 맞았지만 저장 공간이 막혀 저장하지 못하면 보내지 않는다. invalid 비율은 꼴 검사를 고칠지 보는 보조 분해에만 쓴다(hypothesis MET-02).

### EVT-order-excel-courier-converter-i3-04 매핑 파일 들여오기에 성공했다
instruments: MET-order-excel-courier-converter-i3-02; event-name: mapping_import_ok; trigger-path: /mappings; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `pair_count`(파일의 짝 수).
세는 시점: `mapping_import` 를 `result: ok` 로 보낸 바로 뒤 한 번 더. 이때 이 브라우저 localStorage `oecc.import_day.v1` 에 그날 날짜(Asia/Seoul)만 적는다(EVT-05 의 조건). MET-02 분모 「`mapping_import` 가운데 result 가 ok 인 사용자」 를 이벤트 이름만으로 세려고 둔 파생 이벤트다.

### EVT-order-excel-courier-converter-i3-05 매핑 파일을 들여온 날 저장된 매핑으로 변환을 끝냈다
instruments: MET-order-excel-courier-converter-i3-02; event-name: import_convert; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`·`market`·`courier`·`row_count`.
세는 시점: 변환을 마쳐 `convert_complete` 를 `mapping_source: saved` 로 보낸 뒤, 이 브라우저의 `oecc.import_day.v1` 날짜가 오늘(Asia/Seoul)이면 한 번. MET-02 분자 「들여오기 성공 사용자 가운데 같은 날 `convert_complete`(saved)를 보낸 사용자」 를 GA4 사용자 수로 그대로 세려는 파생 이벤트다(이전 증분 `locked_convert` 와 같은 방식). `/reverse` 에서도 같은 이름으로 난다.

EVT-06 `convert_complete`·EVT-07 `repeat_convert`·EVT-08 `multi_market_preregister` 는 이전 증분과 같은 조건으로 난다(바꾸지 않는다).

analytics-spec 2절 동의 문단(원문): 이전 증분과 같다. 동의 전에는 gtag.js 를 불러오지 않고 어떤 이벤트도 보내지 않는다. 거절하면 끝까지 보내지 않는다. 동의 전에 생긴 이벤트(첫 방문에 변환을 마친 사용자의 `mapping_export_offer` 등)는 그 페이지 메모리에만 쥐었다가 수락하면 보내고 거절하거나 페이지를 떠나면 버린다. `oecc.import_day.v1` 의 날짜 기록은 이벤트가 아니라 같은 브라우저의 판정 조건이라 동의와 상관없이 적고 서버로 보내지 않는다. 저장 영구화 요청의 결과(허용·거부)는 어떤 이벤트로도 보내지 않는다(spec N절).

## 4. 이 task 가 green 으로 만드는 TC(원문)

이 task 몫은 TC-order-excel-courier-converter-i3-001·002·003·004·005·006·007·010·011·012·013 이다. 테스트 계획 원문을 그대로 옮겼다.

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

## 5. ADR-0003 7절 CIC-0013(원문)

- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다. `buildMappingFile`(허용 칸만)·`parseMappingFile`(꼴마다 invalid)·`importPairs`(바꾸기·더하기·남기기·순서 유지·실패 때 그대로)·`updatePairMapping`(시각 유지)·`requestPersistenceOnce`(already·denied·unsupported·두 번째 skipped)와 `public/og-image.png` 의 IHDR 1200×630 을 본다.

(`public/og-image.png` IHDR 시험은 TASK-2 몫이다.)
