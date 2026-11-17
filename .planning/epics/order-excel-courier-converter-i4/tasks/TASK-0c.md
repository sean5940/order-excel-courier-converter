<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: order-excel-courier-converter-i4
task-id: TASK-0c
deps: []
kind: scaffold
owner_function: infra
risk: low
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/context/TASK-0c.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0c: CI job 이름 앞머리를 CIC-0016~0020 으로 바꾸고 인수 시험 job 이 배포용 빌드 사본도 만들게 한다

## 1. 목적

ADR-0004 7절은 이전 증분과 같은 다섯 job 을 쓰고 CIC-ID 를 CIC-0016~0020 으로 새로 매겼다. CI 체크의 코드 앵커는 job `name` 앞머리라(추적 스키마 `[relations.anchored-by]` CIC→JOB) `.github/workflows/ci.yml` 의 job 이름을 새 번호로 바꿔야 S4b needs 가 선다. 인수 시험 job 명령은 CIC-0020 대로 운영 주소를 넘긴 배포용 빌드를 `.ultra/out-release` 로 옮겨 둔 뒤 시험 빌드를 만든다. CI 정의는 인프라 소유라 이 task 가 한다.

- 연결되는 brief 능력 (Capability): ADR-0004 7절 CIC-0016~0020, N절 「CIC 번호」
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자 기능은 없다. CI 정의의 job 다섯이 `CIC-0016`~`CIC-0020` 앞머리 이름을 갖고 명령은 ADR-0004 7절과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 만
- 바꿀 것:
  - job `name` 다섯: `typecheck` → `CIC-0016 타입 검사`, `lint` → `CIC-0017 린트`, `unit` → `CIC-0018 단위 시험`, `build` → `CIC-0019 정적 빌드`, `acceptance` → `CIC-0020 acceptance 인수 시험`.
  - acceptance job 의 「인수 시험」 단계 `run:` 을 context/TASK-0c.md 의 CIC-0020 명령 그대로로 바꾼다(배포용 빌드 → `.ultra/out-release` 복사 → 시험 빌드 → 에뮬레이터 안 vitest).
  - 파일 머리 주석의 ADR 참조를 ADR-0004 7절로 고친다.
- 그대로 둘 것: job id 다섯, `on:` 의 `workflow_dispatch` 만(`pull_request`·`push` 를 넣지 않는다, ADR-0049), 필수 job 넷의 `run:` 명령(이미 ADR-0004 7절과 같다), acceptance job 의 Java 21 준비와 리포트 업로드(`if: always()`, artifact `ultra-acceptance-report`).
- 명시적 제외 (non-goals): 앱 코드·`package.json`(TASK-0a), 인수 시험(TASK-0d), `ultra.config.json`(git 이 추적하지 않는 드레인 설정이라 PR 로 바꾸지 않는다. 이미 있다), `.tool-versions`·`firebase.json`·`.gitignore`(바꿀 것이 없다. `.ultra`·`out`·`firestore-debug.log` 는 이미 무시된다)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 필수 job 넷의 명령. 하네스가 로컬에서 이 정의의 `run:` 단계를 돌린다.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i4` 다.

- [ ] V1: `.github/workflows/ci.yml` 의 job 다섯의 `name` 이 각각 `CIC-0016`·`CIC-0017`·`CIC-0018`·`CIC-0019`·`CIC-0020` 으로 시작하고 `CIC-0011`~`CIC-0015` 글자가 파일에 없다. job id(`typecheck`·`lint`·`unit`·`build`·`acceptance`)는 그대로다.
- [ ] V2: 필수 job 넷의 검사 단계 `run:` 이 context/TASK-0c.md 의 ADR-0004 7절 명령과 같은 일을 한다: `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build`(설치 단계 `cd apps/web && npm ci` 뒤의 `npm run build` 단계와 합쳐 같은 일을 하면 된다). 단위 시험 명령은 인수 시험을 빼는 꼴이다(`--exclude 'test/acceptance/**'`, plan-infra-05).
- [ ] V3: 위 단위 시험 명령이 저장소 루트 `ultra.config.json` 의 `gates` 의 테스트 명령과 글자 그대로 같다(읽기만 한다. 다르면 고치지 말고 PR 본문에 적는다). 인수 시험 job id 는 `acceptance` 로 이름에 acceptance 가 들어 비필수다.
- [ ] V4: acceptance job 「인수 시험」 단계의 `run:` 이 context/TASK-0c.md 2절 CIC-0020 명령과 글자 그대로 같다. `SDLC_SITE_URL=https://songjang-excel.web.app` 빌드 뒤 `cp -R out .ultra/out-release` 가 시험 빌드보다 앞에 있다.
- [ ] V5: `on:` 아래 키가 `workflow_dispatch` 하나뿐이다.
- [ ] V6: `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 가 `.github/workflows/ci.yml` 하나다.

## N. Notes

- 대상 저장소에 이미 CI 정의가 있어 sdlc-plan 의 「CI 가 없을 때만 TASK-0c」 조건에는 들지 않는다. 그래도 이 task 를 둔 까닭은 ADR-0004 N절이 job 이름 앞머리를 새 CIC 번호로 바꾸라고 정했고 CIC-0020 명령이 바뀌었으며 그 파일이 인프라 소유(Product `pipeline.yaml` `owns.infra.source`)라 엔지니어·QA task 가 고치면 `scope_violation foreign_owned` 이기 때문이다(이전 증분과 같은 꼴).
- ADR-0004 7절과 N절 사본은 `context/TASK-0c.md` 에 있다.
- 이전 증분 에픽은 S6 를 마쳐 옛 CIC-0011~0015 앵커를 다시 보지 않는다(ADR-0004 N절).
- `npm run build:acceptance`(TASK-0a 가 두 빌드로 바꾼다)와 CIC-0020 명령은 같은 산출물을 만든다. CI 명령은 ADR 글자대로 두고 package 스크립트로 바꾸지 않는다.
