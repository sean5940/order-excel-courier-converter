<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i2
task-id: TASK-0d
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/tasks/TASK-0d.md
  - .planning/epics/order-excel-courier-converter-i2/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 두 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key 옮기기

## 판정 요약

- 만드는 것: TC-i2-001~011 인수 시험 열하나(파일 넷), 시험 도우미(Agile·Standard 암호 파일, v1 저장본 심기, 짝 고르기, 관리 화면 줄 가리기, 진행 표시 글자 기록, 저장소 읽기, 에뮬레이터 프로젝트 격리), 이전 증분 시험의 Key 옮기기와 TC-007 지우기. 새 시험은 스텁 위에서 모두 `AssertionError` 로 실패한다.
- 지금 판정할 것:
  - 이번 증분 사전 등록 시험(TC-i2-011)은 Firestore 에뮬레이터 요청의 프로젝트 이름을 `demo-oecc-i2-tc011` 로 바꿔 보낸다. 시험 파일은 병렬로 돌고 이전 증분 `pricing.test.ts` TC-006 이 같은 프로젝트를 비우고 문서 수를 1로 단언한다. 같은 프로젝트에 쓰면 그 단언이 흔들리거나 이 파일의 비우기가 그 문서를 지운다. `pricing.test.ts` 는 고치지 말라고 했고 vitest 설정 파일은 이 task 범위 밖이라 이 방식을 골랐다. 저장 요청은 그대로 실제 에뮬레이터·같은 규칙을 지난다.
  - 이전 증분 TC-004(`privacy.test.ts`)는 01 변환 뒤 02 에서 쿠팡·한진을 고른다. 이번 증분 02 는 저장한 짝이 있으면 마켓·택배사 선택 상자를 숨기므로(UX-i2-02 default) 「새 짝 만들기」 를 먼저 고르게 흐름 한 줄을 더했다. 단언은 그대로다. test-plan 5절은 이 시험을 「Key 만 옮긴다」 쪽으로 보지 않고 아무 말도 없다.
  - task 는 요소를 기다릴 때 `expect.poll` 꼴을 권한다. 이전 증분 도우미 주석대로 `expect.poll` 은 시간이 넘으면 `AssertionError` 가 아닌 일반 Error 를 던진다. 그래서 기존 `waitUntil` 뒤 평범한 `expect` 꼴을 그대로 쓴다. 목표(첫 실패가 vitest 단언)는 같고 V1 리포트에서 열하나 모두 `AssertionError` 다.
- 남은 위험: TC-i2-003 의 「파일 열기 뒤 입력란 값이 빈 문자열」 은 패널이 이미 사라져 입력란이 DOM 에 없으면(null) 값이 남지 않은 것으로 본다. 화면이 열기 전 「여는 중」 상태에서 입력란을 비우는지까지 잡으려면 이 판정을 좁혀야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 요소는 `[data-ux-key]` 로만 찾는다. 변환 화면(01·02)과 저장한 열 맞춤(03)은 새 접두 `ux.order_excel_courier_converter_i2`(`keyI2`), `/pricing` 과 잠긴 기능 버튼은 이전 접두(`key`) 그대로다. `pricing.test.ts` 가 `key()` 를 그대로 쓰도록 `key()` 의 뜻은 바꾸지 않았다.
- QA 역할이라 구현 코드는 읽지 않았다. 읽은 것은 TASK-0a 스텁의 공개 심볼(`SavedMapping`·`mappingStorageKey`·`MAPPING_STORE_KEY`·`LOCKED_DAY_KEY`)과 `xlsx-populate` 타입 선언뿐이다.
- 작은 변경 예외 밖(파일 12개)이지만 이 세션이 impl-plan·impl-worker subagent 없이 직접 썼다. 기존 도우미 460줄을 읽고 이어 쓰는 일이라 넘기면 같은 읽기를 두 번 한다. PR 본문 가정 절에 적는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/test/acceptance/i2-unlock.test.ts` | 신규 | TC-i2-001·002·003·010 | context 7절 |
| `apps/web/test/acceptance/i2-pairs.test.ts` | 신규 | TC-i2-004·005·008·009 | context 7절 |
| `apps/web/test/acceptance/i2-mappings.test.ts` | 신규 | TC-i2-006·007 | context 7절 |
| `apps/web/test/acceptance/i2-preregister.test.ts` | 신규 | TC-i2-011 | context 7절 |
| `apps/web/test/acceptance/support/excel.ts` | 수정 | `sheetFile`, `encryptAgile`(xlsx-populate), `makeStandardEncrypted`(XLSX.CFB, EncryptionInfo 3.2), `hasCfbSignature`, `encryptionInfoVersion` | task 2절 |
| `apps/web/test/acceptance/support/storage.ts` | 신규 | v1 저장본 심기(`addInitScript`, `SavedMapping` 타입 검사), localStorage 한 키 읽기 | test-plan 1절 |
| `apps/web/test/acceptance/support/ui.ts` | 수정 | `keyI2`, 사라지기·선택지·줄 가리기·줄 안 누르기·0건 이벤트·기록 순서·진행 글자 기록·저장소 읽기 도우미, 열 맞추기 행 찾기를 `locateMappingRow` 로 빼 지금 고른 값도 읽는다 | task 2절 |
| `apps/web/test/acceptance/support/flows.ts` | 수정 | 새 Key, `newPair`·`mapping`·`pair` 선택지, `unlockWith` | task 2절 |
| `apps/web/test/acceptance/support/emulator.ts` | 수정 | `clearEmulator(projectId)`, `isolateEmulatorProject` | 판정 요약 |
| `apps/web/test/acceptance/order-to-courier.test.ts` | 수정 | Key 옮기기, TC-007 지우기, TC-003 단언을 `01.pair_select` 로 | test-plan 5절 |
| `apps/web/test/acceptance/privacy.test.ts` | 수정 | 02 흐름에 「새 짝 만들기」(판정 요약), 머리 주석 | test-plan 5절 |
| `apps/web/test/acceptance/invoice-to-market.test.ts` | 수정 | 머리 주석만(Key 는 flows 가 옮긴다) | test-plan 5절 |

고정 파일 `fixtures/encrypted-smartstore.xlsx`·`make-encrypted.mjs` 는 지우지 않았다(`lib/excel/read.test.ts` 가 읽는다).

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 시험 도우미와 이전 증분 시험 Key 옮기기, 새 인수 시험 | 2절 전부 | 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i2`, `cd apps/web && npm run build:acceptance` 뒤 `npm run test:acceptance` 리포트 대조 |

