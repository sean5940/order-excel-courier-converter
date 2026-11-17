<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-16
last-reviewed: 2026-11-16
status: todo
epic-key: order-excel-courier-converter
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-order-excel-courier-converter-001, REQ-order-excel-courier-converter-002, REQ-order-excel-courier-converter-003, REQ-order-excel-courier-converter-004, REQ-order-excel-courier-converter-006, UX-order-excel-courier-converter-01, UX-order-excel-courier-converter-02]
tested-by: [TC-order-excel-courier-converter-001, TC-order-excel-courier-converter-002, TC-order-excel-courier-converter-003, TC-order-excel-courier-converter-004, TC-order-excel-courier-converter-007, TC-order-excel-courier-converter-008, TC-order-excel-courier-converter-009, TC-order-excel-courier-converter-011]
decided-by: [ADR-0001, UXDR-0001]
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 두 변환 화면(주문을 택배 양식으로·송장을 마켓 양식으로)

## 1. 목적

브라우저 안에서 엑셀을 읽고 바꿔 내려받게 하고 열 맞춤을 저장해 다음 변환에 바로 쓰게 한다. 셀 값은 브라우저 밖으로 나가지 않는다.

- 연결되는 brief 능력 (Capability): REQ-001·002·003·004·006, 화면 UX-01(잠긴 기능 버튼 둘은 TASK-2)·UX-02, brief 4.1·4.2·4.4·4.6
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/` 에서 주문 엑셀을 택배사 업로드 엑셀로, `/reverse` 에서 송장 회신을 마켓 일괄 발송 엑셀로 바꿔 내려받고, 같은 머리글 파일을 다시 올리면 저장한 열 맞춤이 바로 적용된다. 암호 걸린 파일·엑셀 아님·행 0개·빠진 열에는 원인과 다시 올리기가 보인다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/excel/read.ts`·`apps/web/lib/excel/convert.ts`·`apps/web/lib/download.ts`·`apps/web/lib/mapping-store.ts`(TASK-0a 스텁을 채운다)
  - `apps/web/components/ConvertScreen.tsx` 와 그 아래 새 파일 `apps/web/components/convert/**`(단계 탭·파일 칸·열 맞추기·진행·오류·암호 안내·저장 알림)
  - 단위 시험 `apps/web/lib/excel/*.test.ts`·`apps/web/lib/mapping-store.test.ts`
- 지킬 것:
  - ADR-0001 2절 「변환」·「입력 오류」·「매핑 저장」·「진행 표시」 그대로다. 읽을 때 `raw: false`·빈 칸 `''`, 쓸 때 모든 셀 `t: 's'`·서식 `@`. 첫 시트만, 머리글은 첫 행. 500행 단위 양보.
  - 단계 탭·서비스 아래 파일 안내(`privacy_note`)·파일 칸·열 맞추기·변환 버튼·진행 표시·오류 패널·암호 안내·저장 알림은 `ConvertScreen` 이 그린다. `data-ux-key` 는 ux/keys.md 의 01·02 Key 그대로(접두 `uxkey:` 를 뗀다). 보이는 문구는 brief 4.1·4.2 「보이는 문구」 표 글자 그대로다.
  - 화면을 열면 `track({ name: 'upload_view', … })` 한 번, 변환이 내려받기를 시작한 직후 `convert_complete` 한 번, `recordConvert` 가 `isRepeatWithin7Days` 이고 `mapping_source` 가 saved 면 바로 뒤 `repeat_convert` 한 번. 이벤트는 TASK-0a 의 `track` 으로만 보낸다.
  - 내려받기는 확장자 없는 Blob URL 과 `<a download>`(ADR-0001 2절 「GA4 자동 수집 차단」).
  - 레이아웃은 brief 4.6 DESIGN.md 의 토큰만 쓴다(테마 밖 색 리터럴 금지). 동의 배너가 떠 있어도 변환 버튼이 가려지지 않는다(UXDR-0001).
- 명시적 제외 (non-goals): `LockedFeatures`·가격 안내·사전 등록·SEO 파일·바닥 법적 링크(TASK-2), `lib/analytics.ts`·`lib/consent.ts`·`ConsentBanner`(TASK-0a 가 끝냈다. 고치지 않는다), `app/**/page.tsx`·`app/layout.tsx`(TASK-0a 의 껍데기), 인수 시험 파일, 의존성 추가, 02 의 저장 알림 Key 추가(keys.md N절), 마켓 견본의 택배사 열 채우기(UXDR-0001 N절, 비워 둔다)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-0a 의 `lib/analytics.ts`·`lib/consent.ts`·`components/ConsentBanner.tsx`, TASK-0c 의 CSP 헤더(인프라 소유 설정, 고치지 않는다), TASK-0d 의 인수 시험(QA 소유, 고치지 않는다)

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 TC-order-excel-courier-converter-001·002·003·004·007·008·009 로 시작하는 시험이 모두 passed 다(integration 층).
- [ ] V2: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 `convertRows` 가 `010…` 문자열을 그대로 두는 시험과 `isEncryptedWorkbook` 이 CFB `EncryptionInfo` 를 참으로 보는 시험이 있다.
- [ ] V3: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V4: `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 출력에 `static_text_empty` 줄이 없다(변환 화면의 정적 문구가 HTML 에 들어간다. 다른 코드는 TASK-2 몫이라 여기서 보지 않는다).
- [ ] V5: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse` 를 375·1280 폭으로 찍어 PR 에 붙인다. 두 폭 모두 가로 넘침이 없고, 동의 배너가 떠 있는 375 폭 사진에서 `convert_button` 영역이 배너에 가려지지 않는다.
- [ ] V6: `git diff --name-only epic/order-excel-courier-converter...HEAD` 가 `apps/web/lib/excel/`·`apps/web/lib/download.ts`·`apps/web/lib/mapping-store*`·`apps/web/components/ConvertScreen.tsx`·`apps/web/components/convert/` 밖의 파일을 담지 않는다.
- [ ] V7: TC-order-excel-courier-converter-011 은 device_manual·`phase: post_deploy` 다. 이 task 에서는 돌리지 않고 운영 배포 뒤 사람이 서명한다(S5 가 배포 뒤로 넘긴다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC 원문(001·002·003·004·007·008·009·011)과 ADR-0001 2절·6절 해당 부분 사본은 `context/TASK-1.md` 에 있다. 화면 문구·상태·Key 는 brief 4.1·4.2, 디자인 토큰은 brief 4.6 이다.
- `--base-url https://songjang-excel.web.app` 은 TASK-2 의 `lib/seo.ts` 가 `SDLC_SITE_URL`·`SITE_BASE_URL` 이 없을 때 쓰는 기본 주소다(release.json `site` 가 songjang-excel).
- 남은 위험: 수천 행 파일의 메인 스레드 부담(ADR-0001 3절 Negative). 시험은 20행만 본다.
