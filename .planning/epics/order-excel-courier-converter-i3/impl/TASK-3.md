<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i3
task-id: TASK-3
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/context/TASK-1.md
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-3.md
related:
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-1.md
supersedes: null
superseded-by: null
---

# Impl: TASK-3 TC-i3-001 2단계에 품목명 비워 두기 선택을 더한다(시험 수정)

## 판정 요약

- 만드는 것: `apps/web/test/acceptance/i3-export.test.ts` 의 TC-order-excel-courier-converter-i3-001 2단계에서 네 짝을 정한 뒤 품목명 행을 빈 선택지로 고르게 한다. 시험 파일 하나, batch 하나다.
- 지금 판정할 것: task V·brief·테스트 계획과 다르게 가는 결정은 없다.
  - 계획 원문 5단계는 내려받은 스마트스토어·CJ대한통운 열 맞춤에 「2단계에서 정한 네 짝(+ 품목명 `source: null`)」 을 기대한다. 2단계 원문은 네 짝을 「정하고」 변환한다고만 적었다. 01 화면이 품목명에 비슷한 열(상품명)을 미리 골라 두면 5단계 기대 상태에 닿으려고 품목명을 비워야 한다. 그래서 2단계 동작을 5단계 원문이 말하는 결과 상태(품목명 비움)에 맞췄고 기대값은 바꾸지 않았다. 시험이 계획에 맞추려고 계획 문서를 바꿀 필요는 없다고 판단했다. 다만 `impl/TASK-0d.md` 미결 사안이 제시한 두 길(원문 고치기, 2단계에 비우기 동작 더하기) 가운데 뒤의 것을 시험 쪽에서 택했고, `context/TASK-1.md` 2단계 원문에는 비우기가 글자로 없다. 원문 2단계 보강은 아래 미결 사안 표에 올렸다.
  - 빈 선택지는 `chooseMapping(panel, '품목명', '')` 으로 고른다. 지원 모듈 `locateMappingRow` 가 `value === ''` 인 option 을 찾는다. 지원 모듈(`support/**`)은 2절 목록 밖이라 고치지 않았고 `convertOrderNew` 의 기존 `mapping` 인자로 넘긴다.
- 남은 위험:
  - 빈 선택지의 option value 가 `''` 라는 것은 TASK-1 구현 위에서 시험이 통과한 것으로만 확인했다(QA 는 구현 코드를 읽지 않는다). 구현이 빈 선택지를 다른 값으로 바꾸면 이 단계가 「선택지가 있어야 한다」 단언으로 red 가 된다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-i3-001 2단계 원문에 「품목명은 비워 둔다」 가 없어 시험 동작과 원문이 글자로 어긋난다 | 테스트 계획 작성자 | 다음 계획 갱신 때 2단계 원문에 품목명 비우기를 더한다. 시험은 이미 그 동작을 한다 |

## 1. 가정·전제

