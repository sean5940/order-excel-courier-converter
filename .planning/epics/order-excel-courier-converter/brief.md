<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
project: order-excel-courier-converter
stack: null
epic-key: order-excel-courier-converter
input-docs:
  - epics/order-excel-courier-converter/approvals/DESIGN-order-excel-courier-converter@739ded1cc58adfd762201c568ed743665c4eb382.md
  - epics/order-excel-courier-converter/approvals/PRD-order-excel-courier-converter@ddbc321e220d23a19d0dc05059f2623e281c1b19.md
related: []
supersedes: null
superseded-by: null
---

# order-excel-courier-converter 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-order-excel-courier-converter | ddbc321e220d23a19d0dc05059f2623e281c1b19 | epics/order-excel-courier-converter/approvals/PRD-order-excel-courier-converter@ddbc321e220d23a19d0dc05059f2623e281c1b19.md |
| S3 | DESIGN-order-excel-courier-converter | 739ded1cc58adfd762201c568ed743665c4eb382 | epics/order-excel-courier-converter/approvals/DESIGN-order-excel-courier-converter@739ded1cc58adfd762201c568ed743665c4eb382.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/order-excel-courier-converter/prd.md | ddbc321e220d23a19d0dc05059f2623e281c1b19 |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | f8121f63afcb85874f95d16d9c139d1eea503c37 |
| decisions/adr/0001-browser-convert-static-firebase.md | d4da30466376117ed6c771f52e049dd1f488c6bc |
| decisions/uxdr/0001-single-page-convert-flow.md | dda0e1d9140276c80da3b2c5f5ef2882fac6b3bc |
| decisions/uxdr/0002-pricing-display.md | 328b4438ac45d3095405f393618c22bacd4e7167 |
| epics/order-excel-courier-converter/analytics-spec.md | 64afb515f6f6b964728a37a1581954ea2a967815 |
| epics/order-excel-courier-converter/criteria.json | 61bc5aa3b59627b18b2f5f55c382e95b3d509819 |
| epics/order-excel-courier-converter/release.json | c32d6705a633307bc83480fc167769ebc2c76c50 |
| epics/order-excel-courier-converter/test-plan.md | b4b2b1a31c4554eda08a7851537549bfc12bbaf9 |
| epics/order-excel-courier-converter/ux/analysis.md | c1c81bb2151b539ae8c556f930304da21be2af78 |
| epics/order-excel-courier-converter/ux/flows.json | 7b8d1285a01671bf1407584e7bec5c8d97615190 |
| epics/order-excel-courier-converter/ux/keys.md | e4547113aa43b2e36ea61e88db9808d2774a4215 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.default.png | 62466a17873dbfafdff4345b5cef9540c7e5d918 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.empty.png | ac17aed42309c48441ed8107592bd4e1cb967db6 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.error.png | 40348a7494506abc2d0607eea1464b25d21c9871 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.loading.png | 52b23a5d6c65fd03b808ac25c03f066b414e0f50 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.locked.png | 8ba6251237ede3b8d018124cd16dfd2aad2cdce1 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.md | 37d360bea2c01883a457f6255f30268425d0d646 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.saved.png | 39fdd52b993a00dbd957acb0a01053bb803b572b |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-02.default.png | ffec03c1bea5e13c240841bef59f514434a3dd6d |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-02.empty.png | 432af706540bdb36cd10db510ad4fef0bca0d917 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-02.error.png | b17b8e64fc337fa444d8f9e9a888b82dcef8c33d |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-02.loading.png | 073240ef7d6f00c4824baa38edd52353fe18c72d |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-02.md | d431d99831fdd47fd62c5e6157f327fd2e6491c8 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.default.png | f6abea5ed0164e087ff057ce02112dbbfa117e8c |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.done.png | 04a1ac3cb0031c89347056b5730df2998a817936 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.error.png | f60a781ed41a5338e4f13769b8c9c26034e2ae4d |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.loading.png | 8b5b50ea9311161eedd5a42094cd42061259c255 |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.md | f588e6d70fea39615efa48b1cff68e93db0cd2bb |
| epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.offline.png | f73ada133059927ad2cb0e712530888532b9484f |
| epics/order-excel-courier-converter/ux/screens/source.json | 3a876bacde02fc86b0a5e49865b59c6d900a3d06 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-01.default.dc.html | ad54c65527d46fab1eb47b918b3672121aecdfa7 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-01.empty.dc.html | 5b556e9b0cdfb63e697536412df8bf884e83400a |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-01.error.dc.html | debed0337ebd339c4eebbf6787ab8bbb64746493 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-01.loading.dc.html | 38ca19df98df121b624be2dcf77e166fa5afbfa0 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-01.locked.dc.html | 7800ef719d33db87b3001547491ad7e05f4465ac |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-01.saved.dc.html | 68c2bcf45ae8e206101a0898466b7ae0beb9743c |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-02.default.dc.html | ed1cbd6158103efd2290452cd0c5c29ad2419731 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-02.empty.dc.html | c3245605a32950113fce28c802911afc82e10555 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-02.error.dc.html | 40daca6b6f79f065950a4cc4bf4cc84b55aaac42 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-02.loading.dc.html | 71125cb37acdf64ff46a94a47df85fcd7c4d1bbb |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-03.default.dc.html | 9803ce5801df75fdc36ae6894e0ffa4733683134 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-03.done.dc.html | 0dc018fb6c28a7081824ee9eeed1f4c6d94d334f |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-03.error.dc.html | ce090b206a97786cf9238b224206d3f3e6e687a4 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-03.loading.dc.html | bd22f6a32ce7cd52151411a2538e366503134bd0 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/UX-order-excel-courier-converter-03.offline.dc.html | 569e4a31b1915d6af0e456b20367369ceace3c48 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/canvas.json | 8b34a4b3e938805bdedf7403b508350596186c94 |
| epics/order-excel-courier-converter/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-order-excel-courier-converter-01 주문을 택배 양식으로

