<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
project: order-excel-courier-converter
stack: null
epic-key: order-excel-courier-converter-i2
input-docs:
  - epics/order-excel-courier-converter-i2/approvals/DESIGN-order-excel-courier-converter-i2@3140e4b6f2e7743ef90ec77ca747f1c13f803149.md
  - epics/order-excel-courier-converter-i2/approvals/PRD-order-excel-courier-converter-i2@6ee137a8fb507638c99311c129f1045e1ca223d4.md
related: []
supersedes: null
superseded-by: null
---

# order-excel-courier-converter-i2 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-order-excel-courier-converter-i2 | 6ee137a8fb507638c99311c129f1045e1ca223d4 | epics/order-excel-courier-converter-i2/approvals/PRD-order-excel-courier-converter-i2@6ee137a8fb507638c99311c129f1045e1ca223d4.md |
| S3 | DESIGN-order-excel-courier-converter-i2 | 3140e4b6f2e7743ef90ec77ca747f1c13f803149 | epics/order-excel-courier-converter-i2/approvals/DESIGN-order-excel-courier-converter-i2@3140e4b6f2e7743ef90ec77ca747f1c13f803149.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/order-excel-courier-converter-i2/prd.md | 6ee137a8fb507638c99311c129f1045e1ca223d4 |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | f8121f63afcb85874f95d16d9c139d1eea503c37 |
| decisions/adr/0002-browser-decrypt-pair-store.md | 82b6916f1adb22a6e155367c249ce9b6d21db1f0 |
| decisions/uxdr/0001-single-page-convert-flow.md | dda0e1d9140276c80da3b2c5f5ef2882fac6b3bc |
| decisions/uxdr/0003-inline-password-pairs-mappings.md | 18b61e270b1d10e2802471da3c2f0c97dc0ceb87 |
| epics/order-excel-courier-converter-i2/analytics-spec.md | 24fd36ac01e1ddd44edb8692b9c4c28f1b1a3cf2 |
| epics/order-excel-courier-converter-i2/criteria.json | 00569ca6ea066ef82026ceeb3da1f1d2160dc9ae |
| epics/order-excel-courier-converter-i2/release.json | 10ef6c10a05cfacb97a14f30f2d35a4a62e48415 |
| epics/order-excel-courier-converter-i2/test-plan.md | 165d01a69401c916df886869204cfd38474e961f |
| epics/order-excel-courier-converter-i2/ux/analysis.md | 905578de19203c23bc6483bd71325de62351d4f2 |
| epics/order-excel-courier-converter-i2/ux/flows.json | 2938bcc778328f968090a7549eac6d00850a10ed |
| epics/order-excel-courier-converter-i2/ux/keys.md | 1486cb726e529b276f8a9ae17f3dce9dd4fc9d05 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.default.png | 46cacb3e933ae66e811ca2e480b557db9c061249 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.empty.png | 8cb0af54b1c76854dfd00c3f06b1a39000f860a3 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.error.png | bbb4e93c33147102b8c6043131a564c02d97100f |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.loading.png | 10f425b67e6326774c4da95a5dac4cacc801a588 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.locked.png | 177fcd942fd97b2ecf2af800f0ad0f20400e6685 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.md | cb906bd6e761561f993d1f31d138b59e1c02189b |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.new-pair.png | 88bb4a67cdbf91159579765ff8bb562fcb1756d4 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.unsupported.png | a5529dfd0fd6eb2f8060d89372c79cb83567afa9 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.wrong-password.png | 3b93a63f92370cbd9df5ff96f0f7866cbc4fee20 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.default.png | 6b9a4dd8b772337367cf0a379137fa8ddd056c32 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.empty.png | 9145cb841e48269467657cc6ece0d61688bdc413 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.error.png | f70044c2a4ba86a49e7ef9c28831341668e05d60 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.loading.png | e554c083b5c9e23fa3ab802df678599b51951e51 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.locked.png | 32a982c397f9a66da5d36394a97309c5e5c735fc |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.md | 22de1f724e072087eaa04ed5254606b5d0cb329c |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.default.png | 9c325b869302b0f2badf7964686a2bc88f69073d |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.delete-confirm.png | d34b7bcf08c5dffff3fb823982cc08327a21ae2d |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.edit.png | 7471bab29d3e76567d8a674aba25f8d5ba6e858a |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.empty.png | c733ec822bcce2a38b137537201eb1999ad0b148 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.error.png | dafcb631bc967b236dc31dcafb0ed990cd67a324 |
| epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.md | 0750058ddc906d809be9aa51e88613b2a9dd3ff6 |
| epics/order-excel-courier-converter-i2/ux/screens/source.json | 507d6b00e4d6f0ac890f42b29ef2b6fc79940bc6 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.default.dc.html | 5557addb8658a71ddcbe84ca51d265b92a39d653 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.empty.dc.html | f073fe444b75075723731cce26699e24de0048ec |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.error.dc.html | 234e27c691f8772d4df43a09533f86f913c75229 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.loading.dc.html | bf4d82ed92f6ea9c2ac4d98f604009033c0559dc |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.locked.dc.html | d62338dd7a805c36f3c52f8a6bdc52baeb4c7559 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.new-pair.dc.html | 13d97752a72a32729560facbd0f7ce6387fe7d9f |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.unsupported.dc.html | 0f86eb61d06fd94a1567e401c4ebef135ad2c0c4 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-01.wrong-password.dc.html | 5a7392489a1439f5a2a54f645b8c29c157c16d70 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-02.default.dc.html | a74c894d2b124d8dca748d255d01c399a808e5ca |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-02.empty.dc.html | c9463a5c03707b263935c56989bccb57bacbc03a |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-02.error.dc.html | 4867fe5edfa676bc01016966b28a5163e3be74ca |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-02.loading.dc.html | a4eb09321bb9de687d59373fc4eb30bc174d5499 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-02.locked.dc.html | 90b9c36bda9db4a1aff5130f846164185f35c697 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-03.default.dc.html | e7b2abd8458890195de2c4bd5b9f9596534ba25e |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-03.delete-confirm.dc.html | 77d9719e751cd6f40e188ac49e85531a77804a43 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-03.edit.dc.html | e08a0b2587d71bdbd1eb361496cddcb5374329fa |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-03.empty.dc.html | b2be2198e0d71bd10289519fa13805fdaf1f17f6 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/UX-order-excel-courier-converter-i2-03.error.dc.html | 9360b2ec291e69c1f3f11ae6a575a3f5322072c9 |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/canvas.json | 4bd46ceee710c1ef378110f66e6027ba49b4009a |
| epics/order-excel-courier-converter-i2/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-order-excel-courier-converter-i2-01 주문을 택배 양식으로

