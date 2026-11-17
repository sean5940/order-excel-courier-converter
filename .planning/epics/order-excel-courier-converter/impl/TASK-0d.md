<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: order-excel-courier-converter
task-id: TASK-0d
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/tasks/TASK-0d.md
  - .planning/epics/order-excel-courier-converter/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 아홉과 실행 환경

## 판정 요약

- 만드는 것: `apps/web/test/acceptance/` 아래 인수 시험 네 파일(TC-001~009, TC 하나에 시험 하나), 공용 도우미 다섯(`support/`), 암호 고정 파일과 다시 만드는 스크립트(`fixtures/`).
- 지금 판정할 것:
  - D1. 요소 기다리기는 `expect.poll` 대신 직접 돌리는 polling 뒤 평범한 `expect` 로 끝낸다. task 2절은 `expect.poll` 꼴을 예로 들었지만 vitest 3.2 의 `expect.poll` 은 시간이 넘으면 `Error: Matcher did not succeed in time.` 을 던진다(`node_modules/vitest/dist/chunks/vi.bdSIJ99Y.js:66`). 하네스 판정기 `scripts/sdlc/vitest_report.py` 는 첫 failureMessage 가 `AssertionError` 로 시작해야 단언 실패로 센다. 그래서 `expect.poll` 로는 red-first 가 예외 실패로 분류된다. task 의 의도(첫 실패가 expect 단언)를 지키려고 바꿨다.
  - D2. TC-007 은 올리기를 단언 없이 시도하고(`attemptUpload`) 첫 단언을 `locked_guide`·`locked_title` 에 둔다. 스텁에는 `order_upload` 가 없어서, 올리기를 단언하면 V4(실패 단언이 화면 단언) 를 못 채운다. 구현이 생긴 뒤에도 올리기가 안 되면 안내 패널이 안 떠 같은 단언에서 실패하므로 오라클은 약해지지 않는다.
  - D3. GA4 수집 가로채기는 `page.route` 대신 `context.route` 로 건다. TC-003·009 가 같은 컨텍스트에서 새 페이지를 열어서, 페이지마다 걸면 빠지는 페이지가 생긴다. 가로채기·204 응답·외부 미전송은 test-plan 1절 그대로다.
  - D4. 가격 안내 주소는 끝 `/` 를 떼고 견준다(`/pricing/?feature=…` 와 `/pricing?feature=…` 를 같게 본다). `next.config.ts` 의 `trailingSlash: true` 때문에 정적 내보내기 링크가 끝 `/` 를 달 수 있다.
  - D5. 모든 Playwright 동작(누르기·올리기·고르기·주소 열기)은 예외를 잡아 `expect(오류 글자).toBe('')` 로 바꾼다. 시간 초과 예외가 첫 실패가 되지 않게 하려는 것이다.
- 남은 위험: 구현이 없어 도우미가 실제 화면 구조(선택 상자가 기본 `select` 인지, 올리기 버튼이 `input[type=file]` 을 품는지)에 맞는지는 TASK-1·2 가 화면을 만든 뒤에야 확정된다. 도우미는 기본 `select`·`role=combobox`, 파일 입력란을 품은 요소·누르면 파일 선택 창이 뜨는 버튼을 모두 받는다(6절 탐침 기록).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. 바꿀 파일이 셋보다 많지만 batch 가 하나이고 모두 QA 소유 시험 경로라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 썼다. 5단계 리뷰는 건너뛰지 않았다.
- A2. QA 역할 규칙대로 구현 코드(`lib/**`·`components/**`)는 읽지 않았다. 입력은 brief 4절(화면 문구·UX Key), context/TASK-0d.md(TC 원문·test-plan·ADR 사본), `package.json`·`next.config.ts`·`eslint.config.mjs`·`firebase.json` 설정이다.
- A3. 스텁 위에서 쿠키 동의 배너(TASK-0a 구현)의 `[data-sdlc-consent=accept]` 는 이미 동작한다. 그래서 동의를 요구하는 TC 도 배너 단계는 통과하고 화면 Key 단언에서 실패한다.
- A4. 고정 파일은 실행할 때마다 암호 salt 가 달라 바이트가 바뀐다. V3 는 서명과 두 스트림 이름만 보므로 다시 만들어도 조건은 그대로다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/order-to-courier.test.ts` | 신규 | TC-001·003·007·008·009(01 화면) | context 2절 |
| `apps/web/test/acceptance/invoice-to-market.test.ts` | 신규 | TC-002(02 화면) | context 2절 |
| `apps/web/test/acceptance/privacy.test.ts` | 신규 | TC-004(두 화면을 잇는 개인정보 확인) | context 2절 |
| `apps/web/test/acceptance/pricing.test.ts` | 신규 | TC-005·006(03 화면) | context 2절 |
| `apps/web/test/acceptance/support/server.ts` | 신규 | `apps/web/out` 정적 서버 | task 2절 |
| `apps/web/test/acceptance/support/browser.ts` | 신규 | chromium·컨텍스트(Asia/Seoul·ko-KR)·GA4 수집 기록·요청 기록 | task 2절, test-plan 1·4절 |
| `apps/web/test/acceptance/support/emulator.ts` | 신규 | 에뮬레이터 REST 읽기·비우기 | task 2절 |
| `apps/web/test/acceptance/support/excel.ts` | 신규 | SheetJS 로 시험 입력 만들기·결과 읽기 | task 2절 |
| `apps/web/test/acceptance/support/ui.ts` | 신규 | Key 셀렉터·기다리기·조작·관측 도우미 | task 2절 |
| `apps/web/test/acceptance/support/flows.ts` | 신규 | 공통 머리(서버·브라우저·컨텍스트 닫기·에뮬레이터 비우기)와 되풀이 동작 | task 2절 |
| `apps/web/test/acceptance/fixtures/make-encrypted.mjs` | 신규 | 고정 파일 다시 만들기(officecrypto-tool) | task 2절 |
| `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx` | 신규 | TC-007 암호 고정 파일(표지 값 3행, 암호 `tc007`) | task 2절 |

## 3. Commit 로드맵

- batch 1: 위 파일 전부와 이 문서를 한 커밋으로 둔다.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance`, 리포트 `apps/web/.ultra/acceptance-report.json` 의 title·failureMessages 를 Grep |
| V2 | 게이트 래퍼 `GATE_VERIFY_RESULT=green`(tsc·eslint·단위 vitest 포함) |
| V3 | `make-encrypted.mjs` 가 쓰기 전에 서명·`EncryptionInfo`·`EncryptedPackage`(UTF-16LE)를 확인하고 하나라도 없으면 종료 코드 1. 다시 돌려 종료 코드 0 |
| V4 | 리포트에서 TC-007 실패 메시지가 `locked_guide` 단언 |
| V5 | `git diff --name-only origin/epic/order-excel-courier-converter...HEAD` |

