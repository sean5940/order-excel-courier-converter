<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: active
epic-key: order-excel-courier-converter
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
related: []
supersedes: null
superseded-by: null
---

# order-excel-courier-converter — Task Index

## 1. 개요

lite 증분 하나(AC 여덟·화면 셋)를 진입 웨이브 셋(TASK-0a 뼈대·스텁, TASK-0c CI·Firebase 설정, TASK-0d 인수 시험)과 머지 게이트(TASK-0m), 나란히 도는 구현 task 둘(TASK-1 변환 두 화면, TASK-2 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크)로 나눴다. 게이트를 뺀 task 는 다섯이다(lite 상한). 승인된 ADR-0001(Next.js 정적 내보내기 + Firebase Hosting, 브라우저 안 변환, Firestore REST 사전 등록)과 UXDR-0001·0002 를 따른다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync order-excel-courier-converter     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify order-excel-courier-converter   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 앱 뼈대·인터페이스 스텁·공용 동의/지표 | todo | _N/A_ | 7 |
| [TASK-0c](./TASK-0c.md) | CI 골격(로컬에서 도는 job 정의)과 Firebase 설정 | todo | TASK-0a | 7 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 전부와 실행 환경(도우미·암호 고정 파일) | todo | TASK-0a, TASK-0c | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 두 변환 화면(주문을 택배 양식으로·송장을 마켓 양식으로) | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크 | todo | TASK-0m | 7 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0c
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
| REQ-001·002·003·004·006, UX-01(잠긴 기능 버튼 밖)·UX-02 | TASK-1 |
| REQ-005, UX-03, UX-01 잠긴 기능 버튼 둘 | TASK-2 |
| TC-001~009 작성(authors, red-first) | TASK-0d |
| TC-001·002·003·004·007·008·009·011 검증(tested-by) | TASK-1 |
| TC-005·006·010 검증(tested-by) | TASK-2 |
| 공용 동의 배너·`track`·레이아웃·페이지 껍데기·`firestore.rules` 스텁·`.tool-versions` | TASK-0a |
| CI workflow·`firebase.json` | TASK-0c |
| 인수 시험·도우미·암호 고정 파일 | TASK-0d |

- must AC 전부(001~006·008)와 should AC-007 이 TASK-1·TASK-2 의 V1 로 덮인다. 운영 뒤 TC-010·011(device_manual, `phase: post_deploy`)은 각 task V7 에 적었고 S5 가 배포 뒤로 넘긴다.
- 반복 2 고침(S4a 게이트 `task_owns_check` 반복 1 지적 넷): `firebase.json` 은 Product `owns.infra.source` 라 TASK-0a 에서 TASK-0c(infra)로 옮겼고 `.firebaserc` 는 어느 엔지니어 task 범위에도 적지 않는다(만들지 않는다). `apps/web/test/acceptance/*.test.ts`·`support/**` 는 `owns.qa.source` 라 TASK-0a 에서 이미 있던 QA task TASK-0d 로 옮기고 `authors` 도 TASK-0d 로 옮겼다. lite 경로의 「TASK-0a 가 인수 시험도 쓴다」 와 다르지만 TASK-0b 를 새로 만들지 않아 묶음 task 수는 다섯 그대로다. 인수 시험을 CI 필수 체크에서 빼는 명령(`--exclude 'test/acceptance/**'`)은 TASK-0a V2 와 TASK-0d V2 가 함께 본다(plan-infra-07).
- 진입 웨이브가 한 줄로 이어진 까닭: TASK-0c 의 필수 job 확인이 TASK-0a 의 앱을 돌리고, TASK-0d 의 `test:acceptance` 가 TASK-0c 의 `firebase.json`(에뮬레이터 설정)을 읽는다. 구현 웨이브는 TASK-0m 뒤에 둘이 나란히 돈다.
- 웹 venture 기본 일(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크)은 lite 상한 때문에 따로 task 를 두지 않았다. 동의 배너와 `track` 은 TASK-0a, SEO 파일과 바닥 링크와 가격 쪽 이벤트(EVT-04·05·06)는 TASK-2, 변환 쪽 이벤트(EVT-01·02·03)는 TASK-1 이다. 이벤트 TC 는 모두 TASK-0d 가 인수 시험으로 쓴다(plan-qa-06).
- `seo_static` 0건 확인을 한 task 에 두지 못했다. 두 구현 task 가 나란히 돌아 어느 하나가 다른 쪽 화면을 기다릴 수 없어서다. 대신 TASK-2 V3 는 「코드 없음 또는 `static_text_empty` 한 건」, TASK-1 V4 는 「`static_text_empty` 없음」 을 본다. `static_text_empty` 는 첫 화면 본문 글자 수라 변환 화면(TASK-1)이 채우고 나머지 코드는 모두 TASK-2 파일·메타에서 난다. 두 PR 이 머지되면 합쳐서 0건이다. `ui_lint` 는 두 task 모두 0건을 본다(각자 파일만 바꾸고 나머지는 이미 깨끗하다).
- 공용 동의·지표를 TASK-0a 에서 끝낸 까닭: 자동 TC 아홉 가운데 일곱이 GA4 수집 기록을 본다. 구현 task 하나에 두면 다른 구현 task 의 TC 가 혼자 green 이 될 수 없다(plan-qa-07). TASK-0a 는 TASK-0m 을 거쳐 두 구현 task 의 선행이다.
- `ultra.config.json` 은 반복 1 이 저장소 루트에 썼다(git 이 추적하지 않는다). 이번 반복은 이미 있어 읽기만 했다. gates 는 ADR-0001 7절 필수 job·N절 명령에 설치 줄과 release.json `build.command` 줄을 더한 것이고 인수 시험을 뺐다. allowlist 는 TASK-0c V6 의 `npx firebase-tools emulators:exec` 와 TASK-0d 의 `node test/acceptance/fixtures/make-encrypted.mjs` 를 이미 받는다.

열린 점(S4b 전에 모델이나 사람이 Product 설정으로 닫는다. 이 세션은 Product 를 쓰지 못한다):

- Product `pipeline.yaml` 의 `trace.test_roots` 에 `apps/web/test/` 를 더한다. 지금 값 `["test/", "integration_test/"]` 로는 TC 앵커(`apps/web/test/acceptance/`)가 잡히지 않아 S4b needs(`anchored-by`)가 막힌다(ADR-0001 N절, test-plan 4절).
- Product `pipeline.yaml` 의 `release.seo_faq` 를 false 로 둔다. 승인된 설계는 FAQ 를 두지 않았고(ADR-0001 2절 「검색 노출」, N절 상류 확인 요청) task V 는 `seo_static --no-faq` 로 본다. 기본 true 그대로면 S6 가 `faq_missing` 으로 S4 에 되돌린다.
