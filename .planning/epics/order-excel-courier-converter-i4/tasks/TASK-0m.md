<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: order-excel-courier-converter-i4
task-id: TASK-0m
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·0c·0d)가 모두 epic root 에 머지된 뒤에 구현 웨이브를 연다(ADR-0009 2.3). 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.

- 연결되는 brief 능력 (Capability): 진입 웨이브에서 구현 웨이브로 가는 전이
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-1 과 TASK-2 가 함께 ready 가 된다. 진입 웨이브는 TASK-0a 와 TASK-0c 가 나란히, 그 뒤 TASK-0d 가 머지된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음(코드 변경 없음)
- 명시적 제외 (non-goals): 모든 코드 변경
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음

## 3. 의존성

- 선행 task: TASK-0a, TASK-0c, TASK-0d
- 외부 자원·결정: 진입 웨이브 PR 머지

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0c·TASK-0d 의 PR 이 모두 `epic/order-excel-courier-converter-i4` 에 머지됐다(L0 가 머지 기록으로 확인한다).
- [ ] V2: 머지된 epic root 에서 테스트 실행 환경 잠금 기록(TC 별 시험 수)이 만들어졌고 TC-order-excel-courier-converter-i4-001·002·003·004·005·007·008·009·010 이 각각 1개다.

## N. Notes

_N/A_
