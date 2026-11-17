<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i4
task-id: TASK-0d
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 네 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 품목명·기대 출처·허용 키·이벤트 순서 옮기기

## 판정 요약

- 만드는 것: 새 인수 시험 아홉(TC 마다 하나, 파일 여섯)과 시험 도우미(`support/release.ts`·`support/i4.ts` 신규, `ui.ts`·`browser.ts`·`emulator.ts`·`storage.ts` 보강)를 쓰고, 이전 증분 시험의 옛 기대(i3-008 기대 출처)를 옮긴다. 앱 코드는 읽지도 고치지도 않는다.
- 지금 판정할 것:
  - 이전 증분 옮기기 조사 결과가 task 2절 원문과 다르다. 허용 키 아홉(`privacy.test.ts:10`)과 i3-001 품목명 비우기(`i3-export.test.ts:93-101`)는 이미 반영돼 있고 「마지막 이벤트·이벤트 수 전체·요소 순서」 단언은 어디에도 없다. 옮길 곳은 i3-008 한 곳(`support/html.ts:48-52`, `i3-og.test.ts:10,99,111`)뿐이다. 나머지는 코드를 안 바꾸고 2절 조사표에 현황만 남긴다. V4·V5 두 번째 grep 은 이미 충족이다(원문: task 2절 「이전 증분 시험 옮기기」 다섯 항목).
  - 파일 나눔이 task 예시와 다르다. 200줄 상한 때문에 `i4-preset.test.ts`(001·002)와 `i4-offer.test.ts`(009·010)로 가른다. TASK-1 몫과 TASK-2 몫은 섞지 않는다(task 2절은 「예」 로 적었다).
  - TC-003·004 는 사전 등록 저장소를 시험 전용 에뮬레이터 프로젝트(`demo-oecc-i4-tc003`·`-tc004`)로 옮긴다. test-plan 1절 원문은 기본 프로젝트를 말하지만 `pricing.test.ts` 가 병렬 실행 중 매 시험 뒤 그 프로젝트를 비워 TC-003 의 「저장소 전체 두 건」 이 흔들린다. `i2-preregister`·`i3-privacy` 가 같은 방식(`isolateEmulatorProject`)을 이미 쓴다.
- 남은 위험:
  - 앱은 TASK-0a 스텁이라 패널·이메일 폼 DOM 이 없어, 녹색 쪽 단언은 TASK-1·2 가 green 으로 만들 때 처음 검증된다. 시험 코드 오탈자가 「앱이 없어서 red」 에 가려질 수 있다(5절 첫 위험).
  - TC-005 4단계 `localhost` 검색은 `polyfills-*.js` 의 낱말 `localhost`(URL 폴리필)에 오탐한다. 호스트로 쓰인 주소(`//localhost` 등)만 센다.
  - TC-003 의 commit 2초 붙잡기는 앱 제한 10초(ADR-0001)보다 짧아야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 앱 구현 코드(`lib/**`·`components/**`·`app/**`)는 읽지 않는다. 시그니처만 본 TASK-0a 스텁: `lib/catalog.ts`(`PRESET_*_LABELS`·`PreregisterFeature`), `lib/preset.ts`(`OFFER_DAY_KEY = 'oecc.offer_day.v1'`), `lib/excel/convert.ts`(`EMPTY_SOURCE_LABEL = '비워 두기'`), `scripts/release-check.mjs`(CLI 없음). 시험은 구현 상수를 가져오지 않고 글자로 둔다(블랙박스, `support/storage.ts` 의 `MAPPING_STORE_KEY` 와 같다). 타입만 `lib/mapping-store.ts` 의 `MappingStoreV2` 에서 가져온다.
- A2: 요소는 `[data-ux-key]` 로만 찾는다. Key 접두는 `ux.order_excel_courier_converter_i4`(brief 4.1 표)다. 원본 열 선택 상자는 `select[aria-label="<대상 열 이름>에 넣을 열"]` 로 찾는다. 올린 파일 이름 표시는 Key 를 모르므로 기존 시험처럼 `expectPageText(page, file.name)` 으로 본다(`i2-unlock.test.ts:192`).
- A3: 기존 도우미를 먼저 쓴다: `seedV2Store`·`v2Store`(`storage.ts`), `clearEmulator`·`isolateEmulatorProject`·`listDocuments`(`emulator.ts`), `expectEvent`·`expectNoNewEvent`·`expectRecordedBefore`·`selectedLabel`·`optionLabels`·`currentLocation`(`ui.ts`), `convertOrderNew`·`convertOrderSaved`·`convertReplyNew`(`flows.ts`), `SMARTSTORE_CJ_COURIER_MAPPING`(`mapping-fixtures.ts`), `orderFile`·`courierTemplateFile`·`replyFile`·`sheetFile`(`excel.ts`).
- A4: 첫 실패는 모두 vitest `expect` 단언이어야 한다. `expectVisible`·`clickKey`·`fillKey`·`uploadTo`·`selectByLabel`·`chooseMapping` 은 내부에서 `expect` 로 끝난다(`ui.ts:77-288`, 직접 읽어 확인). 새 도우미도 조건 대기 뒤 `expect` 꼴로 쓰고 `locator.waitFor` 를 쓰지 않는다. 시험마다 `test(…, fn, 180_000)` 를 준다.
- A5: 시각은 `context.clock.install`·`setSystemTime` 으로 정한다(`i2-unlock.test.ts:328,339,352`·`order-to-courier.test.ts:176,191` 와 같은 쓰임). task 의 「page.clock」 은 이 호출을 가리킨다고 읽는다(컨텍스트에 걸어야 새 페이지에도 적용된다).
- A6: TC 하나에 시험 하나가 모든 단계를 차례로 밟는다. 공통 머리는 `setupAcceptanceEnv()` 만 쓰고 문구는 견주지 않는다. TC-003·004 파일만 `beforeEach` 로 자기 프로젝트의 에뮬레이터를 비운다. `i4-release.test.ts` 머리는 견본 매핑 패널을, 나머지 머리는 배포 전 검사를 견주지 않는다.
- A7: TC-008 은 `baseline: green` 이다. 원본 `scripts/og-image/og-image.html`·`public/og-image.png`·`.ultra/out-release` 는 이미 있고 i3-009 가 같은 원본을 연다.
- A8: 문구는 brief 4.1 「보이는 문구」 표와 TC 원문 글자를 그대로 `I4_TEXT` 에 둔다.
- 컨테이너 대안: 새 화면·뷰를 띄우는 task 가 아니라 해당 없음.

## 2. 영향 파일

