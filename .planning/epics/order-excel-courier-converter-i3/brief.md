<!-- template: design-doc/v1.0 -->
---
doc-type: design-doc
template-version: design-doc/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
project: order-excel-courier-converter
stack: null
epic-key: order-excel-courier-converter-i3
input-docs:
  - epics/order-excel-courier-converter-i3/approvals/DESIGN-order-excel-courier-converter-i3@84d1444bab78eb0d679e32eb40af2d6864045252.md
  - epics/order-excel-courier-converter-i3/approvals/PRD-order-excel-courier-converter-i3@86cc094542f00efe7d021d6061b13dd78f9a5a3a.md
related: []
supersedes: null
superseded-by: null
---

# order-excel-courier-converter-i3 승인된 상류 입력

S4a 를 기동한 tick 이 승인된 S2·S3 의 승인 기록과 대상 파일에서 만든 스냅샷이다. 사람과 모델 세션은 이 파일을 고치지 않고 S4a 승인이 커밋한다. 정본은 Product 의 승인 기록이고 이 파일은 그 목록을 Source 에 옮긴 것이다.

## 1. 승인

| 단계 | 승인 ID | 승인 blob | 승인 기록 |
|---|---|---|---|
| S2 | PRD-order-excel-courier-converter-i3 | 86cc094542f00efe7d021d6061b13dd78f9a5a3a | epics/order-excel-courier-converter-i3/approvals/PRD-order-excel-courier-converter-i3@86cc094542f00efe7d021d6061b13dd78f9a5a3a.md |
| S3 | DESIGN-order-excel-courier-converter-i3 | 84d1444bab78eb0d679e32eb40af2d6864045252 | epics/order-excel-courier-converter-i3/approvals/DESIGN-order-excel-courier-converter-i3@84d1444bab78eb0d679e32eb40af2d6864045252.md |

## 2. S2 대상 파일

| Product 경로 | blob |
|---|---|
| epics/order-excel-courier-converter-i3/prd.md | 86cc094542f00efe7d021d6061b13dd78f9a5a3a |

## 3. S3 대상 파일

| Product 경로 | blob |
|---|---|
| DESIGN.md | 8676b10e48846bcc64f5bf660231657e94864ef4 |
| decisions/adr/0003-mapping-file-persist-og.md | c4b3280692f5d97e4facab91f35b1383e8c8d275 |
| decisions/uxdr/0001-single-page-convert-flow.md | dda0e1d9140276c80da3b2c5f5ef2882fac6b3bc |
| decisions/uxdr/0003-inline-password-pairs-mappings.md | 18b61e270b1d10e2802471da3c2f0c97dc0ceb87 |
| decisions/uxdr/0004-mapping-file-transfer.md | 2691054fb0c365a3d59eb14baa556abe6b0261ff |
| epics/order-excel-courier-converter-i3/analytics-spec.md | 420bf0824ed993e25974074f55f096c6d5b22fb9 |
| epics/order-excel-courier-converter-i3/criteria.json | f53d07e8a5ca1cc6b69b2dbae6d6d2d423c45338 |
| epics/order-excel-courier-converter-i3/release.json | 375e3841bb74dfed208a29d2a1c5b64ee0f997d0 |
| epics/order-excel-courier-converter-i3/test-plan.md | 5664525ea50f2d27e4a0931b47725f96de0a925c |
| epics/order-excel-courier-converter-i3/ux/analysis.md | 7703d719a2149a2849d85bde09c57e71b2f37390 |
| epics/order-excel-courier-converter-i3/ux/flows.json | c42b43191420ff7031b633f09f5eaadfbc92b60d |
| epics/order-excel-courier-converter-i3/ux/keys.md | 7433e39ddc2bf71014aef75078561fa727aec169 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-01.default.png | 1d55491414b0a1daf604a242198987d6756e1164 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-01.empty.png | 8cb0af54b1c76854dfd00c3f06b1a39000f860a3 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-01.error.png | 4f2dc8fa0dab525206ed2c6e9f38706259d75695 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-01.loading.png | 3d582c4463178fc4b66812d1ab203d0c65264f45 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-01.md | c1de7c568f5ae280e50c93e9d27dbfbf7b2f3e2c |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-02.default.png | d86f547d9701c1d8a9fe8609f00c2dbcddae7097 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-02.empty.png | 5c97f1b21b7043b06d2e51d8302c6712834b58ee |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-02.error.png | 282de598c35c79fe2a226b322727bb474261d405 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-02.loading.png | c770c14ed8ecd1235d0d8a3993815b7c93830a55 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-02.md | ad1c31202a036e131778d94f5e09e1629ee4da52 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-03.default.png | d3348aa340779cfe0bb099320c069953d07216c2 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-03.empty.png | 1eee41b4f8c53e3b4513d807b016406d4b2d5621 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-03.error.png | 852a60a643c3c1d5356934b39886b9d9114b628c |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-03.imported.png | bec95ca4fa687d11371ba916be606317bf6976d0 |
| epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-03.md | 8f0738fd1e2a89cec7f31cf1e37e0fe778104b52 |
| epics/order-excel-courier-converter-i3/ux/screens/source.json | 5b8def88e145c4762a271df6d9215013581946e9 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-01.default.dc.html | d56074c5db9045c80f005eb8442608546980de71 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-01.empty.dc.html | 94c81b6e808c893b4cfe54a4108e0da97a4e69cb |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-01.error.dc.html | 276bb9ee29b57574f2024dddc54a127f0623f3ef |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-01.loading.dc.html | 86b4c2d48f7dd1a6783d719e7a949a9a1523e8f9 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-02.default.dc.html | e53f9e7d24d9c71c13f4dbd7202e4b9c5f80d1f6 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-02.empty.dc.html | d8b2d34b3c4365045fb890d44a8d27e50a08ef1b |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-02.error.dc.html | 657c9e82f7341c47ce1aebd95492f700831f6bd4 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-02.loading.dc.html | d09349c95a656b012cf120e88197f027deddd2fa |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-03.default.dc.html | 9b0001e30705e737426c10b7bd9d7f7c676791d7 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-03.empty.dc.html | ffdbf016ab65f0aef2a14b205c6b27a69b44ba91 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-03.error.dc.html | 2c28025f00b3a0ff04cd5eb502002dea44471fb9 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/UX-order-excel-courier-converter-i3-03.imported.dc.html | 800b6193decce78e26a408077a38e8b998158bc6 |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/canvas.json | d0bf6feccf5dec1a9ef316a3ea89e9286bb80f7f |
| epics/order-excel-courier-converter-i3/ux/screens/source/claude-design/support.js | 910d9a3fc1c0827f43bc5bdccfd97f774a6e3f3e |

