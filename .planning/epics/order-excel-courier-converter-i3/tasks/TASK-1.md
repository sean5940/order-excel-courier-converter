<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-order-excel-courier-converter-i3-001, REQ-order-excel-courier-converter-i3-002, REQ-order-excel-courier-converter-i3-003, REQ-order-excel-courier-converter-i3-004, UX-order-excel-courier-converter-i3-01, UX-order-excel-courier-converter-i3-02, UX-order-excel-courier-converter-i3-03]
tested-by: [TC-order-excel-courier-converter-i3-001, TC-order-excel-courier-converter-i3-002, TC-order-excel-courier-converter-i3-003, TC-order-excel-courier-converter-i3-004, TC-order-excel-courier-converter-i3-005, TC-order-excel-courier-converter-i3-006, TC-order-excel-courier-converter-i3-007, TC-order-excel-courier-converter-i3-010, TC-order-excel-courier-converter-i3-011, TC-order-excel-courier-converter-i3-012, TC-order-excel-courier-converter-i3-013]
decided-by: [ADR-0003, UXDR-0004, UXDR-0003, UXDR-0001]
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 열 맞춤 파일 내려받기·들여오기와 저장 영구화 요청을 두 변환 화면과 관리 화면에 붙인다

## 1. 목적

저장한 열 맞춤을 파일 하나로 내려받고(두 변환 화면의 결과 패널과 `/mappings`), 다른 브라우저의 `/mappings` 에서 그 파일을 엄격한 꼴 검사 뒤 짝 단위로 합쳐 들이며, 변환을 마쳐 저장할 때 저장 영구화를 한 번 요청한다. 파일·요청·이벤트에 셀 값을 싣지 않는다. 다시 올린 이전 요소의 `data-ux-key` 를 이번 증분 값으로 바꾸고 `updatePairMapping` 이 시각을 바꾸지 않게 맞춘다.