**수정·신규 대상.** 쓰기 범위는 `apps/web/test/acceptance/**` 와 이 문서뿐이다(V6).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/support/ui.ts` | 수정 | `KEY_PREFIX_I4 = 'ux.order_excel_courier_converter_i4'` 와 `keyI4(screen, element)` 를 `keyI3`(33행 근처)와 같은 꼴로 더한다 | read |
| `apps/web/test/acceptance/support/browser.ts` | 수정 | `RecordedRequest` 에 `method` 를 더하고 `recordRequest`(56-64행)가 채운다. TC-003·004 가 commit 요청 가운데 POST 만 센다(CORS 사전 요청 OPTIONS 와 구분) | read |
| `apps/web/test/acceptance/support/emulator.ts` | 수정 | `listDocuments(collection, projectId = PROJECT_ID)` 로 프로젝트 인자를 더하고(54-63행), commit 요청을 붙잡았다 놓는 `holdCommits(page, ms)` 를 더한다 | read |
| `apps/web/test/acceptance/support/storage.ts` | 수정 | `readStoreV2(page)`(저장본 JSON 을 `MappingStoreV2` 로 풀어 돌려줌)와 `offerDay(page)`(`oecc.offer_day.v1` 읽기, 83-90행 `localValue` 를 부른다)를 더한다 | read |
| `apps/web/test/acceptance/support/release.ts` | 신규 | `OUT_RELEASE_DIR`·`readReleaseFile`·`listReleaseTextFiles`·`runReleaseCheck`(자식 프로세스). `support/server.ts` 가 `OUT_DIR` 를 정하는 방식(9행)을 따른다 | read |
| `apps/web/test/acceptance/support/i4.ts` | 신규 | `I4_TEXT`(문구)·열 맞춤 심기(`SMARTSTORE_CJ_TO_COURIER_SEED`·`SMARTSTORE_CJ_TO_MARKET_ONLY_SEED`)·짝 고르기·견본 올려 변환하기·이메일 폼 열기·품목명 선택 상자 읽기 도우미 | read |
| `apps/web/test/acceptance/support/html.ts` | 수정 | 48-52행 `expectedSiteOrigin()`(`SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000`)을 지운다. `i3-og.test.ts` 안 `TitleBox`·`findTitleBoxes`(26-53행)를 이쪽으로 옮겨 TC-008 이 같이 쓴다 | read |
| `apps/web/test/acceptance/i3-og.test.ts` | 수정 | i3-008(94-141행)이 `.ultra/out-release` 의 HTML 에서 `og:image` 를 읽고 기대 출처를 `https://songjang-excel.web.app` 으로 고정한다. 10행 import 와 99행·111행 기대 출처를 바꾼다. `/mappings` noindex 단언(124-132행)은 그대로 둔다. `findTitleBoxes` 는 html.ts 에서 가져온다 | read |
| `apps/web/test/acceptance/i3-export.test.ts` | 수정 | i3-001 의 품목명 비우기는 이미 있다(93-101행). 93-94행 주석이 「빈 선택지」 라 적어 둔 것을 「비워 두기」(`value` 빈 문자열) 글자로 맞춘다. 코드 줄은 바꾸지 않는다 | read |
| `apps/web/test/acceptance/i4-items.test.ts` | 신규 | TC-007 | read |
| `apps/web/test/acceptance/i4-preset.test.ts` | 신규 | TC-001·002 | read |
| `apps/web/test/acceptance/i4-offer.test.ts` | 신규 | TC-009·010 | read |
| `apps/web/test/acceptance/i4-preregister.test.ts` | 신규 | TC-003 | read |
| `apps/web/test/acceptance/i4-privacy.test.ts` | 신규 | TC-004 | read |
| `apps/web/test/acceptance/i4-release.test.ts` | 신규 | TC-005·008(TASK-2 몫) | read |

**이전 증분 옮기기 조사표**(직접 읽어 찾은 결과, 파일:줄)

| 옮기기 대상(test-plan 5절) | 현황 | 처리 |
|---|---|---|
| 품목명 `source: null`·빈 품목명 열을 기대하는 시험 | `i3-export.test.ts:93-94`(주석), `:100`(`mapping: [...ORDER_MAPPING, ['품목명', '']]`), `:135`(`toEqual(SMARTSTORE_CJ_COURIER_MAPPING)`, 정의 `support/mapping-fixtures.ts:58-59`). `i3-import.test.ts:326` 도 같은 상수를 쓰지만 열 맞춤 파일을 직접 만들어 올리는 쪽이라 품목명 선택 동작과 무관. `품목명`/`비워` 를 가진 다른 시험은 없다(머리글 정의 `support/excel.ts:23` 제외) | 이미 반영됨. 주석 문구만 맞춘다(B2) |
| 「마지막 이벤트」·「이벤트 수 전체」 단언 | 없음. 비슷한 것: `i2-unlock.test.ts:103-106` `lastEvent` 와 `:360` 은 이름·매개변수로 거른 `locked_convert` 의 마지막이라 `preset_offer`·`offer_convert` 가 끼어도 안 흔들린다. `order-to-courier.test.ts:212-215` 의 `indexOf` 도 `repeat_convert` 객체끼리 비교. `ui.ts:486-503` `expectEvent`·`:662-673` `expectNoNewEvent` 는 이름으로 거른다. `recorder.events.length` 로 전체 수를 세는 곳 없음 | 바꿀 곳 없음 |
| 「열 맞추기 패널 다음이 변환 버튼」 요소 순서 단언 | 없음. `compareDocumentPosition`(`support/ui.ts:371`)은 열 맞추기 패널 안에서 대상 열 칩 뒤의 선택 상자를 찾는 용도다. 패널과 변환 버튼 사이 순서를 보는 단언은 없다 | 바꿀 곳 없음 |
| 허용 키 여섯 상수 | 없음. 아홉 목록이 이미 있다: `privacy.test.ts:10`, `i3-privacy.test.ts:33-34`(주석이 「여섯에 … 더한 아홉」), `i2-unlock.test.ts:313` | 이미 반영됨 |
| `localhost:3000` 기대 출처 | `support/html.ts:50`(`'http://localhost:3000'` 기본값, 정의는 48-52행), 사용처 `i3-og.test.ts:10`(import)·`:99`(`new URL(expectedSiteOrigin()).origin`)·`:111`(`toBe(origin)`). `i3-og.test.ts` 안에 `localhost:3000` 글자는 없다 | 옮긴다(B2) |
| `pricing.test.ts`·i3-013 `multi_market_preregister`, 첫 증분 사전 등록 시험 | `pricing.test.ts:36-122`, `i3-privacy.test.ts:140-179`, `i2-preregister.test.ts` | 그대로 둔다 |

**손대지 말 것**: 앱 코드와 스텁(`lib/**`·`components/**`·`app/**`·`scripts/release-check.mjs`·`package.json`·`firestore.rules`·CI workflow), `fixtures/encrypted-smartstore.xlsx`·`make-encrypted.mjs`, 이전 시험의 시험 이름·TC-ID·관측 내용, `i3-og.test.ts` 의 `/mappings` noindex 단언과 i3-009, TC-006·011(사람 서명). `support/ui.ts` 의 기존 함수 시그니처는 바꾸지 않는다(이전 시험 13파일이 의존한다).

## 3. Commit 로드맵

각 batch 는 새로 쓴 파일이 `tsc --noEmit`·`eslint .` 를 통과해야 끝난다. 새 시험 파일은 그 batch 의 검증에서 해당 파일만 돌려 red/green 이 기대와 맞는지 본다. 파일 단독 실행: `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance/<파일>"`.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 도우미 더하기(요청 method·에뮬레이터 프로젝트 인자·commit 붙잡기·저장본 읽기·out-release 읽기·`keyI4`) | `support/ui.ts`, `support/browser.ts`, `support/emulator.ts`, `support/storage.ts`, `support/release.ts` | `npx tsc --noEmit`, `npx eslint .`. 기존 시험 파일은 안 건드리므로 돌리지 않는다(시그니처를 바꾸지 않고 인자·함수만 더한다). 약 110줄 |
| 2 | 이전 증분 시험 옮기기: i3-008 기대 출처를 배포용 빌드 사본으로, `expectedSiteOrigin` 삭제, `findTitleBoxes` 이동, i3-001 주석 맞춤 | `i3-og.test.ts`, `support/html.ts`, `i3-export.test.ts` | `grep -rn "localhost:3000" apps/web/test/acceptance/i3-og.test.ts apps/web/test/acceptance/support/html.ts` 0줄. `i3-og.test.ts` 파일 단독 실행에서 `TC-…-i3-008`·`i3-009` passed. `i3-export.test.ts` 단독 실행에서 `TC-…-i3-001` passed. 약 80줄 변경 |
| 3 | 새 도우미 `support/i4.ts` 와 TC-007 품목명 시험 | `support/i4.ts`, `i4-items.test.ts` | `i4-items.test.ts` 단독 실행에서 `TC-…-i4-007` failed, 실패 메시지가 `expect` 단언(1단계 「마지막 option 이 비워 두기」)이다. 약 150줄 |
| 4 | TC-001·002 견본 매핑 패널 보이기와 누른 뒤(TASK-1 몫) | `i4-preset.test.ts`, `support/i4.ts` | 단독 실행에서 `TC-…-i4-001`·`i4-002` failed, 첫 단언은 패널·버튼 보임이다. 약 190줄 |
| 5 | TC-009·010 안내를 본 날의 파생 이벤트와 /reverse·기타 짝(TASK-1 몫) | `i4-offer.test.ts` | 단독 실행에서 `TC-…-i4-009`·`i4-010` failed, 첫 단언은 `preset_offer` 한 건 또는 `01.preset_panel` 보임이다. 약 160줄 |
| 6 | TC-003 이메일 저장과 형식 오류·연결 끊김(TASK-1 몫) | `i4-preregister.test.ts` | 단독 실행에서 `TC-…-i4-003` failed, 첫 단언이 전제 단계의 `01.preset_offer_button` 보임이다. 약 130줄 |
| 7 | TC-004 견본 매핑 흐름의 요청·이벤트 개인정보(TASK-1 몫) | `i4-privacy.test.ts` | 단독 실행에서 `TC-…-i4-004` failed, 첫 단언이 전제 단계의 `01.preset_offer_button` 보임이다. 약 110줄 |
| 8 | TC-005·008 배포 전 검사와 공유 이미지(TASK-2 몫)와 최종 전체 확인 | `i4-release.test.ts` | 단독 실행에서 `TC-…-i4-005` failed(1단계 종료 코드), `TC-…-i4-008` passed. 이어 V1~V6 전부를 4절 명령으로 돌린다. 약 150줄 |