- 출처: `epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-01.md` (승인 blob `37d360bea2c01883a457f6255f30268425d0d646`)
- decided-by: UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 두 파일을 올렸고 열 맞추기가 차 있다. 파일 칸마다 파일 이름과 행 수(모노 숫자)와 바꾸기 버튼이 있다. 열 맞추기 패널에는 택배사 견본 머리글마다 한 줄이 있고 왼쪽 노란 칩이 대상 열 이름, 오른쪽 선택 상자가 주문 엑셀의 원본 열(열 문자 + 머리글)이다. 원본 열은 머리글 이름이 비슷한 열로 미리 골라 두고 사용자가 고친다. 변환 버튼이 켜져 있다. 누르면 loading 을 거쳐 결과 엑셀 내려받기가 시작되고 열 맞춤과 두 견본 머리글이 브라우저에 저장된다. 결과 엑셀은 견본 머리글 순서를 따르고 셀은 원래 값을 문자열로 옮겨 전화번호 앞자리 0 이 남는다(AC-order-excel-courier-converter-001).

상태별 명세 `loading` 원문:

> 변환 버튼이 꺼지고 그 위치에 「변환하는 중」 문구와 진행 막대, 처리한 행 수/전체 행 수(모노 숫자)가 보인다. 다른 입력은 그대로 보이지만 바꿀 수 없다. 변환이 끝나면 default 로 돌아가고 내려받기가 시작된다.

상태별 명세 `empty` 원문:

> 아직 파일이 없다. 마켓·택배사 선택 상자와 「주문 엑셀 올리기」 버튼이 주 행동(primary)이고 「택배사 견본 올리기」 는 보조 버튼이다. 택배사 견본이 무엇인지 한 줄 안내가 있다. 열 맞추기 패널과 변환 버튼은 아직 없다. 잠긴 기능 버튼 둘은 보인다. 같은 머리글의 파일을 다시 올리면 saved 로 간다.

상태별 명세 `error` 원문:

> 올린 파일을 쓸 수 없을 때 파일 칸 아래에 오류 패널이 보인다. 오류 제목(원인)과 설명, 「파일 다시 올리기」 버튼이 있다. 열 맞추기와 변환 버튼은 숨기고 결과 파일은 내려받아지지 않는다(AC-order-excel-courier-converter-008). 원인은 셋이다.
> - 엑셀이 아닌 파일: 제목 「엑셀 파일이 아니에요」.
> - 머리글만 있고 주문 행이 0개: 제목 「주문 행이 없어요」.
> - 저장한 열 맞춤의 열이 빠진 파일: 제목 「필요한 열을 찾지 못했어요」, 설명에 빠진 열 이름을 넣는다. 시안은 이 경우를 그렸다.

상태별 명세 `locked` 원문:

> 추가 상태. 암호가 걸린 파일을 올리면 변환 단계로 넘어가지 않고 안내 패널이 보인다. 제목 「암호가 걸린 파일이에요」 아래에 암호를 풀어 .xlsx 로 다시 저장하는 세 단계와 「파일 다시 올리기」 버튼이 있다(AC-order-excel-courier-converter-007). 단계 번호는 실제 순서라 번호를 단다.

상태별 명세 `saved` 원문:

