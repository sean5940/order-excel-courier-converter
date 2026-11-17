<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i3
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-order-excel-courier-converter-i3-001, TC-order-excel-courier-converter-i3-002, TC-order-excel-courier-converter-i3-003, TC-order-excel-courier-converter-i3-004, TC-order-excel-courier-converter-i3-005, TC-order-excel-courier-converter-i3-006, TC-order-excel-courier-converter-i3-007, TC-order-excel-courier-converter-i3-008, TC-order-excel-courier-converter-i3-009, TC-order-excel-courier-converter-i3-010, TC-order-excel-courier-converter-i3-011, TC-order-excel-courier-converter-i3-012, TC-order-excel-courier-converter-i3-013]
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 세 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key·허용 키 옮기기

## 1. 목적

테스트 계획이 자동 TC 열셋(TC-001~013, integration 열둘과 golden 하나)을 두었다. 그 인수 시험과 시험 자료 도우미(v2 저장본 심기·열 맞춤 파일 만들기·내려받은 파일 읽기·영구화 호출 세기·HTML 메타 읽기)를 쓴다. 이번 증분 화면이 다시 올린 이전 요소의 `data-ux-key` 를 새 접두로 바꾸고 허용 매개변수가 아홉이 되므로 이전 증분 인수 시험을 옮긴다(test-plan 5절). 새 시험은 TASK-0a 스텁 대상으로 컴파일되고 단언으로 실패한다(red-first).

- 연결되는 brief 능력 (Capability): test-plan 1·2·4·5절, ADR-0003 7절 CIC-0015 「환경」
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 새 인수 시험 열셋이 TC 마다 하나씩 있고 모두 화면·이벤트·메타·파일 단언에서 실패한다. TASK-1·TASK-2 가 이 시험을 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험: `apps/web/test/acceptance/i3-*.test.ts`. 화면과 구현 task 단위로 나눈다. 예: `i3-export.test.ts`(001·002·010), `i3-import.test.ts`(003·004·005·011), `i3-privacy.test.ts`(006·013), `i3-persist.test.ts`(007·012), `i3-og.test.ts`(008·009). TC-008·009 는 TASK-2 몫이라 다른 파일과 섞지 않는다.
  - 공용 도우미: `apps/web/test/acceptance/support/**`. 더할 것: 이번 증분 Key 접두 `ux.order_excel_courier_converter_i3` 와 `keyI3`, v2 저장본(`MappingStoreV2`, `lib/mapping-store.ts` 에서 import 해 타입 검사를 받는다)을 `addInitScript` 로 `oecc.mappings.v2` 에 심는 함수, `MappingFileV1` 값을 `serializeMappingFile` 로 바이트로 만드는 함수, download 를 `.json`·`.xlsx` 로 가려 받아 `JSON.parse` 하는 함수, `navigator.storage.persisted`·`persist` 를 바꿔 `window.__persistCalls` 를 세는 init script, HTML 의 `<meta>` 를 읽는 함수, PNG IHDR 너비·높이를 읽는 함수
  - 이전 증분 시험 옮기기: `apps/web/test/acceptance/order-to-courier.test.ts`·`invoice-to-market.test.ts`·`privacy.test.ts`·`i2-unlock.test.ts`·`i2-pairs.test.ts`·`i2-mappings.test.ts`·`i2-preregister.test.ts`·`support/ui.ts`·`support/flows.ts`
- 인수 시험 작성 규칙:
  - context/TASK-0d.md 의 TC 문장을 그대로 옮긴다. 시험 이름은 TC-ID 로 시작한다(예: `test('TC-order-excel-courier-converter-i3-001 변환 결과에서 열 맞춤 파일을 내려받는다', …)`). TC 하나에 시험 하나다.
  - 요소는 `[data-ux-key="…"]` 로만 찾는다. 이번 레지스트리 요소는 `ux.order_excel_courier_converter_i3.*`, 다시 올리지 않은 이전 요소(`pair_select`·`order_upload`·`saved_notice`·`mapping_panel`·`edit_mapping`·`error_panel` 등)는 `ux.order_excel_courier_converter_i2.*`, `/pricing` 은 `ux.order_excel_courier_converter.*` 다(test-plan 1절). 03 목록 줄은 짝 이름과 방향 글자로 가린다. Key 와 보이는 문구의 정본은 brief.md 4.1~4.3 이다.
  - 첫 실패가 vitest `expect` 단언이 되게 쓴다. 요소를 기다릴 때 `locator.waitFor` 예외 대신 `await expect.poll(() => locator.count(), { timeout }).toBeGreaterThan(0)` 꼴을 쓴다. 시험마다 시간 제한을 `test(…, fn, 180_000)` 로 준다.
  - TC-009 는 `apps/web/scripts/og-image/og-image.html` 과 `apps/web/public/og-image.png` 가 있는지를 먼저 `expect(existsSync(…)).toBe(true)` 로 단언한다. 파일이 없는 지금 ENOENT 예외가 아니라 단언으로 실패해야 한다. TC-008 은 HTTP 로 받은 HTML 의 메타를 단언한다. 기대 출처는 TC 문장대로 `SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000` 을 시험 코드가 같은 규칙으로 정한다.
  - 각 TC 는 자기 화면과 자기 AC(과 observes 로 이은 EVT)의 관측값만 본다. 공통 머리(`beforeAll`·`afterEach`)에는 정적 서버 띄우기·에뮬레이터 비우기·브라우저 컨텍스트 만들기만 두고 화면 문구나 다른 task 몫 값을 견주지 않는다. 특히 TC-008·009(TASK-2 몫) 파일의 머리는 열 맞춤 파일 함수를, 나머지 파일의 머리는 Open Graph 값을 견주지 않는다.
  - GA4 수집 기록은 test-plan 1절대로 가로채 204 로 답하고, 이벤트를 단언한 뒤에야 페이지를 옮기거나 문맥을 닫는다(문서 이동 경합).
  - 셀 값은 시험마다 다른 표지 문자열이다(TC-006 은 `TC006` 표지). 엑셀과 열 맞춤 파일은 모두 시험 안에서 만든다. 실제 주문 데이터를 저장소에 넣지 않는다.
