<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: order-excel-courier-converter
task-id: TASK-0c
deps: [TASK-0a]
kind: scaffold
owner_function: infra
risk: low
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI 골격(로컬에서 도는 job 정의)과 Firebase 설정

## 1. 목적

대상 저장소에 CI 가 없다. 하네스가 필수 job 을 로컬에서 돌릴 때 읽는 job 정의를 만든다(ADR-0049, ADR-0001 7절). Firebase 설정 파일(호스팅·응답 헤더·Firestore 규칙 경로·에뮬레이터)도 인프라 소유라 이 task 가 만든다. 인수 시험 실행(`firebase-tools emulators:exec`)이 이 파일을 읽는다.

- 연결되는 brief 능력 (Capability): ADR-0001 7절 CI 체크 CIC-0001~0005, ADR-0001 3절 Risks 둘째·넷째 줄(CSP 헤더, `firestore.rules` 를 hosting 과 함께 배포)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 하네스가 `.github/workflows/ci.yml` 의 필수 job 넷을 로컬에서 돌려 PR 을 판정하고, Firestore 에뮬레이터가 저장소 루트 `firebase.json` 설정으로 뜬다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.github/workflows/ci.yml`
  - `firebase.json`
- `ci.yml` 내용:
  - `on:` 에는 `workflow_dispatch` 만 둔다. `pull_request`·`push` 를 넣지 않는다.
  - job id 와 `run:` 은 ADR-0001 7절 그대로다: `typecheck`(CIC-0001), `lint`(CIC-0002), `unit`(CIC-0003), `build`(CIC-0004), `acceptance`(CIC-0005, 비필수). job `name` 앞머리에 CIC-ID 를 둔다(예: `name: CIC-0001 타입 검사`. 코드 앵커).
  - `uses:` 단계(checkout·setup-node·setup-java)는 로컬 실행이 건너뛴다. 런타임 판은 TASK-0a 가 저장소 루트 asdf 런타임 판 파일에 적은 `java zulu-21.54.109` 에 기댄다. 이 task 는 그 파일을 고치지 않는다.
  - `acceptance` job 은 실패해도 `apps/web/.ultra/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올리는 단계(`if: always()`)를 둔다.
- `firebase.json` 내용(context/TASK-0c.md 4절 사본 그대로):
  - `hosting.public` 은 `apps/web/out`, `hosting.site` 는 `songjang-excel`(release.json `site`), 확장자 없는 경로가 `<경로>/index.html` 로 열리게 `cleanUrls` 를 켠다.
  - `hosting.headers` 의 모든 경로(`**`)에 `Content-Security-Policy` 를 둔다. `connect-src` 는 ADR-0001 3절 Risks 둘째 줄 값 그대로다. `script-src` 에 `'self'`·`https://www.googletagmanager.com` 과 Next 정적 내보내기 인라인 스크립트가 돌 값(`'unsafe-inline'`)을 둔다.
  - Firestore 규칙 칸은 저장소 루트의 규칙 파일(TASK-0a 가 만든 스텁, TASK-2 가 채운다)을 가리킨다(값은 4절 V5).
  - `emulators.firestore.port` 는 8080, `emulators.ui.enabled` 는 false.
  - `.firebaserc` 는 만들지 않는다. 배포 프로젝트는 S6 가 release.json `project` 로 넘긴다.
- 명시적 제외 (non-goals): `ultra.config.json`(git 이 추적하지 않는 파일. S4a 가 만들었고 이 task 는 읽기만 한다), 앱 코드·시험, 런타임 판 파일, Firestore 규칙 본문
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 의 앱 package 스크립트(엔지니어 소유, 고치지 않는다)

## 3. 의존성

- 선행 task: TASK-0a(job 명령이 도는 앱과 스크립트, `firestore.rules` 스텁)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1: `.github/workflows/ci.yml` 의 `on:` 키가 `workflow_dispatch` 하나뿐이다(`pull_request`·`push` 문자열이 그 파일에 없다).
- [ ] V2: job `typecheck`·`lint`·`unit`·`build`·`acceptance` 의 테스트·검사 `run:` 줄이 context/TASK-0c.md 의 ADR-0001 7절 사본 명령과 글자 그대로 같다. `unit` 은 `--exclude 'test/acceptance/**'` 를 담아 인수 시험을 빼고, 인수 시험을 도는 job 은 이름에 acceptance 가 든 `acceptance` 하나뿐이다.
- [ ] V3: 저장소 루트 `ultra.config.json` 의 `gates` 가운데 테스트 명령(`npx vitest run --exclude 'test/acceptance/**' …`)이 `unit` job 의 `run:` 과 같고, `gates` 의 타입 검사·린트·빌드 명령이 `typecheck`·`lint`·`build` job 명령과 같다. 다르면 PR 본문에 어긋난 줄을 적고 `ultra.config.json` 은 고치지 않는다.
- [ ] V4: 필수 job 넷의 명령 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm run build` 을 저장소 루트에서 차례로 돌려 모두 종료 코드 0 이다.
- [ ] V5: `firebase.json` 을 JSON 으로 읽어 `hosting.public` 이 `apps/web/out`, `firestore.rules` 가 `firestore.rules`, `emulators.firestore.port` 가 8080 이고 `Content-Security-Policy` 헤더 값의 `connect-src` 지시어가 `'self' https://firestore.googleapis.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com` 와 같다.
- [ ] V6: `cd apps/web && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "true"` 가 종료 코드 0 이다(에뮬레이터가 이 설정으로 뜬다. Java 는 `.tool-versions` 의 21).
- [ ] V7: `git diff --name-only epic/order-excel-courier-converter...HEAD` 가 `.github/workflows/ci.yml`·`firebase.json` 둘뿐이다.

## N. Notes

- stack_references: ~/.ai-config/references/infra/firebase-gcp.md
- ADR-0001 7절·N절·3절 Risks 사본과 `firebase.json` 꼴은 `context/TASK-0c.md` 에 있다.
- `acceptance` job 의 명령은 ADR 그대로 환경값 접두를 쓴다(workflow 안 셸이다). 같은 값이 `apps/web/package.json` 의 `build:acceptance` 스크립트에도 있다.
- `firebase.json` 을 TASK-0a 에서 이 task 로 옮겼다. Product `pipeline.yaml` 의 `owns.infra.source` 가 `firebase.json`·`.firebaserc` 를 인프라 소유로 둔다(S4a 게이트 `task_owns_check` 반복 1 지적).