> 추가 상태. 같은 브라우저에서 같은 머리글의 주문 엑셀을 올리면 열 맞추기 패널 대신 「저장해 둔 열 맞춤을 불러왔어요」 알림과 맞춰 둔 열 요약, 「열 맞춤 고치기」 버튼이 보이고 변환 버튼이 바로 켜진다(AC-order-excel-courier-converter-003). 택배사 견본은 저장한 머리글을 쓰므로 다시 올리지 않는다. 고치지 않고 변환하면 `convert_complete` 의 `mapping_source` 가 saved, 「열 맞춤 고치기」 로 바꾸고 변환하면 new 다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 단계 탭(현재) | 주문을 택배 양식으로 |
> | 단계 탭(02 로) | 송장을 마켓 양식으로 |
> | 파일 안내 | 파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요. |
> | 파일 패널 제목 | 파일 올리기 |
> | 마켓 라벨 | 마켓 |
> | 택배사 라벨 | 택배사 |
> | 마켓 선택지 | 스마트스토어 |
> | 마켓 선택지 | 쿠팡 |
> | 마켓 선택지 | 11번가 |
> | 마켓 선택지 | G마켓 |
> | 마켓 선택지 | 옥션 |
> | 마켓 선택지 | 기타 |
> | 택배사 선택지 | CJ대한통운 |
> | 택배사 선택지 | 우체국 |
> | 택배사 선택지 | 한진 |
> | 택배사 선택지 | 로젠 |
> | 택배사 선택지 | 롯데 |
> | 택배사 선택지 | 기타 |
> | 주문 엑셀 버튼(파일 없음) | 주문 엑셀 올리기 |
> | 주문 엑셀 버튼(파일 있음) | 주문 엑셀 바꾸기 |
> | 택배사 견본 버튼(파일 없음) | 택배사 견본 올리기 |
> | 택배사 견본 버튼(파일 있음) | 택배사 견본 바꾸기 |
> | 견본 안내(empty) | 택배사 견본은 택배사 시스템에 올리는 엑셀이에요. 머리글 행만 있어도 돼요. |
> | 열 맞추기 제목 | 열 맞추기 |
> | 열 맞추기 안내 | 택배사 양식의 열마다 주문 엑셀의 어느 열을 넣을지 골라 주세요. |
> | 변환 버튼 | 택배사 양식으로 변환 |
> | 변환 안내 | 변환이 끝나면 엑셀 파일이 바로 내려받아져요. 열 맞춤은 이 브라우저에 저장돼요. |
> | 진행 표시 | 변환하는 중 |
> | 잠긴 기능 절 라벨 | 구독으로 열리는 기능 |
> | 잠긴 기능 버튼 | 여러 마켓 합치기 |
> | 잠긴 기능 버튼 | 묶음배송 합치기 |
> | 오류 제목(엑셀 아님) | 엑셀 파일이 아니에요 |
> | 오류 설명(엑셀 아님) | .xlsx 나 .xls 파일을 올려 주세요. |
> | 오류 제목(행 0개) | 주문 행이 없어요 |
> | 오류 설명(행 0개) | 머리글 아래에 주문이 한 줄도 없어요. 판매자센터에서 주문을 다시 내려받아 주세요. |
> | 오류 제목(빠진 열) | 필요한 열을 찾지 못했어요 |
> | 오류 설명(빠진 열) | 저장해 둔 열 맞춤의 「<열 이름>」 열이 이 파일에 없어요. |
> | 다시 올리기 버튼 | 파일 다시 올리기 |
> | 암호 안내 제목 | 암호가 걸린 파일이에요 |
> | 암호 안내 1 | 엑셀에서 파일을 열고 암호를 넣어요. |
> | 암호 안내 2 | 암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요. |
> | 암호 안내 3 | 새로 저장한 파일을 여기에 다시 올려요. |
> | 저장 알림 | 저장해 둔 열 맞춤을 불러왔어요 |
> | 열 맞춤 고치기 버튼 | 열 맞춤 고치기 |
>
> 파일 이름(예: 주문_20261115.xlsx), 행 수(예: 20행), 열 문자와 머리글(예: B 수취인명), 견본 머리글(예: 받는분성명)은 올린 파일에서 오는 데이터다. 시안의 값은 예시이고 코드 상수로 옮기지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter.01.nav_order | 단계 탭 「주문을 택배 양식으로」(현재 화면) |
| uxkey:ux.order_excel_courier_converter.01.nav_reverse | 단계 탭 「송장을 마켓 양식으로」. 02 로 간다 |
| uxkey:ux.order_excel_courier_converter.01.privacy_note | 파일이 브라우저 밖으로 나가지 않는다는 안내 |
| uxkey:ux.order_excel_courier_converter.01.market_select | 마켓 선택 상자 |
| uxkey:ux.order_excel_courier_converter.01.courier_select | 택배사 선택 상자 |
| uxkey:ux.order_excel_courier_converter.01.order_upload | 주문 엑셀 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter.01.template_upload | 택배사 견본 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter.01.mapping_panel | 열 맞추기 패널(대상 열마다 원본 열 선택 상자) |
| uxkey:ux.order_excel_courier_converter.01.mapping_title | 열 맞추기 패널 제목 |
| uxkey:ux.order_excel_courier_converter.01.convert_button | 택배사 양식으로 변환 버튼. 누르면 변환 뒤 내려받기가 시작된다 |
| uxkey:ux.order_excel_courier_converter.01.progress | 변환 진행 표시 문구 |
| uxkey:ux.order_excel_courier_converter.01.error_panel | 파일 오류 패널(원인 제목·설명·다시 올리기) |
| uxkey:ux.order_excel_courier_converter.01.error_title | 파일 오류 원인 제목 |
| uxkey:ux.order_excel_courier_converter.01.reupload_button | 파일 다시 올리기 버튼 |
| uxkey:ux.order_excel_courier_converter.01.locked_guide | 암호 걸린 파일 안내 패널 |
| uxkey:ux.order_excel_courier_converter.01.locked_title | 암호 걸린 파일 안내 제목 |
| uxkey:ux.order_excel_courier_converter.01.saved_notice | 저장한 열 맞춤을 불러왔다는 알림 |
| uxkey:ux.order_excel_courier_converter.01.edit_mapping | 저장한 열 맞춤 고치기 버튼 |
| uxkey:ux.order_excel_courier_converter.01.locked_multi_market | 잠긴 기능 「여러 마켓 합치기」 버튼. 03 으로 간다 |
| uxkey:ux.order_excel_courier_converter.01.locked_bundle | 잠긴 기능 「묶음배송 합치기」 버튼. 03 으로 간다 |

