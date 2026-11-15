<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: order-excel-courier-converter
task-id: TASK-0c
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/tasks/TASK-0c.md
  - .planning/epics/order-excel-courier-converter/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0c CI 골격과 Firebase 설정

## 판정 요약

- 만드는 것: `.github/workflows/ci.yml`(job 다섯, `workflow_dispatch` 만)과 저장소 루트 `firebase.json`(호스팅·CSP 헤더·Firestore 규칙 경로·에뮬레이터).
- 지금 판정할 것:
  - D1. job 마다 검사 단계 앞에 `cd apps/web && npm ci` 단계를 하나 둔다. 로컬 실행은 의존성이 없는 임시 worktree 에서 job 을 돌리므로 설치 없이는 검사 명령이 돌지 않는다. 검사 단계의 `run:` 은 ADR-0001 7절 사본과 글자 그대로 같다(V2).
  - D2. `setup-node` 의 판은 22 로 적는다. 로컬 실행은 이 `uses:` 단계를 건너뛰어 판정에 영향이 없고, 원격 Actions 로 옮길 때만 쓰인다. `.tool-versions` 에 Node 판이 없어서(TASK-0a 남은 위험) 앱의 `@types/node` 22 에 맞췄다.
- 남은 위험: 원격 GitHub Actions 에서 실제로 돌려 보지 않았다(`on:` 이 `workflow_dispatch` 뿐이라 PR 로는 돌지 않는다).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. 작은 변경 예외: 바꿀 파일이 둘이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현한다.
- A2. 로컬 실행기(`~/.ai-config/scripts/sdlc/ci_workflow.py`)가 받는 꼴만 쓴다. `run:` 은 따옴표 없는 한 줄 스칼라(명령 안 `'`·`"` 를 그대로 두려고), 단계 `if:` 는 `always()`, `uses:` 는 건너뛰는 목록(checkout·setup-·upload-artifact)뿐이다.
- A3. `firebase.json` 은 context/TASK-0c.md 4절 계획 메모의 꼴을 그대로 옮긴다. `.firebaserc` 는 만들지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.github/workflows/ci.yml` | 신규 | CIC-0001~0005 job 정의 | read |
| `firebase.json` | 신규 | 호스팅·CSP·규칙 경로·에뮬레이터 | read |

## 3. commit 로드맵

- batch 1: 두 파일과 이 문서를 한 커밋으로 둔다.

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `ci.yml` 에서 `pull_request`·`push` 문자열 검색 0건 |
| V2 | job 마다 마지막 `run:` 을 context 사본 명령과 견준다 |
| V3 | context 3절 gates 와 job 명령을 견준다 |
| V4 | 게이트 래퍼(같은 명령 넷을 포함) green |
| V5 | `firebase.json` 값 확인 |
| V6 | `npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "true"` |
| V7 | `git diff --name-only` |

## 6. 자가검증 기록

### batch 1

- 테스트: 없음(설정 파일만 바꾼다. 새로 쓴 시험 없음)
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter` → `GATE_VERIFY_RESULT=green checks=5`
- V1: `on:` 아래 `workflow_dispatch:` 하나. `pull_request`·`push` 는 파일에 없다.
- V2: `typecheck`·`lint`·`unit`·`build`·`acceptance` 의 검사 `run:` 이 사본 명령과 같다. 인수 시험을 도는 job 은 `acceptance` 하나다.
- V3: gates 둘째~넷째 줄이 `typecheck`·`lint`·`unit` 과 같다. gates 마지막 줄은 `cd apps/web && npm ci && npm run build` 이고 `build` job 검사 단계는 `cd apps/web && npm run build` 다. job 은 앞 단계 `cd apps/web && npm ci` 를 따로 두어 같은 일을 하지만 줄 글자는 다르다. task 지시대로 `ultra.config.json` 은 고치지 않았다.
- V5: `hosting.public`=`apps/web/out`, `firestore.rules`=`firestore.rules`, `emulators.firestore.port`=8080, CSP `connect-src` 가 ADR 3절 값과 같다.
- V6: 그대로는 red 다. `npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "true"` 가 `Port 8080 is not open on localhost ... Could not start Firestore Emulator, port taken.` 로 끝났다(세 번 모두). 같은 출력에 hub 4400·logging 4500 도 이미 쓰여 있다고 나와서 이 머신에 다른 에뮬레이터 묶음이 떠 있는 것으로 판단했다(점유 프로세스를 보는 `lsof` 는 무인 권한에서 거부됐다). 설정 자체는 임시 탐침으로 확인했다: 포트만 8085 로 바꿔 같은 명령을 돌리자 `Firestore Emulator was started` → `Script exited successfully (code 0)` 로 끝났다. 탐침은 바로 8080 으로 되돌렸고 커밋에 들지 않는다.
- 로컬 CI 해석: `ci_workflow.py` 를 직접 돌려 보는 탐침은 무인 권한에서 거부됐다. 해석기 코드(`_scalar`·`_step`·`job_plan`)를 읽어 받는 꼴인지 대조했다. 따옴표 없는 한 줄 `run:`, `if: always()`, 건너뛰는 `uses:`(checkout·setup-node·setup-java·upload-artifact), job 키 `name`·`runs-on`·`steps` 만 쓴다.
- V7: 앱 파일 변경 없음. 바뀐 경로는 `.github/workflows/ci.yml`·`firebase.json` 과 이 구현 문서다.
