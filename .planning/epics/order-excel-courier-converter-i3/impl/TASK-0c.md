<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i3
task-id: TASK-0c
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-0c.md
  - .planning/epics/order-excel-courier-converter-i3/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI job 이름 앞머리를 CIC-0011~0015 로 바꾼다

## 판정 요약

- 바꾸는 것: `.github/workflows/ci.yml` 의 job `name` 다섯과 파일 머리 주석의 ADR 참조(ADR-0002 → ADR-0003).
- 지금 판정할 것:
  - D1. V5 는 바뀐 경로가 `ci.yml` 하나라고 적었지만 인프라 워커 규칙이 이 구현 문서를 이 task 소유 경로로 커밋하게 한다. 이전 증분 TASK-0c 도 구현 문서를 함께 커밋했다. 그래서 diff 에는 이 문서가 더 들어간다. 앱·설정 파일은 `ci.yml` 하나뿐이다.
- 남은 위험: 원격 GitHub Actions 에서 돌려 보지 않았다(`on:` 이 `workflow_dispatch` 뿐이다). 명령은 바꾸지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. 작은 변경 예외: 바꿀 파일이 하나고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 고친다.
- A2. job id·`on:`·`run:`·리포트 업로드 단계는 그대로 둔다(task 2절).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 수정 | job 이름 앞머리를 CIC-0011~0015 로, 머리 주석 ADR 참조를 ADR-0003 으로 | read |

## 3. commit 로드맵

- batch 1: `ci.yml` 과 이 문서를 한 커밋으로 둔다.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | job `name` 다섯 확인, `CIC-0006`~`CIC-0010` 검색 0건 |
| V2 | job 마다 검사 `run:` 을 context 사본 명령과 견준다 |
| V3 | `ultra.config.json` gates 의 테스트 명령과 `unit` job 명령을 견준다 |
| V4 | `on:` 아래 키 확인 |
| V5 | `git diff --name-only` |

## 6. 자가검증 기록

### batch 1

- 테스트: 없음(설정 파일만 바꾼다. 새로 쓴 시험 없음)
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3` → `GATE_VERIFY_RESULT=green checks=5`
- V1: `typecheck`=`CIC-0011 타입 검사`, `lint`=`CIC-0012 린트`, `unit`=`CIC-0013 단위 시험`, `build`=`CIC-0014 정적 빌드`, `acceptance`=`CIC-0015 acceptance 인수 시험`. `CIC-0006`~`CIC-0010` 과 `ADR-0002` 는 파일에서 0건이다. job id 는 그대로다.
- V2: 검사 단계 `run:` 넷이 사본 명령과 같다. `build` job 은 설치 단계 `cd apps/web && npm ci` 뒤에 `cd apps/web && npm run build` 를 돌려 같은 일을 한다. 이번에 바꾸지 않았다.
- V3: `ultra.config.json` gates 의 테스트 줄이 `unit` job 의 `run:` 과 글자 그대로 같다. 고치지 않았다.
- V4: `on:` 아래는 `workflow_dispatch:` 하나다. `pull_request`·`push` 는 파일에 없다.
- V5: 바뀐 경로는 `.github/workflows/ci.yml` 과 이 구현 문서다(판정 요약 D1).

### 재개 확인 (2026-11-18, CI 단위 시험 red 막힘 뒤)

- 막힘 근거: 옛 head `5dcb280` 의 `CIC-0013 단위 시험` job 에서 `lib/excel/decrypt.test.ts > unlockWorkbook` 이 실패했다.
- 지금 head 는 하네스가 epic root(`279497d`, TASK-0a 머지)를 합친 `797b1dd` 다. `git diff --stat 5dcb280 797b1dd` 에 `decrypt.test.ts`·`lib/excel/decrypt.ts` 는 없다. 이 task 의 diff(`ci.yml`)도 시험 코드를 건드리지 않는다.
- `unlockWorkbook` 묶음은 `{ timeout: 30_000 }` 을 건 CPU 무거운 암호 해제 시험이다. 같은 코드로 다시 돌리니 통과했다. 드레인 워커 둘이 동시에 게이트를 돌릴 때 부하로 시간을 넘긴 것으로 판단하고 ci.yml·시험은 고치지 않았다(시험 코드는 이 task 범위 밖).
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3` → `GATE_VERIFY_RESULT=green checks=5 sha=797b1dd`
- 테스트: 없음(새로 쓴 시험 없음)
