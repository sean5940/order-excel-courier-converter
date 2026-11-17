<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: order-excel-courier-converter-i4
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-order-excel-courier-converter-i4-001, TC-order-excel-courier-converter-i4-002, TC-order-excel-courier-converter-i4-003, TC-order-excel-courier-converter-i4-004, TC-order-excel-courier-converter-i4-005, TC-order-excel-courier-converter-i4-007, TC-order-excel-courier-converter-i4-008, TC-order-excel-courier-converter-i4-009, TC-order-excel-courier-converter-i4-010]
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 네 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 품목명·기대 출처·허용 키·이벤트 순서 옮기기

## 1. 목적

테스트 계획이 자동 TC 아홉(TC-001·002·003·004·005·007·008·009·010, 모두 integration)을 두었다. 그 인수 시험과 시험 도우미(v2 저장본 심기·Firestore 에뮬레이터 비우기와 읽기·요청 붙잡기·자식 프로세스로 배포 전 검사 부르기·`.ultra/out-release` 파일 읽기)를 쓴다. 이번 증분이 품목명 비우기 선택지·운영 주소 규칙·견본 매핑 패널을 더하므로 이전 증분 인수 시험을 옮긴다(test-plan 5절). 새 시험은 TASK-0a 스텁 대상으로 컴파일되고 단언으로 실패한다(red-first). TC-008 만 `baseline: green` 이다.

- 연결되는 brief 능력 (Capability): test-plan 1·2·4·5절, ADR-0004 7절 CIC-0020 「환경」, 6절 머리말(이전 시험 옮기기)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 새 인수 시험 아홉이 TC 마다 하나씩 있고 TC-008 을 뺀 여덟이 화면·이벤트·저장소·배포 전 검사 단언에서 실패한다. TASK-1·TASK-2 가 이 시험을 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험: `apps/web/test/acceptance/i4-*.test.ts`. 구현 task 단위로 파일을 나눈다. 예: `i4-preset.test.ts`(001·002·009·010), `i4-preregister.test.ts`(003), `i4-privacy.test.ts`(004), `i4-items.test.ts`(007) 는 TASK-1 몫, `i4-release.test.ts`(005·008)는 TASK-2 몫이다. 두 몫을 한 파일에 섞지 않는다.
  - 공용 도우미: `apps/web/test/acceptance/support/**`. 더할 것: 이번 증분 Key 접두 `ux.order_excel_courier_converter_i4` 와 `keyI4`, `.ultra/out-release` 경로와 그 아래 파일 읽기, `node scripts/release-check.mjs <dir>` 를 환경값을 골라 자식 프로세스로 부르고 종료 코드·표준 출력·표준 오류를 돌려주는 함수, 에뮬레이터 `preregistrations` 를 `Authorization: Bearer owner` 로 비우고 읽는 함수(이미 있으면 다시 쓴다), commit 요청을 `page.route` 로 붙잡았다 놓아 주는 함수, `oecc.offer_day.v1` 읽기
  - 이전 증분 시험 옮기기: `apps/web/test/acceptance/i3-export.test.ts`(TC-…-i3-001 품목명 단계), `i3-og.test.ts`(TC-…-i3-008 기대 출처), `privacy.test.ts`(허용 키 여섯 → 아홉), 그 밖에 품목명 `source: null`·빈 품목명 열을 기대하거나 「마지막 이벤트」·「이벤트 수 전체」·「열 맞추기 패널 다음이 변환 버튼」 을 단언하는 이전 시험과 `support/**`