- 연결되는 brief 능력 (Capability): REQ-001·002·003·004, 화면 UX-i3-01·02·03, ADR-0003 2절(파일 꼴·파일 이름과 내려받기·어디서 눌러도 전부·들여오기 꼴 검사·합치기·들여온 매핑의 쓰임·저장 영구화·`updatePairMapping` 맞춤·지표·동의·UX Key), brief 4.1~4.3·4.6
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/`·`/reverse` 에서 변환을 마치면 결과 패널의 「열 맞춤 파일 내려받기」 로 저장된 모든 짝·방향의 열 맞춤 파일을 받고, `/mappings` 에서 같은 파일을 내려받거나 들여와 바뀐 짝 수를 보며, 들여온 열 맞춤으로 열 맞추기 없이 변환한다. 꼴이 틀린 파일은 저장본을 바꾸지 않고 원인을 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 라이브러리: `apps/web/lib/mapping-file.ts`(스텁을 채운다), `apps/web/lib/mapping-store.ts`(`savedPairCount`·`importPairs`·`recordImport`·`isImportDay` 를 채우고 `updatePairMapping` 이 `lastUsedAt`·`savedAt` 을 바꾸지 않게 고친다), `apps/web/lib/persist.ts`(스텁을 채운다)
  - 화면: `apps/web/components/ConvertScreen.tsx`, `apps/web/components/ExportOffer.tsx`, `apps/web/components/MappingTransfer.tsx`, `apps/web/components/MappingsScreen.tsx`, `apps/web/components/convert/**`, `apps/web/components/mappings/**`, `apps/web/app/mappings/page.tsx`(`back_link`·`screen_title` Key 만 바꾼다. metadata·noindex 그대로)
  - 단위 시험: `apps/web/lib/mapping-file.test.ts`(새 파일), `apps/web/lib/mapping-store.test.ts`, `apps/web/lib/persist.test.ts`(새 파일), `apps/web/lib/api-shape.test.ts`, `apps/web/components/convert/*.test.ts`, `apps/web/components/mappings/*.test.ts`
- 지킬 것:
  - 파일 꼴·꼴 검사·합치기는 context/TASK-1.md 의 ADR-0003 2절 사본 그대로다. `buildMappingFile` 은 저장본 객체를 펼쳐 넣지 않고 `market`·`courier`·방향별 `sourceHeaders`·`targetHeaders`·`pairs`(`target`·`source`)만 이름으로 골라 옮긴다. 꼴 검사가 하나라도 실패하면 파일 전체가 `invalid` 이고 저장본에 아무것도 쓰지 않는다. `parseMappingFile` 은 예외를 던지지 않는다.
  - 합치기는 같은 짝이면 파일에 든 방향만 바꾸고 `lastUsedAt` 을 그대로 둬 목록 자리를 지킨다. 새 짝은 `lastUsedAt = now`. 저장본 키 하나에 한 번 쓰고 실패하면 저장본을 바꾸지 않는다. 들여오기는 `pair_add` 를 보내지 않고 `requestPersistenceOnce` 를 부르지 않는다.
  - 변환 완료 순서는 `savePairMapping` → `requestPersistenceOnce`(기다리지 않음) → `convert_complete` → (`repeat_convert`) → (`locked_convert`) → (`import_convert`) → (`pair_add`) → 결과 패널 → (`mapping_export_offer`). 영구화 결과는 화면·이벤트·저장소 어디에도 쓰지 않고 거부·예외·미지원에도 변환과 저장을 그대로 끝낸다.
  - `mapping_export_offer` 는 `ConvertScreen`·`MappingsScreen` 이 각자 마운트 동안 한 번만(ref 플래그) 보낸다. 결과 패널은 저장된 짝이 하나 이상일 때만 안내·버튼과 함께 보이고 저장 공간이 막혀 저장이 실패하면 제목만 보인다. `mapping_import` 는 꼴 검사·합치기 뒤 `ok`·`invalid` 로 한 번이고 저장 실패면 보내지 않는다. `ok` 면 바로 뒤 `mapping_import_ok` 를 보내고 `recordImport(new Date())` 를 부른다.
  - 이벤트는 `lib/analytics.ts` 의 `track` 으로만 보낸다(허용 목록 아홉과 값 거르기는 TASK-0a 가 끝냈다). 파일 내려받기는 `lib/download.ts` 의 `downloadBytes` 로 하고 네트워크를 쓰지 않는다.
  - `data-ux-key` 는 ux/keys.md(brief 4.1~4.3)의 01·02·03 Key 그대로(접두 `uxkey:` 를 뗀다)다. 다시 올린 이전 요소(`nav_order`·`nav_reverse`·`mappings_link`·`convert_button`·`progress`, 03 `back_link`·`screen_title`·`mapping_list`·`mapping_row`·`edit_button`·`delete_button`·`empty_message`·`empty_link`)는 `ux.order_excel_courier_converter_i3.*` 로 바꾸고, 다시 올리지 않은 요소(`pair_select`·`order_upload`·암호 패널·열 맞추기 패널·오류 패널·`saved_notice`·`storage_note`·고치기 패널·지우기 확인 등)는 i2 값 그대로 둔다. 보이는 문구는 brief 4.1~4.3 「보이는 문구」 표 글자 그대로다.
  - 들여오기 파일 입력(`03.import_input`)은 `type="file"`·`accept="application/json,.json"` 이고 보이지 않으며 `03.import_button` 이 연다. 결과·오류는 대화 상자 없이 들여오기 버튼 바로 아래다. 저장 공간이 막혀 목록을 읽지 못하면 `MappingTransfer` 를 숨긴다.
  - 시각 토큰은 DESIGN.md(brief 4.7) 그대로다. 내려받기·들여오기는 보조 버튼이고 주 버튼은 화면마다 변환 하나다. 오류는 아이콘과 오류 색 제목을 함께 쓴다. 테마 밖 색 리터럴을 쓰지 않는다.
- 명시적 제외 (non-goals): Open Graph 이미지·`scripts/og-image/`·`public/`·`lib/site.ts`·`lib/og.ts`·`lib/seo.ts`·`app/layout.tsx`·`app/page.tsx`·`app/reverse/page.tsx`·`app/pricing/page.tsx`·sitemap·robots·llms.txt(TASK-2), `lib/analytics.ts`·`lib/consent.ts`·`ConsentBanner`(고치지 않는다), `lib/excel/**`(`ReadResult` 는 이번 증분에서 맞추지 않는다, ADR-0003 N절), 인수 시험 파일(QA 소유), CI workflow(인프라 소유), 의존성 추가, IndexedDB 로 옮기기(ADR-0003 4절 A)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 암호 파일 열기·짝 고르기·빠진 열 새로 정하기(이전 증분 TASK-1), `recordConvert`·`repeat_convert`(`oecc.first_convert.v1`)·`recordLocked`·`locked_convert`, v1→v2 옮기기, 관리 화면 고치기·지우기와 줄 안 확인·포커스 돌려주기, 결과 엑셀 내려받기(`lib/excel/convert.ts` 문자열 셀·서식 `@`), 잠긴 기능 버튼 Key, 이전 증분 인수 시험(TASK-0d 가 Key 를 옮겼다)

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지. TASK-0a 스텁·허용 매개변수 아홉과 TASK-0d 인수 시험이 들어와 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i3` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i3-001`·`002`·`003`·`004`·`005`·`006`·`007`·`010`·`011`·`012`·`013` 으로 시작하는 시험이 모두 passed 다(integration 층).
- [ ] V2: 같은 리포트에서 이전 증분 시험 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 와 `TC-order-excel-courier-converter-i2-001`~`011` 로 시작하는 시험이 모두 passed 다(회귀).
- [ ] V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `buildMappingFile` 이 저장본에 칸을 더해도(예: 짝에 `lastUsedAt`, 매핑에 `savedAt`) 최상위 셋·짝 셋·열 맞춤 셋 칸만 내는 시험, `parseMappingFile` 이 0 바이트·1,048,577 바이트·UTF-8 아님·JSON 아님·최상위 칸 하나 더·`version` 2·`courier` 빠짐·모르는 마켓·같은 짝 두 번·`pairs` 길이가 `targetHeaders` 와 다름·`source` 가 `sourceHeaders` 밖·`__proto__` 칸에서 모두 `invalid` 이고 예외를 던지지 않는 시험, `importPairs` 의 바꾸기(다른 방향 남김·`lastUsedAt` 유지)·더하기·파일에 없는 짝 남김·쓰기 실패 때 저장본 그대로 시험, `updatePairMapping` 이 `lastUsedAt`·`savedAt` 을 바꾸지 않는 시험, `requestPersistenceOnce` 의 `already`(persist 를 부르지 않음)·`granted`·`denied`(false 와 예외)·`unsupported`·두 번째 부름 `skipped` 시험, `mappingFileName` 이 Asia/Seoul 날짜로 `열맞춤_YYYYMMDD.json` 을 내는 시험, `isImportDay` 의 날짜 경계 시험.
- [ ] V4: `grep -n "savedAt\|lastUsedAt\|fetch\|sendBeacon\|XMLHttpRequest" apps/web/lib/mapping-file.ts apps/web/lib/persist.ts apps/web/components/ExportOffer.tsx apps/web/components/MappingTransfer.tsx` 결과가 0줄이다(파일에 시각 칸을 싣지 않고 이 코드가 네트워크를 쓰지 않는다).
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V6: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse`·`/mappings` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 첫 방문). 세 화면 모두 두 폭에서 가로 넘침이 없고 `/mappings` 빈 상태에 「열 맞춤 파일 들여오기」 버튼이 보인다.
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/public/`·`apps/web/scripts/`·`apps/web/lib/seo.ts`·`apps/web/app/layout.tsx` 경로가 없다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC 원문(001~007·010~013)과 ADR-0003 2절·6절 사본, analytics-spec 이벤트 사본은 `context/TASK-1.md` 에 있다. 화면 문구·상태·Key 는 brief 4.1~4.3, UXDR-0004 는 4.6, 디자인 토큰은 4.7 이다.
- TASK-2 와 나란히 돈다. 두 task 의 2절 경로가 겹치지 않게 갈랐다. TC-008·009(Open Graph)는 TASK-2 몫이라 이 task 의 V1 에 없다. 시험 하나가 두 화면을 지나는 TC-003·004·006(`/` 에서 내려받아 `/mappings` 에서 들여오고 다시 `/` 에서 변환)은 모두 이 task 안에 있다.
- Asia/Seoul 날짜 계산은 기존 `seoulDateString`(`lib/excel/convert.ts`, `recordLocked` 등이 쓰는 것)의 반환 꼴을 확인해 다시 쓸 수 있다. `lib/excel/**` 를 고치지는 않는다.
- 남은 위험: Firefox 는 `persist()` 때 브라우저 허락 창을 띄운다(ADR-0003 3절 Risks). 자동 시험은 chromium 만 본다. 개인 정보 보호 창처럼 저장 공간이 막힌 경우의 결과 패널(제목만)과 `MappingTransfer` 숨김은 자동 TC 가 없어 컴포넌트 단위 시험으로 본다.
