<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: active
epic-key: order-excel-courier-converter-i3
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
related:
  - .planning/epics/order-excel-courier-converter-i2/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# order-excel-courier-converter-i3 — Task Index

## 1. 개요

lite 증분 하나(AC 여덟·화면 셋)를 이렇게 나눴다. 진입 웨이브는 셋이다: TASK-0a 스텁·허용 매개변수 아홉·글꼴 devDependency·린트, TASK-0c CI job 이름 번호, TASK-0d 인수 시험과 이전 시험 옮기기. 그 뒤 머지 게이트 TASK-0m 이 있고, 구현 task 둘은 나란히 돈다: TASK-1 은 열 맞춤 파일 내려받기·들여오기와 저장 영구화 요청을 두 변환 화면과 관리 화면에 붙이고, TASK-2 는 글자 있는 Open Graph 이미지와 운영 주소 모으기, 배포 전 SEO 검사를 맡는다. 게이트를 뺀 task 는 다섯이다(lite 상한). 승인된 ADR-0003, UXDR-0004·0003·0001 을 따른다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync order-excel-courier-converter-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify order-excel-courier-converter-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 세 번째 증분 인터페이스 스텁·허용 매개변수 아홉·글꼴 devDependency·린트 규칙 | todo | _N/A_ | 7 |
| [TASK-0c](./TASK-0c.md) | CI job 이름 앞머리를 이번 증분 CIC 번호(0011~0015)로 바꾼다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 세 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key·허용 키 옮기기 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 열 맞춤 파일 내려받기·들여오기와 저장 영구화 요청을 두 변환 화면과 관리 화면에 붙인다 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 글자 있는 Open Graph 이미지와 운영 주소 한곳 모으기, 배포 전 SEO 검사 | todo | TASK-0m | 8 |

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
| REQ-001·002·003·004, UX-i3-01·02·03 | TASK-1 |
| REQ-005 | TASK-2 |
| TC-i3-001~013 작성(authors, red-first) | TASK-0d |
| TC-i3-001·002·003·004·005·006·007·010·011·012·013 검증(tested-by) | TASK-1 |
| TC-i3-008·009·014 검증(tested-by) | TASK-2 |
| ADR-0003 6절 새 심볼 스텁, 허용 매개변수 아홉과 값 거르기, `@fontsource/noto-sans-kr` devDependency, ESLint `@fontsource/*` import 금지 | TASK-0a |
| CI job 이름 CIC-0011~0015 | TASK-0c |
| 이번 증분 인수 시험·도우미, 이전 증분 인수 시험의 다시 올린 Key 옮기기와 허용 키 아홉 | TASK-0d |