## 4. UX 요지

승인된 S3 묶음의 화면 명세·UX Key 레지스트리·UXDR·프로젝트 DESIGN.md 에서 원문을 옮긴 사본이다. S4b 워커는 Product 를 읽지 못하므로 UI 배치와 요소를 이 절과 대조하고 화면 batch 는 DESIGN.md 사본을 프로젝트 DESIGN.md 로 쓴다. 정본은 출처 파일이고 인용 줄(`> `)은 원문 그대로다. 발췌 하나는 30줄에서 자른다.

### 4.1 UX-order-excel-courier-converter-i3-01 주문을 택배 양식으로

- 출처: `epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-01.md` (승인 blob `c1de7c568f5ae280e50c93e9d27dbfbf7b2f3e2c`)
- decided-by: UXDR-0004, UXDR-0003, UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 저장한 짝(예: 스마트스토어와 CJ대한통운)을 골라 주문 엑셀을 올리고 변환을 마친 화면. 변환 버튼은 그대로 두고 그 바로 아래에 결과 패널이 나온다(AC-order-excel-courier-converter-i3-001).
> - 결과 패널 맨 위에 확인 아이콘과 「변환한 파일을 내려받았어요」 가 있다. 결과 엑셀은 이전 증분처럼 변환이 끝나자마자 내려받아진다.
> - 그 아래 경계선 뒤에 안내 한 줄 「브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요.」 와 보조 버튼 「열 맞춤 파일 내려받기」(내려받기 선 아이콘)가 있다.
> - 버튼을 누르면 이 브라우저에 저장된 모든 짝·방향의 열 맞춤이 든 열 맞춤 파일 하나가 내려받아지고 `mapping_export`(`pair_count`)가 나간다. 지금 고른 짝만이 아니라 전부다.
> - 결과 패널이 처음 보일 때 저장된 열 맞춤이 하나 이상이면 `mapping_export_offer`(`place`: result, `pair_count`)가 나간다. 같은 페이지에서 두 번째 변환을 마쳐 결과 패널이 다시 보여도 다시 보내지 않는다(spec N절). 세는 범위(페이지 로드·세션)는 analytics-spec 이 정한다.
> - 결과 패널은 다른 파일을 올리거나 짝을 바꾸면 사라지고 다음 변환을 마치면 다시 나온다.
> - 저장 영구화: 변환을 마쳐 열 맞춤이 저장될 때 이 브라우저 저장소가 아직 영구화되지 않았으면 영구화를 한 번 요청한다(AC-order-excel-courier-converter-i3-007). 화면에는 아무것도 띄우지 않는다. 묻는 대화 상자, 허용·거부 결과 문구, 오류 표시가 없고 거부돼도 결과 패널은 같다.
> - 저장 공간이 막혀 열 맞춤 저장이 실패하면(이전 증분의 저장 공간 막힘) 결과 패널에 제목만 보이고 경계선 아래 안내와 「열 맞춤 파일 내려받기」 는 숨긴다. 내려받을 열 맞춤이 없어서다. 이때 `mapping_export_offer` 도 나가지 않는다.
> - 결과 패널이 생기면 화면이 길어져 잠긴 기능 버튼 둘은 스크롤해야 보인다. 시안 아래쪽에서 잘린 부분이다.

