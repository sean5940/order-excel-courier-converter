<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-16
last-reviewed: 2026-11-16
status: draft
epic-key: order-excel-courier-converter
task-id: TASK-1
input-docs:
  - .planning/epics/order-excel-courier-converter/brief.md
  - .planning/epics/order-excel-courier-converter/tasks/TASK-1.md
  - .planning/epics/order-excel-courier-converter/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 두 변환 화면(주문을 택배 양식으로·송장을 마켓 양식으로)

## 판정 요약

- 만드는 것: TASK-0a 스텁 넷(`lib/excel/read.ts`·`lib/excel/convert.ts`·`lib/download.ts`·`lib/mapping-store.ts`)을 ADR-0001 2절대로 채우고, `components/ConvertScreen.tsx` 와 `components/convert/**` 로 UX-01(잠긴 기능 버튼 밖)·UX-02 의 empty·default·loading·error·locked·saved 상태를 그린다. 이 task 는 화면 명세(brief 4.1·4.2)가 있는 UI task 라 draft PR 이다.
- 지금 판정할 것(task 원문과 다르게 가는 결정은 위치를 적는다):
  - D1. 열 맞추기 선택 상자의 「빈 칸」 선택지 문구를 「비워 두기」 로 둔다. brief 4.1·4.2 「보이는 문구」 표에 이 자리가 없다. `MappingPair.source` 가 `null`(빈 칸)일 수 있어 선택지가 하나 있어야 한다.
  - D2. 02(to_market) 열 맞추기 패널은 견본 머리글 가운데 이름에 `주문번호` 가 든 첫 열과 `송장` 이 든 첫 열 두 줄만 보인다(brief 4.2 default 「주문번호·송장번호 두 줄」). 둘 다 못 찾으면 견본 머리글 전부를 보인다. 보이지 않는 견본 열은 `source: null` 로 비워 쓴다(task 2절 「마켓 견본의 택배사 열 채우기 제외」).
  - D3. 견본 파일에 머리글이 하나도 없으면(빈 시트) `not_excel` 로 분류한다. `parseTemplateFile` 의 오류 종류가 `not_excel`·`encrypted` 둘뿐이라서다.
  - D4. saved 상태에서 마켓·택배사 선택을 바꾸면 저장본 짝과 달라지므로(ADR 2절 「고른 짝이 저장본과 같고」) 저장한 열 맞춤을 열린 열 맞추기 패널로 펼치고 `mapping_source` 는 new 가 된다.
  - D5. `mapping_source` 는 저장본에서 불러온 열 맞춤을 짝 하나도 바꾸지 않고 변환했을 때만 saved 다. 「열 맞춤 고치기」 를 눌렀어도 고르지 않고 그대로 변환하면 saved 로 센다(brief 4.1 saved 「고치지 않고 변환하면 saved」).
- 남은 위험:
  - 수천 행 파일의 메인 스레드 부담(ADR-0001 3절 Negative). 500행마다 `setTimeout(0)` 으로 양보만 한다.
  - V1(인수 시험)·V5(사진)는 Firestore 에뮬레이터와 Java·Playwright 브라우저가 이 머신에 있어야 돈다. 못 돌면 PR 확인 표에 미확인으로 남긴다.
  - V6 의 `git diff` 에는 이 문서(`.planning/` 하네스 산출물)가 든다. 앱 파일만 V6 목록과 대조하고 `.planning/` 경로는 따로 적는다(TASK-0a 구현 문서와 같은 처리).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1. vitest 는 jsdom 없이 node 환경이다(TASK-0a A3). 단위 시험은 lib 순수 함수만 보고, `Storage` 는 Map 으로 만든 가짜를 인자로 넘긴다. 화면은 인수 시험(V1)과 사진(V5)으로 본다.
- A2. 인수 시험 도우미(`test/acceptance/support/ui.ts`)가 요구하는 DOM 꼴을 따른다.
  - 올리기 요소(`order_upload`·`reply_upload`·`template_upload`·`reupload_button`)는 `data-ux-key` 를 단 `<label>` 안에 `input[type=file]`(시각적으로 숨김, `sr-only`)을 품는다. 도우미가 안쪽 `input[type=file]` 을 찾아 바로 넣는다.
  - 마켓·택배사 선택 상자는 `data-ux-key` 를 단 네이티브 `<select>` 이고 option 글자는 `MARKET_LABELS`·`COURIER_LABELS` 다.
  - 열 맞추기 행은 행 하나가 `<select>` 하나만 품는 감싸개이고 그 안에 대상 열 이름만 든 글자 노드(테이프 칩)가 있다. 원본 열 option 글자는 「열 문자 + 공백 + 머리글」(예: `B 수취인명`)이고 value 는 머리글 그대로다. 「비워 두기」 option value 는 빈 글자다.
  - `mapping_panel` 안에는 열 맞추기 행의 select 밖 다른 select 가 없다.