### 4.2 UX-order-excel-courier-converter-02 송장을 마켓 양식으로

- 출처: `epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-02.md` (승인 blob `d431d99831fdd47fd62c5e6157f327fd2e6491c8`)
- decided-by: UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 회신 파일과 마켓 견본을 올렸다. 열 맞추기 패널에는 마켓 견본 머리글 가운데 주문번호·송장번호 두 줄이 노란 대상 열 칩과 원본 열 선택 상자로 보인다. 변환하면 회신 행마다 주문번호와 송장번호를 견본 머리글 순서의 같은 행에 옮긴 엑셀 내려받기가 시작되고 이 방향의 열 맞춤이 브라우저에 저장된다(AC-order-excel-courier-converter-002). 견본의 나머지 열은 비워 둔다. 같은 머리글의 회신 파일을 다시 올리면 01 의 saved 와 같은 꼴로 저장한 열 맞춤을 불러온다.

상태별 명세 `loading` 원문:

> 변환 버튼이 꺼지고 「변환하는 중」 문구와 진행 막대, 처리한 행 수/전체 행 수가 보인다.

상태별 명세 `empty` 원문:

> 아직 파일이 없다. 마켓·택배사 선택 상자, 주 행동 「송장 회신 파일 올리기」, 보조 「마켓 견본 올리기」, 두 파일이 무엇인지 한 줄 안내가 보인다.

상태별 명세 `error` 원문:

