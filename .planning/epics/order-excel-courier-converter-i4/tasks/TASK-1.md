<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: order-excel-courier-converter-i4
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-order-excel-courier-converter-i4-001, REQ-order-excel-courier-converter-i4-002, REQ-order-excel-courier-converter-i4-003, REQ-order-excel-courier-converter-i4-005, UX-order-excel-courier-converter-i4-01]
tested-by: [TC-order-excel-courier-converter-i4-001, TC-order-excel-courier-converter-i4-002, TC-order-excel-courier-converter-i4-003, TC-order-excel-courier-converter-i4-004, TC-order-excel-courier-converter-i4-007, TC-order-excel-courier-converter-i4-009, TC-order-excel-courier-converter-i4-010, TC-order-excel-courier-converter-i4-011]
decided-by: [ADR-0004, UXDR-0005, UXDR-0004, UXDR-0003, UXDR-0001]
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 견본 매핑 안내 패널과 그 자리의 이메일 사전 등록(preset_mapping), 파생 이벤트, 품목명 「비워 두기」 를 주문→택배 변환 화면에 붙인다

## 1. 목적

주문→택배 변환 화면(`/`)에서 고른 짝의 주문→택배 매핑이 저장돼 있지 않으면 주문 엑셀을 올린 순간 견본 매핑 안내 패널을 보이고, 버튼을 누르면 같은 패널에서 준비 중 안내와 이메일 사전 등록(기능 이름 `preset_mapping`)을 받는다. `preset_offer`·`preset_request`·`preset_preregister`·`offer_convert` 를 analytics-spec 대로 보내고 셀 값·머리글·파일 이름·이메일을 이벤트에 싣지 않는다. 열 맞추기 원본 열 선택 상자의 「비워 두기」 를 맨 끝으로 옮기고 품목명 ← 상품명 자동 제안을 계약으로 지킨다. 사전 등록 저장소 규칙에 `preset_mapping` 을 더한다.