상태별 명세 `loading` 원문:

> 변환하는 동안 변환 버튼 자리에 「변환하는 중」 문구와 진행 막대, 처리한 행 수/전체 행 수(모노 숫자)가 보이고 짝 선택·파일 바꾸기·열 맞춤 고치기는 잠긴다. 이전 증분과 같고 이때 결과 패널은 없다. 암호 파일을 여는 동안의 「파일을 여는 중」 표시는 이전 명세 그대로다.

상태별 명세 `empty` 원문:

> 저장한 짝이 없고 아직 파일이 없는 첫 방문. 이전 증분 empty 와 같다. 저장된 열 맞춤이 없으므로 「열 맞춤 파일 내려받기」 와 결과 패널은 보이지 않고 `mapping_export_offer` 도 나가지 않는다. 다른 브라우저의 열 맞춤 파일을 가진 사용자는 「저장한 열 맞춤 관리」 로 03 에 가서 들여온다.

상태별 명세 `error` 원문:

> 올린 파일을 쓸 수 없을 때. 이전 증분 error 와 같은 패널(엑셀이 아닌 파일, 주문 행 0개, 저장한 열 맞춤의 열이 빠진 파일)이다. 변환을 하지 못했으므로 결과 패널과 「열 맞춤 파일 내려받기」 는 보이지 않는다. 시안은 빠진 열 경우를 그렸다. 들여온 열 맞춤의 머리글이 이 PC 의 주문 파일과 다를 때도 이 경우로 떨어지고 「열 맞춤 새로 정하기」 로 이어 간다.

보이는 문구 절 원문:

> 이번 증분에서 더하거나 Key 를 단 자리만 적는다. 나머지는 UX-order-excel-courier-converter-i2-01 3절 그대로다.
>
> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 열 맞춤 관리 링크 | 저장한 열 맞춤 관리 |
> | 단계 탭(현재) | 주문을 택배 양식으로 |
> | 단계 탭(02 로) | 송장을 마켓 양식으로 |
> | 변환 버튼 | 택배사 양식으로 변환 |
> | 진행 표시 | 변환하는 중 |
> | 결과 제목 | 변환한 파일을 내려받았어요 |
> | 열 맞춤 파일 안내 | 브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요. |
> | 열 맞춤 파일 버튼 | 열 맞춤 파일 내려받기 |
>
> 파일 이름, 행 수, 열 문자와 머리글, 짝 이름은 올린 파일과 저장한 짝에서 오는 데이터다. 시안의 값은 예시이고 코드 상수로 옮기지 않는다. 내려받는 열 맞춤 파일의 이름과 형식은 ADR 이 정한다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter_i3.01.nav_order | 단계 탭 「주문을 택배 양식으로」(현재 화면) |
| uxkey:ux.order_excel_courier_converter_i3.01.nav_reverse | 단계 탭 「송장을 마켓 양식으로」. 02 로 간다 |
| uxkey:ux.order_excel_courier_converter_i3.01.mappings_link | 「저장한 열 맞춤 관리」 링크. 03 으로 간다 |
| uxkey:ux.order_excel_courier_converter_i3.01.convert_button | 택배사 양식으로 변환 버튼 |
| uxkey:ux.order_excel_courier_converter_i3.01.progress | 진행 표시 문구(변환하는 중) |
| uxkey:ux.order_excel_courier_converter_i3.01.result_panel | 변환을 마친 뒤 결과 패널 |
| uxkey:ux.order_excel_courier_converter_i3.01.result_title | 결과 패널 제목 |
| uxkey:ux.order_excel_courier_converter_i3.01.export_note | 열 맞춤 파일을 받아 두라는 안내 한 줄 |
| uxkey:ux.order_excel_courier_converter_i3.01.export_button | 열 맞춤 파일 내려받기 버튼 |

### 4.2 UX-order-excel-courier-converter-i3-02 송장을 마켓 양식으로