batch 3~8 은 「첫 실패 단언 메시지」 를 6절 `테스트` 칸에 남긴다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4, 5, 6, 7, 8 | integration | `cd apps/web && npm run build:acceptance` 뒤 `npm run test:acceptance`. 리포트에서 이름이 `TC-order-excel-courier-converter-i4-{001,002,003,004,005,007,008,009,010}` 로 시작하는 시험이 각각 정확히 하나, 008 을 뺀 여덟이 `failed` 이고 `failureMessages` 가 `AssertionError` 이며 `Test timed out`·`Cannot find module`·`ENOENT` 가 아니다(B8 에서 점검). 아홉 모두 integration 층 | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 를 돌린 리포트 `apps/web/.ultra/acceptance-report.json` 에 이름이 `TC-order-excel-courier-converter-i4-001`·`002`·`003`·`004`·`005`·`007`·`008`·`009`·`010` 으로 시작하는 시험이 TC 마다 정확히 하나씩 있다. 008 을 뺀 여덟은 실패이고 실패 사유가 모두 `expect` 단언 실패다(시간 초과·import 오류·ENOENT 아님). red-first 이고 예외는 승인된 test-plan 이 `baseline: green` 을 단 TC-008 하나다. 아홉 모두 integration 층이다. |
| V2 | 8 | integration | V1 리포트에서 `TC-…-i4-008` 이 `passed`. `i4-release.test.ts` 가 `.ultra/out-release/index.html` 의 `og:image` 경로가 `/og-image.png`, 파일 PNG IHDR 1200×630, 바이트가 `public/og-image.png` 와 같음, `og:image:width`=1200·`og:image:height`=630, 1200×630 창에서 `og-image.html` 의 「송장 엑셀 변환기」 요소가 0×0 아니고 창 안에 들고 `visibility`·`opacity` 로 숨지 않음을 본다 | V1 리포트에서 `TC-order-excel-courier-converter-i4-008` 로 시작하는 시험이 passed 다(baseline green). |
| V3 | 1, 2, 3, 4, 5, 6, 7, 8 | static | batch 마다 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`. B8 에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4`(tsc·eslint·단위 vitest·build)와 `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 종료 코드 0 | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다. |
| V4 | 2, 8 | integration | V1 리포트에서 이전 시험 이름 접두 `TC-order-excel-courier-converter-001`~`009`(이전에 있던 자동 시험), `-i2-001`~`011`, `-i3-001`~`013` 이 각각 하나씩 있다(B8 전에 `npx vitest run test/acceptance` 전체가 기준 32시험 + 새 아홉 = 41 시험으로 도는지 센다). `-i3-001`·`-i3-008` passed, `pricing.test.ts` 시험 passed | V1 리포트에 `TC-order-excel-courier-converter-001`~`009` 가운데 이전에 있던 자동 시험과 `TC-order-excel-courier-converter-i2-001`~`011`, `TC-order-excel-courier-converter-i3-001`~`013` 으로 시작하는 시험이 각각 하나씩 있다(이전 시험을 지우거나 이름을 바꾸지 않았다). `TC-order-excel-courier-converter-i3-001`·`i3-008` 은 passed 다(i3-001 은 「비워 두기」 를 고르는 동작을 더했고 i3-008 은 배포용 빌드 사본을 본다). `pricing.test.ts` 의 시험은 passed 다. |
| V5 | 2 | static | `grep -rn "localhost:3000" apps/web/test/acceptance/i3-og.test.ts apps/web/test/acceptance/support/html.ts` 0줄. `grep -rn "'feature'" apps/web/test/acceptance/privacy.test.ts` 가 10행을 내고 그 줄에 `'place'`·`'pair_count'`·`'result'` 가 함께 있다(이미 충족, 건드리지 않는다) | `grep -rn "localhost:3000" apps/web/test/acceptance/i3-og.test.ts apps/web/test/acceptance/support/html.ts` 결과가 0줄이다. `grep -rn "'feature'" apps/web/test/acceptance/privacy.test.ts` 가 허용 키 목록 줄을 내고 그 줄에 `'place'`·`'pair_count'`·`'result'` 가 함께 있다. |
| V6 | 8 | static | `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 의 모든 줄이 `apps/web/test/acceptance/` 로 시작한다(이 impl 문서는 메인이 따로 커밋하는 시점에 따라 diff 에 들 수 있으니 diff 에 `.planning/` 줄이 있으면 이 문서뿐인지 확인한다) | `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 가 `apps/web/test/acceptance/` 아래 파일만 담는다. |

### 시험 설계(시나리오 상세)

공통: 요소 선택자는 `const PANEL = keyI4('01', 'preset_panel')` 처럼 둔다. 보이는 글자는 `I4_TEXT`. GA4 수집 기록은 `env.harness()` 가 이미 가로채 기록한다(`support/browser.ts:77-86`). 이벤트를 단언한 뒤에야 페이지를 옮기거나 문맥을 닫는다. 「0건」 은 `expectNoNewEvent`(기본 15초).

**`support/i4.ts` 도우미 목록**(서명을 먼저 못 박아 batch 4~8 이 같은 이름을 쓴다)

| 이름 | 하는 일 |
|---|---|
| `I4_TEXT` | brief 4.1 표 문구: `panelNote`·`panelButton(market, courier)`·`noteReady`·`emailLabel`·`emailNote`·`submit`·`sending`·`emailError`·`sendError`·`retry`·`doneTitle`·`doneDetail`·`emptySource`('비워 두기') |
| `ITEM_SELECT` | `select[aria-label="품목명에 넣을 열"]` |
| `optionValues(page, selector)` | select 의 option `value` 목록(`ui.ts` 의 `optionLabels` 짝) |
| `selectByValue(page, selector, value)` | `selectOption({ value })` 를 `expect` 로 감싼다(TC-010 의 `other`) |
| `pickPair(page, market, courier, { newPair })` | `newPair` 면 `keyI2('01','pair_select')` 에서 `NEW_PAIR`(`flows.ts:70`), 이어 마켓·택배사 선택 |
| `hasPairSelect(page, screen)` | `visibleCount(page, keyI2(screen,'pair_select')) > 0`(TC-009 의 조건부 새 짝) |
| `uploadOrderOnly(page, file)` | `uploadTo(keyI2('01','order_upload'))` 한 번 |
| `finishWithTemplate(page, template, mapping = ORDER_MAPPING)` | 견본 올리기 → `chooseMapping` 반복 → `clickKey(keyI3('01','convert_button'))`, `Download[]`(`trackDownloads`) 반환. 주문 엑셀은 다시 올리지 않는다(`preset_offer` 가 다시 나가는지 보는 TC 에서 흐름을 흐리지 않으려는 것) |
| `openPresetForm(page)` | `clickKey(keyI4('01','preset_offer_button'))` 뒤 `expectVisible(email_input)` |
| `focusedKey(page, selector)` | `page.locator(selector).first().evaluate(el => el === document.activeElement)` |
| `labelsOf(page, selector)` | 입력란의 `labels` 글자 목록(「이메일」 라벨 확인) |
| `SMARTSTORE_CJ_TO_COURIER_SEED` | `{ market:'smartstore', courier:'cj', lastUsedAt, mappings:{ to_courier: SMARTSTORE_CJ_COURIER_MAPPING } }`(`PairSeed`) |
| `SMARTSTORE_CJ_TO_MARKET_ONLY_SEED` | 같은 짝에 `mappings:{ to_market: SMARTSTORE_CJ_MARKET_MAPPING }` 만(TC-010) |
| `replyInputs(tag)` | `replyFile(tag, 5)`(머리글 `고객주문번호·받는분성명·운송장번호`)와 마켓 견본 `makeXlsx('마켓견본-<tag>.xlsx', [['상품주문번호','택배사','송장번호']])` 와 열 맞춤 `[['상품주문번호','고객주문번호'],['송장번호','운송장번호']]`. TC 원문의 견본 머리글이 `support/excel.ts:25` 의 `MARKET_TEMPLATE_HEADERS`(`주문번호·택배사·송장번호`)와 달라 기본 `marketTemplateFile()`·`REPLY_MAPPING` 을 쓰지 않는다(TC-009 3단계·TC-010 1단계) |

**TC-007 (`i4-items.test.ts`, B3)** — 문맥 둘, 새 문맥. (가) `/` 동의 수락, `pickPair(smartstore, cj)`, 주문 엑셀·견본 올리기. 첫 단언 전에 `expectVisible(page, keyI2('01','mapping_panel'))`. `selectedLabel(page, ITEM_SELECT)` 에 「상품명」 이 들고(`toContain`), `optionLabels(page, ITEM_SELECT)` 의 마지막이 「비워 두기」, `optionValues` 의 마지막이 `''`(지금 맨 앞이라 여기서 red). `finishWithTemplate(page, courierTemplateFile(), ORDER_MAPPING)` 로 네 열만 정하고 변환 → 결과 엑셀 `readDownload` 의 5번째 열 행 i 가 `orderFile(...).rows[i][4]`. (나) 같은 두 파일, 기본 열 맞춤 뒤 `chooseMapping`(…, '품목명', 「비워 두기」)(`ui.ts:403`은 글자 또는 `value` 로 고른다), 변환. 결과 5번째 열이 20행 모두 빈 문자열(`cell.v === ''`)이거나 셀 없음. `waitUntil` 로 `readStoreV2(page)` 가 짝을 가질 때까지 기다린 뒤 스마트스토어·CJ 짝 `mappings.to_courier.mapping.pairs` 에서 `target === '품목명'` 의 `source` 가 `null`(`toBeNull`). 읽기 실패는 `expect` 로 끝낸다(`null` 을 그대로 쓰지 않는다).

**TC-001 (`i4-preset.test.ts`, B4)** — 문맥 (가)(나), 둘 다 새 문맥. (가) 1: 동의 수락, `expectNotVisible(PANEL)`, `expectNoNewEvent(recorder, 'preset_offer')`. 2: `pickPair(smartstore, cj)`, `uploadOrderOnly(orderFile('TC001',20).file)`, `expectVisible(PANEL)`, `expectTextContains(PANEL, I4_TEXT.panelNote)`, `expectText(OFFER_BUTTON, I4_TEXT.panelButton('스마트스토어','CJ대한통운'))`(합쳐 「스마트스토어 → CJ대한통운 견본 매핑 받기(준비 중)」), `expectEvent(recorder,'preset_offer',{'ep.market':'smartstore','ep.courier':'cj'})`(정확히 1). 3: 견본 `uploadTo(template_upload)`, `expectVisible(mapping_panel)`, `expectVisible(PANEL)`, 문서 순서는 `page.evaluate` 로 `mapping_panel.compareDocumentPosition(PANEL) & DOCUMENT_POSITION_FOLLOWING` 가 참(브라우저 안 함수는 바깥 변수를 쓰지 않는다, `ui.ts:316-320` 방식). `preset_offer` 여전히 1(`eventsMatching(...).length` 가 `expectEvent` 의 1초 대기 뒤 1). 4: 같은 페이지에서 `pickPair(coupang, hanjin)`(저장 전이므로 `pair_select` 없음), 쿠팡 주문(`orderFile('TC101',10)`) 올리기. 기대 글자는 `selectedLabel(market_select)` · `selectedLabel(courier_select)` 로 읽은 option 글자로 만든다(`${m} → ${c} 견본 매핑 받기(준비 중)`). `expectVisible(PANEL)`, `preset_offer`(필터 없이) 전체 수 1. (나) 5: `seedV2Store(context, v2Store([SMARTSTORE_CJ_TO_COURIER_SEED]))`, `/` 열고 동의 수락, `selectByLabel(pair_select, SMARTSTORE_CJ)`(`mapping-fixtures.ts:11`), 주문 올리기, `expectVisible(keyI2('01','saved_notice'))`, `expectNotVisible(PANEL)`. 6: `pickPair(..., { newPair: true })`, 주문 올리기, `expectNotVisible(PANEL)`, `expectNoNewEvent((나) recorder, 'preset_offer')`.

**TC-002 (`i4-preset.test.ts`, B4)** — 새 문맥. 동의 수락, 스마트스토어·CJ, 주문 엑셀만 올림. `page.evaluate(() => { (window as unknown as Record<string, number>).__tc002 = 1 })`, 눌러 전 `selectedLabel(market_select)`·`selectedLabel(courier_select)` 를 기록하고 `expectPageText(page, order.name)`. `openPresetForm`. 단언: `currentLocation(page).path === '/'`, `OFFER_BUTTON` 안 보임, 같은 `PANEL` 안에 `PANEL ${keyI4('01','preset_note')}` 가 `I4_TEXT.noteReady`, `labelsOf(email_input)` 에 「이메일」, `email_submit` 글자 「알림 받기」, `focusedKey(email_input)` 참. `expectEvent('preset_request', {market:smartstore, courier:cj})` 1건. 누른 뒤 선택값 둘과 주문 이름 표시가 같고 `__tc002 === 1`. 이어 `finishWithTemplate(page, courierTemplateFile(), ORDER_MAPPING)`, `expectDownloads(downloads, 1)`, `readDownload` 첫 행이 `COURIER_TEMPLATE_HEADERS`, 데이터 20행, `expectEvent('convert_complete', {'ep.direction':'to_courier','ep.market':'smartstore','ep.courier':'cj','epn.row_count':'20','ep.mapping_source':'new'})`, `preset_request` 시험 전체 1건.

**TC-009 (`i4-offer.test.ts`, B5)** — 문맥 (가)(나). (가) `context.clock.install` 2026-12-01 09:00 KST. 1: 동의 수락, 스마트스토어·CJ, `orderFile('TC009',20)` 올림, `expectEvent('preset_offer', {}, 1)`, `waitUntil(offerDay)` 뒤 `'2026-12-01'`. `finishWithTemplate` 로 변환·`expectDownloads`. `convert_complete`(`ep.mapping_source=new`) 1건과 `offer_convert`(`ep.direction=to_courier`·`ep.market=smartstore`·`ep.courier=cj`·`epn.row_count=20`) 1건을 `expectEvent` 로 보고 `expectRecordedBefore(complete, offerConvert)`. 2: `setSystemTime` 10:00, 같은 페이지 `convertOrderSaved(page, order, SMARTSTORE_CJ)`, `saved_notice` 보임·`PANEL` 안 보임, `convert_complete`(`ep.mapping_source=saved`), `expectNoNewEvent('offer_convert', {}, 1)`. (나) `clock.install` 2026-12-01 23:50. 3: `/` 에서 스마트스토어·CJ 주문만 올림, `preset_offer` 1건, `offerDay` `2026-12-01`. `setSystemTime` 2026-12-02 00:10, `clickKey(nav_reverse)`, `convertReplyNew(page, { reply, template, mapping, market:'스마트스토어', courier:'CJ대한통운', newPair: await hasPairSelect(page,'02') })`(`replyInputs` 세 값), `convert_complete`(`ep.direction=to_market`, `ep.mapping_source=new`), `expectNoNewEvent('offer_convert')`. 4: `gotoPath('/')`, `pickPair(coupang, hanjin, { newPair: await hasPairSelect(page,'01') })`, 주문 올림, `PANEL` 보임, `waitUntil(offerDay)` 가 `2026-12-02`. `finishWithTemplate(…, ORDER_MAPPING)` 뒤 `convert_complete`(`ep.mapping_source=new`, `ep.market=coupang`) → `offer_convert`(`ep.direction=to_courier`, `ep.market=coupang`, `ep.courier=hanjin`) 1건이고 `eventsNamed(recorder,'offer_convert')` 전체가 1건.

**TC-010 (`i4-offer.test.ts`, B5)** — `seedV2Store(context, v2Store([SMARTSTORE_CJ_TO_MARKET_ONLY_SEED]))`. 1: `/reverse` 동의 수락, `selectByLabel(keyI2('02','pair_select'), NEW_PAIR)`, 쿠팡·롯데, `replyInputs` 두 파일 올림. `page.locator(PANEL).count() === 0`, `expectNoNewEvent('preset_offer')`. 2: `/` 에서 새 짝(`pair_select` 가 있으면), 스마트스토어·CJ, 주문 올림, `PANEL` 보임, `OFFER_BUTTON` 글자 「스마트스토어 → CJ대한통운 견본 매핑 받기(준비 중)」, `preset_offer`(`ep.market=smartstore`, `ep.courier=cj`) 1건. 3: `selectByValue(market_select,'other')`·`selectByValue(courier_select,'other')`, 주문 다시 올림, 글자 「기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)」, `preset_offer` 여전히 1건.

**TC-003 (`i4-preregister.test.ts`, B6)** — `ISOLATED_PROJECT = 'demo-oecc-i4-tc003'`, `beforeEach(clearEmulator(ISOLATED_PROJECT))`. 문맥마다 `isolateEmulatorProject`(`emulator.ts:38`), 동의 수락, 스마트스토어·CJ 주문만 올림, `openPresetForm`. 저장소 읽기 `listDocuments('preregistrations', ISOLATED_PROJECT)`. commit 수는 `recorder.requests` 중 URL 이 `/documents:commit` 이고 `method === 'POST'` 인 것의 수. (가) 이메일 `tc003-ok@example.com`, `holdCommits(page, 2_000)` 설치 뒤 `clickKey(email_submit)`. 붙잡힌 동안 `email_submit` 글자 「보내는 중」, `disabled` 또는 `aria-disabled="true"`, 한 번 더 눌러도 commit 수 1. 놓아 준 뒤 `preset_done`·`preset_done_detail` 문구, `email_input` 안 보임, 문서 한 건(`email`, `feature=preset_mapping`). 기록 순서 `preregister_submit` → `preset_preregister`(둘 다 `ep.feature=preset_mapping`, 각 1건), `multi_market_preregister` 0건. (나) `tc003-bad@example` 입력·제출 → `email_error` 문구, `aria-describedby` 가 그 요소 `id` 를 포함, 입력값 유지, `focusedKey(email_input)`, commit POST 0, 그 이메일 문서 0, `preregister_submit` 0건. (다) `context.setOffline(true)`, 이메일 `tc003-retry@example.com` 제출 → 10초 안에 `send_error`·`retry_button`(「다시 보내기」)·입력값 유지·문서 0건. `setOffline(false)` 뒤 `retry_button` → `preset_done`, 그 이메일 문서 정확히 1건. 끝에 저장소 전체 두 건(가·다).

**TC-004 (`i4-privacy.test.ts`, B7)** — `ISOLATED_PROJECT = 'demo-oecc-i4-tc004'`(TC-003 과 파일이 병렬로 돈다), 새 문맥. 주문 엑셀 `sheetFile('주문-TC004표지.xlsx', [표지 머리글 다섯], 10행)`(머리글 `주문번호TC004·수취인명TC004·수취인연락처TC004·배송지주소TC004·상품명TC004`, 값 `ORD-TC004-0001`·`수취인TC004가`·`010-4004-0001`·`TC004로 1길`·`상품TC004-0001` 꼴), 견본 `makeXlsx('견본-TC004표지.xlsx', [COURIER_TEMPLATE_HEADERS])`. 열 맞추기 원본 선택지가 표지 머리글이라 `chooseMapping` 의 source 도 표지 머리글로 준다(`ORDER_MAPPING` 을 그대로 쓰지 않는다). 흐름: 동의 수락 → 스마트스토어·CJ 주문 올림 → `openPresetForm` → 이메일 `tc004-mail@example.com` 제출(붙잡기 없음) → `preset_done` → `finishWithTemplate` → `expectDownloads`. 단언: (1) `preset_offer`·`preset_request` 각 1건이고 `ep.`/`epn.` 접두를 뗀 매개변수 키가 `['courier','market']`. (2) `eventParamKeys(recorder)`(`browser.ts:97`)가 아홉 목록의 부분집합. (3) 표지 셀 값 전부·`TC004`·두 파일 이름이 URL·디코딩 URL·헤더·본문에 든 요청 0건(디코딩 함수는 `privacy.test.ts:13-19` 꼴을 이 파일에 둔다). (4) 이메일(원문·`encodeURIComponent` 꼴)이 든 요청이 정확히 하나이고 `method === 'POST'`, URL 이 `/documents:commit` 으로 끝난다(`length` 먼저 `expect`).

**TC-005 (`i4-release.test.ts`, B8)** — 첫 줄 `expect(existsSync(OUT_RELEASE_DIR)).toBe(true)`. `runReleaseCheck(dir, env)` 는 `spawnSync(process.execPath, ['scripts/release-check.mjs', dir], { cwd: apps/web, env, encoding: 'utf8', timeout: 60_000 })` 의 `{ status, stdout, stderr }` 를 돌려준다. 환경은 `{ ...process.env }` 에서 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 `delete` 한 뒤 필요하면 하나 넣는다. 1: 둘 다 지운 채 `out` → `status 1`, `stderr` 에 「운영 주소가 비었습니다」. 2: `SDLC_SITE_URL=https://songjang-excel.web.app`, `out` → `status 1`, `stderr` 에 「운영 주소 없이 만든 빌드입니다」. 3: 같은 환경값, `.ultra/out-release` → `status 0`, `stdout` 에 「운영 주소 https://songjang-excel.web.app 확인」. 4: `sitemap.xml` 의 `<loc>`(하나 이상인지 먼저 단언)과 `robots.txt` 의 `Sitemap:` 줄이 `https://songjang-excel.web.app/` 로 시작, `index.html`·`reverse/index.html`·`pricing/index.html` 마다 `og:image` 메타가 정확히 하나이고 같은 접두. `listReleaseTextFiles()`(`.html .xml .txt .json .js .css .webmanifest` 재귀)에서 `/(?:https?:)?\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?![\w.-])/i` 에 걸린 파일 목록이 빈 배열(낱말만 있는 `polyfills-*.js` 는 `//` 가 앞에 없어 안 걸린다). 5: `index.html` 에 「송장 엑셀 변환기」, `reverse/index.html` 에 「송장을 마켓 양식으로」. 스텁은 종료 0 이라 1단계 `status` 단언에서 red 다.