- 연결되는 brief 능력 (Capability): REQ-001·002·003·005, 화면 UX-i4-01, ADR-0004 2절(보일 때·버튼 글자·`preset_offer` 범위·누름·사전 등록·저장소 규칙·기능 이름 나누기·지표·동의·네트워크·품목명·UX Key), UXDR-0005, brief 4.1·4.5·4.6
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/` 에서 저장하지 않은 짝으로 주문 엑셀을 올리면 「<마켓> → <택배사> 견본 매핑 받기(준비 중)」 를 보고, 누르면 화면을 떠나지 않고 이메일로 알림을 신청하며(형식 오류·연결 끊김은 그 자리에서 다시), 그대로 열을 맞춰 변환을 마친다. 품목명 칸은 상품명으로 미리 채워지고 「비워 두기」 로 비울 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 라이브러리: `apps/web/lib/preset.ts`(스텁을 채운다), `apps/web/lib/preregister.ts`(성공 뒤 `feature` 가 `preset_mapping` 이면 `preset_preregister` 를 한 번 더 보낸다), `apps/web/lib/excel/convert.ts`(`suggestMapping` 계약 유지, `EMPTY_SOURCE_LABEL` 쓰기)
  - 화면: `apps/web/components/PresetOffer.tsx`(스텁을 채운다), `apps/web/components/ConvertScreen.tsx`, `apps/web/components/convert/**`(`MappingPanel.tsx` 의 빈 선택지를 맨 끝으로 옮기고 글자를 `EMPTY_SOURCE_LABEL` 로, `copy.ts`·`events.ts`·`state.ts` 필요한 만큼)
  - 저장소 규칙: 저장소 루트 `firestore.rules`(`feature in [...]` 에 `preset_mapping` 만 더한다)
  - 단위 시험: `apps/web/lib/preset.test.ts`(새 파일), `apps/web/lib/preregister.test.ts`, `apps/web/lib/excel/convert.test.ts`, `apps/web/lib/api-shape.test.ts`, `apps/web/components/convert/*.test.ts`
- 지킬 것(context/TASK-1.md 의 ADR-0004 2절 사본 그대로):
  - 패널은 방향이 `to_courier` 인 `ConvertScreen` 만 그린다. 주문 엑셀을 읽어 `ok` 가 된 순간과 짝이 바뀐 순간에 `needsPresetOffer(store, market, courier)` 로 한 번 판단하고 다음 파일 올리기나 짝 바꾸기까지 그 값을 쓴다(이 화면에서 변환을 마쳐 저장돼도 패널은 남는다). `loadStore` 실패면 `store` 는 null 이고 안내를 보인다. 견본 전에는 파일 패널 아래, 견본 뒤에는 열 맞추기 패널 아래다. 오류 패널·암호 패널 상태에서는 없다.
  - `<PresetOffer key={`${market}:${courier}:${uploadSeq}`} …/>` 로 짝·파일이 바뀌면 `idle` 로 돌아가고 적던 이메일을 버린다. 등록 여부를 어디에도 기억하지 않는다.
  - `preset_offer` 는 `ConvertScreen` 마운트 동안 첫 `onShown` 에서만 보낸다(ref 플래그). `onShown` 은 부를 때마다 `recordOffer(new Date())` 를 한다(동의와 상관없이, 서버로 보내지 않음).
  - 누르면 `preset_request`(`market`·`courier`) 한 번 뒤 form, 입력란 포커스. 라우팅·부모 상태를 건드리지 않는다. 알림 받기는 `<form>` 제출이 아니라 버튼 클릭(엔터 키 같은 처리)이다. `isValidEmail` 거짓이면 요청 없이 `invalid`(입력란 아래 `email_error`, `aria-describedby`, 포커스 입력란), 참이면 `sending`(버튼 「보내는 중」, `disabled`, 입력란 읽기 전용) → `submitPreregistration(email, 'preset_mapping')` → ok 면 `done`, network 면 `failed`(`send_error`·`retry_button`, 입력값 유지). 다시 보내기는 새 문서 id 로 보낸다.
  - 성공 이벤트 순서: `preregister_submit`(`feature: preset_mapping`) → `preset_preregister`(`feature: preset_mapping`). `multi_market_preregister` 는 `feature` 가 `multi_market` 일 때만이다. `/pricing` 의 `PreregisterForm` 동작은 그대로다.
  - 변환 완료 순서: `savePairMapping` → `requestPersistenceOnce`(기다리지 않음) → `convert_complete` → (`repeat_convert`) → (`locked_convert`) → (`import_convert`) → (`offer_convert`) → (`pair_add`) → 결과 패널 → (`mapping_export_offer`). `offer_convert`(`direction`·`market`·`courier`·`row_count`)는 `mapping_source` 가 `new` 이고 `isOfferDay(new Date())` 일 때 한 번이다. `/reverse` 에서도 같은 조건이면 난다.
  - 이벤트는 `lib/analytics.ts` 의 `track` 으로만 보낸다. 새 코드는 `fetch` 등 네트워크 API 를 부르지 않는다(사전 등록은 `lib/preregister.ts` 를 통한다).
  - 품목명: `suggestMapping` 이 견본 「품목명」 에 원본 「상품명」 을 짝짓는 동작을 단위 시험으로 지킨다. 원본 열 선택 상자 맨 끝에 `value=""`, 글자 `EMPTY_SOURCE_LABEL` 선택지를 둔다(지금은 맨 앞에 `COMMON_COPY.blankOption` 으로 있다). 고르면 `source` null, 변환 결과 빈 칸, 저장 `source: null`. `/`·`/reverse` 가 같은 컴포넌트다.
  - `data-ux-key` 는 ux/keys.md(brief 4.1)의 i4 Key 열 개 그대로(접두 `uxkey:` 를 뗀다)이고 `PresetOffer` 요소에만 단다. 이전 요소의 Key 는 바꾸지 않는다. 보이는 문구는 brief 4.1 「보이는 문구」 표 글자 그대로다. 버튼 글자는 `presetButtonLabel`(기타면 「기타 마켓」·「기타 택배사」)이다. 입력란은 `type="email"`·`autocomplete="email"`, 라벨 「이메일」.
  - 시각 토큰은 DESIGN.md(brief 4.6) 그대로다. 패널은 surface 면·hairline 테두리, 버튼은 폭 가득 보조 버튼(목록 선 아이콘), 오류는 error 2px 테두리와 오류 아이콘 + error 글자, 완료는 확인 아이콘. 주 버튼은 변환 하나다. 테마 밖 색 리터럴을 쓰지 않는다. 이모지를 쓰지 않는다.
- 명시적 제외 (non-goals): 배포 전 검사 `scripts/release-check.mjs`(TASK-2), `lib/site.ts`·`lib/seo.ts`·`app/**`(metadata·sitemap·robots·llms.txt)·`public/`·`scripts/og-image/`, `/pricing` 화면과 `Feature` 타입, `lib/analytics.ts` 의 허용 키·값 거르기(TASK-0a 가 끝냈다), `lib/consent.ts`·`ConsentBanner`, 인수 시험 파일(QA 소유), CI workflow(인프라 소유), `package.json`·의존성, `/reverse` 의 견본 매핑 안내(spec 6절 다음 증분)
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 암호 파일 열기·짝 고르기·빠진 열 새로 정하기, `repeat_convert`·`locked_convert`·`import_convert`·`pair_add`·`mapping_export_offer` 와 결과 패널, 저장 영구화 요청, `/mappings` 고치기 패널의 빈 선택지(`components/mappings/state.ts`, 이 task 에서 순서를 바꾸지 않는다), `/pricing` 사전 등록과 `multi_market_preregister`, 이전 증분 인수 시험(TASK-0d 가 옮겼다)

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지. TASK-0a 스텁·`PreregisterFeature`·`feature` 열거값과 TASK-0d 인수 시험이 들어와 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i4` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i4-001`·`002`·`003`·`004`·`007`·`009`·`010` 으로 시작하는 시험이 모두 passed 다(integration 층).
- [ ] V2: 같은 리포트에서 이전 증분 자동 시험(`TC-order-excel-courier-converter-0`, `TC-order-excel-courier-converter-i2-`, `TC-order-excel-courier-converter-i3-` 로 시작하는 것)이 모두 passed 다(회귀). `TC-order-excel-courier-converter-i3-013`(`multi_market_preregister`)도 passed 다.
- [ ] V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `needsPresetOffer` 의 저장 짝(false)·미저장 짝(true)·to_market 만 저장된 짝(true)·저장소 null(true), `presetButtonLabel` 의 기타 이름(「기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)」), `recordOffer`/`isOfferDay` 의 Asia/Seoul 날짜 경계(23:59 와 00:00), `buildCommitBody` 의 `feature: preset_mapping`, `submitPreregistration` 성공 때 `preregister_submit` → `preset_preregister` 순서와 `multi_market_preregister` 없음, `suggestMapping` 의 품목명 ← 상품명.
- [ ] V4: `firestore.rules` 의 `feature in` 목록이 `['multi_market', 'bundle', 'preset_mapping']` 이고 다른 줄은 바뀌지 않았다(`git diff epic/order-excel-courier-converter-i4...HEAD -- firestore.rules` 가 그 한 줄만 바꾼다).
- [ ] V5: `grep -n "fetch\|sendBeacon\|XMLHttpRequest" apps/web/components/PresetOffer.tsx apps/web/lib/preset.ts` 결과가 0줄이다. `grep -rn "data-ux-key" apps/web/components/PresetOffer.tsx` 가 낸 Key 가 모두 `ux.order_excel_courier_converter_i4.01.` 으로 시작한다.
- [ ] V6: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다.
- [ ] V7: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 첫 방문 empty 상태). 두 폭에서 가로 넘침이 없다. 견본 매핑 패널의 default·form·error·offline·done 꼴은 V1 인수 시험이 보므로 스크린숏은 붙이지 않아도 된다.
- [ ] V8: `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/scripts/`·`apps/web/public/`·`apps/web/app/`·`apps/web/package.json` 경로가 없다.
- [ ] V9: TC-order-excel-courier-converter-i4-011 은 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 GA4 관리 화면·실시간 보고서와 Firebase 콘솔로 확인해 서명한다(S5 가 배포 뒤로 넘긴다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md, ~/.ai-config/references/infra/firebase-gcp.md
- TC 원문(001·002·003·004·007·009·010·011)과 ADR-0004 2절·6절 사본, analytics-spec 이벤트 사본은 `context/TASK-1.md` 에 있다. 화면 문구·상태·Key 는 brief 4.1, UXDR-0005 는 4.5, 디자인 토큰은 4.6 이다.
- TASK-2 와 나란히 돈다. 두 task 의 2절 경로가 겹치지 않게 갈랐다(TASK-2 는 `apps/web/scripts/release-check.mjs` 와 그 단위 시험만). TC-005·008 은 TASK-2 몫이라 이 task 의 V1 에 없다.
- `firestore.rules` 는 hosting 과 함께 배포된다(ADR-0001 3절 Risks). 운영 배포 확인은 V9 의 TC-011 이 사람 서명으로 본다.
- Asia/Seoul 날짜 계산은 기존 `seoulDateString`(`lib/excel/convert.ts`)을 다시 쓴다(`recordLocked`·`recordImport` 와 같은 방식).
- 남은 위험: 「비워 두기」 를 맨 끝으로 옮기면 `MappingPanel` 의 선택지 순서를 index 로 단언하는 이전 단위 시험이 깨질 수 있다. 그 단위 시험은 이 task 가 같은 PR 에서 고친다(인수 시험은 `value` 빈 문자열로 고르므로 순서와 무관하다).