- 출처: `epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-01.md` (승인 blob `cb906bd6e761561f993d1f31d138b59e1c02189b`)
- decided-by: UXDR-0003, UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 저장한 짝이 하나 이상 있는 브라우저. 파일 패널 맨 위 「저장한 짝」 선택 상자에서 짝(예: 스마트스토어와 CJ대한통운)을 골랐고 주문 엑셀을 올렸다. 그 짝의 「주문을 택배 양식으로」 열 맞춤 머리글과 파일 머리글이 맞으면 열 맞추기 패널 대신 「저장해 둔 열 맞춤을 불러왔어요」 알림과 대상 열마다 고른 원본 열 요약, 「열 맞춤 고치기」 버튼이 보이고 변환 버튼이 바로 켜진다(AC-order-excel-courier-converter-i2-004). 마켓·택배사 선택 상자는 짝이 정하므로 숨긴다. 택배사 견본은 짝에 저장된 견본 머리글을 쓰므로 다시 올리지 않는다. 고치지 않고 변환하면 `convert_complete` 의 `mapping_source` 가 saved 다.
> - 「저장한 짝」 선택지는 저장한 짝마다 「<마켓>와 <택배사>」 한 줄과 맨 끝 「새 짝 만들기」 다. 마지막으로 쓴 짝이 처음 골라져 있다.
> - 이전 증분에서 저장한 열 맞춤은 이 화면을 처음 열 때 사용자 설정 없이 짝 하나로 옮겨져 이 선택지에 보인다(REQ-order-excel-courier-converter-i2-005).

상태별 명세 `loading` 원문:

> 암호를 넣고 「파일 열기」 를 누른 뒤 파일을 푸는 동안 암호 패널의 버튼 자리에 「파일을 여는 중」 문구와 진행 막대가 보인다. 암호 입력란과 버튼은 잠긴다. 브라우저 복호가 느릴 수 있어 시간 기준은 두지 않는다. 열리면 `file_unlocked` 가 나가고 저장한 짝이면 default, 아니면 new-pair 꼴로 넘어간다(AC-order-excel-courier-converter-i2-001).
> 변환 중에도 같은 진행 표시를 쓴다. 변환 버튼 자리에 「변환하는 중」 문구와 진행 막대, 처리한 행 수/전체 행 수(모노 숫자)가 보이고 다른 입력은 잠긴다. 끝나면 내려받기가 시작되고 원래 꼴로 돌아간다. 시안은 파일을 여는 중을 그렸다.

상태별 명세 `empty` 원문:

> 저장한 짝이 없고 아직 파일이 없다(첫 방문). 「저장한 짝」 선택 상자는 없고 마켓·택배사 선택 상자, 주 행동 「주문 엑셀 올리기」, 보조 「택배사 견본 올리기」 가 보인다. 견본 안내 한 줄과 「암호가 걸린 파일도 그대로 올리면 여기서 열 수 있어요.」 안내가 있다. 열 맞추기 패널과 변환 버튼은 아직 없다. 잠긴 기능 버튼 둘은 보인다.