- 출처: `epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-02.md` (승인 blob `ad1c31202a036e131778d94f5e09e1629ee4da52`)
- decided-by: UXDR-0004, UXDR-0003, UXDR-0001
- `na:` 상태: offline

상태별 명세 `default` 원문:

> 저장한 짝(예: 쿠팡과 한진)을 골라 회신 파일을 올리고 변환을 마친 화면. 변환 버튼 아래 결과 패널에 확인 아이콘과 「변환한 파일을 내려받았어요」, 경계선 아래 열 맞춤 파일 안내 한 줄과 「열 맞춤 파일 내려받기」 보조 버튼이 있다. 동작·이벤트·영구화 요청·저장 실패 때 숨김·다시 사라지는 조건은 UX-order-excel-courier-converter-i3-01 default 와 같다. `mapping_export_offer` 의 `place` 는 01 과 같이 result 다. 01 과 02 는 화면이 달라 각자 처음 보일 때 한 번씩 나간다.

상태별 명세 `loading` 원문:

> 변환 버튼 자리에 「변환하는 중」 문구와 진행 막대, 처리한 행 수/전체 행 수가 보이고 다른 입력은 잠긴다. 결과 패널은 없다. 이전 증분과 같다.

상태별 명세 `empty` 원문:

> 저장한 짝이 없고 아직 파일이 없다. 이전 증분 empty 와 같다. 결과 패널과 「열 맞춤 파일 내려받기」 가 없다.

상태별 명세 `error` 원문:

> 이전 증분 error 와 같은 패널(엑셀이 아닌 파일, 회신 행 0개, 저장한 열 맞춤의 열이 빠진 파일)이다. 결과 패널은 보이지 않는다. 시안은 빠진 열 경우를 그렸다.

보이는 문구 절 원문:

> 이번 증분에서 더하거나 Key 를 단 자리만 적는다. 나머지는 UX-order-excel-courier-converter-i2-02 3절 그대로다.
>
> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 열 맞춤 관리 링크 | 저장한 열 맞춤 관리 |
> | 단계 탭(01 로) | 주문을 택배 양식으로 |
> | 단계 탭(현재) | 송장을 마켓 양식으로 |
> | 변환 버튼 | 마켓 일괄 발송 양식으로 변환 |
> | 진행 표시 | 변환하는 중 |
> | 결과 제목 | 변환한 파일을 내려받았어요 |
> | 열 맞춤 파일 안내 | 브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요. |
> | 열 맞춤 파일 버튼 | 열 맞춤 파일 내려받기 |
>
> 파일 이름, 행 수, 열 문자와 머리글, 짝 이름은 올린 파일과 저장한 짝에서 오는 데이터다. 시안의 값은 예시다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter_i3.02.nav_order | 단계 탭 「주문을 택배 양식으로」. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter_i3.02.nav_reverse | 단계 탭 「송장을 마켓 양식으로」(현재 화면) |
| uxkey:ux.order_excel_courier_converter_i3.02.mappings_link | 「저장한 열 맞춤 관리」 링크. 03 으로 간다 |
| uxkey:ux.order_excel_courier_converter_i3.02.convert_button | 마켓 일괄 발송 양식으로 변환 버튼 |
| uxkey:ux.order_excel_courier_converter_i3.02.progress | 진행 표시 문구(변환하는 중) |
| uxkey:ux.order_excel_courier_converter_i3.02.result_panel | 변환을 마친 뒤 결과 패널 |
| uxkey:ux.order_excel_courier_converter_i3.02.result_title | 결과 패널 제목 |
| uxkey:ux.order_excel_courier_converter_i3.02.export_note | 열 맞춤 파일을 받아 두라는 안내 한 줄 |
| uxkey:ux.order_excel_courier_converter_i3.02.export_button | 열 맞춤 파일 내려받기 버튼 |

### 4.3 UX-order-excel-courier-converter-i3-03 저장한 열 맞춤

- 출처: `epics/order-excel-courier-converter-i3/ux/screens/UX-order-excel-courier-converter-i3-03.md` (승인 blob `8f0738fd1e2a89cec7f31cf1e37e0fe778104b52`)
- decided-by: UXDR-0004, UXDR-0003
- `na:` 상태: loading, offline

상태별 명세 `default` 원문:

> 저장한 열 맞춤이 하나 이상 있다. 제목 「저장한 열 맞춤」 과 저장 위치 안내 아래에 「열 맞춤 파일」 패널이 있고 그 아래 목록이 이전과 같이 짝·방향마다 한 줄이다(AC-order-excel-courier-converter-i3-002).
> - 패널: 제목 「열 맞춤 파일」, 안내 「다른 브라우저나 PC 로 옮기려면 파일로 내려받아 그곳에서 들여오세요. 파일에는 열 이름만 담기고 주문 내용은 담기지 않아요.」, 보조 버튼 둘(위 「열 맞춤 파일 내려받기」, 아래 「열 맞춤 파일 들여오기」)을 폭 가득 위아래로 둔다.
> - 「열 맞춤 파일 내려받기」: 목록의 모든 짝·방향을 담은 파일 하나를 내려받고 `mapping_export`(`pair_count`)를 보낸다.
> - 화면이 열리고 저장된 열 맞춤이 하나 이상이라 내려받기 버튼이 처음 보일 때 `mapping_export_offer`(`place`: mappings, `pair_count`)가 한 번 나간다.
> - 「열 맞춤 파일 들여오기」: 파일 고르기 창을 연다. 고른 파일을 읽어 꼴을 검사하고 맞으면 imported, 틀리면 error 로 간다. 들여오기 전에 따로 묻는 확인 단계는 없다(spec N절).

상태별 명세 `empty` 원문:

> 저장한 열 맞춤이 하나도 없다(AC-order-excel-courier-converter-i3-002).
> - 이전과 같이 「저장한 열 맞춤이 없어요」, 설명, 「주문을 택배 양식으로 변환하기」 링크가 있다.
> - 그 아래 「열 맞춤 파일」 패널에는 안내 「다른 브라우저에서 내려받은 열 맞춤 파일이 있으면 여기로 들여오세요.」 와 「열 맞춤 파일 들여오기」 버튼 하나만 있다. 내려받기 버튼은 없고 `mapping_export_offer` 도 나가지 않는다.
> - 여기서 들여오기에 성공하면 목록과 내려받기 버튼이 생기고 imported 꼴이 된다. 이때 내려받기 버튼이 처음 보이므로 `mapping_export_offer`(place mappings)가 나간다.

상태별 명세 `error` 원문:

> 고른 파일이 이 변환기에서 내려받은 열 맞춤 파일이 아닐 때(주문 엑셀 .xlsx, 빈 파일, 꼴이 다른 JSON, 이 판이 모르는 파일 꼴 판, 크기 상한 초과, 짝마다 필수 칸이 빠진 파일). 원인을 하나로 묶어 같은 문구로 보인다(AC-order-excel-courier-converter-i3-005).
> - 「열 맞춤 파일」 패널 안 들여오기 버튼 바로 아래에 경계선과 함께 오류 아이콘, 오류 색 제목 「이 변환기에서 내려받은 열 맞춤 파일이 아니에요」, 설명 「「열 맞춤 파일 내려받기」 로 받은 파일을 다시 골라 주세요. 저장한 열 맞춤은 바꾸지 않았어요.」 가 보인다.
> - 한 칸이라도 꼴 검사에 걸리면 파일 전체를 받지 않는다. 목록의 짝·방향과 열 맞춤은 들여오기 전과 같다. `mapping_import`(`result`: invalid)가 나간다.
> - 들여오기 버튼은 그대로 눌러 다른 파일을 고를 수 있다. 다른 파일을 고르면 이 오류는 사라진다.
> - 빈 상태에서 틀린 파일을 골라도 같은 문구가 빈 상태 패널의 들여오기 버튼 아래에 보인다.
> - 이전 증분의 저장 공간 막힘(목록을 읽지 못함)은 i2 명세 그대로 목록 자리의 오류 패널이고 이때 「열 맞춤 파일」 패널은 숨긴다. 들여와도 저장할 곳이 없어서다. 들여온 열 맞춤을 저장하다 같은 이유로 실패하면 위 오류 자리에 i2 의 「저장한 열 맞춤을 읽지 못했어요」 제목과 설명을 보이고 목록은 바꾸지 않는다.

상태별 명세 `imported` 원문:

> 추가 상태. 들여오기에 성공한 직후. 「열 맞춤 파일」 패널 안 들여오기 버튼 아래에 경계선과 함께 확인 아이콘, 제목 「짝 <n>개의 열 맞춤을 들여왔어요」, 설명 「새로 더한 짝 <a>개, 바꾼 짝 <b>개예요. 파일에 없는 열 맞춤은 그대로 두었어요.」 가 보이고 목록이 합친 결과로 바뀐다(AC-order-excel-courier-converter-i3-003, AC-order-excel-courier-converter-i3-004). `mapping_import`(`result`: ok, `pair_count`)가 나간다.
> - 셈 단위는 마켓·택배사 짝이다. <n> 은 파일에 든 짝 수, <b> 는 이 브라우저에 이미 같은 짝이 있어 파일의 열 맞춤으로 바뀐 짝 수, <a> 는 새로 생긴 짝 수다(<a> + <b> = <n>). 한 짝의 두 방향이 파일에 함께 있어도 짝 하나로 센다.
> - 합치기 규칙: 파일의 짝·방향이 이미 있으면 파일의 것으로 바꾸고, 없으면 더하고, 파일에 없는 짝·방향은 그대로 둔다(spec N절). 바뀐 줄도 목록의 원래 자리를 지킨다(ADR-0002 2절 순서 유지).
> - 시안은 AC-order-excel-courier-converter-i3-004 경우(스마트스토어와 CJ대한통운 한 짝만 든 파일, 쿠팡과 롯데 줄은 그대로)를 그렸다. AC-order-excel-courier-converter-i3-003 경우(빈 브라우저에 두 짝)는 「짝 2개의 열 맞춤을 들여왔어요」·「새로 더한 짝 2개, 바꾼 짝 0개예요. …」 다.
> - 결과 문구는 다른 파일을 고르거나 화면을 떠나면 사라진다. 되돌리려면 들여오기 전에 내려받아 둔 파일을 다시 들여온다(spec N절). 들여온 짝은 `pair_add` 로 세지 않는다.
> - 들여온 짝은 01·02 의 「저장한 짝」 선택지에도 바로 나타난다.

보이는 문구 절 원문:

> | 자리 | 문구 |
> |---|---|
> | 서비스 이름 | 송장 엑셀 변환기 |
> | 돌아가기 링크 | 변환으로 돌아가기 |
> | 화면 제목 | 저장한 열 맞춤 |
> | 저장 위치 안내 | 열 맞춤은 이 브라우저에만 저장돼요. 다른 브라우저나 기기에서는 보이지 않아요. |
> | 열 맞춤 파일 패널 제목 | 열 맞춤 파일 |
> | 열 맞춤 파일 안내 | 다른 브라우저나 PC 로 옮기려면 파일로 내려받아 그곳에서 들여오세요. 파일에는 열 이름만 담기고 주문 내용은 담기지 않아요. |
> | 열 맞춤 파일 안내(empty) | 다른 브라우저에서 내려받은 열 맞춤 파일이 있으면 여기로 들여오세요. |
> | 내려받기 버튼 | 열 맞춤 파일 내려받기 |
> | 들여오기 버튼 | 열 맞춤 파일 들여오기 |
> | 들여오기 결과 제목 | 짝 <n>개의 열 맞춤을 들여왔어요 |
> | 들여오기 결과 제목(예시) | 짝 1개의 열 맞춤을 들여왔어요 |
> | 들여오기 결과 제목(예시) | 짝 2개의 열 맞춤을 들여왔어요 |
> | 들여오기 결과 설명 | 새로 더한 짝 <a>개, 바꾼 짝 <b>개예요. 파일에 없는 열 맞춤은 그대로 두었어요. |
> | 들여오기 결과 설명(예시) | 새로 더한 짝 0개, 바꾼 짝 1개예요. 파일에 없는 열 맞춤은 그대로 두었어요. |
> | 들여오기 결과 설명(예시) | 새로 더한 짝 2개, 바꾼 짝 0개예요. 파일에 없는 열 맞춤은 그대로 두었어요. |
> | 들여오기 오류 제목 | 이 변환기에서 내려받은 열 맞춤 파일이 아니에요 |
> | 들여오기 오류 설명 | 「열 맞춤 파일 내려받기」 로 받은 파일을 다시 골라 주세요. 저장한 열 맞춤은 바꾸지 않았어요. |
> | 짝 이름(예시) | 스마트스토어와 CJ대한통운 |
> | 짝 이름(예시) | 쿠팡과 한진 |
> | 짝 이름(예시) | 쿠팡과 롯데 |
> | 방향 | 주문을 택배 양식으로 |
> | 방향 | 송장을 마켓 양식으로 |
> | 고치기 버튼 | 고치기 |
> | 지우기 버튼 | 지우기 |
> | 빈 상태 문구 | 저장한 열 맞춤이 없어요 |
> | 빈 상태 설명 | 변환을 한 번 마치면 마켓·택배사 짝마다 열 맞춤이 여기에 저장돼요. |
> | 빈 상태 링크 | 주문을 택배 양식으로 변환하기 |
>
> 고치기 펼침·지우기 확인·저장 공간 오류 문구는 UX-order-excel-courier-converter-i2-03 3절 그대로다. 짝 이름, 대상 열 수(예: 4열), 들여오기 결과의 숫자는 저장한 열 맞춤과 고른 파일에서 오는 데이터다.

