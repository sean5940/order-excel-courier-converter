<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-17
last-reviewed: 2026-11-17
status: todo
epic-key: order-excel-courier-converter-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-order-excel-courier-converter-i2-001, REQ-order-excel-courier-converter-i2-002, REQ-order-excel-courier-converter-i2-003, REQ-order-excel-courier-converter-i2-005, REQ-order-excel-courier-converter-i2-006, UX-order-excel-courier-converter-i2-01, UX-order-excel-courier-converter-i2-02]
tested-by: [TC-order-excel-courier-converter-i2-001, TC-order-excel-courier-converter-i2-002, TC-order-excel-courier-converter-i2-003, TC-order-excel-courier-converter-i2-004, TC-order-excel-courier-converter-i2-005, TC-order-excel-courier-converter-i2-008, TC-order-excel-courier-converter-i2-009, TC-order-excel-courier-converter-i2-010, TC-order-excel-courier-converter-i2-012]
decided-by: [ADR-0002, UXDR-0003, UXDR-0001]
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 암호 파일 열기와 짝 저장본(v2)을 두 변환 화면에 붙인다

## 1. 목적

두 변환 화면에서 암호 걸린 엑셀을 사용자가 넣은 암호로 브라우저 안에서 열고, 마켓·택배사 짝을 여럿 저장해 골라 쓰며, 저장한 열이 빠진 파일에서 열 맞춤을 새로 정하게 한다. 이전 증분 저장본은 처음 읽을 때 짝 하나로 옮긴다. 암호와 셀 값은 저장하거나 밖으로 보내지 않는다.