상태별 명세 `error` 원문:

> 올린 파일을 쓸 수 없을 때 파일 칸 아래에 오류 패널이 보인다. 열 맞추기와 변환 버튼은 숨기고 결과 파일은 내려받아지지 않는다. 원인은 셋이다.
> - 엑셀이 아닌 파일: 제목 「엑셀 파일이 아니에요」, 「파일 다시 올리기」 버튼.
> - 머리글만 있고 주문 행이 0개: 제목 「주문 행이 없어요」, 「파일 다시 올리기」 버튼.
> - 저장한 열 맞춤의 열이 빠진 파일: 제목 「필요한 열을 찾지 못했어요」, 설명에 빠진 열 이름을 넣고, 주 행동 「열 맞춤 새로 정하기」 와 보조 「파일 다시 올리기」 를 둔다(AC-order-excel-courier-converter-i2-008). 「열 맞춤 새로 정하기」 를 누르면 고른 짝은 그대로 두고 올린 파일의 머리글로 열 맞추기 패널을 연다(new-pair 꼴과 같은 패널, 견본 머리글은 그 짝에 저장된 것). 변환을 마치면 그 짝·이 방향의 저장된 열 맞춤이 새것으로 바뀌고 `mapping_source` 는 new 다. 시안은 이 경우를 그렸다.

상태별 명세 `new-pair` 원문:

> 추가 상태. 「저장한 짝」 에서 「새 짝 만들기」 를 고르면 마켓·택배사 선택 상자와 택배사 견본 올리기가 다시 보인다. 두 파일을 올리면 열 맞추기 패널(노란 대상 열 칩과 원본 열 선택 상자)이 보이고 그 아래 「변환하면 이 짝의 열 맞춤이 새로 저장돼요. 저장한 다른 짝은 그대로 남아요.」 안내가 있다. 변환을 마치면 기존 짝을 덮어쓰지 않고 짝이 하나 더 저장된다. 저장된 짝이 이미 하나 이상이면 이때 `pair_add` 가 한 번 나간다(AC-order-excel-courier-converter-i2-004). 고른 마켓·택배사가 이미 저장된 짝이면 이 안내 대신 그 짝의 열 맞춤을 바꾼다는 안내를 보이고 `pair_add` 는 나가지 않는다.

상태별 명세 `locked` 원문:

> 추가 상태. 올린 파일에 암호가 걸려 있으면 파일 칸 아래에 암호 패널이 보인다. 고른 파일 이름은 파일 칸에 그대로 남는다. 패널에는 자물쇠 아이콘과 제목 「암호가 걸린 파일이에요」, 설명, 「파일 암호」 라벨의 입력란, 주 행동 「파일 열기」, 보조 「다른 파일 올리기」 가 있다. 입력란에 포커스가 간다. 알아챈 순간 `file_locked` 가 파일마다 한 번 나간다(매개변수 direction to_courier, market 은 고른 짝이나 선택 상자의 마켓). 열 맞추기·변환은 열릴 때까지 숨긴다(AC-order-excel-courier-converter-i2-001).

상태별 명세 `wrong-password` 원문:

> 추가 상태. 틀린 암호로 「파일 열기」 를 누르면 고른 파일을 유지한 채 입력란이 비고 테두리가 오류 색으로 바뀌며 바로 아래에 「암호가 맞지 않아요. 다시 넣어 주세요.」 가 오류 아이콘과 함께 보인다. 입력란에 포커스가 돌아간다. 재시도 횟수는 막지 않는다. 결과 파일은 내려받아지지 않는다(AC-order-excel-courier-converter-i2-002).

상태별 명세 `unsupported` 원문:

> 추가 상태. 이 판이 풀지 못하는 암호 방식이면 암호 패널 대신 안내 패널이 보인다. 제목 「이 파일의 암호 방식은 여기서 열 수 없어요」, 설명 「엑셀에서 암호를 풀어 다시 저장하면 바로 변환할 수 있어요.」, 이전 증분의 세 단계 순서(실제 순서라 번호를 단다), 「파일 다시 올리기」 버튼이 있다. 결과 파일은 내려받아지지 않는다(AC-order-excel-courier-converter-i2-002). 암호를 넣기 전에 방식을 알 수 있으면 바로 이 패널을 보이고, 넣은 뒤에야 알면 「파일 열기」 뒤에 보인다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 열 맞춤 관리 링크 | 저장한 열 맞춤 관리 |
> | 단계 탭(현재) | 주문을 택배 양식으로 |
> | 단계 탭(02 로) | 송장을 마켓 양식으로 |
> | 파일 안내 | 파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요. |
> | 파일 패널 제목 | 파일 올리기 |
> | 짝 라벨 | 저장한 짝 |
> | 짝 선택지(예시) | 스마트스토어와 CJ대한통운 |
> | 짝 선택지(예시) | 쿠팡과 한진 |
> | 짝 선택지(새 짝) | 새 짝 만들기 |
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
> | 암호 파일 안내(empty) | 암호가 걸린 파일도 그대로 올리면 여기서 열 수 있어요. |
> | 암호 패널 제목 | 암호가 걸린 파일이에요 |
> | 암호 패널 설명 | 판매자센터에서 정한 파일 암호를 넣어 주세요. 암호는 파일을 여는 데만 쓰고 저장하지 않아요. |
> | 암호 입력란 라벨 | 파일 암호 |
> | 파일 열기 버튼 | 파일 열기 |
> | 다른 파일 버튼 | 다른 파일 올리기 |
> | 여는 중 표시 | 파일을 여는 중 |
> | 틀린 암호 | 암호가 맞지 않아요. 다시 넣어 주세요. |
> | 풀 수 없는 방식 제목 | 이 파일의 암호 방식은 여기서 열 수 없어요 |
> | 풀 수 없는 방식 설명 | 엑셀에서 암호를 풀어 다시 저장하면 바로 변환할 수 있어요. |
> | 암호 안내 1 | 엑셀에서 파일을 열고 암호를 넣어요. |
> | 암호 안내 2 | 암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요. |
> | 암호 안내 3 | 새로 저장한 파일을 여기에 다시 올려요. |
> | 저장 알림 | 저장해 둔 열 맞춤을 불러왔어요 |
> | 열 맞춤 고치기 버튼 | 열 맞춤 고치기 |
> | 열 맞추기 제목 | 열 맞추기 |
> | 열 맞추기 안내 | 택배사 양식의 열마다 주문 엑셀의 어느 열을 넣을지 골라 주세요. |
> | 새 짝 안내 | 변환하면 이 짝의 열 맞춤이 새로 저장돼요. 저장한 다른 짝은 그대로 남아요. |
> | 같은 짝 안내 | 이미 저장한 짝이에요. 변환하면 이 짝의 열 맞춤이 새것으로 바뀌어요. |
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
> | 빠진 열 안내 | 파일 머리글이 바뀌었다면 이 파일로 열 맞춤을 새로 정해 주세요. |
> | 열 맞춤 새로 정하기 버튼 | 열 맞춤 새로 정하기 |
> | 다시 올리기 버튼 | 파일 다시 올리기 |
>
> 파일 이름(예: 주문_20261117.xlsx), 행 수(예: 20행), 열 문자와 머리글(예: B 수취인명), 견본 머리글(예: 받는분성명), 짝 이름(예: 스마트스토어와 CJ대한통운)은 올린 파일과 저장한 짝에서 오는 데이터다. 시안의 값은 예시이고 코드 상수로 옮기지 않는다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter_i2.01.nav_order | 단계 탭 「주문을 택배 양식으로」(현재 화면) |
| uxkey:ux.order_excel_courier_converter_i2.01.nav_reverse | 단계 탭 「송장을 마켓 양식으로」. 02 로 간다 |
| uxkey:ux.order_excel_courier_converter_i2.01.mappings_link | 「저장한 열 맞춤 관리」 링크. 03 으로 간다 |
| uxkey:ux.order_excel_courier_converter_i2.01.privacy_note | 파일이 브라우저 밖으로 나가지 않는다는 안내 |
| uxkey:ux.order_excel_courier_converter_i2.01.pair_select | 저장한 짝 선택 상자(맨 끝 「새 짝 만들기」) |
| uxkey:ux.order_excel_courier_converter_i2.01.market_select | 마켓 선택 상자(새 짝·첫 방문) |
| uxkey:ux.order_excel_courier_converter_i2.01.courier_select | 택배사 선택 상자(새 짝·첫 방문) |
| uxkey:ux.order_excel_courier_converter_i2.01.order_upload | 주문 엑셀 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.01.template_upload | 택배사 견본 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.01.password_panel | 암호 걸린 파일 패널(입력란·파일 열기·다른 파일 올리기) |
| uxkey:ux.order_excel_courier_converter_i2.01.password_title | 암호 패널 제목 |
| uxkey:ux.order_excel_courier_converter_i2.01.password_input | 파일 암호 입력란(type=password) |
| uxkey:ux.order_excel_courier_converter_i2.01.unlock_button | 파일 열기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.01.password_error | 틀린 암호 원인 문구 |
| uxkey:ux.order_excel_courier_converter_i2.01.unsupported_guide | 풀 수 없는 암호 방식 안내 패널 |
| uxkey:ux.order_excel_courier_converter_i2.01.unsupported_title | 풀 수 없는 암호 방식 안내 제목 |
| uxkey:ux.order_excel_courier_converter_i2.01.progress | 진행 표시 문구(파일을 여는 중·변환하는 중) |
| uxkey:ux.order_excel_courier_converter_i2.01.saved_notice | 저장한 짝의 열 맞춤을 불러왔다는 알림 |
| uxkey:ux.order_excel_courier_converter_i2.01.edit_mapping | 열 맞춤 고치기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.01.mapping_panel | 열 맞추기 패널 |
| uxkey:ux.order_excel_courier_converter_i2.01.mapping_title | 열 맞추기 패널 제목 |
| uxkey:ux.order_excel_courier_converter_i2.01.new_pair_note | 새 짝으로 저장된다는 안내 |
| uxkey:ux.order_excel_courier_converter_i2.01.convert_button | 택배사 양식으로 변환 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.01.error_panel | 파일 오류 패널 |
| uxkey:ux.order_excel_courier_converter_i2.01.error_title | 파일 오류 원인 제목 |
| uxkey:ux.order_excel_courier_converter_i2.01.remap_button | 열 맞춤 새로 정하기 버튼(빠진 열 오류) |
| uxkey:ux.order_excel_courier_converter_i2.01.reupload_button | 파일 다시 올리기·다른 파일 올리기 버튼 |