**TC-008 (`i4-release.test.ts`, B8)** — `readReleaseFile('index.html')` 의 `og:image` 를 `new URL` 로 풀어 `pathname === '/og-image.png'`, `join(OUT_RELEASE_DIR, pathname)` 파일이 `pngSize` 로 `{1200, 630}` 이고 `Buffer.equals(readFileSync(OG_PNG_PATH))`. `og:image:width`·`height` 가 `['1200']`·`['630']`. `env.harness({ viewport: { width: 1200, height: 630 } })` 로 `pathToFileURL(OG_SOURCE_HTML)` 을 열고 `document.fonts.ready` 뒤 `findTitleBoxes(page, '송장 엑셀 변환기')` 가 0×0 아니고 창 안에 들고 `shown` 인 상자를 하나 이상 낸다(화소 대조는 i3-009 몫이라 하지 않는다).

## 5. 리스크·트레이드오프

- 리스크: 앱에 패널이 없는 동안은 녹색 쪽 단언(포커스·`aria-describedby`·`disabled`·commit 수·문구)을 밟아 볼 수 없어, 시험 코드 오탈자가 「앱이 없어서 red」 로 숨는다. TC-009 4단계(저장본 `pair_select` 유무)와 TC-003 붙잡기는 구현 PR 에서야 처음 돈다.
  - 대응: (1) batch 마다 리포트 `failureMessages` 로 첫 실패 단언이 앱 미구현 지점(패널·버튼 보임)인지 확인하고 6절 `테스트` 칸에 단언 메시지를 적는다. (2) 도우미는 이미 도는 함수(`expectVisible`·`clickKey`·`selectByLabel`)를 거치고, 새 로직(`holdCommits`·`readStoreV2`·`runReleaseCheck`)은 B1 에서 `tsc`·`eslint` 로 타입을 확인한다. (3) TASK-1·2 PR 에서 green 이 안 되면 시험 오류인지 구현 결함인지 가르고 시험 오류면 QA task 로 되돌린다.