- A3. 변환 흐름: 버튼 → loading 표시 → 한 프레임 양보 → `convertInChunks`(500행) → `writeWorkbook` → `downloadBytes` → `track(convert_complete)` → `saveMapping` → `recordConvert` → 조건이 맞으면 `track(repeat_convert)`. TC-001 의 진행 표시 관측은 MutationObserver 라 한 번만 DOM 에 붙으면 된다.
- A4. `upload_view` 는 `ConvertScreen` 의 마운트 effect 에서 ref 가드로 한 번 보낸다. 동의 전이면 `track` 이 큐에 쥔다(TASK-0a).
- A5. 내려받기 Blob URL 은 `<a download>` 클릭 뒤 30초 후 `revokeObjectURL` 한다(즉시 해제하면 일부 브라우저가 내려받기를 놓친다).
- A6. 엑셀 판정: 파일 앞 바이트가 ZIP(`PK\x03\x04`)이나 CFB(`D0 CF 11 E0 A1 B1 1A E1`)가 아니면 `not_excel` 이다. SheetJS 는 글자 파일도 CSV 로 읽어 버려서 형식을 먼저 본다. CFB 이면서 디렉터리 이름에 UTF-16LE `EncryptionInfo`·`EncryptedPackage` 가 있으면 `encrypted`. SheetJS 가 암호·password 오류를 던져도 `encrypted`, 그 밖의 예외는 `not_excel`.
- A7. 저장소 접근(`localStorage`)은 모두 try/catch 로 감싼다. 막힌 브라우저에서는 저장 없이 변환만 된다.
- A8. 날짜는 `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' })` 로 `YYYY-MM-DD` 를 얻는다. `recordConvert` 는 첫 변환 날이 없으면 오늘을 적고 false, 있으면 (오늘 - 첫 날) 일수가 1~7 이면 true.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/excel/read.ts` | 수정(스텁 채움) | 형식 판정·암호 판정·첫 시트 읽기(`raw: false`, 빈 칸 `''`) | read |
| `apps/web/lib/excel/convert.ts` | 수정 | 열 추천·빠진 열·행 변환·500행 양보·문자열 셀 쓰기·결과 파일 이름 | read |
| `apps/web/lib/download.ts` | 수정 | Blob URL + `<a download>` | read |
| `apps/web/lib/mapping-store.ts` | 수정 | 방향별 저장·불러오기·저장본 대조·첫 변환 날 | read |
| `apps/web/lib/excel/read.test.ts` | 신규 | V2: `isEncryptedWorkbook` CFB `EncryptionInfo` 참, 형식 오류·행 0 | - |
| `apps/web/lib/excel/convert.test.ts` | 신규 | V2: `convertRows` 가 `010…` 그대로, 쓰기 셀 `t: 's'` | - |
| `apps/web/lib/mapping-store.test.ts` | 신규 | 저장·깨진 JSON·대조·7일 판정 | - |
| `apps/web/components/ConvertScreen.tsx` | 수정 | 클라이언트 컴포넌트, 상태 관리와 패널 조립 | read |
| `apps/web/components/convert/*.tsx` | 신규 | 단계 탭·파일 칸·열 맞추기·진행·오류·암호 안내·저장 알림 | - |
| `.planning/epics/order-excel-courier-converter/impl/TASK-1.md` | 신규 | 이 문서 | - |

## 3. 커밋 로드맵

| batch | 커밋 | 파일 | 검증 |
|---|---|---|---|
| 1 | feat(web): 엑셀 읽기·변환·내려받기·열 맞춤 저장을 채운다 | lib 넷 + 단위 시험 셋 | 래퍼 `--only` 로 단위 시험 셋, tsc |
| 2 | feat(web): 두 변환 화면의 상태별 패널을 그린다 | `ConvertScreen.tsx`·`components/convert/**` | 래퍼 전체, ui_lint, seo_static, 인수 시험, web_shot |

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `tc_runners` web-acceptance(빌드 + 에뮬레이터 + vitest acceptance) 리포트에서 TC-001·002·003·004·007·008·009 |
| V2 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter` green, 단위 시험 이름 확인 |
| V3 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` |
| V4 | 빌드 뒤 `seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 에 `static_text_empty` 없음 |
| V5 | `web_shot.py` 로 `/`·`/reverse` 375·1280 |
| V6 | `git diff --name-only origin/epic/order-excel-courier-converter...HEAD` |
| V7 | 운영 배포 뒤 사람(이 task 에서 돌리지 않음) |

## 5. 상태 설계(batch 2)

- 화면 상태: `data`(SheetData|null), `template`(이번에 올린 견본 머리글|null), `saved`(SavedMapping|null, 마운트 때 `loadMapping`), `market`·`courier`(마운트 때 저장본 값, 없으면 목록 첫 값), `mapping`(ColumnMapping|null), `fromSaved`(저장본에서 불러온 열 맞춤인지), `editing`(열 맞춤 고치기를 눌렀는지), `issue`(오류 종류·출처 파일·빠진 열), `progress`(loading 중 done/total).
- 원본 파일을 올리면: 읽기 오류 → issue. 성공 → `matchSaved`. 견본을 이번에 안 올렸거나 견본 머리글이 저장본 견본 머리글과 같을 때만 applied → saved 상태, missing → issue(missing_columns). 그 밖은 견본이 있으면 `suggestMapping` 으로 default.
- 견본을 올리면: 읽기 오류 → issue(출처 견본). 성공 → 원본이 있고 저장본 머리글과 같고 saved 상태면 유지, 아니면 `suggestMapping`.
- issue 가 있으면 열 맞추기·변환 버튼을 그리지 않는다. 「파일 다시 올리기」 는 issue 를 낸 파일 칸을 다시 받는다. 원본·견본 올리기 칸은 오류 중에도 보인다(TC-007·008 이 오류 상태에서 견본을 올린다).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest·build), 단위 시험 셋 이름 확인. V1(인수 시험)은 화면이 있는 batch 2 에서 돈다 | skip: 기존 export 시그니처를 바꾸지 않고 스텁 본문만 채웠다(추가 export 는 `marketVisibleTargets`·`seoulDateString`). graphify MCP 가 연결 실패 상태이기도 했다 | 판별자 둘: `convertRow` 가 값을 `Number` 로 바꾸게 틀렸더니 `convertRows` 010 보존 시험이 red, `isEncryptedWorkbook` 가 EncryptionInfo 검사를 건너뛰게 틀렸더니 EncryptionInfo 시험이 red. 둘 다 되돌려 green 확인 | - 테스트: apps/web/lib/excel/convert.test.ts ← V2 — 케이스 13개 / 경계값 2·단위 변환 3·판정 순서 3·null 빈값 5·화면 동작 0<br>- 테스트: apps/web/lib/excel/read.test.ts ← V2 — 케이스 9개 / 경계값 0·단위 변환 1·판정 순서 6·null 빈값 2·화면 동작 0<br>- 테스트: apps/web/lib/mapping-store.test.ts ← V2 — 케이스 14개 / 경계값 4·단위 변환 0·판정 순서 3·null 빈값 6·화면 동작 0 (저장·불러오기 왕복 1개는 결함 종류 밖이지만 구현 지시로 둠)<br>- 테스트 이름: 제목 36개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 36개 = 케이스 36개, 모두 V 대응(왕복 1개만 결함 종류 밖)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | 바꾼 파일: `components/ConvertScreen.tsx`, `components/convert/`(copy·state·StepTabs·UploadButton·FilePanel·IssuePanel·MappingPanel·SavedNotice·ConvertAction, 시험 둘)<br>V2 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green`(tsc·eslint·vitest 69건·build), 새 unit 두 파일이 리포트에 있음<br>V3 충족 · `ui_lint.py apps/web --stack nextjs` 종료 0, 위반 0줄<br>V4 미충족 · `seo_static.py` 가 `static_text_empty index.html` 194자(200 미만)를 냈다. `/` 정적 HTML 에 탭·안내·파일 패널 문구는 다 들어갔다(grep 확인). 모자란 글자는 TASK-2 스텁(`LockedFeatures`·`SiteFooter`) 몫이고 `/reverse` 는 걸리지 않았다. 문구표 밖 글자를 지어 넣지 않았다<br>V5 일부 · `web_shot.py` 로 `/`·`/reverse` 375·1280·375 다크 6장, 넘침 0·scrollY 0·콘솔 오류 0. 빈 상태만 찍혔고 나머지 상태는 인수 시험 몫<br>V1 미실행 · 메인이 돌린다(DOM 가정 대조는 보고에 적음)<br>V6 · 앱 파일은 위 batch 2 범위뿐 | skip: `ConvertScreen` 시그니처를 그대로 두었고 새 export 는 `components/convert` 안에서만 쓴다. graphify MCP 도 연결 실패 상태였다 | 변이 다섯(견본 머리글이 저장본과 같을 때 저장본을 쓰는 분기 삭제, 마켓을 바꿔도 저장본 상태 유지, 02 숨김 대상 추천 허용, 견본 성공 때 모든 오류 지움, 변환 출처의 짝 비교 삭제)을 넣고 `--only` 로 두 파일을 돌려 5 failed / 4 passed. 되돌린 뒤 전체 게이트 green | - 테스트: apps/web/components/convert/state-upload.test.ts ← V1(TC-002·003·007·008) — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 1·화면 동작 2<br>- 테스트: apps/web/components/convert/state-saved-edit.test.ts ← V1(TC-003·009) — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (변환 출처는 `convert_complete` 매개변수 값이라 「보낼지」 판정이 아니어서 남김)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건(쓰는 중 의인화 세 곳을 고침: UploadButton.tsx 머리 주석, IssuePanel.tsx 머리 주석, state-upload.test.ts 픽스처 주석) |
| 리뷰 수정 | 리뷰 지적: `text-input` 이 테마의 `--color-input` 과 이름이 겹쳐 Tailwind 가 색 유틸리티(`color:var(--control-border)`)로 풀었다. 선택 상자 글자가 테두리 회색이 되고 15px 이 빠졌다. 컴포넌트 다섯 곳(FilePanel·MappingPanel·StepTabs·UploadButton·SavedNotice)을 `text-(length:--text-input)` 으로 바꿨다. 산출 CSS 에 `font-size:var(--text-input)` 과 `--text-input:15px` 가 들어간 것을 Grep 으로 확인<br>V2 충족 · 래퍼 전체 `GATE_VERIFY_RESULT=green`<br>V1 충족 · 인수 시험 세 파일(order-to-courier·invoice-to-market·privacy) 동시 실행에서 TC-001·002·003·004·007·008·009 일곱 건 passed. 첫 전체 실행(에뮬레이터 감싸기)에서는 TC-004 가 한 번 red 였다. 주문 변환 내려받기 직후 `page.goto('/reverse')` 로 문서를 바꾸면서 gtag 가 묶어 둔 to_courier `convert_complete` 가 기록기에 잡히지 않은 경합이다. 이동 전에 그 이벤트를 기다리게 한 임시 탐침에서 green, 탐침을 지운 원래 시험도 단독 1회·세 파일 1회 green. 네 번 중 한 번 red 다. pricing 두 건(TC-005·006)은 TASK-2 몫이라 red 가 맞다<br>V3 충족 · `ui_lint.py apps/web --stack nextjs` 종료 0<br>V4 미충족(판정 필요) · `static_text_empty index.html` 194자. 빈 상태 문구는 모두 정적 HTML 에 있다(Grep 확인). 모자란 글자는 잠긴 기능 절·바닥 링크 자리(TASK-2)다<br>V5 일부 · 빈 상태 6장 통과. 변환 버튼은 두 파일을 올린 뒤에만 그려져 배너 가림 여부는 미확인 | skip: export 시그니처 변경 없음. graphify MCP 연결 실패 | 해당 없음(클래스 이름만 바꿈, 산출 CSS 로 확인) | - 테스트: 새로 쓴 시험 없음 |
| tc_mismatch 재개(2026-11-17) | 검증이 head 1ad9f4b 에서 TC-001·002·003·004·009 를 red 로 봤다. 같은 head 에서 다시 돌린 결과는 아래와 같다. 코드는 바꾸지 않았다<br>(1) `npm run build:acceptance` 뒤 인수 시험 세 파일 동시 실행: TC-001·002·003·004·007·008·009 일곱 건 passed<br>(2) `npm run build`(GA 측정 ID 없음) 로 `out` 을 덮은 뒤 같은 세 파일: TC-001·002·003·004·009 다섯 건 failed, 007·008 passed. 실패 메시지는 모두 `upload_view`·`convert_complete` 수집 기록 수 `expected +0 to be 1` 이다<br>(2)의 red 집합이 검증 기록과 똑같다. 다섯 TC 는 GA 수집 이벤트를 단언하고 007·008 은 단언하지 않는다. `NEXT_PUBLIC_GA4_MEASUREMENT_ID` 없이 빌드하면 gtag 가 붙지 않아 이벤트가 0건이 된다. 검증이 인수 시험을 `build:acceptance` 산출이 아니라 게이트 마지막 `npm run build` 산출 위에서 돌렸다고 본다. TASK-2 의 red(TC-005·006)도 둘 다 이벤트 단언 TC 다<br>에뮬레이터 감싸기 전체 실행은 포트 8080 을 다른 워커가 쓰고 있어 띄우지 못했다(`Could not start Firestore Emulator, port taken`) | skip: 코드 변경 없음 | 해당 없음 | - 테스트: 새로 쓴 시험 없음 |