### 4.2 UX-order-excel-courier-converter-i2-02 송장을 마켓 양식으로

- 출처: `epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-02.md` (승인 blob `22de1f724e072087eaa04ed5254606b5d0cb329c`)
- decided-by: UXDR-0003, UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 「저장한 짝」 에서 짝(예: 쿠팡과 한진)을 골랐고 회신 파일을 올렸다. 그 짝의 이 방향 열 맞춤이 채워져 「저장해 둔 열 맞춤을 불러왔어요」 알림과 주문번호·송장번호 두 줄 요약, 「열 맞춤 고치기」 버튼이 보이고 변환 버튼이 켜진다. 변환하면 회신 행마다 주문번호와 송장번호를 마켓 견본 머리글 순서의 같은 행에 옮긴 엑셀이 내려받아진다(AC-order-excel-courier-converter-i2-005). 고른 짝에 이 방향 열 맞춤이 아직 없으면 마켓 견본 올리기와 열 맞추기 패널이 보이고, 변환을 마치면 그 짝에 이 방향 열 맞춤이 더해진다. 이때는 짝 수가 늘지 않아 `pair_add` 가 나가지 않는다. 「새 짝 만들기」 를 고르면 01 new-pair 와 같이 마켓·택배사 선택 상자와 마켓 견본 올리기가 보이고 새 짝으로 저장되면 `pair_add` 가 나간다.

상태별 명세 `loading` 원문:

> 변환 버튼 자리에 「변환하는 중」 문구와 진행 막대, 처리한 행 수/전체 행 수가 보이고 다른 입력은 잠긴다. 암호 파일을 여는 동안에는 01 loading 과 같이 암호 패널에 「파일을 여는 중」 이 보인다. 시안은 새 열 맞춤으로 변환하는 중을 그렸다.

상태별 명세 `empty` 원문:

> 저장한 짝이 없고 아직 파일이 없다. 마켓·택배사 선택 상자, 주 행동 「송장 회신 파일 올리기」, 보조 「마켓 견본 올리기」, 두 파일이 무엇인지 한 줄 안내가 보인다.

상태별 명세 `error` 원문:

> 01 의 error 와 같은 패널이다. 원인은 엑셀이 아닌 파일(「엑셀 파일이 아니에요」), 회신 행 0개(「회신 행이 없어요」), 저장한 열 맞춤의 열이 빠진 파일(「필요한 열을 찾지 못했어요」)이다. 빠진 열이면 「열 맞춤 새로 정하기」 와 「파일 다시 올리기」 를 둔다(REQ-order-excel-courier-converter-i2-006). 결과 파일은 내려받아지지 않는다. 시안은 빠진 열 경우를 그렸다.

상태별 명세 `locked` 원문:

> 추가 상태. 회신 파일에 암호가 걸려 있으면 01 locked 와 같은 암호 패널이 보인다. 알아챈 순간 `file_locked`(direction to_market)가 한 번 나간다. 틀린 암호와 풀 수 없는 방식은 01 의 wrong-password·unsupported 와 같은 문구와 배치다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 열 맞춤 관리 링크 | 저장한 열 맞춤 관리 |
> | 단계 탭(01 로) | 주문을 택배 양식으로 |
> | 단계 탭(현재) | 송장을 마켓 양식으로 |
> | 파일 안내 | 파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요. |
> | 파일 패널 제목 | 파일 올리기 |
> | 짝 라벨 | 저장한 짝 |
> | 짝 선택지(예시) | 쿠팡과 한진 |
> | 짝 선택지(예시) | 스마트스토어와 CJ대한통운 |
> | 짝 선택지(새 짝) | 새 짝 만들기 |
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
> | 암호 패널 제목 | 암호가 걸린 파일이에요 |
> | 암호 패널 설명 | 판매자센터에서 정한 파일 암호를 넣어 주세요. 암호는 파일을 여는 데만 쓰고 저장하지 않아요. |
> | 암호 입력란 라벨 | 파일 암호 |
> | 파일 열기 버튼 | 파일 열기 |
> | 다른 파일 버튼 | 다른 파일 올리기 |
> | 여는 중 표시 | 파일을 여는 중 |
> | 틀린 암호 | 암호가 맞지 않아요. 다시 넣어 주세요. |
> | 풀 수 없는 방식 제목 | 이 파일의 암호 방식은 여기서 열 수 없어요 |
> | 풀 수 없는 방식 설명 | 엑셀에서 암호를 풀어 다시 저장하면 바로 변환할 수 있어요. |
> | 저장 알림 | 저장해 둔 열 맞춤을 불러왔어요 |
> | 열 맞춤 고치기 버튼 | 열 맞춤 고치기 |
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
> | 빠진 열 안내 | 파일 머리글이 바뀌었다면 이 파일로 열 맞춤을 새로 정해 주세요. |
> | 열 맞춤 새로 정하기 버튼 | 열 맞춤 새로 정하기 |
> | 다시 올리기 버튼 | 파일 다시 올리기 |
>
> 파일 이름, 행 수, 열 문자와 머리글(예: A 운송장번호), 견본 머리글(예: 상품주문번호), 짝 이름은 올린 파일과 저장한 짝에서 오는 데이터다. 시안의 값은 예시다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter_i2.02.nav_order | 단계 탭 「주문을 택배 양식으로」. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter_i2.02.nav_reverse | 단계 탭 「송장을 마켓 양식으로」(현재 화면) |
| uxkey:ux.order_excel_courier_converter_i2.02.mappings_link | 「저장한 열 맞춤 관리」 링크. 03 으로 간다 |
| uxkey:ux.order_excel_courier_converter_i2.02.privacy_note | 파일이 브라우저 밖으로 나가지 않는다는 안내 |
| uxkey:ux.order_excel_courier_converter_i2.02.pair_select | 저장한 짝 선택 상자 |
| uxkey:ux.order_excel_courier_converter_i2.02.market_select | 마켓 선택 상자(새 짝·첫 방문) |
| uxkey:ux.order_excel_courier_converter_i2.02.courier_select | 택배사 선택 상자(새 짝·첫 방문) |
| uxkey:ux.order_excel_courier_converter_i2.02.reply_upload | 송장 회신 파일 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.02.template_upload | 마켓 견본 올리기·바꾸기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.02.password_panel | 암호 걸린 파일 패널 |
| uxkey:ux.order_excel_courier_converter_i2.02.password_title | 암호 패널 제목 |
| uxkey:ux.order_excel_courier_converter_i2.02.password_input | 파일 암호 입력란 |
| uxkey:ux.order_excel_courier_converter_i2.02.unlock_button | 파일 열기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.02.saved_notice | 저장한 짝의 열 맞춤을 불러왔다는 알림 |
| uxkey:ux.order_excel_courier_converter_i2.02.edit_mapping | 열 맞춤 고치기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.02.mapping_panel | 열 맞추기 패널 |
| uxkey:ux.order_excel_courier_converter_i2.02.mapping_title | 열 맞추기 패널 제목 |
| uxkey:ux.order_excel_courier_converter_i2.02.convert_button | 마켓 일괄 발송 양식으로 변환 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.02.progress | 진행 표시 문구 |
| uxkey:ux.order_excel_courier_converter_i2.02.error_panel | 파일 오류 패널 |
| uxkey:ux.order_excel_courier_converter_i2.02.error_title | 파일 오류 원인 제목 |
| uxkey:ux.order_excel_courier_converter_i2.02.remap_button | 열 맞춤 새로 정하기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.02.reupload_button | 파일 다시 올리기·다른 파일 올리기 버튼 |

### 4.3 UX-order-excel-courier-converter-i2-03 저장한 열 맞춤

- 출처: `epics/order-excel-courier-converter-i2/ux/screens/UX-order-excel-courier-converter-i2-03.md` (승인 blob `0750058ddc906d809be9aa51e88613b2a9dd3ff6`)
- decided-by: UXDR-0003
- `na:` 상태: loading, offline

상태별 명세 `default` 원문:

> 제목 「저장한 열 맞춤」 아래에 저장 위치 안내 한 줄과 목록이 있다. 목록은 짝·방향마다 한 줄이고 마지막으로 쓴 순서다. 줄마다 짝 이름(예: 스마트스토어와 CJ대한통운, 굵게), 방향(「주문을 택배 양식으로」 나 「송장을 마켓 양식으로」, 보조 전경)과 대상 열 수(모노 숫자), 오른쪽에 「고치기」·「지우기」 보조 버튼이 있다. 이전 증분에서 저장한 열 맞춤은 처음 열 때 옮겨져 그 짝·그 방향 한 줄로 보인다(AC-order-excel-courier-converter-i2-006).

