<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: order-excel-courier-converter-i4
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
related:
  - .planning/epics/order-excel-courier-converter-i3/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# order-excel-courier-converter-i4 — Task Index

## 1. 개요

lite 증분 하나(AC 일곱·화면 하나)를 이렇게 나눴다. 진입 웨이브는 셋이다: TASK-0a 스텁·`PreregisterFeature`·`feature` 열거값·배포용 빌드 사본을 만드는 인수 시험 빌드 스크립트, TASK-0c CI job 이름 번호와 인수 시험 job 명령, TASK-0d 인수 시험과 이전 시험 옮기기. 그 뒤 머지 게이트 TASK-0m 이 있고, 구현 task 둘은 나란히 돈다: TASK-1 은 견본 매핑 안내 패널·그 자리의 이메일 사전 등록·파생 이벤트·품목명 「비워 두기」 를 주문→택배 변환 화면에 붙이고, TASK-2 는 배포 전 검사 `scripts/release-check.mjs` 를 채운다. 게이트를 뺀 task 는 다섯이다(lite 상한). 승인된 ADR-0004, UXDR-0005·0004·0003·0001 을 따른다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync order-excel-courier-converter-i4     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify order-excel-courier-converter-i4   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 네 번째 증분 인터페이스 스텁·기능 이름 preset_mapping 타입·배포용 빌드 사본을 만드는 인수 시험 빌드 스크립트 | todo | _N/A_ | 7 |
| [TASK-0c](./TASK-0c.md) | CI job 이름 앞머리를 CIC-0016~0020 으로 바꾸고 인수 시험 job 이 배포용 빌드 사본도 만들게 한다 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 네 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 품목명·기대 출처·허용 키·이벤트 순서 옮기기 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 견본 매핑 안내 패널과 그 자리의 이메일 사전 등록(preset_mapping), 파생 이벤트, 품목명 「비워 두기」 를 주문→택배 변환 화면에 붙인다 | todo | TASK-0m | 9 |
| [TASK-2](./TASK-2.md) | 배포 전 검사 scripts/release-check.mjs 로 운영 주소 없이 만든 빌드를 막는다 | todo | TASK-0m | 7 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1  ‖  TASK-2
```

## N. Notes

배정 요약:

| 항목 | task |
|---|---|
| REQ-001·002·003·005, UX-i4-01 | TASK-1 |
| REQ-004 | TASK-2 |
| TC-i4-001·002·003·004·005·007·008·009·010 작성(authors, 008 만 baseline green) | TASK-0d |
| TC-i4-001·002·003·004·007·009·010 검증, TC-i4-011(배포 뒤 서명) | TASK-1 |
| TC-i4-005·008 검증, TC-i4-006(배포 뒤 서명) | TASK-2 |
| ADR-0004 6절 새 심볼 스텁, `PreregisterFeature`, `sanitizeParams` `feature` 열거값 셋, `build:acceptance` 두 빌드 | TASK-0a |
| CI job 이름 CIC-0016~0020, acceptance job 명령 CIC-0020 | TASK-0c |
| 이번 증분 인수 시험·도우미, 이전 시험의 품목명 「비워 두기」·i3-008 기대 출처·허용 키 아홉·이벤트 순서 옮기기 | TASK-0d |

- AC 커버리지: must AC 넷과 should AC 셋이 모두 tested-by TC 로 덮인다. AC-001(TC-001·010)·002(TC-002·009)·003(TC-003, 배포 뒤 TC-011)·004(TC-004, 배포 뒤 TC-011)·007(TC-007)은 TASK-1, AC-005(TC-005)·006(TC-008, 배포 뒤 TC-006)은 TASK-2 다.
- EVT 여섯은 모두 TASK-0d 가 쓰는 인수 시험의 TC 로 관측된다(plan-qa-06): EVT-01 `preset_offer`(TC-001·002·004·009·010), EVT-02 `preset_request`(TC-002·004), EVT-03 `preset_preregister`(TC-003·004), EVT-04 `preregister_submit`(TC-003·004), EVT-05 `offer_convert`(TC-009), EVT-06 `convert_complete`(TC-002·009). 배포 뒤 TC-011 이 EVT-01~04 를 운영에서 다시 본다.
- TC-006·011 은 device_manual·`phase: post_deploy` 라 S5 를 막지 않는다.
- 구현 task 둘을 나란히 둔 까닭과 가른 선: 견본 매핑 패널·사전 등록·파생 이벤트·「비워 두기」 는 모두 `ConvertScreen`·열 맞추기 패널을 함께 고치고, 한 시험이 패널 → 사전 등록 → 변환을 지나므로(TC-002·004·009) 화면으로 쪼개지 않고 TASK-1 하나에 두었다. 배포 전 검사(TC-005·008)는 `apps/web/scripts/release-check.*` 만 고쳐 파일·시험이 겹치지 않아 TASK-2 로 떼어 TASK-0m 바로 뒤에 나란히 세웠다.
- 통합 확인: 두 task 를 모두 기대는 통합 task 를 두지 않았다(lite 구현 task 상한 둘). `seo_static` 0건은 TASK-2 V4(배포용 빌드 사본을 운영 주소로), `ui_lint` 0건은 화면을 바꾸는 TASK-1 V6 이 본다. 인수 시험 전체 green 은 두 task 가 머지된 뒤 S5 가 본다.
- TASK-0c 를 둔 까닭: 대상 저장소에는 이미 CI 정의가 있어 「CI 가 없을 때만 TASK-0c」 조건에 들지 않는다. 그래도 ADR-0004 7절·N절이 같은 다섯 job 의 `name` 앞머리를 CIC-0016~0020 으로 바꾸고 acceptance job 명령을 두 빌드로 바꿨다. CIC 앵커(`anchored-by` JOB)가 그 이름에서 나오고 `.github/workflows/` 는 인프라 소유라 infra task 로 두었다. `ultra.config.json` 은 이 task 에 배정하지 않는다.
- TASK-0d 가 인수 시험을 쓰는 까닭: lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 둔다(이전 증분과 같다). test-plan 이 integration 층을 배정해 TASK-0d 조건에도 든다. 자동 TC 가 아홉이라 TASK-0p 로 나누지 않았다. 인수 시험을 필수 체크에서 빼는 명령(`--exclude 'test/acceptance/**'`)은 TASK-0a V2 가 본다(plan-infra-07).
- red-first 근거: TC-007 은 지금 「비워 두기」 가 원본 열 선택 상자 맨 앞에 있어(`components/convert/MappingPanel.tsx`) 1단계 「마지막 option」 단언에서 red 다. TC-005 는 스텁 CLI 가 종료 0 이라 1단계에서 red 다. TC-008 만 승인된 test-plan 의 `baseline: green` 이다.
- 운영 주소와 로컬 게이트: release.json `build.command`(`… && node scripts/release-check.mjs out`)는 운영 주소 없이는 일부러 실패하므로 `ultra.config.json` `gates` 의 마지막 줄로 두지 않는다. 게이트는 ADR-0004 N절대로 다섯 줄 그대로이고 마지막 줄은 `cd apps/web && npm ci && npm run build` 다. 운영 빌드와 같은 꼴의 검사는 TASK-2 V3(실패 쪽)와 TC-005(통과 쪽)가 본다.
- 이전 증분 발견 처리: i3-001 품목명·i3-008 기대 출처·`privacy.test.ts` 허용 키는 TASK-0d, `sanitizeParams` `feature` 열거값 단위 시험은 TASK-0a 가 같은 PR 에서 고친다(ADR-0004 6절 머리말). 공유 이미지 눈 확인은 TC-006(배포 뒤 서명)이다.
- `ultra.config.json`: 작업 디렉토리 루트에 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 이 세션은 읽기 전용 격리라 링크 대상을 열지 못했고 고치지도 않았다. gates 는 ADR-0004 N절이 적은 다섯 줄이고 인수 시험을 뺀 꼴이다. task V 명령은 이전 증분 V 와 같은 꼴로 썼다(`cd apps/web && npm run build:acceptance`·`npm run test:acceptance`·`npx tsc`·`npx eslint`·`npx vitest`·`npm ci && npm run build`·`ui_lint.py`·`seo_static.py`·`web_shot.py`). 새 명령은 TASK-2 V3 의 `cd apps/web && node scripts/release-check.mjs out` 하나다.

열린 점(S4b 전에 모델이나 사람이 설정으로 닫는다. 이 세션은 Product 와 `ultra.config.json` 을 쓰지 못한다):

- `tc_runners` 준비 단계: ADR-0004 N절은 `prepare` 를 CIC-0020 의 두 빌드와 사본 복사로 바꾸라고 했다. TASK-0a 가 `npm run build:acceptance` 를 두 빌드(배포용 → `.ultra/out-release` 복사 → 시험 빌드)로 바꾸므로, `prepare` 가 이미 `npm run build:acceptance` 를 부르면 고칠 것이 없다. `prepare` 가 빌드 명령을 직접 적고 있으면 CIC-0020 명령의 앞 부분(`… npm run build && rm -rf .ultra/out-release && mkdir -p .ultra && cp -R out .ultra/out-release && … npm run build`)이나 `npm run build:acceptance` 로 바꾼다. 안 바꾸면 TC-005·008 과 옮긴 i3-008 이 `.ultra/out-release` 없음으로 실패한다.
- 드레인 `allowlist` 에 TASK-2 V3 명령 `cd apps/web && node scripts/release-check.mjs out` 을 받는 규칙(`Bash(node scripts/release-check.mjs:*)`, `cd` 조각과 따로 매칭된다)이 없으면 더한다. 단계 루프 `ultra_config_check` 가 WARNING 으로 알린다.
- `firestore.rules` 소유: TASK-1 이 한 줄을 고친다(엔지니어). Product `pipeline.yaml` 의 `owns` 가 이 파일을 다른 역할에 두었으면 S4a 게이트 `task_owns_check` 가 알린다. 그때는 이 줄을 그 역할 task 로 옮겨야 한다.
- Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 없으면 더한다(ADR-0004 N절, test-plan 4절). 이전 증분에서 더했으면 닫힌 것이다.