- 리스크: TC-003 `holdCommits` 핸들러가 `route.continue()` 를 쓰면 문맥의 격리 경로(`isolateEmulatorProject`)를 건너뛰어 기본 프로젝트에 쓰고 `pricing.test.ts` 와 충돌한다. 붙잡는 시간이 앱 commit 제한 10초보다 길어도 안 된다.
  - 대응: 핸들러는 2초 뒤 `route.fallback()` 을 부른다(페이지 경로에서 문맥 경로로 이어진다). 요청 수는 `recorder.requests` 의 POST 수로 센다(`browser.ts` 의 `method`). 「한 번 더 누르기」 는 `disabled` 라 클릭이 던질 수 있어 try 로 감싸 값으로 받고 단언(`commit 수 1`)이 이어지게 한다.
- 리스크: TC-005 4단계 글자 파일 훑기가 `.ultra/out-release/_next/static/chunks/polyfills-42372ed130431b0a.js` 의 낱말 `localhost`(`"localhost"===s.host`)에 오탐한다.
  - 대응: 호스트로 쓰인 주소 꼴(`//localhost` 등, 뒤에 호스트 글자가 이어지지 않음)만 센다. `release-check.mjs` 가 같은 규칙을 쓰면 맞는다. 안 맞으면 TASK-2 PR 에서 한쪽을 고친다.