| UXKEY | 설명 |
|---|---|
| uxkey:ux.order_excel_courier_converter_i3.03.back_link | 변환으로 돌아가기 링크. 01 로 간다 |
| uxkey:ux.order_excel_courier_converter_i3.03.screen_title | 화면 제목 「저장한 열 맞춤」 |
| uxkey:ux.order_excel_courier_converter_i3.03.transfer_panel | 「열 맞춤 파일」 패널 |
| uxkey:ux.order_excel_courier_converter_i3.03.export_button | 열 맞춤 파일 내려받기 버튼 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_button | 열 맞춤 파일 들여오기 버튼 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_input | 숨은 파일 입력(type=file) |
| uxkey:ux.order_excel_courier_converter_i3.03.import_result | 들여오기 결과 영역 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_result_title | 들여온 짝 수 문구 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_result_detail | 새로 더한 짝 수와 바꾼 짝 수 문구 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_error | 들여오기 오류 영역 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_error_title | 들여오기 오류 제목 |
| uxkey:ux.order_excel_courier_converter_i3.03.import_error_detail | 다른 파일을 고르는 법 안내 |
| uxkey:ux.order_excel_courier_converter_i3.03.mapping_list | 저장한 열 맞춤 목록 |
| uxkey:ux.order_excel_courier_converter_i3.03.mapping_row | 목록 줄(짝·방향 하나) |
| uxkey:ux.order_excel_courier_converter_i3.03.edit_button | 줄의 고치기 버튼 |
| uxkey:ux.order_excel_courier_converter_i3.03.delete_button | 줄의 지우기 버튼 |
| uxkey:ux.order_excel_courier_converter_i3.03.empty_message | 저장한 열 맞춤이 없다는 문구 |
| uxkey:ux.order_excel_courier_converter_i3.03.empty_link | 주문을 택배 양식으로 변환하기 링크. 01 로 간다 |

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

### 4.6 UXDR-0004: 열 맞춤 파일 내려받기는 변환 결과 패널과 관리 화면에, 들여오기는 관리 화면에만 두고 결과·오류는 버튼 바로 아래에 보인다

- 출처: `decisions/uxdr/0004-mapping-file-transfer.md` (승인 blob `2691054fb0c365a3d59eb14baa556abe6b0261ff`)

Decision 절 원문:

> **결정**: 변환을 마치면 변환 버튼 바로 아래에 결과 패널을 두고 그 안에 열 맞춤 파일 안내 한 줄과 「열 맞춤 파일 내려받기」 보조 버튼을 두며, `/mappings` 에는 제목 아래 목록 위에 「열 맞춤 파일」 패널(내려받기·들여오기)을 두고 들여오기의 결과와 오류는 대화 상자 없이 들여오기 버튼 바로 아래에 보인다.
>
> 부연:
> - 결과 패널: 확인 아이콘과 「변환한 파일을 내려받았어요」, 경계선 아래 「브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요.」 와 내려받기 선 아이콘 보조 버튼. 01·02 가 같은 부품을 쓴다. 저장된 열 맞춤이 없으면(저장 공간 막힘) 안내와 버튼을 숨긴다.
> - 내려받기는 어디서 누르든 저장된 모든 짝·방향을 파일 하나에 담는다. 짝 고르기 단계를 두지 않는다(spec N절).
> - 들여오기는 `/mappings` 에서만 한다. 빈 상태에서도 「열 맞춤 파일」 패널에 들여오기 버튼만 둔다(AC-order-excel-courier-converter-i3-002). 새 브라우저 사용자는 01·02 의 「저장한 열 맞춤 관리」 링크로 온다.
> - 들여오기 전에 확인을 묻지 않는다. 합친 뒤 「짝 <n>개의 열 맞춤을 들여왔어요」 와 「새로 더한 짝 <a>개, 바꾼 짝 <b>개예요. 파일에 없는 열 맞춤은 그대로 두었어요.」 를 보여 무엇이 바뀌었는지 알린다(AC-order-excel-courier-converter-i3-003·004). 셈 단위는 마켓·택배사 짝이다.
> - 꼴이 틀린 파일은 원인을 하나로 묶어 「이 변환기에서 내려받은 열 맞춤 파일이 아니에요」 와 「「열 맞춤 파일 내려받기」 로 받은 파일을 다시 골라 주세요. 저장한 열 맞춤은 바꾸지 않았어요.」 를 오류 아이콘과 오류 색 제목으로 보인다(AC-order-excel-courier-converter-i3-005). 셀러에게는 어느 칸이 틀렸는지보다 어떤 파일을 골라야 하는지가 쓸모 있다.
> - 열 맞춤 파일에 주문 내용이 담기지 않는다는 사실을 `/mappings` 패널 안내에 적는다(REQ-order-excel-courier-converter-i3-003). 파일을 남에게 건넬 때 망설이지 않게 한다.
> - 저장 영구화 요청은 화면에 아무것도 띄우지 않는다(spec N절). 허용·거부를 알리지 않는다.
> - 시각 토큰은 Product DESIGN.md 그대로다. 새 색을 들이지 않는다. 내려받기·들여오기는 보조 버튼(파란 테두리)이고 주 버튼은 화면마다 변환 하나다. 노란 테이프는 여전히 대상 열 칩에만 쓴다.
> - Open Graph 이미지(REQ-order-excel-courier-converter-i3-005)는 화면이 아니라 DESIGN.md Components 「공유 이미지」 절에 꼴을 적었다. 송장 용지 바탕에 서비스 이름과 노란 대상 열 칩 한 줄이다.