> 01 의 error 와 같은 패널이다. 원인은 엑셀이 아닌 파일(「엑셀 파일이 아니에요」), 회신 행 0개(「회신 행이 없어요」), 저장한 열 맞춤의 열이 빠진 파일(「필요한 열을 찾지 못했어요」)이다. 결과 파일은 내려받아지지 않는다(AC-order-excel-courier-converter-008). 시안은 엑셀이 아닌 파일 경우를 그렸다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 단계 탭(01 로) | 주문을 택배 양식으로 |
> | 단계 탭(현재) | 송장을 마켓 양식으로 |
> | 파일 안내 | 파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요. |
> | 파일 패널 제목 | 파일 올리기 |
> | 마켓 라벨 | 마켓 |
> | 택배사 라벨 | 택배사 |
> | 마켓 선택지 | 스마트스토어 |
> | 마켓 선택지 | 쿠팡 |
> | 마켓 선택지 | 11번가 |
> | 마켓 선택지 | G마켓 |
> | 마켓 선택지 | 옥션 |
> | 마켓 선택지 | 기타 |
> | 택배사 선택지 | CJ대한통운 |
> | 택배사 선택지 | 우체국 |
> | 택배사 선택지 | 한진 |
> | 택배사 선택지 | 로젠 |
> | 택배사 선택지 | 롯데 |
> | 택배사 선택지 | 기타 |
> | 회신 파일 버튼(파일 없음) | 송장 회신 파일 올리기 |
> | 회신 파일 버튼(파일 있음) | 송장 회신 파일 바꾸기 |
> | 마켓 견본 버튼(파일 없음) | 마켓 견본 올리기 |
> | 마켓 견본 버튼(파일 있음) | 마켓 견본 바꾸기 |
> | 파일 안내(empty) | 송장 회신 파일은 택배사가 송장번호를 붙여 돌려준 엑셀이에요. 마켓 견본은 판매자센터의 일괄 발송 양식이에요. |
> | 열 맞추기 제목 | 열 맞추기 |
> | 열 맞추기 안내 | 마켓 양식의 주문번호와 송장번호 열에 회신 파일의 어느 열을 넣을지 골라 주세요. |
> | 변환 버튼 | 마켓 일괄 발송 양식으로 변환 |
> | 변환 안내 | 변환이 끝나면 엑셀 파일이 바로 내려받아져요. 열 맞춤은 이 브라우저에 저장돼요. |
> | 진행 표시 | 변환하는 중 |
> | 오류 제목(엑셀 아님) | 엑셀 파일이 아니에요 |
> | 오류 설명(엑셀 아님) | .xlsx 나 .xls 파일을 올려 주세요. |
> | 오류 제목(행 0개) | 회신 행이 없어요 |
> | 오류 설명(행 0개) | 머리글 아래에 송장 회신이 한 줄도 없어요. 택배사에서 받은 파일을 다시 확인해 주세요. |
> | 오류 제목(빠진 열) | 필요한 열을 찾지 못했어요 |
> | 오류 설명(빠진 열) | 저장해 둔 열 맞춤의 「<열 이름>」 열이 이 파일에 없어요. |
> | 다시 올리기 버튼 | 파일 다시 올리기 |
> | 저장 알림 | 저장해 둔 열 맞춤을 불러왔어요 |
> | 열 맞춤 고치기 버튼 | 열 맞춤 고치기 |
>
> 파일 이름, 행 수, 열 문자와 머리글(예: A 운송장번호), 견본 머리글(예: 상품주문번호)은 올린 파일에서 오는 데이터다. 시안의 값은 예시다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter.02.nav_order | 단계 탭 「주문을 택배 양식으로」. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter.02.nav_reverse | 단계 탭 「송장을 마켓 양식으로」(현재 화면) |
| uxkey:ux.order_excel_courier_converter.02.privacy_note | 파일이 브라우저 밖으로 나가지 않는다는 안내 |
| uxkey:ux.order_excel_courier_converter.02.market_select | 마켓 선택 상자 |
| uxkey:ux.order_excel_courier_converter.02.courier_select | 택배사 선택 상자 |
| uxkey:ux.order_excel_courier_converter.02.reply_upload | 송장 회신 파일 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter.02.template_upload | 마켓 견본 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter.02.mapping_panel | 열 맞추기 패널 |
| uxkey:ux.order_excel_courier_converter.02.mapping_title | 열 맞추기 패널 제목 |
| uxkey:ux.order_excel_courier_converter.02.convert_button | 마켓 일괄 발송 양식으로 변환 버튼 |
| uxkey:ux.order_excel_courier_converter.02.progress | 변환 진행 표시 문구 |
| uxkey:ux.order_excel_courier_converter.02.error_panel | 파일 오류 패널 |
| uxkey:ux.order_excel_courier_converter.02.error_title | 파일 오류 원인 제목 |
| uxkey:ux.order_excel_courier_converter.02.reupload_button | 파일 다시 올리기 버튼 |

### 4.3 UX-order-excel-courier-converter-03 가격 안내·사전 등록

- 출처: `epics/order-excel-courier-converter/ux/screens/UX-order-excel-courier-converter-03.md` (승인 blob `f588e6d70fea39615efa48b1cff68e93db0cd2bb`)
- decided-by: UXDR-0001, UXDR-0002
- `na:` 상태: empty

상태별 명세 `default` 원문:

> 맨 위에 「변환으로 돌아가기」 링크, 그 아래 제목 「출시 알림 신청」 과 고른 기능 이름(큰 글자), 기능 설명 한 줄, 월 가격(큰 숫자), 아직 결제를 받지 않는다는 안내가 있다. 그 아래 이메일 입력란(보이는 라벨 「이메일」)과 주 행동 「출시 알림 받기」 버튼, 이메일을 출시 알림에만 쓴다는 안내가 있다. 보내기가 성공하면 done 으로 가고 `preregister_submit`(feature) 이 나간다(AC-order-excel-courier-converter-005·006).