상태별 명세 `empty` 원문:

> 저장한 열 맞춤이 하나도 없다. 목록 자리에 「저장한 열 맞춤이 없어요」 와 설명 한 줄, 「주문을 택배 양식으로 변환하기」 링크(01 로 간다)가 보인다. 마지막 줄을 지운 직후에도 이 꼴이다(AC-order-excel-courier-converter-i2-007).

상태별 명세 `error` 원문:

> 브라우저가 저장 공간을 막아(개인 정보 보호 창, 사이트 데이터 차단) 목록을 읽지 못하면 목록 자리에 오류 패널이 보인다. 제목 「저장한 열 맞춤을 읽지 못했어요」 와 원인·고치는 법 설명이 있다. 고치기·지우기 버튼은 없다. 고친 열 맞춤을 저장하다 같은 이유로 실패하면 펼친 줄 안에 같은 제목과 설명을 보이고 펼친 내용은 그대로 둔다.

상태별 명세 `edit` 원문:

> 추가 상태. 「고치기」 를 누르면 그 줄이 펼쳐져 대상 열마다 한 줄(왼쪽 노란 대상 열 칩, 오른쪽 원본 열 선택 상자)이 보인다. 선택지는 그 열 맞춤에 저장된 원본 머리글 목록(열 문자 + 머리글)이다. 아래에 「원본 열은 이 열 맞춤을 만들 때 올린 파일의 머리글에서 골라요. 견본을 바꾸려면 지우고 변환 화면에서 새로 정해 주세요.」 안내, 주 행동 「고친 열 맞춤 저장」, 보조 「고치지 않고 닫기」 가 있다. 저장하면 줄이 접히고 다음 변환부터 고친 열 맞춤이 쓰인다(AC-order-excel-courier-converter-i2-006). 한 번에 한 줄만 펼친다.

상태별 명세 `delete-confirm` 원문:

> 추가 상태. 「지우기」 를 누르면 대화 상자 대신 그 줄 안에 「이 열 맞춤을 지울까요?」 와 설명, 오류 색 테두리의 「지우기」, 보조 「그대로 두기」 가 보인다. 「지우기」 를 누르면 그 줄이 목록에서 사라지고 그 짝·그 방향 파일을 올리면 열 맞추기 단계가 비어 있는 채 보인다(AC-order-excel-courier-converter-i2-007). 한 짝의 두 방향을 모두 지우면 그 짝도 01·02 의 「저장한 짝」 선택지에서 사라진다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 돌아가기 링크 | 변환으로 돌아가기 |
> | 화면 제목 | 저장한 열 맞춤 |
> | 저장 위치 안내 | 열 맞춤은 이 브라우저에만 저장돼요. 다른 브라우저나 기기에서는 보이지 않아요. |
> | 짝 이름(예시) | 스마트스토어와 CJ대한통운 |
> | 짝 이름(예시) | 쿠팡과 한진 |
> | 방향 | 주문을 택배 양식으로 |
> | 방향 | 송장을 마켓 양식으로 |
> | 고치기 버튼 | 고치기 |
> | 지우기 버튼 | 지우기 |
> | 고치기 안내 | 원본 열은 이 열 맞춤을 만들 때 올린 파일의 머리글에서 골라요. 견본을 바꾸려면 지우고 변환 화면에서 새로 정해 주세요. |
> | 저장 버튼 | 고친 열 맞춤 저장 |
> | 닫기 버튼 | 고치지 않고 닫기 |
> | 지우기 확인 질문 | 이 열 맞춤을 지울까요? |
> | 지우기 확인 설명 | 지우면 이 짝의 다음 변환에서 열을 새로 맞춰야 해요. |
> | 지우기 확인 버튼 | 지우기 |
> | 그대로 두기 버튼 | 그대로 두기 |
> | 빈 상태 문구 | 저장한 열 맞춤이 없어요 |
> | 빈 상태 설명 | 변환을 한 번 마치면 마켓·택배사 짝마다 열 맞춤이 여기에 저장돼요. |
> | 빈 상태 링크 | 주문을 택배 양식으로 변환하기 |
> | 오류 제목 | 저장한 열 맞춤을 읽지 못했어요 |
> | 오류 설명 | 이 브라우저가 저장 공간을 막고 있어요. 개인 정보 보호 창이라면 일반 창에서 다시 열어 주세요. |
>
> 짝 이름, 대상 열 수(예: 4열), 대상 열 이름(예: 받는분전화번호), 원본 열 문자와 머리글(예: D 수취인연락처2)은 저장한 열 맞춤에서 오는 데이터다. 시안의 값은 예시다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter_i2.03.back_link | 변환으로 돌아가기 링크. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter_i2.03.screen_title | 화면 제목 「저장한 열 맞춤」 |
| uxkey:ux.order_excel_courier_converter_i2.03.storage_note | 이 브라우저에만 저장된다는 안내 |
| uxkey:ux.order_excel_courier_converter_i2.03.mapping_list | 저장한 열 맞춤 목록 |
| uxkey:ux.order_excel_courier_converter_i2.03.mapping_row | 목록 줄(짝·방향 하나) |
| uxkey:ux.order_excel_courier_converter_i2.03.edit_button | 줄의 고치기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.03.delete_button | 줄의 지우기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.03.edit_panel | 펼친 줄의 고치기 패널(대상 열마다 원본 열 선택 상자) |
| uxkey:ux.order_excel_courier_converter_i2.03.save_button | 고친 열 맞춤 저장 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.03.cancel_button | 고치지 않고 닫기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.03.delete_confirm | 줄 안 지우기 확인 영역 |
| uxkey:ux.order_excel_courier_converter_i2.03.delete_question | 지우기 확인 질문 |
| uxkey:ux.order_excel_courier_converter_i2.03.confirm_delete_button | 지우기 확인 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.03.keep_button | 그대로 두기 버튼 |
| uxkey:ux.order_excel_courier_converter_i2.03.empty_message | 저장한 열 맞춤이 없다는 문구 |
| uxkey:ux.order_excel_courier_converter_i2.03.empty_link | 주문을 택배 양식으로 변환하기 링크. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter_i2.03.error_panel | 저장 공간 오류 패널 |
| uxkey:ux.order_excel_courier_converter_i2.03.error_title | 저장 공간 오류 제목 |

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