- 인수 시험 작성 규칙:
  - context/TASK-0d.md 의 TC 문장을 그대로 옮긴다. 시험 이름은 TC-ID 로 시작한다(예: `test('TC-order-excel-courier-converter-i4-001 저장한 매핑이 없는 짝에서만 견본 매핑 버튼이 보인다', …)`). TC 하나에 시험 하나다.
  - 요소는 `[data-ux-key="…"]` 로만 찾는다. 이번 레지스트리 요소는 `ux.order_excel_courier_converter_i4.*`, 이전 요소는 test-plan 1절 목록대로 `i2`·`i3` 값이다. 열 맞추기 원본 열 선택 상자는 `aria-label` 「<대상 열 이름>에 넣을 열」 로 찾는다. Key 와 보이는 문구의 정본은 brief.md 4.1 이다.
  - 첫 실패가 vitest `expect` 단언이 되게 쓴다. 요소를 기다릴 때 `locator.waitFor` 예외 대신 `await expect.poll(() => locator.count(), { timeout }).toBeGreaterThan(0)` 꼴을 쓴다. 시험마다 시간 제한을 `test(…, fn, 180_000)` 로 준다.
  - TC-005 는 `.ultra/out-release` 가 있는지를 먼저 `expect(existsSync(…)).toBe(true)` 로 단언한다(ENOENT 예외가 아니라 단언으로 실패해야 한다). 자식 프로세스 환경은 `process.env` 를 복사해 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 지우거나 넣는다.
  - 각 TC 는 자기 화면과 자기 AC(과 observes 로 이은 EVT)의 관측값만 본다. 공통 머리(`beforeAll`·`afterEach`)에는 정적 서버 띄우기·에뮬레이터 비우기·브라우저 컨텍스트 만들기만 두고 화면 문구나 다른 task 몫 값을 견주지 않는다. 특히 `i4-release.test.ts`(TASK-2 몫)의 머리는 견본 매핑 패널을, 나머지 파일의 머리는 배포 전 검사를 견주지 않는다.
  - GA4 수집 기록은 test-plan 1절대로 가로채 204 로 답하고, 이벤트를 단언한 뒤에야 페이지를 옮기거나 문맥을 닫는다.
  - 셀 값은 시험마다 다른 표지 문자열이다(TC-004 는 `TC004` 표지). 엑셀은 모두 시험 안에서 만든다. 실제 주문 데이터와 실제 이메일을 저장소에 넣지 않는다.
- 이전 증분 시험 옮기기(test-plan 5절):
  - TC-order-excel-courier-converter-i3-001: 2단계에 「품목명에 넣을 열」 에서 「비워 두기」(`value` 빈 문자열)를 고르는 동작을 더해 5단계의 품목명 `source: null` 기대를 지킨다. 같은 꼴로 품목명 `source: null`·빈 품목명 열을 기대하는 이전 시험이 있으면 같은 동작을 더한다.
  - TC-order-excel-courier-converter-i3-008: `og:image` 출처를 `.ultra/out-release` 의 HTML 에서만 보고 기대 출처를 `https://songjang-excel.web.app` 으로 고정한다. `out/` 의 `localhost` 출처 기대와 `SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000` 규칙으로 기대 출처를 정하는 단언(`support/html.ts`)을 없앤다. `/mappings` noindex 단언은 그대로다.
  - `privacy.test.ts` 의 자체 허용 키 여섯 상수를 아홉 목록(`direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature`·`place`·`pair_count`·`result`)으로 바꾼다. 같은 꼴 단언이 다른 이전 시험에 있으면 함께 옮긴다.
  - 새 짝으로 주문 엑셀을 올리는 이전 시험이 「변환 뒤 수집 기록의 마지막 이벤트」·「이벤트 수 전체」 를 단언하면 이름으로 찾도록 바꾼다(`preset_offer`·`offer_convert` 가 끼어든다). 「열 맞추기 패널 다음이 변환 버튼」 같은 요소 순서 단언은 그 사이에 패널이 올 수 있게 바꾼다.
  - `pricing.test.ts`·TC-…-i3-013 의 `multi_market_preregister` 단언과 첫 증분 사전 등록 시험은 그대로 둔다.
  - 옮긴 이전 시험은 시험 이름·TC-ID·관측 내용을 바꾸지 않는다.
- 명시적 제외 (non-goals): 앱 코드·스텁·`package.json`(TASK-0a), CI workflow(TASK-0c, 인프라 소유), 단위 시험(구현 task 몫), `firestore.rules`, Product `pipeline.yaml`, TC-006·011(device_manual·`phase: post_deploy`, 사람 서명)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 필수 게이트(타입 검사·린트·단위 시험). 인수 시험 파일도 `tsc --noEmit`·`eslint .` 대상이다(`test/**` 는 네트워크 제한·`no-console` 예외). `fixtures/encrypted-smartstore.xlsx`·`make-encrypted.mjs`(지우지 않는다).

