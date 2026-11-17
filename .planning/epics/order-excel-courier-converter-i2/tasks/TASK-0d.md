<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-order-excel-courier-converter-i2-001, TC-order-excel-courier-converter-i2-002, TC-order-excel-courier-converter-i2-003, TC-order-excel-courier-converter-i2-004, TC-order-excel-courier-converter-i2-005, TC-order-excel-courier-converter-i2-006, TC-order-excel-courier-converter-i2-007, TC-order-excel-courier-converter-i2-008, TC-order-excel-courier-converter-i2-009, TC-order-excel-courier-converter-i2-010, TC-order-excel-courier-converter-i2-011]
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 두 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key 옮기기

## 1. 목적

테스트 계획이 자동 TC 열하나(TC-001~011)를 모두 integration 층에 두었다. 그 인수 시험과 시험 자료 도우미(Agile 암호 파일·Standard 머리 파일·v1 저장본 심기)를 쓴다. 이번 증분 화면이 `data-ux-key` 를 새 접두로 바꾸므로 이전 증분 인수 시험이 찾는 Key 를 옮기고 대체된 시험을 지운다(test-plan 5절). 새 시험은 TASK-0a 스텁 대상으로 컴파일되고 단언으로 실패한다(red-first).

- 연결되는 brief 능력 (Capability): test-plan 1·2·4·5절, ADR-0002 2절 「시험 자료」
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 새 인수 시험 열하나가 TC 마다 하나씩 있고 모두 화면·이벤트 단언에서 실패한다. TASK-1·TASK-2 가 이 시험을 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 인수 시험: `apps/web/test/acceptance/i2-*.test.ts`(TC 열하나. 화면 단위로 나눈다. 예: `i2-unlock.test.ts`(001·002·003·010), `i2-pairs.test.ts`(004·005·008·009), `i2-mappings.test.ts`(006·007), `i2-preregister.test.ts`(011))
  - 공용 도우미: `apps/web/test/acceptance/support/**`. 더할 것: 이번 증분 Key 접두 `ux.order_excel_courier_converter_i2`, `xlsx-populate` 로 SheetJS 바이트를 Agile 암호 파일로 만드는 함수, `XLSX.CFB` 로 `EncryptionInfo` 판 3.2(Standard) 머리와 `EncryptedPackage` 를 둔 컨테이너를 만드는 함수, `page.addInitScript` 로 v1 저장본(`mappingStorageKey(direction)` 키, `SavedMapping` 값, `lib/mapping-store.ts` 에서 import 해 타입 검사를 받는다)을 심는 함수, 짝 선택 상자에서 짝 이름 글자로 고르는 함수, `page.clock` 시계 옮기기
  - 이전 증분 시험 옮기기: `apps/web/test/acceptance/order-to-courier.test.ts`·`invoice-to-market.test.ts`·`privacy.test.ts`·`support/ui.ts`
- 인수 시험 작성 규칙:
  - context/TASK-0d.md 의 TC 문장을 그대로 옮긴다. 시험 이름은 TC-ID 로 시작한다(예: `test('TC-order-excel-courier-converter-i2-001 맞는 암호로 암호 파일이 열려 변환된다', …)`). TC 하나에 시험 하나다.
  - 요소는 `[data-ux-key="ux.order_excel_courier_converter_i2.NN.<element>"]` 로만 찾는다(`/pricing`·잠긴 기능 버튼은 이전 접두 `ux.order_excel_courier_converter.*` 그대로). 열 맞추기 행과 03 고치기 행은 패널 안에서 대상 열 이름 글자로, 03 목록 줄은 짝 이름과 방향 글자로 가린다(test-plan 1절).
  - 첫 실패가 vitest `expect` 단언이 되게 쓴다. 요소를 기다릴 때 `locator.waitFor` 예외 대신 `await expect.poll(() => locator.count(), { timeout }).toBeGreaterThan(0)` 꼴을 쓴다. 시험마다 시간 제한을 `test(…, fn, 180_000)` 로 준다.
  - 각 TC 는 자기 화면과 자기 AC(과 observes 로 이은 EVT)의 관측값만 본다. 공통 머리(`beforeAll`·`afterEach`)에는 정적 서버 띄우기·에뮬레이터 비우기·브라우저 컨텍스트 만들기만 두고 화면 문구나 다른 task 몫 값을 견주지 않는다.
  - GA4 수집 기록은 test-plan 1절대로 가로채 204 로 답하고, 이벤트를 단언한 뒤에야 페이지를 옮긴다(문서 이동 경합).
  - 암호와 셀 값은 시험마다 다른 표지 문자열이고 암호에 한글을 섞는다. 암호 파일은 모두 시험 안에서 만든다. 실제 주문 데이터·판매자 암호를 저장소에 넣지 않는다.
