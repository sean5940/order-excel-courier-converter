<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: order-excel-courier-converter
task-id: TASK-0d
deps: [TASK-0a, TASK-0c]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-order-excel-courier-converter-001, TC-order-excel-courier-converter-002, TC-order-excel-courier-converter-003, TC-order-excel-courier-converter-004, TC-order-excel-courier-converter-005, TC-order-excel-courier-converter-006, TC-order-excel-courier-converter-007, TC-order-excel-courier-converter-008, TC-order-excel-courier-converter-009]
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 전부와 실행 환경(도우미·암호 고정 파일)

## 1. 목적

테스트 계획이 모든 자동 TC 를 integration 층에 두었다. 그 인수 시험 아홉(TC-001~009)과 공용 실행 도우미, SheetJS 로 만들 수 없는 고정 파일(암호 걸린 주문 엑셀)을 쓴다. 시험은 TASK-0a 스텁 대상으로 컴파일되고 단언으로 실패한다(red-first).

- 연결되는 brief 능력 (Capability): test-plan 2절 자동 TC 아홉, 4절 실행 환경
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. 인수 시험 아홉이 TC 마다 하나씩 있고 모두 화면·이벤트 단언에서 실패한다. TASK-1·TASK-2 가 이 시험을 green 으로 만든다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 인수 시험: `apps/web/test/acceptance/*.test.ts`(TC 아홉. 화면 단위로 파일을 나눠도 된다)
  - 공용 도우미: `apps/web/test/acceptance/support/**`(정적 서버로 `apps/web/out` 띄우기, playwright chromium 컨텍스트 만들기(시간대 `Asia/Seoul`·로캘 `ko-KR`), GA4 수집 기록, 에뮬레이터 REST 읽기·비우기, SheetJS 로 엑셀 만들기·읽기)
  - 고정 파일: `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx` 와 다시 만드는 스크립트 `apps/web/test/acceptance/fixtures/make-encrypted.mjs`(TASK-0a 가 devDependency 로 넣은 `officecrypto-tool` 과 `xlsx` 를 쓴다)
- 인수 시험 작성 규칙:
  - context/TASK-0d.md 의 TC 문장을 그대로 옮긴다. 시험 이름은 TC-ID 로 시작한다(예: `test('TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다', …)`). TC 하나에 시험 하나다.
  - 요소는 `[data-ux-key="ux.order_excel_courier_converter.NN.<element>"]` 로만 찾는다. 열 맞추기 행은 `mapping_panel` 안에서 대상 열 이름 글자로 찾는다. 보이는 문구는 brief 4절 「보이는 문구」 표와 견준다.
  - 첫 실패가 vitest `expect` 단언이 되게 쓴다. 요소를 기다릴 때 `locator.waitFor` 예외 대신 `await expect.poll(() => locator.count(), { timeout }).toBeGreaterThan(0)` 꼴을 쓴다. 시험마다 시간 제한을 `test(…, fn, 120_000)` 로 준다.
  - 각 TC 는 자기 화면과 자기 AC 관측값만 본다. 공통 머리(`beforeAll`·`afterEach`)에는 정적 서버 띄우기·에뮬레이터 비우기·브라우저 컨텍스트 만들기만 두고 화면 문구나 다른 task 몫 값을 견주지 않는다.
  - GA4 수집 기록은 test-plan 1절대로 `page.route` 로 가로채 204 로 답하고 외부로 보내지 않는다. gtag.js 는 그대로 받는다.
  - 에뮬레이터 주소는 `127.0.0.1:8080`, 프로젝트는 `demo-order-excel-courier-converter` 다(TASK-0c 의 Firebase 설정).
- 고정 파일 내용: 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 에 표지 값 몇 행(`ORD-TC007-0001`·`수취인TC007가`·`010-4007-0001`·`TC007로 1길` 꼴)만 담은 작은 주문 엑셀을 암호 `tc007` 로 보호한 OOXML 이다. 실제 주문 데이터를 넣지 않는다. 스크립트는 `cd apps/web && node test/acceptance/fixtures/make-encrypted.mjs` 로 돌고 같은 경로에 파일을 쓴다.
- 명시적 제외 (non-goals): 앱 코드·스텁(TASK-0a), 의존성 추가(TASK-0a 가 고정했다), Firebase 설정·CI workflow(TASK-0c, 인프라 소유), `.tool-versions`, 단위 시험(구현 task 몫)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 의 필수 게이트(타입 검사·린트·단위 시험). 인수 시험 파일도 `tsc --noEmit`·`eslint .` 대상이다.

## 3. 의존성

- 선행 task: TASK-0a(스텁·package.json 의 `playwright`·`officecrypto-tool`·`xlsx`·스크립트), TASK-0c(Firebase 설정의 에뮬레이터 칸. `test:acceptance` 가 읽는다)
- 외부 자원·결정: gtag.js 를 받는 인터넷, Java 21(`.tool-versions`)

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 를 돌린 리포트 `apps/web/.ultra/acceptance-report.json` 에 이름이 `TC-order-excel-courier-converter-001`~`009` 로 시작하는 시험이 TC 마다 정확히 하나씩 있고 아홉 모두 실패이며, 실패 사유가 모두 `expect` 단언 실패다(시간 초과·import 오류·ENOENT 아님). red-first 이고 `baseline: green` 인 TC 는 없다(test-plan 5절). integration 층.
- [ ] V2: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` 이 모두 종료 코드 0 이다. 인수 시험은 이 게이트에서 빠져 red 여도 게이트를 막지 않는다.
- [ ] V3: `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx` 의 첫 8바이트가 CFB 서명 `D0 CF 11 E0 A1 B1 1A E1` 이고 파일 안에 UTF-16LE 문자열 `EncryptionInfo` 와 `EncryptedPackage` 가 있다(ADR-0001 2절 「입력 오류」 의 판정 기준). `cd apps/web && node test/acceptance/fixtures/make-encrypted.mjs` 를 다시 돌려도 종료 코드 0 이고 이 조건이 그대로 참이다.
- [ ] V4: V1 리포트에서 `TC-order-excel-courier-converter-007` 시험의 실패 단언이 고정 파일 존재 확인이 아니라 화면 단언(`locked_guide`·`locked_title`)이다.
- [ ] V5: `git diff --name-only epic/order-excel-courier-converter...HEAD` 가 `apps/web/test/acceptance/` 아래 파일만 담는다.

## N. Notes

- TC 원문(001~009), test-plan 1·4절, ADR-0001 2절 「입력 오류」 사본은 `context/TASK-0d.md` 에, ADR-0001 6절 시그니처 전체는 `context/TASK-0a.md` 4절에 있다.
- lite 경로는 원래 TASK-0a(엔지니어)가 인수 시험을 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 두어(S4a 게이트 `task_owns_check` 반복 1 지적) 이미 있던 QA task 인 이 task 로 옮겼다. 묶음 task 수는 다섯 그대로다.
- 시험 이름 앞머리 TC-ID 가 코드 앵커다. Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 더해져야 앵커가 잡힌다(INDEX N절 열린 점).