- 연결되는 brief 능력 (Capability): REQ-001·002·003·005·006, 화면 UX-i2-01·02, ADR-0002 2절(암호 방식 판별·Agile 복호·덧붙임 처리·암호 다루기·여는 중 표시·짝 저장본 v2·`pair_add` 조건·v1 옮기기·저장 공간 오류·저장한 매핑 적용과 빠진 열·짝 이름·지표·UX Key), brief 4.1·4.2·4.4·4.5
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/`·`/reverse` 에서 암호 파일을 암호로 열어 변환하고, 틀린 암호와 풀 수 없는 방식에서 원인과 다음 행동을 보고, 「저장한 짝」 에서 짝을 골라 파일 하나만 올려 변환하고, 열이 빠진 파일에서 「열 맞춤 새로 정하기」 로 넘어간다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 라이브러리: `apps/web/lib/excel/decrypt.ts`(스텁을 채운다), `apps/web/lib/excel/read.ts`(`encryptionKind` 로 `encrypted`·`encrypted_unsupported` 를 가르고 `isEncryptedWorkbook` 은 `encryptionKind(data) !== null`), `apps/web/lib/mapping-store.ts`(v2 함수 전부와 `recordLocked`·`isLockedDay`, `saveMapping`·`matchSaved` 를 없앤다), `apps/web/lib/catalog.ts`(`pairLabel` 의 조사 고정 표)
  - 화면: `apps/web/components/ConvertScreen.tsx`, `apps/web/components/PasswordPanel.tsx`, `apps/web/components/convert/**`(짝 선택 상자·새 짝 안내·빠진 열 오류의 「열 맞춤 새로 정하기」·「저장한 열 맞춤 관리」 링크·Key 를 이번 증분 값으로)
  - 단위 시험: `apps/web/lib/excel/*.test.ts`, `apps/web/lib/mapping-store.test.ts`, `apps/web/lib/api-shape.test.ts`(없앤 두 함수의 시험을 새 함수로 옮긴다), `apps/web/lib/catalog.test.ts`(새 파일, 있으면 더한다), `apps/web/components/convert/*.test.ts`
- 지킬 것:
  - 복호는 ADR-0002 2절 「Agile 복호」·「Web Crypto 의 CBC 덧붙임 처리」 그대로다. 새 런타임 의존을 더하지 않는다(Web Crypto 와 이미 고정한 SheetJS `XLSX.CFB` 만). `unlockWorkbook` 은 예외를 던지지 않는다.
  - 암호 입력란은 비제어 입력(`ref`, `type=password`, `autocomplete="off"`)이고 「파일 열기」 를 누른 순간 값을 읽어 넘긴 뒤 성공·실패와 상관없이 비운다. 암호는 React 상태·localStorage·sessionStorage·URL·이벤트·콘솔 어디에도 두지 않는다.
  - 저장본은 키 하나 `oecc.mappings.v2` 다. v1 두 키는 v2 가 없을 때만 옮기고 지우지 않는다. 깨진 JSON 은 빈 저장본·건너뜀. 저장 실패는 변환·내려받기를 막지 않는다.
  - 변환을 마치면 순서대로 `savePairMapping` → `convert_complete` → (`repeat_convert`) → (`locked_convert`) → (`pair_add`). `file_locked` 는 `encryptionKind` 가 `null` 이 아닌 파일을 고를 때마다 한 번 보내고 그때 `recordLocked(new Date())` 를 부른다. `file_unlocked` 는 복호가 성공해 넘어갈 때 한 번. 이벤트는 `lib/analytics.ts` 의 `track` 으로만 보낸다. `market` 값 규칙은 analytics-spec EVT-01.
  - `data-ux-key` 는 ux/keys.md 의 01·02 Key 그대로(접두 `uxkey:` 를 뗀다)이고 보이는 문구는 brief 4.1·4.2 「보이는 문구」 표 글자 그대로다. 잠긴 기능 버튼 둘(`LockedFeatures`)은 이전 Key 그대로 두고 고치지 않는다.
  - 오류 색(#B3261E 역할 토큰)은 틀린 암호 입력란에만 쓰고 색만으로 알리지 않는다(아이콘과 글자). 테마 밖 색 리터럴을 쓰지 않는다.
- 명시적 제외 (non-goals): 매핑 관리 화면 `/mappings`(`MappingsScreen`·`app/mappings/page.tsx`)와 `lib/preregister.ts`·`lib/seo.ts`(TASK-2), `lib/analytics.ts`·`lib/consent.ts`·`ConsentBanner`(고치지 않는다), `app/**/page.tsx`·`app/layout.tsx`, 인수 시험 파일(QA 소유), CI workflow(인프라 소유), 의존성 추가, Standard 암호 방식 풀기(ADR-0002 4절 B, 다음 증분), 복호를 Web Worker 로 옮기기
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `lib/excel/convert.ts` 의 변환(문자열 셀 `t: 's'`·서식 `@`, 500행 양보), 내려받기(`lib/download.ts`, 확장자 없는 Blob URL), `recordConvert`·`repeat_convert` 판정(`oecc.first_convert.v1`), 이전 증분 인수 시험 TC-order-excel-courier-converter-001·002·003·004·008·009(TASK-0d 가 Key 를 옮겼다), `pricing.test.ts`

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지. TASK-0a 스텁과 TASK-0d 인수 시험이 들어와 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i2` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-001`·`002`·`003`·`004`·`005`·`008`·`009`·`010` 으로 시작하는 시험이 모두 passed 다(integration 층).
- [ ] V2: 같은 리포트에서 이전 증분 시험 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 로 시작하는 시험이 모두 passed 다(회귀).
- [ ] V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `xlsx-populate` 로 만든 Agile 파일을 `encryptionKind` 가 `agile` 로 보고 맞는 암호의 `unlockWorkbook` 이 원래 셀 값을 돌려주며 틀린 암호가 `wrong_password` 인 시험, Standard(3.2) 머리를 `unsupported` 로 보는 시험, `loadStore` 가 v1 두 키를 한 짝으로 옮기고 v1 을 지우지 않으며 v2 가 있으면 다시 옮기지 않는 시험, `savePairMapping` 의 `pairAdded` 가 첫 짝·같은 짝·다른 방향에서 false 이고 새 짝에서 true 인 시험, `matchStored` 의 `applied`·`missing` 시험.
- [ ] V4: `apps/web/lib/` 와 `apps/web/components/` 에 `saveMapping`·`matchSaved` export 가 없고(`grep -rn "export function saveMapping\|export function matchSaved" apps/web/lib apps/web/components` 결과 0줄), 암호 입력값을 `useState`·`localStorage`·`sessionStorage` 에 넘기는 코드가 없다(`grep -rn "sessionStorage" apps/web/lib apps/web/components` 결과 0줄).
- [ ] V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V6: `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 출력에 `static_text_empty`·`page_h1_not_one` 줄이 없다(변환 화면 정적 문구와 제목 하나. 나머지 SEO 코드는 TASK-2 가 0건으로 본다).
- [ ] V7: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse` 를 375·1280 폭으로 찍어 PR 에 붙인다. 두 폭 모두 가로 넘침이 없고, 동의 배너가 떠 있는 375 폭 사진에서 `convert_button` 영역이 배너에 가려지지 않는다.
- [ ] V8: `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/app/` 아래 경로가 없다.
- [ ] V9: TC-order-excel-courier-converter-i2-012 는 device_manual 이다(`phase` 없음). 이 task 에서 돌리지 않는다. 머지 뒤 S5 전에 사람이 실제 스마트스토어 암호 파일로 확인해 서명한다. unsupported 로 판정되면 ADR-0002 4절 B 를 결정으로 올린다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC 원문(001·002·003·004·005·008·009·010·012)과 ADR-0002 2절·6절 사본, analytics-spec 이벤트 사본은 `context/TASK-1.md` 에 있다. 화면 문구·상태·Key 는 brief 4.1·4.2, UXDR 은 4.4·4.5, 디자인 토큰은 4.6 이다.
- `--base-url https://songjang-excel.web.app` 은 `lib/seo.ts` 가 사이트 주소 환경값이 없을 때 쓰는 기본 주소다(release.json `site` 가 songjang-excel).
- TC-006·007 은 매핑 관리 화면과 이 task 의 변환 화면을 함께 지나서 TASK-2 의 tested-by 에 두었다.
- 남은 위험: spinCount 100000 해시 반복이 느린 기기에서 수 초 걸린다(ADR-0002 3절 Risks). 시험은 데스크톱 chromium 만 본다. 실제 스마트스토어 파일이 Agile 인지는 TC-012 만 본다.