- 리스크: 파일 병렬 실행에서 `pricing.test.ts` 가 기본 에뮬레이터 프로젝트를 매 시험 뒤 비운다. TC-003·004 가 같은 격리 프로젝트를 나눠 쓰면 서로 충돌한다.
  - 대응: 프로젝트 이름을 파일마다 다르게 둔다. 같은 방식을 `i2-preregister`(`demo-oecc-i2-tc011`)·`i3-privacy`(`demo-oecc-i3-tc013`)가 쓰고 기준 실행에서 passed 였다(메인 확인: 13파일 32시험).
- 리스크: 공용 심볼 fan-in. 수정하는 공용 도우미는 `ui.ts`(`keyI4` 추가)·`browser.ts`(`RecordedRequest.method` 추가)·`emulator.ts`(`listDocuments` 인자 추가)·`storage.ts`(함수 추가)·`html.ts`(`expectedSiteOrigin` 삭제)다. graphify 는 연결 실패(CONNECTION_CLOSED)로 호출하지 못했다(skip 사유). Grep 으로 직접 센 값: `expectedSiteOrigin` 사용처는 `i3-og.test.ts` 한 곳(10·99행)뿐이라 삭제가 안전하다. `RecordedRequest` 는 `request.url/headers/body` 접근뿐이라 필드 추가가 타입 호환이다. `listDocuments` 는 `pricing.test.ts:98,108` 이 인자 하나로 부르므로 기본값 인자로 호환한다.
  - 대응: 기존 함수는 기본값 있는 인자 추가와 필드 추가만 한다. 이전 시험 13파일이 그대로 돈다(B2·B8 에서 확인).