상태별 명세 `loading` 원문:

> 버튼 글자가 「보내는 중」 으로 바뀌고 꺼진다. 입력값은 그대로 보인다.

상태별 명세 `error` 원문:

> 이메일 형식이 틀리면 입력란 테두리가 오류 색이 되고 입력란 바로 아래에 오류 아이콘과 원인 문구가 보인다. 입력값은 그대로 두고 포커스를 입력란으로 옮긴다(AC-order-excel-courier-converter-006).

상태별 명세 `offline` 원문:

> 보내기가 연결 끊김으로 실패하면 입력값을 그대로 둔 채 버튼 위에 「보내지 못했어요」 안내와 「다시 보내기」 버튼이 보인다. 「출시 알림 받기」 버튼 자리를 「다시 보내기」 가 대신한다(AC-order-excel-courier-converter-006).

상태별 명세 `done` 원문:

> 추가 상태. 이메일 입력 영역 자리에 완료 문구가 보이고 「변환으로 돌아가기」 링크는 그대로다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 돌아가기 링크 | 변환으로 돌아가기 |
> | 화면 제목 | 출시 알림 신청 |
> | 기능 이름 | 여러 마켓 합치기 |
> | 기능 이름 | 묶음배송 합치기 |
> | 기능 설명(여러 마켓) | 여러 마켓의 주문 엑셀을 한 번에 올려 택배사 양식 하나로 합쳐요. |
> | 기능 설명(묶음배송) | 받는 분과 주소가 같은 주문을 송장 하나로 묶어요. |
> | 월 가격 | 월 9,900원 |
> | 결제 안내 | 아직 결제는 받지 않아요. 기능이 나오면 이메일로 먼저 알려 드려요. |
> | 이메일 라벨 | 이메일 |
> | 이메일 입력란 자리표시 | name@example.com |
> | 보내기 버튼 | 출시 알림 받기 |
> | 보내기 버튼(보내는 동안) | 보내는 중 |
> | 이메일 쓰임 안내 | 이메일은 출시 알림에만 써요. |
> | 형식 오류 | 이메일 형식을 확인해 주세요. 예: name@example.com |
> | 연결 실패 | 보내지 못했어요. 연결을 확인하고 다시 보내 주세요. |
> | 다시 보내기 버튼 | 다시 보내기 |
> | 완료 문구 | 등록했어요. 출시되면 이 이메일로 알려 드릴게요. |

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter.03.back_link | 변환으로 돌아가기 링크. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter.03.feature_name | 고른 잠긴 기능 이름 |
| uxkey:ux.order_excel_courier_converter.03.price | 월 가격 |
| uxkey:ux.order_excel_courier_converter.03.email_input | 사전 등록 이메일 입력란 |
| uxkey:ux.order_excel_courier_converter.03.submit_button | 출시 알림 받기 버튼(보내는 동안 「보내는 중」) |
| uxkey:ux.order_excel_courier_converter.03.email_error | 이메일 형식 오류 원인 |
| uxkey:ux.order_excel_courier_converter.03.network_error | 보내기 실패(연결 끊김) 안내 |
| uxkey:ux.order_excel_courier_converter.03.retry_button | 다시 보내기 버튼 |
| uxkey:ux.order_excel_courier_converter.03.done_message | 사전 등록 완료 문구 |

### 4.4 UXDR-0001: 변환은 한 화면 한 열에서 올리기 → 열 맞추기 → 변환 순서로 끝낸다

- 출처: `decisions/uxdr/0001-single-page-convert-flow.md` (승인 blob `dda0e1d9140276c80da3b2c5f5ef2882fac6b3bc`)

Decision 절 원문:

> **결정**: 두 변환 화면은 각각 한 페이지 한 열이고 위에서 아래로 파일 올리기 → 열 맞추기 → 변환 버튼을 둔다. 두 방향은 위쪽 단계 탭 둘로 오간다.
>
> 부연:
> - 단계 마법사(다음 버튼으로 넘기는 여러 화면)를 쓰지 않는다. 열 맞추기는 두 파일을 올려야 나타나고, 저장한 열 맞춤이 있으면 알림 한 줄로 접힌다(01 saved 상태).
> - 변환 버튼은 결과 내려받기까지 한 번에 한다. 별도 「내려받기」 버튼이나 결과 화면을 두지 않는다.
> - 「파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요.」 안내를 탭 바로 아래 늘 둔다.
> - 열 맞추기의 대상 열(견본 머리글)은 노란 테이프 칩, 원본 열은 선택 상자로 두고 열 문자를 모노 숫자로 앞에 붙인다(DESIGN.md).
> - 잠긴 기능 버튼 둘은 01 맨 아래 「구독으로 열리는 기능」 아래에 둔다. 작업 흐름 위에 끼우지 않는다.
> - 오류(엑셀 아님·행 0개·빠진 열)와 암호 걸린 파일은 파일 칸 아래 패널로 보이고 열 맞추기와 변환 버튼을 숨겨 결과가 내려받아지지 않게 한다.
> - 쿠키 동의 배너(엔지니어 몫)는 화면 아래에 겹쳐 뜨되 변환 버튼과 잠긴 기능 버튼을 가리지 않아야 한다.