- 이전 증분 시험 옮기기(test-plan 5절):
  - 변환 화면(`/`·`/reverse`) 요소를 찾는 Key 를 이번 증분 접두로 바꾼다. 잠긴 기능 버튼 둘과 `/pricing` Key 는 그대로다(`pricing.test.ts` 는 고치지 않는다).
  - `TC-order-excel-courier-converter-007` 시험을 지운다(이번 계획 TC-002 4단계가 대체한다). 고정 파일 `fixtures/encrypted-smartstore.xlsx` 와 `make-encrypted.mjs` 는 지우지 않는다(`lib/excel/read.test.ts` 가 읽는다).
  - `TC-order-excel-courier-converter-003` 의 「선택 상자 값이 스마트스토어·CJ대한통운」 단언을 「`01.pair_select` 에 「스마트스토어와 CJ대한통운」 이 골라져 있다」 로 바꾼다.
  - `TC-order-excel-courier-converter-008` 은 Key 만 옮긴다.
  - 옮긴 이전 시험은 이 task 뒤 red 가 된다(화면은 아직 이전 Key). TASK-1 이 green 으로 되돌린다.
- 명시적 제외 (non-goals): 앱 코드·스텁·ESLint·의존성(TASK-0a), CI workflow(TASK-0c, 인프라 소유), 단위 시험(구현 task 몫), Product `pipeline.yaml`
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 필수 게이트(타입 검사·린트·단위 시험). 인수 시험 파일도 `tsc --noEmit`·`eslint .` 대상이다(`no-console` 포함). `pricing.test.ts`(TC-005·006 이전 증분, 그대로 green).

## 3. 의존성

- 선행 task: TASK-0a(`xlsx-populate` devDependency 와 타입 선언, `MAPPING_STORE_KEY`·`LOCKED_DAY_KEY` 와 새 타입 스텁, ESLint 규칙)
- 외부 자원·결정: gtag.js 를 받는 인터넷, Java 21(`.tool-versions`), 비어 있는 포트 8080

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i2` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 를 돌린 리포트 `apps/web/.ultra/acceptance-report.json` 에 이름이 `TC-order-excel-courier-converter-i2-001`~`011` 로 시작하는 시험이 TC 마다 정확히 하나씩 있고 열하나 모두 실패이며, 실패 사유가 모두 `expect` 단언 실패다(시간 초과·import 오류·ENOENT 아님). red-first 이고 `baseline: green` 인 TC 는 없다(test-plan 5절). integration 층.
- [ ] V2: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다.
- [ ] V3: V1 리포트에 `TC-order-excel-courier-converter-007` 로 시작하는 시험이 없고 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 로 시작하는 시험이 각각 하나씩 있다. `pricing.test.ts` 의 `005`·`006` 은 passed 다.
- [ ] V4: Agile 암호 파일 도우미가 만든 바이트의 첫 8바이트가 CFB 서명 `D0 CF 11 E0 A1 B1 1A E1` 이고 `EncryptionInfo` 스트림 머리 판이 4.4 다. Standard 도우미가 만든 바이트는 판이 3.2 다. 이 두 확인은 인수 시험 디렉토리 안 시험이 아니라 도우미를 부르는 TC-001·TC-002 의 준비 단계에서 `expect` 로 단언한다(판이 틀리면 화면 단언 전에 실패해 원인이 드러난다).
- [ ] V5: `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 가 `apps/web/test/acceptance/` 아래 파일만 담는다.

## N. Notes

- TC 원문(001~011), test-plan 1·4·5절, ADR-0002 2절 「시험 자료」·6절 해당 부분 사본은 `context/TASK-0d.md` 에 있다.
- lite 경로는 원래 TASK-0a(엔지니어)가 인수 시험을 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어 이 QA task 가 쓴다(이전 증분과 같다). test-plan 이 integration 층을 배정했으므로 TASK-0d 조건에도 든다.
- TC-012·013 은 device_manual 이라 이 task 가 쓰지 않는다.
- 시험 이름 앞머리 TC-ID 가 코드 앵커다. Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 더해져야 앵커가 잡힌다(INDEX N절 열린 점).
- 남은 위험: TC-009·010 은 `page.clock` 으로 날짜를 옮긴다. 앱이 `Date` 대신 다른 시계를 쓰면 시험이 날짜를 옮기지 못한다. ADR-0002 시그니처가 `now: Date` 를 받으므로 화면이 `new Date()` 를 넘긴다고 본다.