- 트레이드오프: 시험 파일마다 batch 를 두어 커밋이 8개다. 묶으면 TASK-1·2 몫이 섞이거나 200줄을 넘는다. 단독 실행으로 batch 마다 red/green 을 확인하는 쪽을 택했다. 도우미(`finishWithTemplate` 등)는 흐름만 줄이고 관측 단언은 시험 본문에 둔다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4` (tsc·eslint·단위 vitest·build 5개 gate ok) → `GATE_VERIFY_RESULT=green checks=5 sha=4adfa5c tree=19d170ccca8de46fc50f9f869e4d1a730bde78c0 tests=unset`. V1·V2·V4~V6 은 이 batch 매핑 밖(3·8번 batch 이후) | skip: graphify 연결 실패(CONNECTION_CLOSED). Grep 직접 집계: 공용 시그니처 변경은 기본값 있는 인자(`listDocuments` 의 `projectId`)와 필드(`RecordedRequest.method`)·함수(`keyI4`·`holdCommits`·`readStoreV2`·`offerDay`) 추가뿐이라 호환 | 미실행 — 시험 코드를 새로 쓴 batch 가 아니라 도우미만 더한다(판정 로직 없음). 도우미가 시험에서 처음 쓰이는 batch 3 이후에 돈다 | 테스트: 미작성 — 이 batch 는 `support/` 도우미 함수·필드 추가뿐이고 결함 종류 다섯을 새로 쓰거나 고치지 않는다. 도우미를 부르는 시험은 batch 3~8 몫이다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음(추가한 시험 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · static 위와 같은 래퍼 `GATE_VERIFY_RESULT=green`(batch 1·2 변경을 함께 담은 한 회). V4 충족 · integration `i3-og.test.ts` 단독 실행 2 passed(`TC-…-i3-008`·`i3-009`), `i3-export.test.ts` 단독 실행 `TC-…-i3-001`·`010`·`002` passed(모두 `npm run build:acceptance` 로 시험 빌드를 되살린 뒤). 이전 시험 이름·TC-ID 는 바꾸지 않았다. V5 충족 · static Grep `localhost:3000` 이 `apps/web/test/acceptance` 전체에서 0건(`i3-og.test.ts`·`support/html.ts` 포함). `privacy.test.ts:10` 허용 키 목록 줄은 건드리지 않았다. 전체 41시험 도는지 확인은 batch 8 몫 | skip: graphify 연결 실패(CONNECTION_CLOSED). Grep 직접 집계: `expectedSiteOrigin` 삭제 전 사용처는 `i3-og.test.ts` 한 곳, `findTitleBoxes` 이동 뒤 사용처는 `i3-og.test.ts`(i3-009) 한 곳 | 미실행 — 기대 출처를 `https://songjang-excel.web.app` 으로 고정하고 읽는 곳을 시험 서버에서 배포용 사본(`.ultra/out-release`) 메타로 옮긴 것이라 판별자(옛 기대 `localhost:3000` 로 되돌리면 사본 메타와 어긋나 red)는 도구 제약상 되돌려 보지 않았다 | 테스트: `i3-og.test.ts` ← V4 — 케이스 1개(옮긴 i3-008) / 화면 동작 0·판정 순서 0·경계값 0·단위 변환 0·null 빈값 0(기대 출처 상수와 읽는 파일만 바꾼 기존 시험이라 새 케이스 없음)<br>테스트 이름: 제목 2개 대조(i3-008·i3-009), 걸린 것 없음(제목은 그대로 둠)<br>케이스 판단: 시나리오 1개 = 케이스 1개, 새 케이스·삭제 없음<br>주석 문체: 직역·의인화·자리 0건(추가한 주석: `i3-og.test.ts` 운영 주소 상수와 배포용 사본 메타를 읽는 이유, `i3-export.test.ts:94` 「비워 두기」)<br>메모: 게이트 래퍼의 `npm run build` 가 `apps/web/out` 을 GA·에뮬레이터 키 없는 일반 빌드로 덮어써 i3-export 단독 실행이 `convert_complete` 0건으로 떨어졌다(i3-001·010·002 모두). 코드 문제가 아니라 시험 빌드가 사라진 것이며 `npm run build:acceptance` 로 되살린 뒤 모두 passed. 래퍼를 돌린 뒤 인수 시험을 돌리려면 빌드를 다시 해야 한다 |
| 3 | V1 부분 충족 · integration `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance/i4-items.test.ts"`(`npm run build:acceptance` 뒤): `TC-…-i4-007` 하나 failed, `AssertionError: select[aria-label="품목명에 넣을 열"] 선택 상자의 선택지 수: expected 0 to be greater than 0`(1단계, `i4-items.test.ts:59`). 시간 초과·import 오류·ENOENT 아님. 아홉 TC 전체 리포트 확인은 batch 8 몫. V3 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4` → `GATE_VERIFY_RESULT=green checks=5 sha=29a0d8b tree=bde5d9b94d28b50692d0683c59b39d6c3bc4c70c tests=unset`(batch 3·4·5 변경을 함께 담은 회차) | skip: 새 파일(`support/i4.ts`)에 export 를 더했을 뿐 기존 공용 심볼 시그니처·이름은 바꾸지 않았다. graphify MCP 도 연결 실패(CONNECTION_CLOSED) | 탐침 두 번(되돌림 확인): (1) `ITEM_SELECT` 를 임시로 `mapping_panel` 안 다섯째 select 로 바꿔 돌리자 `selectedLabel` 의 「상품명」 단언은 통과하고 `품목명 선택지의 마지막 글자. 전체: ["비워 두기","A 주문번호",…,"E 상품명"]: expected 'E 상품명' to be '비워 두기'`(1단계 마지막 option)에서 red. (2) 같은 선택자에 마지막 대신 첫 선택지를 보게 임시로 바꾸자 2·3단계(품목명 열 = 상품명, 비우면 빈 열, 저장본 품목명 `source` null)까지 passed. 두 임시 변경은 모두 원래대로 되돌렸다 | 테스트: `i4-items.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(「비워 두기」 → 빈 열·`source` null)·화면 동작 0<br>테스트 이름: 제목 1개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, TC 하나에 시험 하나(task 2절 작성 규칙)<br>주석 문체: 직역·의인화·자리 0건<br>메모: 지금 앱의 원본 열 선택 상자에 `aria-label` 「품목명에 넣을 열」 이 없어(빌드 산출물 `out/_next/static/chunks` 에 「넣을 열」 글자 0건) 첫 실패가 task N절이 예상한 「마지막 option」 이 아니라 선택 상자 찾기다. 선택 상자를 aria-label 로 찾는 것은 test-plan 1절 원문이라 시험을 바꾸지 않았다. 구현 task 가 aria-label 을 더해야 green 이 된다 |
| 4 | V1 부분 충족 · integration 같은 꼴 명령으로 `i4-preset.test.ts` 단독(그 뒤 세 파일 함께 한 번 더): `TC-…-i4-001` failed `AssertionError: [data-ux-key="ux.order_excel_courier_converter_i4.01.preset_panel"] 가 화면에 보여야 한다: expected false to be true`(2단계, `i4-preset.test.ts:83`. 1단계 패널 없음·`preset_offer` 15초 0건은 통과). `TC-…-i4-002` failed `AssertionError: […i4.01.preset_offer_button"] 가 화면에 보여야 한다`(`openPresetForm` → `clickKey`, `i4-preset.test.ts:144`. 앞의 짝 고르기·주문 올리기·파일 이름 표시는 통과). V3 충족 · static 위 래퍼 같은 회차 `GATE_VERIFY_RESULT=green` | skip: 위와 같다 | 미실행 — 패널·버튼이 앱에 아직 없어(TASK-1 몫) 녹색 쪽 단언을 밟을 판별자가 없다. 첫 실패 위치가 앱 미구현 지점인 것만 확인했다 | 테스트: `i4-preset.test.ts` ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2(패널 보이기 조건, 버튼을 누른 뒤 같은 화면 유지)<br>테스트 이름: 제목 2개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 하나에 시험 하나<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V1 부분 충족 · integration 같은 꼴 명령으로 `i4-offer.test.ts`: `TC-…-i4-009` failed `AssertionError: preset_offer {} 수집 기록 수. 같은 이름 기록: []: expected +0 to be 1`(1단계, `i4-offer.test.ts:65`). `TC-…-i4-010` failed `AssertionError: […i4.01.preset_panel"] 가 화면에 보여야 한다`(2단계, `i4-offer.test.ts:162`. 1단계 /reverse 새 짝 고르기·두 파일 올리기·`02.mapping_panel` 보임·`preset_offer` 0건·패널 DOM 0개와 2단계 `hasPairSelect('01')`·짝 고르기·주문 올리기는 통과). V3 충족 · static 위 래퍼 같은 회차 `GATE_VERIFY_RESULT=green` | skip: 위와 같다 | 미실행 — batch 4 와 같은 사유(파생 이벤트·안내 본 날 저장이 TASK-1 몫) | 테스트: `i4-offer.test.ts` ← V1 — 케이스 2개 / 경계값 1(Asia/Seoul 날짜가 바뀐 00:10)·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(to_market 만 저장된 짝·기타 짝의 패널 보이기)<br>테스트 이름: 제목 2개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 하나에 시험 하나<br>주석 문체: 직역·의인화·자리 0건(`i4-offer.test.ts:45` 「안내 본 날이 기다린 뒤 day 다」 를 「day 가 되기를 기다린 뒤 그 값을 단언한다」 로, `support/i4.ts:3` 연결어미 뒤 쉼표를 두 문장으로 고침)<br>메모: TC-009 4단계와 TC-010 2단계의 「새 짝 만들기」 는 `hasPairSelect` 로 짝 선택 상자가 보일 때만 고른다(4절 설계 그대로). TC-009 3단계 이후는 지금 앱으로 밟지 못해 구현 PR 에서 처음 돈다 |
| 6 | V1 부분 충족 · integration `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance/i4-preregister.test.ts"`(`npm run build:acceptance` 뒤): `TC-…-i4-003` 하나 failed, `AssertionError: [data-ux-key="ux.order_excel_courier_converter_i4.01.preset_offer_button"] 가 화면에 보여야 한다: expected false to be true`(전제 단계 `openForm` → `openPresetForm` → `clickKey`, `i4-preregister.test.ts:52`). 앞의 동의 수락·짝 고르기·주문 엑셀 올리기는 통과. 시간 초과·import 오류·ENOENT 아님. V3 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4` → `GATE_VERIFY_RESULT=green checks=5 sha=6b147d8 tree=f12f71edb12135e8806ce29465adb8e074022d05 tests=unset`(batch 6·7·8 변경을 함께 담은 회차) | skip: `support/` 를 고치지 않았다. 새 시험 파일은 export 가 없다. graphify MCP 도 연결 실패(CONNECTION_CLOSED) | 미실행 — (가)(나)(다) 셋 모두 견본 매핑 버튼을 누른 상태에서 시작해 지금 앱으로는 녹색 쪽 단언(보내는 중·`disabled`·commit POST 수·`aria-describedby`·오프라인 재시도·문서 수)을 밟을 수 없다. 첫 실패 위치가 앱 미구현 지점인 것만 확인했다 | 테스트: `i4-preregister.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(보내는 동안 버튼 막기, 형식 오류·연결 끊김을 같은 패널에서 처리)<br>테스트 이름: 제목 1개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 3개((가) 저장·(나) 형식 오류·(다) 재시도) = 케이스 1개, task 2절 「TC 하나에 시험 하나」 규칙으로 한 시험에 차례로 둠<br>주석 문체: `i4-preregister.test.ts` 1단계 주석 「2초 붙잡은 동안」 「놓아 주면」 → 「2초 늦추는 동안」 「요청이 나가면」, 3단계 주석 연결어미 뒤 쉼표를 두 문장으로 고침. 그 밖 직역·의인화·자리 0건<br>메모: commit 늦추기는 `holdCommits(page, 2_000)`(앱 제한 10초보다 짧음). 「한 번 더 누르기」 는 `click({ timeout: 500 })` 의 예외를 삼켜 다음 단언(commit POST 1)이 이어지게 했다 |
| 7 | V1 부분 충족 · integration 같은 꼴 명령으로 `i4-privacy.test.ts`: `TC-…-i4-004` 하나 failed, `AssertionError: […i4.01.preset_offer_button"] 가 화면에 보여야 한다: expected false to be true`(`openPresetForm` → `clickKey`, `i4-privacy.test.ts:75`). 앞의 짝 고르기와 표지 주문 엑셀(`주문-TC004표지.xlsx`) 올리기는 통과. V3 충족 · static 위 래퍼 같은 회차 `GATE_VERIFY_RESULT=green` | skip: batch 6 과 같다 | 탐침 한 번(되돌림 확인): 사전 등록 네 줄과 `preset_offer`·`preset_request` 키 단언을 임시로 건너뛰자 표지 머리글 열 맞춤·변환·내려받기·`convert_complete`·허용 키 아홉·표지 유출 0건 단언이 모두 통과하고 `이메일을 담은 요청: expected [] to have a length of 1 but got +0` 에서 멈췄다. 표지 단언이 지금 앱에서 헛 red 를 내지 않는다. 임시 변경은 되돌렸다(`Date.now()` 0건 grep) | 테스트: `i4-privacy.test.ts` ← V1 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(개인정보 유출 관측. 결함 종류 다섯 밖이지만 TC 원문이 정한 인수 시험이라 씀)<br>테스트 이름: 제목 1개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, TC 하나에 시험 하나<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V1 부분 충족 · integration 같은 꼴 명령으로 `i4-release.test.ts`: `TC-…-i4-005` failed `AssertionError: 운영 주소 없이 out 을 검사한 종료 코드. stderr: : expected +0 to be 1`(1단계, `i4-release.test.ts:56`. 첫 줄 `.ultra/out-release` 존재 단언은 통과. 스텁이 종료 0). `TC-…-i4-008` passed. V2 충족(단독 실행 기준) · integration 같은 실행에서 `TC-…-i4-008` passed. 아홉 TC 리포트 전체 확인(V1·V2·V4)과 V6 diff 확인은 메인 몫으로 넘겼다. V3 충족 · static 위 래퍼 같은 회차 `GATE_VERIFY_RESULT=green`. 래퍼 뒤 `npm run build:acceptance` 로 `out` 을 시험 빌드로 되돌렸다 | skip: batch 6 과 같다 | 탐침 한 번(되돌림 확인): TC-005 1~3단계를 임시로 건너뛰자 4·5단계(sitemap `<loc>`·robots `Sitemap:`·세 HTML `og:image` 접두, 글자 파일 로컬 호스트 주소 0건, 스모크 문구)가 지금 사본에서 passed. 로컬 호스트 정규식이 `polyfills-*.js` 의 낱말에 오탐하지 않는다. 사본 전체를 `//(localhost\|127.0.0.1\|0.0.0.0)` 로 Grep 해 0건도 확인. 임시 변경은 되돌렸다 | 테스트: `i4-release.test.ts` ← V1·V2 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(운영 주소 비었음 → 운영 주소 없이 만든 빌드 → 통과 순서로 검사 결과가 갈림)·null 빈값 0·화면 동작 0(TC-008 은 baseline green 회귀 관측이라 종류 없음)<br>테스트 이름: 제목 2개 대조(TC 원문 제목 그대로), 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개, TC 하나에 시험 하나<br>주석 문체: `checkEnv` 주석 연결어미 뒤 쉼표를 두 문장으로 고침. 그 밖 직역·의인화·자리 0건<br>메모: 자식 프로세스 환경은 `{ ...process.env }` 를 복사해 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 지운 뒤 2·3단계만 `SDLC_SITE_URL` 을 넣는다. 사본 파일 읽기는 `existsSync` 단언을 먼저 둬 ENOENT 예외가 첫 실패가 되지 않게 했다 |