- AC 커버리지: must AC 일곱과 should AC 하나가 모두 tested-by TC 로 덮인다. AC-001(TC-001·010)·002(TC-002)·003(TC-003·011)·004(TC-004)·005(TC-005)·006(TC-006·013)·007(TC-007·012)은 TASK-1, AC-008(TC-008·009, 배포 뒤 TC-014)은 TASK-2 다. AC-006 은 TASK-2 의 TC-014 도 배포 뒤 함께 본다.
- EVT 여덟은 모두 TASK-0d 가 쓰는 인수 시험의 TC 로 관측된다(plan-qa-06): EVT-01 `mapping_export_offer`(TC-001·002·006·010·012), EVT-02 `mapping_export`(TC-001·002·003·006·010·013), EVT-03 `mapping_import`(TC-003·004·005·006·011), EVT-04 `mapping_import_ok`(TC-003·006·011), EVT-05 `import_convert`(TC-011), EVT-06 `convert_complete`(TC-001·003·004·010·011·012), EVT-07 `repeat_convert`(TC-012), EVT-08 `multi_market_preregister`(TC-013). 배포 뒤 TC-014 가 EVT-01·02·03 을 운영에서 다시 본다.
- TC-014 는 device_manual·`phase: post_deploy` 라 S5 를 막지 않는다.
- 구현 task 둘을 나란히 둔 까닭과 가른 선: 시험 하나가 `/` 에서 내려받아 `/mappings` 에서 들여오고 다시 `/` 에서 변환하는 TC(003·004·006)가 있어 열 맞춤 파일 기능은 화면으로 쪼개지 않고 TASK-1 하나에 두었다(이전 증분이 화면으로 쪼개 사슬이 생긴 것을 피했다). Open Graph 이미지·운영 주소(TC-008·009)는 그 기능과 파일·시험이 겹치지 않아 TASK-2 로 떼어 TASK-0m 바로 뒤에 나란히 세웠다. 두 task 의 2절 경로는 겹치지 않는다(TASK-1: `components/**`·`lib/mapping-*.ts`·`lib/persist.ts`·`app/mappings/**`, TASK-2: `app/layout.tsx`·세 페이지·sitemap·robots·llms.txt·`lib/seo.ts`·`lib/site.ts`·`lib/og.ts`·`scripts/og-image/**`·`public/**`·`package.json`).
- 통합 확인: 두 task 를 모두 기대는 통합 task 를 두지 않았다(lite 구현 task 상한 둘). 배포 전 검사는 이렇게 나눴다. `seo_static` 0건은 SEO 파일을 고치는 TASK-2 의 V5, `ui_lint` 0건은 두 task 가 각자 본다(줄 단위 검사라 합쳐도 0건이다). 인수 시험 전체 green 은 두 task 가 머지된 뒤 S5 가 본다.
- TASK-0c 를 둔 까닭: 대상 저장소에는 이미 CI 정의가 있어 「CI 가 없을 때만 TASK-0c」 조건에 들지 않는다. 그래도 ADR-0003 7절·N절이 같은 다섯 job 의 `name` 앞머리를 CIC-0011~0015 로 바꾸라고 정했다. CIC 앵커(`anchored-by` JOB)가 그 이름에서 나오고 `.github/workflows/` 는 인프라 소유라 infra task 로 두었다. 명령은 바꾸지 않는다. `ultra.config.json` 은 이 task 에 배정하지 않는다.
- TASK-0d 가 인수 시험을 쓰는 까닭: lite 경로는 원래 TASK-0a 가 인수 시험도 쓴다. 이 프로젝트는 Product `pipeline.yaml` 의 `owns.qa.source` 가 `apps/web/test/acceptance/**` 를 QA 소유로 둔다(첫 증분 S4a 게이트 `task_owns_check` 지적). test-plan 이 integration 층을 배정해 TASK-0d 조건에도 든다. 자동 TC 가 열셋이라 TASK-0p 로 나누지 않았다. 인수 시험을 필수 체크에서 빼는 명령(`--exclude 'test/acceptance/**'`)은 TASK-0a V2 가 본다(plan-infra-07).
- 이전 시험을 옮기는 순서: 이번 증분은 다시 올린 이전 요소의 `data-ux-key` 를 새 접두로 바꾸고(ADR-0003 2절 「UX Key」), 허용 매개변수를 아홉으로 늘린다. 그 시험을 옮기는 QA 일(TASK-0d)을 진입 웨이브에 두어 엔지니어 task 보다 앞에 놓았다. 옮긴 이전 시험은 TASK-0d 뒤 red 일 수 있고 TASK-1 V2 가 green 으로 되돌아왔는지 본다. TASK-0a 는 화면 Key 와 동작을 그대로 두어 진입 웨이브 동안 이전 화면이 깨지지 않게 했다.
- 운영 주소 기본값: `siteUrl` 은 지금 `lib/seo.ts` 에 있고 기본값이 `https://songjang-excel.web.app` 다. ADR-0003 6절은 이를 `lib/site.ts` 로 모으고 기본값을 `http://localhost:3000` 으로 정했다(TC-008 이 같은 규칙으로 기대 출처를 정한다). TASK-2 가 옮기고 `seo.test.ts` 의 기본값 기대를 고친다. 그래서 이번 증분부터 로컬 `seo_static` 은 `--base-url http://localhost:3000` 으로 돈다(TASK-2 V5). 운영 빌드는 S6 가 `SDLC_SITE_URL` 을 넘긴다.
- 웹 venture 기본 일: 동의 배너·바닥 법적 링크·sitemap·robots·llms.txt 는 이전 증분에 이미 있다. 이번 증분에서 바꾸는 것은 Open Graph 이미지·twitter 메타(TASK-2)와 새 지표 이벤트(TASK-0a 허용 목록, TASK-1 발생)다. 운영 빌드 명령(release.json `build.command` `cd apps/web && npm ci && npm run build`)은 이미 `ultra.config.json` `gates` 의 마지막 줄이다(ADR-0003 N절의 다섯 줄).
- `ultra.config.json`: 작업 디렉토리 루트에 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 이 세션은 읽기 전용 격리라 링크 대상을 열지 못했고 고치지도 않았다. gates 는 ADR-0003 N절이 적은 다섯 줄이고 인수 시험을 뺀 꼴이다. `tc_runners` 의 에뮬레이터 `wrap` 과 Java 21 은 이전 증분에서 맞춰 둔 것을 그대로 쓴다고 본다(인수 시험 명령이 이전 증분과 같다). task V 명령은 이전 증분 V 와 같은 꼴로 썼다(`cd apps/web && npm run build:acceptance`·`npm run test:acceptance`·`npx tsc`·`npx eslint`·`npx vitest`·`npm ci && npm run build`·`ui_lint.py`·`seo_static.py`·`web_shot.py`). 새 명령은 TASK-2 의 `cd apps/web && npm run og:image` 하나다.

열린 점(S4b 전에 모델이나 사람이 설정으로 닫는다. 이 세션은 Product 와 `ultra.config.json` 을 쓰지 못한다):

- 드레인 `allowlist` 에 TASK-2 V2 명령 `cd apps/web && npm run og:image` 를 받는 규칙(`Bash(npm run og:image:*)`, `cd` 조각과 따로 매칭된다)이 없으면 더한다. 없으면 TASK-2 워커가 PNG 를 다시 찍지 못한다. 단계 루프 `ultra_config_check` 가 WARNING 으로 알린다.
- Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 가 없으면 더한다(ADR-0003 N절, test-plan 4절). 이전 증분에서 더했으면 닫힌 것이다.
