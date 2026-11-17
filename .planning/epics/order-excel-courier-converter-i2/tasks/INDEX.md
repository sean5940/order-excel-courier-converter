<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: order-excel-courier-converter-i2
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
related:
  - .planning/epics/order-excel-courier-converter/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# order-excel-courier-converter-i2 — Task Index

## 1. 개요

lite 증분 하나(AC 여덟·화면 셋)를 이렇게 나눴다. 진입 웨이브는 셋이다: TASK-0a 스텁·시험 의존성·린트, TASK-0c CI job 이름 번호, TASK-0d 인수 시험과 이전 시험 Key 옮기기. 그 뒤 머지 게이트 TASK-0m 이 있고, 구현 task 는 둘이다: TASK-1 은 암호 파일 열기와 짝 저장본을 두 변환 화면에 붙이고, TASK-2 는 매핑 관리 화면·사전 등록 파생 이벤트·검색어를 맡으며 통합 확인도 한다. 게이트를 뺀 task 는 다섯이다(lite 상한). 승인된 ADR-0002(Web Crypto Agile 복호, 짝 저장본 `oecc.mappings.v2`), UXDR-0003·0001 을 따른다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync order-excel-courier-converter-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify order-excel-courier-converter-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 두 번째 증분 인터페이스 스텁·시험 의존성·린트 규칙 | todo | _N/A_ | 7 |
| [TASK-0c](./TASK-0c.md) | CI job 이름 앞머리를 이번 증분 CIC 번호로 바꾼다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 두 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key 옮기기 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 암호 파일 열기와 짝 저장본(v2)을 두 변환 화면에 붙인다 | todo | TASK-0m | 9 |
| [TASK-2](./TASK-2.md) | 매핑 관리 화면·사전 등록 파생 이벤트·검색 노출과 통합 확인 | todo | TASK-0m, TASK-1 | 8 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

## N. Notes

배정 요약:

| 항목 | task |
|---|---|
| REQ-001·002·003·005·006, UX-i2-01·02 | TASK-1 |
| REQ-004, UX-i2-03, REQ-002(`multi_market_preregister` 매개변수) | TASK-2 |
| TC-i2-001~011 작성(authors, red-first) | TASK-0d |
| TC-i2-001·002·003·004·005·008·009·010·012 검증(tested-by) | TASK-1 |
| TC-i2-006·007·011·013 검증(tested-by) | TASK-2 |
| ADR-0002 6절 새 심볼 스텁, `xlsx-populate` devDependency·타입 선언, ESLint `no-console`·`xlsx-populate` import 금지, `/mappings` 껍데기 | TASK-0a |
| CI job 이름 CIC-0006~0010 | TASK-0c |
| 이번 증분 인수 시험·도우미, 이전 증분 인수 시험 Key 옮기기와 TC-…-007 지우기 | TASK-0d |