- 이전 증분 시험 옮기기(test-plan 5절):
  - 다시 올린 이전 요소(`01`·`02` 의 `nav_order`·`nav_reverse`·`mappings_link`·`convert_button`·`progress`, `03` 의 `back_link`·`screen_title`·`mapping_list`·`mapping_row`·`edit_button`·`delete_button`·`empty_message`·`empty_link`)를 찾는 Key 를 `ux.order_excel_courier_converter_i3.*` 로 바꾼다. 나머지 i2 Key·첫 증분 Key 는 그대로다.
  - 「모든 이벤트의 키가 여섯 안」 단언(`privacy.test.ts` 의 TC-order-excel-courier-converter-004, `i2-unlock.test.ts` 의 TC-order-excel-courier-converter-i2-003)을 아홉 목록(`direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature`·`place`·`pair_count`·`result`)으로 바꾼다.
  - 「변환 뒤 수집 기록의 마지막 이벤트」 를 단언하는 곳이 있으면 이름으로 찾도록 바꾼다(결과 패널이 그 뒤에 `mapping_export_offer` 를 보낼 수 있다).
  - 옮긴 이전 시험은 Key 가 바뀐 화면이 아직 없어 이 task 뒤 red 가 될 수 있다. TASK-1 이 green 으로 되돌린다. 시험 이름·TC-ID·관측 내용은 바꾸지 않는다.
- 명시적 제외 (non-goals): 앱 코드·스텁·ESLint·의존성(TASK-0a), CI workflow(TASK-0c, 인프라 소유), 단위 시험(구현 task 몫), `apps/web/scripts/og-image/`·`apps/web/public/`(TASK-2), Product `pipeline.yaml`
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 필수 게이트(타입 검사·린트·단위 시험). 인수 시험 파일도 `tsc --noEmit`·`eslint .` 대상이다(`test/**` 는 `no-console` 예외). `pricing.test.ts`(TC-…-005·006 이전 증분, 그대로 green). `fixtures/encrypted-smartstore.xlsx`·`make-encrypted.mjs`(지우지 않는다).

## 3. 의존성

- 선행 task: TASK-0a(`MappingFileV1`·`serializeMappingFile`·`MAPPING_FILE_*` 상수, `IMPORT_DAY_KEY`, `MappingStoreV2` 타입, `OG_IMAGE`, 허용 매개변수 아홉)
- 외부 자원·결정: gtag.js 를 받는 인터넷, Java 21(`.tool-versions`), 비어 있는 포트 8080

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i3` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 를 돌린 리포트 `apps/web/.ultra/acceptance-report.json` 에 이름이 `TC-order-excel-courier-converter-i3-001`~`013` 으로 시작하는 시험이 TC 마다 정확히 하나씩 있고 열셋 모두 실패이며, 실패 사유가 모두 `expect` 단언 실패다(시간 초과·import 오류·ENOENT 아님). red-first 이고 `baseline: green` 인 TC 는 없다(test-plan 5절). 009 는 golden 층이고 나머지 열둘은 integration 층이다.
- [ ] V2: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다.
- [ ] V3: V1 리포트에 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 와 `TC-order-excel-courier-converter-i2-001`~`011` 로 시작하는 시험이 각각 하나씩 있다(이전 시험을 지우거나 이름을 바꾸지 않았다). `pricing.test.ts` 의 `005`·`006` 은 passed 다. `privacy.test.ts`·`i2-unlock.test.ts` 의 허용 키 목록이 아홉이다.
- [ ] V4: `grep -rnE "keyI2\('0[123]', '(nav_order|nav_reverse|mappings_link|convert_button|progress|back_link|screen_title|mapping_list|mapping_row|edit_button|delete_button|empty_message|empty_link)'" apps/web/test/acceptance` 결과가 0줄이다(다시 올린 요소의 이전 Key 를 남기지 않았다).
- [ ] V5: `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 가 `apps/web/test/acceptance/` 아래 파일만 담는다.

## N. Notes

- TC 원문(001~013), test-plan 1·4·5절, ADR-0003 6절 해당 부분과 7절 CIC-0015 사본은 `context/TASK-0d.md` 에 있다. Key·문구는 brief.md 4.1~4.3 이다.
- lite 경로는 원래 TASK-0a(엔지니어)가 인수 시험을 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어 이 QA task 가 쓴다(이전 증분과 같다). test-plan 이 integration 층을 배정했으므로 TASK-0d 조건에도 든다. 자동 TC 가 열셋으로 스물 밑이라 TASK-0p 로 나누지 않았다.
- TC-014 는 device_manual·`phase: post_deploy` 라 이 task 가 쓰지 않는다.
- V4 의 grep 은 지금 시험이 Key 를 `keyI2('NN', 'element')` 꼴로 부른다는 것을 전제로 한다. 다른 꼴(문자열 직접)로 부르는 곳은 V3 의 리포트와 TASK-1 V2 의 회귀 확인이 잡는다.
- 남은 위험: TC-009 의 화소 대조는 같은 기계·같은 chromium 판을 전제로 한다(test-plan 4절). TC-011·012 는 `page.clock` 으로 날짜를 옮긴다. 앱이 `new Date()` 를 넘긴다고 본다(ADR-0003 6절 시그니처가 `now: Date` 를 받는다).