## N. Notes

- 입력 사본: TC 원문(001~005·007~010), test-plan 1·4·5절, ADR-0004 2절·7절, analytics-spec 매개변수 표는 `.planning/epics/order-excel-courier-converter-i4/context/TASK-0d.md`, Key·보이는 문구는 `brief.md` 4.1 이다.
- TC-007 red 근거(task N절 그대로): 지금 「비워 두기」 선택지가 원본 열 선택 상자 맨 앞에 있어 1단계 「마지막 option」 에서 red 다. 작성 뒤 B3 단독 실행이 green 이면 PR 본문에 발견으로 적는다.
- TC-005 red 근거: `release-check.mjs` 스텁은 아무것도 쓰지 않고 종료 0 이라 1단계(종료 1)에서 red 다.
- 조사 방법: 시험 13파일과 `support/` 아홉 파일을 `Grep` 으로 `localhost`·`expectedSiteOrigin`·`SITE_URL`·`ALLOWED`·`'mapping_source'`·`품목명`·`비워`·`source.*null`·`.events`·`rawCollects`·`compareDocumentPosition`·`convert_button` 에 대해 찾고 걸린 곳을 직접 읽었다. 앱 구현 코드는 읽지 않았고, `.ultra/out-release`(빌드 산출물)에서만 `localhost` 낱말을 검색했다.
- 환경 제약: 이 세션은 Bash 가 grep·wc 등 단일 읽기 명령에만 허용돼 `verify_gate_mapping.py` 를 돌리지 못했다. 스크립트 소스를 읽고 4절 표(헤더 `Task 검증 (Vn)`·`게이트`·`시나리오`, V1~V6 전부 배정, 게이트 값 integration·static, 셀 안 `|` 없음)를 손으로 대조했다. 메인이 `GATE_MAPPING=green` 을 한 번 더 확인해 달라.