- A1: 원 task 는 TASK-1(PR #18)이다. 엔지니어 워커가 적은 정지 이유는 「QA 소유 인수 시험 TC-i3-001 2단계에 품목명 비워 두기 선택만 넣으면 되는 정지」 다.
- A2: frontmatter 에 `test-fix-base:` 가 없어 worktree 와 PR base 는 epic root(`origin/epic/order-excel-courier-converter-i3`, 50a54d5)다.
- A3: 시험 파일은 epic root 와 PR #18 head(d021caf) 사이에 차이가 없다(`git diff --stat origin/epic/order-excel-courier-converter-i3 d021caf -- apps/web/test/` 빈 출력). 그래서 고친 파일을 그대로 일회 worktree 에 옮겨 확인했다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/test/acceptance/i3-export.test.ts` | TC-001 2단계 `convertOrderNew` 호출에 `mapping: [...ORDER_MAPPING, ['품목명', '']]` 을 넘기고 `ORDER_MAPPING` 을 import 한다 |
| `.planning/epics/order-excel-courier-converter-i3/impl/TASK-3.md` | 이 문서 |

## 3. Commit 로드맵

- batch 1: 시험 수정과 이 문서를 한 커밋으로 올린다.

## 4. 검증 매핑

| V | 게이트 | 확인 방법 |
|---|---|---|
| V1 | static | 6절 「계획 원문 대조」 표 |
| V2 | integration | PR #18 head 일회 worktree 에서 `npx vitest run test/acceptance/i3-export.test.ts` |
| V3 | static | `git diff --stat origin/epic/order-excel-courier-converter-i3` 가 2절 두 파일뿐 |

## 5. 리스크·트레이드오프

- 2절 판정 요약의 「남은 위험」 과 같다. 지원 모듈에 「비워 두기」 전용 도우미를 두는 편이 읽기 쉽지만 2절 범위 밖이라 두지 않았다.

## 6. 자가검증 기록

계획 원문 대조(V1):

| 바꾼 시험 줄 | 따르는 계획 원문(`context/TASK-1.md` TC-order-excel-courier-converter-i3-001) |
|---|---|
| 2단계 `mapping: [...ORDER_MAPPING, ['품목명', '']]` 중 `ORDER_MAPPING` 네 짝 | 2단계: 「받는분성명←수취인명, 받는분전화번호←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호 로 정하고」 |
| 같은 줄의 `['품목명', '']`(품목명 비움) | 5단계: 「`mappings.to_courier` 의 `pairs` 가 2단계에서 정한 네 짝(+ 품목명 `source: null`)」 |
| 5단계 기대값 `SMARTSTORE_CJ_COURIER_MAPPING` | 바꾸지 않음(같은 5단계 원문) |

V2 일회 worktree 확인:

- `git fetch origin pull/18/head` 뒤 `git worktree add --detach .worktrees/wt-order-excel-courier-converter-i3-TASK-3-base FETCH_HEAD`(d021caf). 고친 시험을 Edit 로 옮기고 `cd apps/web && npm ci --prefer-offline && npx playwright install chromium && npm run build:acceptance` 뒤 `npx vitest run test/acceptance/i3-export.test.ts`.
- 결과 줄: `Test Files  1 passed (1)`, `Tests  3 passed (3)`. TC-order-excel-courier-converter-i3-001(45.8초)·010·002 모두 통과했다.
- 이 파일에는 골든이 없어 다시 뽑은 파일이 없다. 일회 worktree 는 시험 수정을 Edit 로 되돌린 뒤 `git worktree remove` 로 지웠다(커밋 없음).

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 위 계획 원문 대조 표<br>V2 충족(대체 실행) · integration PR #18 head 일회 worktree 에서 `npx vitest run test/acceptance/i3-export.test.ts` 3건 통과. 게이트 래퍼는 인수 시험을 빼고 돌아서 이 시험은 직접 돌렸다. PR #18 head 는 이미 epic root 를 합친 머지 커밋(d021caf)이라 epic root 와 따로 합치지 않았다(A3)<br>V3 충족 · static 변경 파일이 2절 두 파일뿐<br>래퍼 끝 줄: `GATE_VERIFY_RESULT=green checks=5 sha=50a54d5 tree=085c5546f9aabb99eb68ac2189c6d6ed6f1a7b49 tests=unset`(래퍼 게이트는 인수 시험을 빼고 돈다) | skip: graphify MCP 가 `CONNECTION_CLOSED`. 시험 파일 하나의 호출 인자만 바뀌어 공용 심볼 변경 0 | 고치기 전 시험이 TASK-1 구현 위에서 red 였다는 것은 원 task 워커의 정지 보고(PR #18)가 근거다. 이 세션에서는 고친 판만 돌렸다 | - 테스트: apps/web/test/acceptance/i3-export.test.ts ← V2 — 바꾼 케이스 1개(TC-order-excel-courier-converter-i3-001 변환 결과에서 저장된 모든 짝의 열 맞춤 파일을 내려받는다) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(품목명 비움)·화면 동작 1<br>- 테스트 이름: 바꾸지 않음<br>- 케이스 판단: 새 케이스 0, 기존 TC-001 의 2단계 동작만 바뀜<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- qmd 색인이 이 저장소에 0건이라 Grep·Read 로 갈음했다.