### 4.5 UXDR-0002: 가격 안내는 기능 하나에 월 9,900원을 보이고 결제가 없다고 밝힌다

- 출처: `decisions/uxdr/0002-pricing-display.md` (승인 blob `328b4438ac45d3095405f393618c22bacd4e7167`)

Decision 절 원문:

> **결정**: 잠긴 기능마다 따로 「월 9,900원」 을 보이고, 바로 아래에 「아직 결제는 받지 않아요. 기능이 나오면 이메일로 먼저 알려 드려요.」 를 적는다.
>
> 부연:
> - 9,900원은 OMS 월 이용료(6만~20만 원)보다 한 자릿수 낮고 크몽 일회성 제작비의 한두 달 치 이하라 「OMS 이전 단계」 셀러(venture-brief 7절)가 고민 없이 판단할 수 있는 값으로 골랐다. 측정 근거가 아니라 추론이다.
> - 화면은 고른 기능 하나만 보인다. 두 기능을 비교표로 늘어놓지 않는다. 어느 기능 버튼을 눌렀는지가 `feature` 매개변수로 남아야 해서다.
> - 결제가 없다는 사실을 숨기지 않는다. 버튼 이름도 「구독하기」 가 아니라 「출시 알림 받기」 다.

### 4.6 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `f8121f63afcb85874f95d16d9c139d1eea503c37`)

원문:

> # 송장 엑셀 변환기 DESIGN.md
>
> ## Overview
>
> 손으로 쓰던 택배 송장의 파란 먹지 복사본처럼 보이게 한다. 흰 송장 종이 위에 파란 잉크로 적힌 칸과, 박스 테이프처럼 노란 띠로 「여기와 여기를 잇는다」 를 표시하는 작업 도구다.
> 매일 출고를 하는 1~3인 셀러가 데스크톱과 폰에서 같은 순서(올리기 → 열 맞추기 → 변환)로 쓴다. 익숙함이 기능이다. 화려함보다 칸이 바로 읽혀야 한다.
>
> 이 화면만의 원칙:
> - 노란 테이프는 열 맞추기의 대상 열에만 쓴다. 다른 곳에 장식으로 쓰지 않는다.
> - 파일 내용(예시 수취인 값)은 화면에 크게 보이지 않는다. 열 이름과 행 수만 보인다.
>
> ## 색 역할 (Colors)
>
> | 역할 | 라이트 | 다크 | 쓰는 곳 |
> |---|---|---|---|
> | 바탕 canvas | #F4F6FA | #11151F | 화면 바탕 |
> | 올린 면 surface | #FFFFFF | #1A2030 | 패널, 입력란 |
> | 전경 ink | #18213A | #E8ECF4 | 본문, 제목 |
> | 보조 전경 ink-muted | #4A556B | #A7B0C2 | 라벨, 안내 |
> | 주 행동 primary | #2347A8 (글자 #FFFFFF) | #8FA8FF (글자 #11151F) | 변환·보내기 버튼, 선택된 탭 |
> | 경계 control-border | #6B7690 | #7C879C | 입력란·선택 상자 테두리 |
> | 구분선 hairline | #C9D0DC | (dark-surface 와 canvas 차이로 대신) | 패널 테두리(장식, 대비 요구 없음) |
> | 테이프 tape | #FFD84D (글자 ink) | #FFD84D (글자 #11151F) | 열 맞추기의 대상 열 칩 |
> | 오류 error | #B3261E | #FF8A80 | 오류 제목과 입력란 옆 원인 |
>
> 잰 대비(WCAG 2 상대 휘도로 계산했다):
>
> | 쌍 | 라이트 | 다크 | 기준 |
> |---|---|---|---|
> | ink / canvas | 14.7:1 | 15.4:1 | 본문 4.5:1 |
> | ink / surface | 15.9:1 | 13.7:1 | 본문 4.5:1 |
> | ink-muted / surface | 7.5:1 | 7.5:1 | 본문 4.5:1 |
> | ink-muted / canvas | 6.9:1 | 8.4:1 | 본문 4.5:1 |
> | on-primary / primary | 8.3:1 | 8.0:1 | 본문 4.5:1 |
> | primary / canvas (글자 링크·보조 버튼) | 7.7:1 | 7.1:1 (surface 위) | 본문 4.5:1 |
> | ink / tape | 11.5:1 | 13.2:1 | 본문 4.5:1 |
> | control-border / surface | 4.5:1 | 4.5:1 | 컨트롤 경계 3:1 |
> | error / surface | 6.5:1 | 7.1:1 | 본문 4.5:1 |
>
> 오류는 색만으로 알리지 않는다. 오류 제목 글자와 아이콘을 함께 둔다.
>
> ## 서체 (Typography)
>
> - 본문·제목: 시스템 한글 산세리프(`Apple SD Gothic Neo`, `Malgun Gothic`, `Noto Sans KR`). 웹 글꼴을 받지 않아 첫 화면이 바로 뜨고 셀러가 이미 쓰는 엑셀·판매자센터 글자와 같다.
> - 열 참조(A열·B열 같은 엑셀 열 문자, 행 수): 시스템 모노스페이스에 tabular-nums. 실제 스프레드시트 좌표라 데이터다. 장식으로 쓰지 않는다.
> - 굵기 단계: 400 본문, 600 라벨·탭, 700 제목·버튼. 크기 단계: 13 라벨 / 15 입력 / 16 본문 / 17 절 제목 / 20 화면 제목. 자간은 0.
>
> ## Layout
>
> - 폰(390)에서 한 열, 데스크톱에서는 가운데 정렬 최대 너비 720px 한 열이다. 단계 순서가 위에서 아래로 그대로 읽히게 열을 나누지 않는다.
> - 여백은 4 단위 스케일(4·8·12·16·24·32). 화면 가장자리 16, 패널 안 16, 패널 사이 16, 묶음 안 8~12.
> - 주 행동(변환 버튼)은 열 맞추기 바로 아래, 엄지가 닿는 아래쪽에 둔다.
>
> ## Shapes
>
> - radius: 입력란 8, 버튼 10, 패널 12, 테이프 칩 4. 자식 반경은 부모보다 작다.
> - 그림자 없음. 패널은 hairline 1px 테두리로만 구분한다.
>
> ## Components
>
> - 단계 탭: 「주문을 택배 양식으로」·「송장을 마켓 양식으로」 두 칸. 선택된 칸만 primary 면.
> - 파일 칸: 파일 이름과 행 수(모노) 한 줄, 오른쪽에 바꾸기 보조 버튼.
> - 열 맞추기 행: 왼쪽 테이프 칩(대상 양식 열 이름), 오른쪽 선택 상자(원본 열).
> - 잠긴 기능 버튼: 자물쇠 선 아이콘 + 기능 이름, surface 면에 control-border 테두리. 누르면 가격 안내로 간다.
> - 아이콘은 1.75px 선 아이콘 한 세트만 쓴다. 이모지를 쓰지 않는다.
>
> ## 기본값 반증 (Do's and Don'ts)
>
> 「비슷한 요청이면 똑같이 나올 기본값인가」 를 항목마다 물었다.
>
> - 주 행동 색: 첫 후보는 엑셀 초록(#217346 근처)이었다. 「스프레드시트 도구」 카테고리만 듣고 맞힐 색이라 기본값으로 쳤다. 손 송장 먹지의 파란 잉크(#2347A8)로 바꿨다.
> - 바탕: 크림·종이색은 쓰지 않는다. 송장 용지의 차가운 흰색(#F4F6FA)으로 둔다.
> - 강조: 그라데이션·글로우 대신 박스 테이프 노랑(#FFD84D) 하나를 열 맞추기 칩에만 쓴다. 대담함은 이 한 곳에만 둔다.
> - 카드 키트: 기능을 아이콘+제목+설명 카드 격자로 늘어놓지 않는다. 화면은 작업 순서대로 패널 셋(파일·열 맞추기·변환)뿐이다.
> - 모노스페이스: 「기술 분위기」 로 쓰지 않는다. 엑셀 열 문자와 행 수에만 쓴다.
> - 서체: 웹 글꼴을 들이지 않는 것은 기본값처럼 보이지만 작업 도구의 익숙함과 첫 로드 속도를 위해 고른 것이다.
> - Don't: 제목 위 영문 대문자 라벨, 버튼 끝 화살표, 가짜 통계 숫자(「셀러 1만 명이 씁니다」), 섹션마다 등장 효과.
> - Don't: 예시 수취인 이름·전화·주소를 큰 글자로 보여 주지 않는다. 화면에는 열 이름과 행 수만 둔다.