### 4.5 UXDR-0003: 암호 입력은 파일 칸 아래 패널로, 짝은 파일 패널 맨 위 선택 상자로, 열 맞춤 관리는 줄 안에서 고치고 지우는 별도 화면으로 둔다

- 출처: `decisions/uxdr/0003-inline-password-pairs-mappings.md` (승인 blob `18b61e270b1d10e2802471da3c2f0c97dc0ceb87`)

Decision 절 원문:

> **결정**: 암호 걸린 파일은 모달 없이 파일 칸 바로 아래 암호 패널에서 열고, 저장한 짝은 파일 패널 맨 위 「저장한 짝」 선택 상자로 고르며, 열 맞춤 관리는 `/mappings` 한 화면의 목록 줄 안에서 펼쳐 고치고 줄 안에서 지운다.
>
> 부연:
> - 암호 패널: 자물쇠 선 아이콘 제목, 「암호는 파일을 여는 데만 쓰고 저장하지 않아요」 설명, type=password 입력란, 주 행동 「파일 열기」, 보조 「다른 파일 올리기」. 여는 동안 버튼 자리에 「파일을 여는 중」 진행 표시를 둔다. 틀린 암호는 입력란 테두리를 오류 색으로 바꾸고 바로 아래에 원인 문구와 아이콘을 둔다. 풀 수 없는 방식이면 이전 증분의 「엑셀에서 풀어 다시 저장」 세 단계 안내로 떨어진다.
> - 짝 고르기: 저장한 짝이 있으면 파일 패널 맨 위에 「저장한 짝」 선택 상자를 두고 마켓·택배사 선택 상자와 견본 올리기는 숨긴다. 짝이 열 맞춤과 견본 머리글을 함께 정하므로 파일 하나만 올리면 된다. 맨 끝 「새 짝 만들기」 를 고르면 마켓·택배사 선택 상자와 견본 올리기가 다시 나온다. 짝 이름은 「<마켓>와 <택배사>」 로 읽는 문장으로 쓴다(가운데점 메타 줄을 피한다).
> - 빠진 열: 오류 패널에 주 행동 「열 맞춤 새로 정하기」, 보조 「파일 다시 올리기」 를 둔다. 새로 정하기는 고른 짝을 그대로 두고 올린 파일 머리글로 열 맞추기 패널을 연다.
> - 열 맞춤 관리: 위쪽 브랜드 줄 오른쪽 「저장한 열 맞춤 관리」 글자 링크로 들어간다. 단계 탭은 두지 않는다. 목록은 짝·방향마다 한 줄이고 「고치기」 는 그 줄을 펼쳐 이전 증분과 같은 노란 대상 열 칩 + 원본 열 선택 상자 행을 보인다. 「지우기」 는 대화 상자 대신 줄 안 확인(질문 + 오류 색 「지우기」 + 「그대로 두기」)으로 받는다.
> - 시각 토큰은 Product DESIGN.md 그대로다. 새 색을 들이지 않는다. 오류 색(#B3261E)은 틀린 암호 입력란과 지우기 확인 버튼에만 쓴다. 노란 테이프는 여전히 대상 열 칩에만 쓴다.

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