- AC 커버리지: must AC 여덟이 모두 tested-by TC 로 덮인다. AC-001(TC-001·010·012)·002(TC-002)·003(TC-003)·004(TC-004·009)·005(TC-005)·008(TC-008)은 TASK-1, AC-006(TC-006)·007(TC-007)은 TASK-2 다. AC-003 은 TASK-2 의 TC-011·013 도 함께 본다. EVT 일곱은 모두 TASK-0d 가 쓰는 인수 시험의 TC 로 관측된다(plan-qa-06): EVT-01~06 은 TC-001~005·008~010, EVT-07 은 TC-011.
- TC-012 는 device_manual 이고 `phase` 가 없다. 그래서 S5 가 사람 서명을 기다린다. TC-013 은 `phase: post_deploy` 다.
- 구현 task 둘을 나란히 두지 못한 까닭: lite 경로는 구현 task 를 둘까지만 둔다. 그런데 TC-006·007 은 매핑 관리 화면(`/mappings`)에서 고치거나 지운 결과를 변환 화면(`/`)의 짝 고르기와 저장한 매핑 적용으로 확인한다. 두 화면을 서로 다른 task 에 두고 나란히 돌리면 어느 쪽도 그 TC 를 혼자 green 으로 만들 수 없다(plan-qa-07). 그래서 TASK-2 를 통합 흐름 task 로 두고 TASK-1 에 기대게 했다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1 → TASK-2). TASK-2 는 몸집이 작게 잡혀 있다(화면 하나와 라이브러리 두 파일).
- TASK-0c 를 둔 까닭: 대상 저장소에는 이미 CI 정의가 있어 「CI 가 없을 때만 TASK-0c」 조건에 들지 않는다. 그래도 ADR-0002 7절·N절이 같은 다섯 job 의 `name` 앞머리를 CIC-0006~0010 으로 바꾸라고 정했다. CIC 앵커(`anchored-by` JOB)가 그 이름에서 나오고 `.github/workflows/` 는 인프라 소유라 infra task 로 두었다. 명령은 바꾸지 않는다. `ultra.config.json` 은 이 task 에 배정하지 않는다.
- TASK-0d 가 인수 시험을 쓰는 까닭: lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 둔다(이전 증분 S4a 게이트 `task_owns_check` 지적). test-plan 이 integration 층을 배정해 TASK-0d 조건에도 든다. 인수 시험을 필수 체크에서 빼는 명령(`--exclude 'test/acceptance/**'`)은 TASK-0a V2 가 본다(plan-infra-07).
- 이전 증분 시험을 옮기는 순서: 이번 증분은 변환 화면의 `data-ux-key` 를 새 접두로 바꾸고(ADR-0002 2절 「UX Key」), TASK-1 이 `saveMapping`·`matchSaved` 를 없앤다. 그래서 그 시험을 옮기는 QA 일(TASK-0d)을 진입 웨이브에 두어 엔지니어 task 보다 앞에 놓았다. 옮긴 이전 시험은 TASK-0d 뒤 red 이고 TASK-1 V2 가 green 으로 되돌아왔는지 본다. TASK-0a 는 이전 동작을 그대로 두어 진입 웨이브 동안 이전 화면이 깨지지 않게 했다.
- 웹 venture 기본 일: 동의 배너·바닥 법적 링크·sitemap·robots·llms.txt 는 이전 증분에 이미 있다. 이번 증분에서 바꾸는 것은 `/` 검색어와 `/mappings` noindex(TASK-2), 새 지표 이벤트(TASK-1·TASK-2)다. `seo_static` 0건(`--no-faq`)과 `ui_lint` 0건은 통합 task TASK-2 의 V4·V5 가 본다. 운영 빌드 명령(release.json `build.command`)은 이미 `ultra.config.json` `gates` 의 마지막 줄이다(ADR-0002 N절의 다섯 줄).
- `ultra.config.json`: 작업 디렉토리 루트에 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 이 세션은 읽기 전용 격리라 링크 대상을 열지 못했고 고치지도 않았다. gates 는 ADR-0002 N절이 적은 다섯 줄이고 인수 시험을 뺀 꼴이다. task V 명령은 이전 증분 V 와 같은 꼴로 썼다(`cd apps/web && npm run build:acceptance`·`npm run test:acceptance`·`npx tsc`·`npx eslint`·`npx vitest`·`npm ci && npm run build`·`ui_lint.py`·`seo_static.py`·`web_shot.py`). 단계 루프의 `ultra_config_check` 가 받지 않는 명령이 있으면 WARNING 으로 알린다.

열린 점(S4b 전에 모델이나 사람이 Product 설정으로 닫는다. 이 세션은 Product 를 쓰지 못한다):

- Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 를 더한다. 지금 값 `["test/", "integration_test/"]` 로는 TC 앵커(`apps/web/test/acceptance/`)가 잡히지 않아 S4b needs(`anchored-by`)가 막힌다(ADR-0002 N절, test-plan 4절).
- 실제 스마트스토어 암호 주문 엑셀의 암호 방식 확인(TC-012, ADR-0002 N절 「사람 확인 요청」). S5 전에 사람이 서명한다. unsupported 면 Standard 지원(ADR-0002 4절 B)을 다음 증분 결정으로 올린다.