### 4.7 프로젝트 DESIGN.md

- 출처: `DESIGN.md` (승인 blob `8676b10e48846bcc64f5bf660231657e94864ef4`)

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
> - 변환 결과 패널(세 번째 증분): 변환 버튼 바로 아래 surface 패널. 확인 선 아이콘 + 제목, hairline 경계선 아래 ink-muted 안내 한 줄과 보조 버튼(내려받기 선 아이콘) 하나. 주 버튼은 화면마다 변환 하나로 둔다.
> - 열 맞춤 파일 패널(세 번째 증분): `/mappings` 제목 아래 surface 패널. 보조 버튼 둘(내려받기·들여오기)을 폭 가득 위아래로 쌓는다. 결과는 확인 아이콘 + ink 제목, 오류는 오류 아이콘 + error 색 제목으로 버튼 바로 아래 hairline 경계선 뒤에 둔다.
>
> ### 공유 이미지 (Open Graph)
>
> - 1200×630 PNG 하나를 `/`·`/reverse`·`/pricing` 이 같이 쓴다. 메신저·커뮤니티 링크 미리보기에서 작게 잘려 보이므로 글자는 크게, 요소는 셋만 둔다.
> - 바탕 canvas #F4F6FA 전체. 왼쪽 여백 96px, 위아래 가운데에 세 줄을 왼쪽 정렬로 쌓는다.
>   - 서비스 이름 「송장 엑셀 변환기」: ink #18213A, 굵기 700, 약 104px, 자간 0.
>   - 설명 한 줄 「주문 엑셀을 택배 양식으로, 송장을 마켓 양식으로」: ink-muted #4A556B, 굵기 400, 약 40px.
>   - 열 맞추기 한 줄: 노란 테이프 칩(tape #FFD84D 바탕, ink 글자, radius 8, 글자 약 36px 굵기 600) 「받는분성명」 과 그 오른쪽 모노 글자(ink-muted, 약 36px) 「B 수취인명」. 제품의 열 맞추기를 그대로 보여 주는 한 줄이라 테이프 원칙(대상 열 칩에만 쓴다)을 지킨다.
> - 이미지에 굽는 글자라 시스템 글꼴 대신 Noto Sans KR(OFL)과 모노 한 가족으로 굽는다. 대비는 ink/canvas 14.7:1, ink-muted/canvas 6.9:1, ink/tape 11.5:1 이다.
> - `og:image:alt` 는 「송장 엑셀 변환기」 다. 그림자·그라데이션·로고 아이콘을 넣지 않는다.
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
> - 변환 결과 알림(세 번째 증분): 첫 후보는 화면 아래에 떴다 사라지는 토스트였다. 「변환 완료 알림」 이면 어디서나 나올 기본값이라 쳤다. 읽고 누를 시간이 필요한 안내라 변환 버튼 아래 패널로 바꿨다.
> - 공유 이미지(세 번째 증분): 첫 후보는 주 행동 파랑 그라데이션 바탕에 흰 서비스 이름이었다. 「SaaS 링크 미리보기」 카테고리만 듣고 맞힐 모양이라 기본값으로 쳤다. 화면과 같은 송장 용지 바탕에 실제 열 맞추기 칩 한 줄로 바꿨다.
> - Don't: 제목 위 영문 대문자 라벨, 버튼 끝 화살표, 가짜 통계 숫자(「셀러 1만 명이 씁니다」), 섹션마다 등장 효과.
> - Don't: 예시 수취인 이름·전화·주소를 큰 글자로 보여 주지 않는다. 화면에는 열 이름과 행 수만 둔다.