## 3. 의존성

- 선행 task: TASK-0a(`PreregisterFeature`·`OFFER_DAY_KEY`·`EMPTY_SOURCE_LABEL`·`PRESET_*_LABELS` 와 `MappingStoreV2` 타입, `scripts/release-check.mjs` 스텁, `.ultra/out-release` 를 만드는 `build:acceptance`)
- 외부 자원·결정: gtag.js 를 받는 인터넷, Java 21(`.tool-versions`), 비어 있는 포트 8080

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i4` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 를 돌린 리포트 `apps/web/.ultra/acceptance-report.json` 에 이름이 `TC-order-excel-courier-converter-i4-001`·`002`·`003`·`004`·`005`·`007`·`008`·`009`·`010` 으로 시작하는 시험이 TC 마다 정확히 하나씩 있다. 008 을 뺀 여덟은 실패이고 실패 사유가 모두 `expect` 단언 실패다(시간 초과·import 오류·ENOENT 아님). red-first 이고 예외는 승인된 test-plan 이 `baseline: green` 을 단 TC-008 하나다. 아홉 모두 integration 층이다.
- [ ] V2: V1 리포트에서 `TC-order-excel-courier-converter-i4-008` 로 시작하는 시험이 passed 다(baseline green).
- [ ] V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다.
- [ ] V4: V1 리포트에 `TC-order-excel-courier-converter-001`~`009` 가운데 이전에 있던 자동 시험과 `TC-order-excel-courier-converter-i2-001`~`011`, `TC-order-excel-courier-converter-i3-001`~`013` 으로 시작하는 시험이 각각 하나씩 있다(이전 시험을 지우거나 이름을 바꾸지 않았다). `TC-order-excel-courier-converter-i3-001`·`i3-008` 은 passed 다(i3-001 은 「비워 두기」 를 고르는 동작을 더했고 i3-008 은 배포용 빌드 사본을 본다). `pricing.test.ts` 의 시험은 passed 다.
- [ ] V5: `grep -rn "localhost:3000" apps/web/test/acceptance/i3-og.test.ts apps/web/test/acceptance/support/html.ts` 결과가 0줄이다. `grep -rn "'feature'" apps/web/test/acceptance/privacy.test.ts` 가 허용 키 목록 줄을 내고 그 줄에 `'place'`·`'pair_count'`·`'result'` 가 함께 있다.
- [ ] V6: `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 가 `apps/web/test/acceptance/` 아래 파일만 담는다.

## N. Notes

- TC 원문(001~005·007~010), test-plan 1·4·5절, ADR-0004 2절 해당 부분과 7절 CIC-0020 사본은 `context/TASK-0d.md` 에 있다. Key·문구는 brief.md 4.1 이다.
- lite 경로는 원래 TASK-0a(엔지니어)가 인수 시험을 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어 이 QA task 가 쓴다(이전 증분과 같다). test-plan 이 integration 층을 배정했으므로 TASK-0d 조건에도 든다. 자동 TC 가 아홉으로 스물 밑이라 TASK-0p 로 나누지 않았다.
- TC-007 의 red 근거: 지금 「비워 두기」 선택지는 원본 열 선택 상자의 맨 앞에 있다(`components/convert/MappingPanel.tsx`). TC-007 1단계는 마지막 option 이 「비워 두기」 라야 해 지금 red 다. 작성 뒤 green 이면 PR 본문에 발견으로 적는다(test-plan N절).
- TC-005 의 red 근거: `release-check.mjs` 스텁은 아무것도 쓰지 않고 종료 0 이라 1단계(종료 1)부터 실패한다.
- TC-009 는 `page.clock` 으로 날짜를 옮긴다. 앱이 `new Date()` 를 넘긴다고 본다(ADR-0004 6절 시그니처가 `now: Date` 를 받는다).
- 남은 위험: TC-003 은 에뮬레이터 `documents:commit` 을 2초 붙잡는다. 앱이 commit 요청을 10초 제한으로 보내므로(ADR-0001) 붙잡는 시간은 그보다 짧아야 한다.