## 5. 리스크·트레이드오프

- 리스크 1. 도우미의 화면 구조 가정(D 남은 위험). 대응: 가짜 화면 탐침으로 기본 `select`, 버튼이 숨긴 `input[type=file]` 을 여는 꼴, `label` 이 입력란을 품은 꼴, 열 맞추기 행 찾기(원본 option 글자 「A 고객주문번호」 가 대상 「주문번호」 에 잘못 걸리지 않음), blob 내려받기 기록을 확인했다.
- 리스크 2. GA4 수집 요청이 배치로 늦게 나갈 수 있다. 대응: 기대 이벤트는 15초까지 기다리고(test-plan 1절), 「0건」 판정은 앞 이벤트를 받은 뒤 3초 더 기다린다.
- 리스크 3. TC-009 는 `context.clock.install` 로 시계를 2026-12-01 10:00 KST 에 두고 `setSystemTime` 으로 옮긴다. 페이지는 단계마다 새로 연다(같은 컨텍스트라 localStorage 와 동의가 이어진다).
- 리스크 4. 시험이 인터넷의 gtag.js 를 받는다(test-plan 4절). 네트워크가 없으면 이벤트 단언이 실패한다.
- 트레이드오프. 공통 머리에는 서버·브라우저·컨텍스트 정리·에뮬레이터 비우기(사전 등록 파일만)만 둔다. 동의 수락은 각 TC 본문이 한다(TC-007·008 은 배너가 가리지 않게 있으면 누르고 없어도 넘어간다).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration: `npm run build:acceptance` 성공 뒤 `npm run test:acceptance`(에뮬레이터 안) 리포트에 `numTotalTests` 9·`numFailedTests` 9·`numPassedTests` 0·`numPendingTests` 0·`numTodoTests` 0, title 이 `TC-order-excel-courier-converter-001`~`009` 로 시작하는 시험이 하나씩, failureMessages 아홉 모두 `AssertionError` 로 시작(시간 초과·import 오류·ENOENT 없음). V2 충족 · static·unit: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5`(npm ci·tsc·eslint·단위 vitest·build). V3 충족 · static: `node test/acceptance/fixtures/make-encrypted.mjs` 두 번 실행 모두 종료 0(스크립트가 쓰기 전에 CFB 서명 `D0 CF 11 E0 A1 B1 1A E1`·UTF-16LE `EncryptionInfo`·`EncryptedPackage` 를 확인한다), 20480 바이트. V4 충족 · integration: TC-007 실패가 `[data-ux-key="ux.order_excel_courier_converter.01.locked_guide"] 가 화면에 보여야 한다`(첫 실행에서는 `order_upload` 단언이 먼저 걸려 D2 로 고쳤다). V5 충족(이 문서 제외) · static: diff 경로가 `apps/web/test/acceptance/` 아래 12개와 이 구현 문서 | skip: graphify MCP 연결이 닫혀 있고, 이 task 는 공용 심볼을 바꾸지 않는다(시험 경로 신규 파일뿐) | 스텁 위 red 가 곧 red-first 확인이다. 도우미 자체는 임시 탐침(`test/acceptance/zz-probe.test.ts`, 커밋 안 함)으로 확인: 가짜 화면에서 선택·두 꼴의 올리기·열 맞추기 두 행 통과, 내려받기 기록 통과, GA4 수집 해석(단건 URL·배치 본문) 통과. 탐침 파일은 `git rm -f` 로 지웠다 | 테스트: `apps/web/test/acceptance/order-to-courier.test.ts` ← V1·V4 — 케이스 5개(TC-001·003·007·008·009) / 경계값 1(TC-009 7일 경계)·단위 변환 1(TC-001 전화번호 문자열 셀)·판정 순서 2(TC-008 오류 원인 셋, TC-009 당일·다음 날)·null 빈값 1(TC-008 빈 파일)·화면 동작 5<br>테스트: `apps/web/test/acceptance/invoice-to-market.test.ts` ← V1 — 케이스 1개(TC-002) / 화면 동작 1<br>테스트: `apps/web/test/acceptance/privacy.test.ts` ← V1 — 케이스 1개(TC-004) / 화면 동작 1<br>테스트: `apps/web/test/acceptance/pricing.test.ts` ← V1 — 케이스 2개(TC-005·006) / 판정 순서 1(TC-006 형식 오류→연결 실패→다시 보내기)·화면 동작 2<br>테스트 이름: 아홉 모두 context 2절 TC 제목을 그대로 옮겼다<br>주석 문체: 직역·의인화 0건 |

### 리뷰 반영(자율 리뷰 1회)

code-reviewer subagent 의 지적과 처리:

- 반영. GA4 배치 요청 해석: URL 질의에 `en` 이 있으면 그 이벤트를 따로 세고 URL 의 `ep.`·`epn.` 은 그 이벤트 몫으로만 둔다(`support/browser.ts` `parseCollect`). 탐침으로 URL+본문 두 이벤트, URL 공통 값이 본문 이벤트에 들어가는 꼴을 확인했다.
- 반영. TC-001·003·008·009 의 입력 연락처를 숫자만(`01040010001` 꼴)으로 바꿨다. 하이픈이 있으면 구현이 숫자로 읽어도 앞자리 0 이 안 사라져 TC-001 단언이 약했다. TC-004 표지만 하이픈 꼴(`010-4004-0001`)이다.
- 반영. 에뮬레이터 비우기를 `pricing.test.ts` 만 하게 했다. 시험 파일이 병렬로 돌아 다른 파일의 `afterEach` 가 TC-006 문서를 읽기 전에 지울 수 있었다.
- 반영. 열 맞추기 행 찾기에 「행 감싸개 없이 칩과 선택 상자가 나란히 놓인 꼴」 경로를 더하고, 선택 상자 안 글자는 늘 빼도록 고쳤다. 탐침으로 두 배치 모두 확인했다.
- 반영. GA4 가로채기의 `route.fulfill` 거부를 삼킨다(닫힌 페이지에 응답할 때). 주소 열기는 `networkidle` 까지 기다려 수화 전 올리기를 피한다. 「내려받기 없음」 기준 개수는 견본 올리기 앞에서 센다. `expectEvent` 는 기대 개수에 닿은 뒤 1초 더 본다. TC-006 2단계도 2초 기다린 뒤 0건을 본다. TC-003 은 첫 변환 뒤 1초 두고 탭을 닫는다. TC-009 4단계는 이미 맞춘 열(받는분주소)을 다른 원본 열로 바꾼다.
- 반영 안 함. 「describe 로 감싸 시험 이름이 TC-ID 로 시작하지 않는다」: 하네스 `scripts/sdlc/vitest_report.py` 는 TC-ID 를 leaf `title` 에서 읽는다(`fr.tc_of(t.leaf)`). 리포트 title 아홉이 모두 TC-ID 로 시작한다.
- 반영 안 함. 「V5 에 구현 문서 경로가 걸린다」: QA 역할 규칙이 이 task 의 구현 문서 한 경로를 task 소유로 본다. 앱 쪽 경로는 모두 `apps/web/test/acceptance/` 아래다.
- 반영 뒤 다시 확인: `npm run test:acceptance` 리포트 `numTotalTests` 9·`numFailedTests` 9, failureMessages 아홉 모두 `AssertionError` 로 시작, TC-007 은 `locked_guide` 단언에서 실패. tsc·eslint 0.

## N. Notes

- 시험 이름 앞머리 TC-ID 가 코드 앵커다. Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 더해져야 앵커가 잡힌다(task N절).
- 후속 task(TASK-1·2)가 화면을 만들 때 요소에 `data-ux-key` 를 brief 4절 Key 그대로 달아야 이 시험이 요소를 찾는다. 열 맞추기 행은 대상 열 이름 글자(선택 상자 밖)로 찾는다.
- 실행 뒤 `apps/web/firestore-debug.log` 와 `apps/web/.ultra/` 가 생기지만 `.gitignore` 대상이다.