시험 파일과 도우미가 서로 기대고 있어 한 batch 로 둔다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 시험 빌드 뒤 에뮬레이터 안에서 인수 시험을 돌려 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-0NN` 제목·status·failureMessages 머리를 Grep 으로 센다 | TC 마다 시험 하나, 모두 failed, 실패가 `AssertionError` |
| V2 | 1 | static | 게이트 래퍼 | tsc·eslint·단위 시험 종료 코드 0 |
| V3 | 1 | integration | V1 리포트에서 이전 증분 제목을 센다 | 007 없음, 001~006·008·009 하나씩, pricing 005·006 passed |
| V4 | 1 | integration | TC-i2-001·002·003·010 준비 단계 `expect`(서명·판 4.4·3.2)가 화면 단언보다 먼저 돈다 | 실패 사유가 화면 Key 단언이라 판 단언은 통과했다 |
| V5 | 1 | static | `git diff --name-only origin/epic/order-excel-courier-converter-i2...HEAD` | `apps/web/test/acceptance/` 아래와 이 구현 문서뿐 |

## 5. 리스크·트레이드오프

- 에뮬레이터 프로젝트 바꾸기는 `context.route` 로 URL·헤더·본문의 `projects/demo-order-excel-courier-converter/` 를 바꾼다. 앱이 저장 경로를 REST 가 아닌 다른 길(WebChannel 스트림)로 바꾸면 본문 바꾸기가 빠질 수 있다. 지금 빌드에서는 TC-i2-011 1단계 `03.done_message` 가 보이고 2단계 `multi_market_preregister` 단언에서 실패해 저장이 통과함을 확인했다.
- v1 심기 init script 는 문서를 열 때마다 돈다. v2 키가 있거나 v1 키가 이미 있으면 넣지 않아 TC-i2-007 5단계(지운 매핑이 되살아나지 않음)를 시험 쪽이 가리지 않는다.
- 「0건」 판정은 test-plan 1절대로 동작 뒤 15초를 기다린다. TC 마다 시간 제한 180초 안에 든다(green 일 때 TC-i2-009 가 가장 길어 15초 대기 넷).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · integration `cd apps/web && npm run build:acceptance` 뒤 `npm run test:acceptance`(2026-11-17 18:14, 19 tests: 17 failed·2 passed). 리포트에서 `TC-order-excel-courier-converter-i2-001`~`011` 제목이 하나씩, 모두 `"status":"failed"`, `failureMessages` 머리가 모두 `AssertionError`. 시간 초과·import 오류·ENOENT 0건<br>V2 충족 · static 게이트 래퍼 결과는 아래 「게이트」 줄<br>V3 충족 · integration 같은 리포트에서 `TC-order-excel-courier-converter-007` 0건, 001·002·003·004·008·009 failed 하나씩(화면이 아직 이전 Key 라 `ux.order_excel_courier_converter_i2.*` 단언에서 실패), 005·006 passed<br>V4 충족 · integration TC-i2-001·002·003·010 실패 사유가 모두 `[data-ux-key=…]` 화면 단언이다. 그 앞의 `hasCfbSignature`·`encryptionInfoVersion` 단언(Agile 4.4, Standard 3.2)이 통과했다는 뜻이다<br>V5 충족 · static 커밋 뒤 `git diff --name-only` 대조(아래 「경로」 줄) | skip: graphify MCP 연결 실패(`CONNECTION_CLOSED`). 바꾼 공용 심볼은 시험 도우미뿐이고 소비자는 `test/acceptance/*.test.ts` 여섯 파일이다. `key()` 뜻은 그대로라 `pricing.test.ts` 가 passed 로 남는 것을 V3 에서 확인했다 | 해당 없음: 새 시험은 스텁 위에서 red 로 시작하는 것 자체가 V1 이다. 열하나 모두 red 를 리포트로 확인했다 | 테스트: apps/web/test/acceptance/i2-unlock.test.ts ← V1·V4 (TC-i2-001·002·003·010), apps/web/test/acceptance/i2-pairs.test.ts ← V1 (TC-i2-004·005·008·009), apps/web/test/acceptance/i2-mappings.test.ts ← V1 (TC-i2-006·007), apps/web/test/acceptance/i2-preregister.test.ts ← V1 (TC-i2-011), apps/web/test/acceptance/order-to-courier.test.ts ← V3, apps/web/test/acceptance/privacy.test.ts ← V3, apps/web/test/acceptance/invoice-to-market.test.ts ← V3 — TC 하나에 시험 하나, 화면 동작 11<br>테스트 이름: TC-ID 로 시작하고 뒤는 context 3절 TC 제목 원문, 걸린 것 없음<br>케이스 판단: TC 하나 = 시험 하나(task 2절 「TC 하나에 시험 하나」)<br>주석 문체: 직역·의인화·자리 0건 |

- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i2` → `GATE_VERIFY_RESULT=green checks=5`(npm ci·tsc·eslint·단위 시험·운영 빌드 모두 ok). 인수 시험은 이 게이트에 들지 않는다.
- 리뷰 반영(2026-11-17, 독립 리뷰 subagent):
  - TC-i2-003 은 「파일 열기」 직후 한 번만 입력란을 읽어 화면이 비우기 전 값을 읽을 수 있었다. 빈 문자열이거나 DOM 에서 빠질 때까지 기다린 값을 단언하게 바꿨다(`clearedPasswordValue`).
  - 이전 TC-008 3단계(저장한 짝 상태의 빠진 열)는 견본 올리기를 하지 않는다. 두 번째 증분은 저장한 짝이 있으면 견본 올리기를 숨기므로 그대로 두면 구현이 맞아도 red 다. 「열 맞추기·변환 숨김, 5초 내려받기 0건」 단언은 그대로다.
  - `oecc.locked_day.v1`·`oecc.mappings.v2` 는 구현 상수를 가져오지 않고 test-plan 원문 글자로 둔다(블랙박스).
  - 고친 뒤 게이트 래퍼 `GATE_VERIFY_RESULT=green`, 인수 시험 다시 돌림(18:30, 17 failed·2 passed): TC-i2-001~011 모두 `AssertionError`, pricing 005·006 passed.
  - 고치지 않은 지적: TC-i2-008 2단계·TC-i2-010 2단계는 변환 직후 같은 페이지에서 짝을 다시 고르지 않고 파일을 올린다(원문 그대로). 화면이 방금 쓴 짝을 고른 채로 둔다는 가정이고 PR 본문에 적는다.
- 다시 담은 판(2026-11-17, `feat/order-excel-courier-converter-i2-TASK-0d-r2`):
  - 앞 가지 커밋 트레일러가 짧은 꼴 `TASK-0d` 라 검증이 `refs_missing`·`refs_unqualified` 로 막았다. 커밋을 다시 쓸 권한이 없어 epic root 위에 새 가지를 만들고 앞 가지 head(69bb543)의 파일을 그대로 옮겨 커밋 하나로 담았다. 옮긴 뒤 `git diff --cached --stat 69bb543` 가 빈 출력이었다.
  - 다시 돈 리뷰가 TC-i2-005 에서 두 번째 변환 뒤 `pair_add` 기록을 기다리지 않고 `/reverse` 로 문서를 옮긴다고 짚었다(task 2절 「이벤트를 단언한 뒤에야 페이지를 옮긴다」 위반). 문서를 옮기기 전에 쿠팡·한진 `pair_add` 를 단언하게 고쳤다.
  - 고친 뒤 인수 시험 다시 돌림(18:53, 19 tests: 17 failed·2 passed): 실패 17건 모두 `AssertionError`, TC-i2-001~011 제목이 하나씩, 이전 007 없음, pricing 005·006 passed.
  - 고치지 않은 권고: TC-i2-006 동의 배너를 수락하지 못해도 조용히 넘어가는 점, TC-i2-003 이 입력란이 DOM 에서 빠진 경우도 통과로 보는 점. 둘 다 구현이 맞을 때 거짓 red 를 내지 않는다.
- 경로: `git diff --name-only origin/epic/order-excel-courier-converter-i2...HEAD` 가 2절 표의 12개 경로와 이 구현 문서 하나다. `apps/web/test/acceptance/` 밖은 이 문서뿐이고 QA 역할 규칙이 이 task 몫으로 둔 경로다.

## N. Notes

- 입력 사본: `context/TASK-0d.md`(test-plan 1·4·5절, TC 원문, ADR-0002 해당 부분), `brief.md` 4.1~4.3(Key·보이는 문구).
- 화면 문구는 brief 4.1~4.3 「보이는 문구」 와 TC 원문에 적힌 것만 단언한다.
