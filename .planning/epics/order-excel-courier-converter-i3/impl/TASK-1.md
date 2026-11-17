<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i3
task-id: TASK-1
input-docs:
  - .planning/epics/order-excel-courier-converter-i3/brief.md
  - .planning/epics/order-excel-courier-converter-i3/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 열 맞춤 파일 내려받기·들여오기와 저장 영구화 요청을 두 변환 화면과 관리 화면에 붙인다

## 판정 요약

- 만드는 것: TASK-0a 스텁 세 파일(`mapping-file.ts`·`persist.ts`, `mapping-store.ts` 끝 네 함수)을 채우고, 두 변환 화면 결과 패널(`ExportOffer`)과 `/mappings` 「열 맞춤 파일」 패널(`MappingTransfer`)을 붙이며, 다시 올린 요소의 `data-ux-key` 를 i3 값으로 바꾼다. batch 10개, 영향 파일 22개(신규 8·수정 14).
- 지금 판정할 것:
  - `mapping_export_offer` 를 보내는 주체를 `ExportOffer`·`MappingTransfer` 가 아니라 `ConvertScreen`·`MappingsScreen` 으로 둔다. 원문 위치: ADR-0003 6절 스텁 주석(`context/TASK-0a.md` 2절 「ExportOffer·MappingTransfer」 주석)은 컴포넌트가 보낸다고 적었고, task 2절 「지킬 것」 은 화면이 ref 로 보낸다고 적었다. 결과 패널은 파일을 올릴 때마다 사라졌다 다시 마운트되어 컴포넌트 안 ref 로는 TC-001 4단계(두 번째 변환에서 다시 보내지 않음)를 못 지킨다. task 쪽을 따랐고 두 컴포넌트의 props 시그니처는 그대로다.
  - 이전 요소의 Key 는 `uxKey`·`mappingsKey` 함수가 요소 이름으로 i3 접두를 고르게 바꾼다. 호출하는 파일을 하나씩 고치지 않는다. 이 방식이라 `PasswordPanel.tsx`(2절 밖)를 안 고쳐도 암호 패널의 「파일을 여는 중」 표시가 `01.progress`(i3)가 된다. TC-i2-001 이 그 글자를 `keyI3('01', 'progress')` 로 읽는다(TASK-0d 가 같은 요소로 보고 옮겼다).
  - 들여온 파일이 꼴은 맞는데 저장에 실패하면 `import_error` 자리에 i2 의 「저장한 열 맞춤을 읽지 못했어요」 제목·설명을 보인다. brief 4.3 error 절 마지막 문장을 `import_error*` Key 에 얹는 해석이다. 별도 Key 가 레지스트리에 없다.
- 남은 위험: TC-i3-001 5단계가 기대하는 「품목명 source: null」 을 앱이 못 맞출 수 있다(아래 미결 사안). 이 저장소엔 렌더 시험 환경(jsdom·testing-library)이 없고 의존성 추가는 금지라, 조건부 JSX(제목만·버튼 숨김)는 순수 판정 함수로 뽑아 단위로만 본다. Firefox `persist()` 허락 창은 자동 시험 밖이다. `downloadBytes` 가 JSON 에도 xlsx MIME 의 Blob 을 만든다(5절).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-i3-001 5단계(`i3-export.test.ts` 128줄 `toEqual(SMARTSTORE_CJ_COURIER_MAPPING)`)는 내려받은 스마트스토어·CJ대한통운 `to_courier` 의 품목명이 `source: null` 이길 기대한다. 그런데 01 화면은 새 짝 열 맞춤을 `suggestMapping` 으로 미리 채우고(`components/convert/state.ts` `suggestFor`), 의미 묶음 `['상품', '품목']` 때문에 품목명 ← 상품명이 이미 골라져 있다. 시험은 네 짝만 고르므로 파일에는 품목명 ← 상품명이 담긴다. `lib/excel/**` 는 이 task 가 못 고친다(V7). TASK-0d impl 문서의 같은 미결 사안이 풀리지 않은 채 이 task 로 넘어왔다 | 테스트 계획 작성자(S3 TC 원문)·QA | 원문을 「품목명 ← 상품명(자동 제안)」 으로 고쳐 시험 기대값을 바꾸거나, 2단계에 「품목명은 비워 둔다」 동작을 더한다. 그 전에는 V1 의 TC-i3-001 이 TASK-1 구현과 무관하게 red 로 남을 수 있다 |

## 1. 가정·전제

- A1: 쓰기 범위는 task 2절 「영향 모듈」 22개뿐이다(V7). `lib/analytics.ts`·`lib/download.ts`·`lib/excel/**`·`app/**`·`test/`·`public/`·`scripts/`·`.github/`·`PasswordPanel.tsx`·`StepTabs.tsx`·`MappingsLink.tsx`·`ConvertAction.tsx`·`MappingRow.tsx` 는 열지 않는다.
- A2: TASK-0a 시그니처는 바꾸지 않는다. `api-shape.test.ts` 는 이미 ADR-0003 6절 전부(`ExportOffer`·`MappingTransfer` props 포함)를 담고 있어 고칠 줄이 없다. 이 task 의 단위 시험 갱신 목록에는 올랐지만 `tsc --noEmit` 이 시그니처 회귀를 거기서 잡는다.
- A3: 컨테이너. 결과 패널은 변환 버튼 바로 아래 화면 안 요소, 열 맞춤 파일 패널은 `/mappings` 제목 아래 화면 안 요소다. 배제한 대안: 모달·대화 상자(UXDR-0004 「대화 상자 없이 버튼 바로 아래」), 토스트(DESIGN.md 「기본값 반증」 에서 읽고 누를 시간이 필요해 버림), 별도 라우트(UXDR-0001 한 페이지 한 열, brief 4.1~4.3 에 새 화면 없음).
- A4: 들여오기 파일 입력은 `<input type="file" hidden accept="application/json,.json">` 이고 `03.import_button` 이 `click()` 한다. 시험은 `setInputFiles` 로 직접 넣으므로 숨김이어도 닿는다. 파일을 고른 뒤 `value = ''` 로 비워 같은 파일도 다시 고를 수 있게 한다.
- A5: `requestPersistenceOnce` 에서 `persisted()` 가 true 이면 `persist` 가 없어도 `already` 로 본다(시그니처 주석이 persisted 확인을 먼저 적었다). `persisted()` 가 던지면 삼키고 `persist()` 단계로 간다.
- A6: `importPairs` 에서 저장본에 같은 `market:courier` 짝이 있어도 방향 매핑이 하나도 없는 빈 짝(`listPairs` 가 거르는 짝)이면 새 짝으로 센다(`added`). 화면에 보이는 짝 수와 `pairCount` 가 어긋나지 않게 하려는 것이다. 빈 짝은 그 자리에서 새 짝으로 바뀌고 `lastUsedAt` 은 들여온 시각이다.
- A7: `exportAllMappings` 결과가 `empty`·`storage_unavailable` 이어도 `ExportOffer`·`MappingTransfer` 는 화면에 아무것도 더하지 않는다(버튼이 숨어 있어 닿지 않는 경로, brief 에 문구 없음).
- A8: 들여오기 결과·오류는 `MappingTransfer` 의 지역 상태다. 다른 파일을 고르면 먼저 비우고, 화면을 떠나면 사라진다(brief 4.3 imported 절). 빈 상태 ↔ 목록 전환에서 `MappingTransfer` 가 다시 마운트되어 결과가 사라지지 않게, `MappingsScreen` 은 JSX 슬롯 순서를 [빈 상태 안내, `MappingTransfer`, 목록] 으로 고정한다.
- A9: `--only` 경로는 저장소 루트 기준 꼴로 적는다. 래퍼 설정이 다른 꼴을 받으면 그 꼴을 따른다.

## 2. 영향 파일

모두 Read·Grep 으로 실재를 확인했다. 신규는 `ls` 로 아직 없고 부모 디렉토리가 있음을 확인했다. qmd 는 이 저장소 코드를 색인하지 않아 0건이었고 Grep·Read 로 찾았다(출처 `read`).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/persist.ts` | 수정 | `requestPersistenceOnce`·`resetPersistenceOnceForTest` 스텁을 채운다(모듈 플래그, 던지지 않음) | read |
| `apps/web/lib/persist.test.ts` | 신규 | `already`·`granted`·`denied`(false·예외)·`unsupported`·두 번째 `skipped` | read |
| `apps/web/lib/mapping-store.ts` | 수정 | `updatePairMapping` 이 시각을 안 바꾸게, `savedPairCount`·`importPairs`·`recordImport`·`isImportDay` 를 채운다 | read |
| `apps/web/lib/mapping-store.test.ts` | 수정 | `updatePairMapping` 시각 유지, `importPairs` 바꾸기·더하기·남기기·쓰기 실패, `isImportDay` 날짜 경계 | read |
| `apps/web/lib/mapping-file.ts` | 수정 | `buildMappingFile`·`serializeMappingFile`·`mappingFileName`·`parseMappingFile`·`readMappingFile`·`exportAllMappings` 스텁을 채운다 | read |
| `apps/web/lib/mapping-file.test.ts` | 신규 | 허용 칸만 내는지, 꼴 검사 invalid 열두 가지, 파일 이름, 크기 상한, `exportAllMappings` 세 갈래 | read |
| `apps/web/components/convert/copy.ts` | 수정 | `uxKey` 가 i3 요소에 i3 접두를 달게 하고 결과 패널 문구 셋을 더한다 | read |
| `apps/web/components/convert/copy.test.ts` | 신규 | 요소 이름별 Key 접두 대조(레지스트리 전부) | read |
| `apps/web/components/convert/state.ts` | 수정 | `ScreenState.result`(결과 패널 보임)와 지우는 조건, `showsExportActions` | read |
| `apps/web/components/convert/events.ts` | 신규 | 변환 완료 이벤트 순서를 정하는 `completionEvents`, `shouldTrackOffer` | read |
| `apps/web/components/convert/state-result.test.ts` | 신규 | 결과 패널이 생기고 사라지는 조건, 저장 실패면 제목만 | read |
| `apps/web/components/convert/events.test.ts` | 신규 | 이벤트 순서·조건 분기, 알림 한 번 규칙 | read |
| `apps/web/components/ExportOffer.tsx` | 수정 | 결과 패널(`result_panel`·`result_title`·`export_note`·`export_button`) 스텁을 채운다 | read |
| `apps/web/components/ConvertScreen.tsx` | 수정 | 변환 완료 순서(저장 → 영구화 요청 → 이벤트 → 결과 패널 → `mapping_export_offer`) | read |
| `apps/web/components/mappings/copy.ts` | 수정 | `mappingsKey` 가 i3 요소에 i3 접두를 달게 하고 패널·결과·오류 문구를 더한다 | read |
| `apps/web/components/mappings/copy.test.ts` | 신규 | 03 Key 접두 대조 | read |
| `apps/web/components/mappings/state.ts` | 수정 | `showsTransfer`(loading·error 면 패널 숨김) | read |
| `apps/web/components/mappings/state.test.ts` | 수정 | `showsTransfer` 세 상태 | read |
| `apps/web/components/mappings/transfer.ts` | 신규 | 들여오기 판정 `decideImport`(합치기 호출·이벤트 목록·결과 종류) | read |
| `apps/web/components/mappings/transfer.test.ts` | 신규 | ok·invalid·저장 실패 세 갈래와 이벤트 순서 | read |
| `apps/web/components/MappingTransfer.tsx` | 수정 | 「열 맞춤 파일」 패널(내려받기·들여오기·결과·오류) 스텁을 채운다 | read |
| `apps/web/components/MappingsScreen.tsx` | 수정 | 패널 배치(슬롯 고정)와 `mapping_export_offer`(mappings) 한 번 | read |

**손대지 말 것**: task 2절 「건드리면 회귀 나는 것」(암호 파일 열기·짝 고르기·새로 정하기, `recordConvert`·`repeat_convert`·`recordLocked`·`locked_convert`, v1→v2 옮기기, 고치기·지우기·포커스 돌려주기, `lib/excel/convert.ts` 문자열 셀·서식 `@`, 잠긴 기능 버튼 Key, 이전 증분 인수 시험)를 이어받는다. 추가로 이 문서가 확인한 것: `app/mappings/page.tsx`·`MappingRow.tsx`·`StepTabs.tsx`·`MappingsLink.tsx`·`ConvertAction.tsx`·`PasswordPanel.tsx` 는 `uxKey`·`mappingsKey` 를 호출만 하므로 함수가 바뀌면 코드 수정 없이 Key 가 따라온다(`page.tsx` 는 `back_link`·`screen_title` Key 를 이렇게 바꾼다. metadata·noindex 그대로). `lib/download.ts` 는 고치지 않는다(5절). 다시 올리지 않은 요소(`pair_select`·`order_upload`·`saved_notice`·`password_*`·`error_panel` 등, 03 의 `storage_note`·`edit_panel`·`delete_confirm` 등)는 이름 집합에 넣지 않아 i2 값 그대로다.

## 3. Commit 로드맵

commit 메시지 끝에 `Refs: TASK-1`(긴 꼴, 이 epic 의 앞 task 와 같다)를 단다. 포함 파일만 `git add` 한다. 검증 칸의 래퍼는 모두 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i3`(`~` 를 풀지 않는다)이고, batch 확인은 `--only <시험 파일>` 을 더한다. 마지막 commit 앞에 `--only` 없이 한 번 돌린다. 인수 시험(V1·V2)은 래퍼가 빼므로 메인 세션이 마지막에 `cd apps/web && npm run build:acceptance` 뒤 `npm run test:acceptance` 로 돌린다. V4 의 Grep 은 이 batch 들이 만지는 V4 대상 파일마다 batch 안에서 한 번 돌린다. **V4 때문에 `mapping-file.ts`·`persist.ts`·`ExportOffer.tsx`·`MappingTransfer.tsx` 에는 주석에도 시각 칸 이름과 네트워크 API 이름(V4 의 Grep 패턴 단어)을 쓰지 않는다.** 시각은 「저장 시각 칸」 으로 돌려 쓴다.

의존: B1·B2·B4 는 서로 독립이고 B3 는 B2 뒤, B5 는 B4 뒤(같은 두 파일), B6 은 독립(`copy.ts` 두 파일), B7 은 독립, B8 은 B1·B2·B4·B6·B7 뒤, B9 는 독립, B10 은 B2·B3·B4·B5·B6·B9 뒤다. 변환 화면 줄기는 7→8, 관리 화면 줄기는 9→10 이고 두 줄기는 서로 다른 파일만 만진다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 저장 영구화 요청 | `apps/web/lib/persist.ts`, `apps/web/lib/persist.test.ts` | 래퍼 `--only apps/web/lib/persist.test.ts`. 새 시험: 다섯 결과 값(판정 순서·null 빈값) |
| 2 | 고치기가 시각을 안 바꿈, 저장된 짝 수, 들여온 날 기록 | `apps/web/lib/mapping-store.ts`, `apps/web/lib/mapping-store.test.ts` | 래퍼 `--only apps/web/lib/mapping-store.test.ts`. 새 시험: `updatePairMapping` 시각 유지, `isImportDay` 날짜 경계(경계값) |
| 3 | 들여오기 합치기 | `apps/web/lib/mapping-store.ts`, `apps/web/lib/mapping-store.test.ts` | 래퍼 `--only apps/web/lib/mapping-store.test.ts`. 새 시험: `importPairs` 바꾸기·더하기·남기기·쓰기 실패(판정 순서) |
| 4 | 열 맞춤 파일 만들기와 내려받기 | `apps/web/lib/mapping-file.ts`, `apps/web/lib/mapping-file.test.ts` | 래퍼 `--only apps/web/lib/mapping-file.test.ts`. 새 시험: 허용 칸만 내는지, 파일 이름 날짜(단위 변환), `exportAllMappings` 세 갈래. V4 Grep 0줄 |
| 5 | 열 맞춤 파일 꼴 검사 | `apps/web/lib/mapping-file.ts`, `apps/web/lib/mapping-file.test.ts` | 래퍼 `--only apps/web/lib/mapping-file.test.ts`. 새 시험: invalid 열두 가지(경계값·null 빈값), 예외를 안 던짐, `readMappingFile` 크기 상한. V4 Grep 0줄 |
| 6 | 이전 요소 Key 를 i3 로 | `apps/web/components/convert/copy.ts`, `apps/web/components/mappings/copy.ts`, `apps/web/components/convert/copy.test.ts`, `apps/web/components/mappings/copy.test.ts` | 래퍼 `--only` 두 시험 파일. 새 시험: 요소 이름마다 접두 |
| 7 | 변환 화면 판정: 결과 패널 상태와 이벤트 순서 | `apps/web/components/convert/state.ts`, `apps/web/components/convert/events.ts`, `apps/web/components/convert/state-result.test.ts`, `apps/web/components/convert/events.test.ts` | 래퍼 `--only` 두 시험 파일. 새 시험: 결과 패널 보임·사라짐(화면 동작 판정), 이벤트 순서(판정 순서). 기존 `state-*.test.ts` 가 그대로 green |
| 8 | 변환 화면: 결과 패널 | `apps/web/components/ExportOffer.tsx`, `apps/web/components/ConvertScreen.tsx`, `apps/web/components/convert/copy.ts` | 래퍼. V4 Grep(`ExportOffer.tsx`) 0줄. `ui_lint.py`(V5). `web_shot.py` 로 `/`·`/reverse`(저장본 없는 첫 방문)를 찍어 가로 넘침 없음 확인 |
| 9 | 관리 화면 판정: 들여오기 결과 종류와 패널 보임 | `apps/web/components/mappings/transfer.ts`, `apps/web/components/mappings/transfer.test.ts`, `apps/web/components/mappings/state.ts`, `apps/web/components/mappings/state.test.ts` | 래퍼 `--only` 두 시험 파일. 새 시험: 세 갈래와 이벤트 순서(판정 순서), `showsTransfer`(화면 동작 판정) |
| 10 | 관리 화면: 「열 맞춤 파일」 패널 | `apps/web/components/MappingTransfer.tsx`, `apps/web/components/MappingsScreen.tsx`, `apps/web/components/mappings/copy.ts` | 래퍼. V4 Grep(`MappingTransfer.tsx`) 0줄. `ui_lint.py`(V5). `web_shot.py` 로 `/`·`/reverse`·`/mappings` 375·1280 폭 촬영(V6). V7 `git diff --name-only` |

B8·B10 은 화면이 달라지는 batch 라 설계 근거를 `design_md: .planning/epics/order-excel-courier-converter-i3/brief.md 「4.7 프로젝트 DESIGN.md」`(UXDR-0004 는 같은 파일 「4.6」, 화면 명세는 「4.1」~「4.3」)로 명시한다. 위젯을 신설하는 batch 가 곧 그 화면 배치 batch 이다(`ExportOffer` + `ConvertScreen`, `MappingTransfer` + `MappingsScreen`).

### 구현 메모

**B1 `persist.ts`**: 모듈 안 `let requested = false`. 호출 첫머리에서 `requested` 가 true 면 `skipped`, 아니면 true 로 바꾸고(await 앞) 계속한다. `manager` 가 없거나 `persist` 도 `persisted` 도 함수가 아니면 `unsupported`. `persisted()` 가 true → `already`(persist 를 부르지 않음). 그다음 `persist` 가 함수가 아니면 `unsupported`, `persist()` 가 true → `granted`, false·예외 → `denied`. 전체를 try 로 감싸 던지지 않는다. 시험은 `beforeEach` 에서 `resetPersistenceOnceForTest()` 를 부르고 가짜 `StorageManager` 를 넘긴다. 목록: already(`persist` 호출 0), granted, denied(false·예외), unsupported(persist 없음·manager 없음), 두 번째 부름 skipped, `persisted()` 가 던져도 `persist()` 로 간다.

**B2 `mapping-store.ts`**: `updatePairMapping` 의 `savedAt: new Date().toISOString()` 을 `stored.savedAt` 로 바꾼다(`mapping` 만 새 것, 주석의 「저장 시각은 지금 시각」 도 바로잡는다). `lastUsedAt` 은 원래 안 바꾸므로 그대로다. `savedPairCount = listPairs(store).length`. `recordImport` 는 `recordLocked` 와 같은 꼴(`seoulDateString(now)` 를 `IMPORT_DAY_KEY` 에 적고 막힘은 삼킴), `isImportDay` 는 `isLockedDay` 와 같은 꼴. 시험은 `isImportDay` 경계: 기록 시각 `2026-11-30T14:59:59Z`(서울 11-30)와 `2026-11-30T15:00:00Z`(서울 12-01) 사이, 기록 없음·막힌 저장소 false. `updatePairMapping` 시험은 호출 뒤 `lastUsedAt`·`savedAt` 문자열이 심은 값 그대로이고 `mapping.pairs` 만 바뀐 것을 단언한다.

**B3 `importPairs`**: `loadStore` 실패면 그대로 돌려준다. 파일의 짝마다 `pairId(market, courier)` 로 저장본을 찾는다. 있으면(A6 의 빈 짝 제외) `{ ...existing, mappings: { ...existing.mappings, [방향]: { mapping, savedAt: stamp } } }` 로 파일에 든 방향만 바꾸고 `lastUsedAt` 은 그대로, `replaced += 1`. 없으면 `{ id, market, courier, lastUsedAt: stamp, mappings }` 를 끝에 더하고 `added += 1`. 한 짝의 두 방향은 짝 하나로 센다. 저장은 `writeStore` 한 번, 실패하면 `storage_unavailable` 이고 저장본은 그대로(쓰기 전에는 저장본 객체를 바꾸지 않는다). `ColumnMapping` 은 파일 객체를 그대로 넣지 않고 세 칸을 새 객체로 옮겨 담는다. 시험: 같은 짝 바꾸기(다른 방향 남김·`lastUsedAt` 유지), 새 짝 더하기, 파일에 없는 짝 남김, `pairCount = added + replaced` 와 한 짝 두 방향이 한 번으로 세어짐, `setItem` 이 던지는 저장소에서 `storage_unavailable` 이고 저장본 불변, `listPairs` 순서가 바뀐 짝의 원래 자리를 지킴.

**B4 `mapping-file.ts` 만들기**: `buildMappingFile` 은 `listPairs(store)` 순서로 `{ market, courier, mappings }` 를 만들고 방향마다 `{ sourceHeaders, targetHeaders, pairs: pairs.map(({ target, source }) => ({ target, source })) }` 를 이름으로 골라 담는다(펼치기 금지). `serializeMappingFile` 은 `new TextEncoder().encode(JSON.stringify(file, null, 2))`. `mappingFileName` 은 `'열맞춤_' + seoulDateString(now).replace(/-/g, '') + '.json'`(import 는 `./excel/convert` 의 `seoulDateString`). `exportAllMappings(now, storage?)`: `loadStore` 실패면 `storage_unavailable`, 파일 짝이 0 이면 `empty`(내려받지 않음), 아니면 `downloadBytes(serializeMappingFile(file), mappingFileName(now))` → `track({ name: 'mapping_export', params: { pair_count } })` → `{ ok: true, pairCount }`. 시험의 「칸을 더해도」 는 저장본 짝에 `extra`·`lastUsedAt`, 매핑에 `savedAt`·`extra` 를 더한 객체(`as unknown as MappingStoreV2`)를 넣어 `Object.keys` 가 최상위 셋·짝 셋·열 맞춤 셋뿐인지 본다. Node 에서는 `downloadBytes` 가 `window` 없음으로 즉시 돌아오고 `track` 은 측정 ID 가 없으면 아무것도 안 해 `exportAllMappings` 를 가짜 저장소로 시험할 수 있다.

**B5 `parseMappingFile`·`readMappingFile`**: 순서는 크기(`byteLength` 0 또는 > `MAPPING_FILE_MAX_BYTES`) → `new TextDecoder('utf-8', { fatal: true }).decode` → `JSON.parse`(전부 try, 어느 단계든 던지면 `invalid`) → 아래 검사. 객체 판정은 `typeof === 'object'`·null 아님·배열 아님이고, 칸 집합은 `Object.keys(value).sort()` 를 기대 집합과 정확히 견준다(그래서 `__proto__`·`constructor` 칸이 든 파일이 걸린다). 최상위 `format`·`version`(정수 1)·`pairs`(길이 1~36), 짝 `market`(`MARKETS`)·`courier`(`COURIERS`)·`mappings`(칸이 `to_courier`·`to_market` 부분집합, 하나 이상), 같은 `market:courier` 한 번뿐, `ColumnMapping` 은 칸 정확히 셋, 머리글 배열 길이 1~1000·문자열 256자 이하, `pairs` 길이 = `targetHeaders` 길이, `pairs[i].target === targetHeaders[i]`, `source` 는 `null` 이거나 `sourceHeaders` 안. 통과하면 이름으로 골라 새 객체를 만들어 돌려준다(입력 객체를 그대로 넘기지 않음). `readMappingFile(file)` 은 `file.size === 0 || > MAX` 면 읽지 않고 `invalid`, 아니면 `await file.arrayBuffer()` 를 `parseMappingFile` 에 넘기고 읽기 예외도 `invalid`. 시험은 V3 목록 열두 가지에 더해 정상 왕복(`build` → `serialize` → `parse` 가 같은 값)과 경계(36 짝 통과·37 짝 invalid, 1,048,576 바이트는 크기 검사를 통과)를 본다. `readMappingFile` 시험은 `new File(...)` 의 0·상한 초과가 `arrayBuffer` 를 부르지 않고 `invalid` 인지 본다.

**B6 Key**: `convert/copy.ts` 의 `uxKey` 는 요소 이름이 `I3_ELEMENTS` 에 있으면 접두 `ux.order_excel_courier_converter_i3`, 아니면 `..._i2` 를 쓴다. `I3_ELEMENTS` = `nav_order`·`nav_reverse`·`mappings_link`·`convert_button`·`progress`·`result_panel`·`result_title`·`export_note`·`export_button`(brief 4.1·4.2 레지스트리와 같다. `uxKeyOf01` 은 그대로). `mappings/copy.ts` 의 `mappingsKey` 는 `back_link`·`screen_title`·`mapping_list`·`mapping_row`·`edit_button`·`delete_button`·`empty_message`·`empty_link`·`transfer_panel`·`export_button`·`import_button`·`import_input`·`import_result`·`import_result_title`·`import_result_detail`·`import_error`·`import_error_title`·`import_error_detail`(brief 4.3 레지스트리 열여덟)에 i3, 그 밖은 i2. 시험은 레지스트리 전부를 문자열 그대로 견주고(01·02 각 아홉, 03 열여덟) i2 로 남는 대표 요소(`pair_select`·`saved_notice`·`delete_confirm`·`edit_panel`)도 본다. 시험이 상수 목록을 따로 들어야 함수 안 집합과 서로 검증된다.

**B7 `state.ts`·`events.ts`**: `ScreenState.result: { pairCount: number } | null`(`initialState` 는 null). `convert_finished` 는 마지막에 `result: { pairCount: action.store === null ? 0 : action.store.length }` 를 더한다(`action.store` 는 이미 `listPairs` 라 길이가 `savedPairCount` 와 같다). `convert_started`·`pair_selected`·`market_changed`·`courier_changed`·`data_read`·`file_locked`·`template_read`·`remap_started`·`convert_failed` 는 `result` 를 null 로 만든다(다른 파일을 올리거나 짝을 바꾸면 사라진다, 변환 중엔 결과 패널이 없다). `showsExportActions(result)` 는 `result !== null && result.pairCount > 0`(0 이면 제목만, 아래 B8 에서 JSX 가 이 값만 본다). `events.ts` 의 `completionEvents(input)` 는 `convert_complete` → (`repeatWithin7Days && mappingSource === 'saved'` 이면 `repeat_convert`) → (`lockedDay` 이면 `locked_convert`) → (`mappingSource === 'saved' && importDay` 이면 `import_convert`) → (`pairAdded` 이면 `pair_add`) 순서의 `AnalyticsEvent[]` 를 돌려준다. `shouldTrackOffer(sent, pairCount)` 는 `!sent && pairCount > 0`. 시험: 전부 켠 입력의 이름 순서, `new` 에서 `repeat_convert`·`import_convert` 가 안 남, `pair_add` 단독, `shouldTrackOffer` 세 갈래, 리듀서(변환을 마치면 결과 패널, 데이터·짝 변경·변환 시작에 사라짐, `store: null` 이면 `showsExportActions` false).

**B8 변환 화면**: `convert/copy.ts` `COMMON_COPY` 에 `resultTitle: '변환한 파일을 내려받았어요'`, `exportNote: '브라우저가 저장한 열 맞춤을 지울 수 있어요. 파일로 받아 두면 다른 PC 에서도 그대로 쓸 수 있어요.'`, `exportButton: '열 맞춤 파일 내려받기'` 를 더한다(brief 4.1 문구 표 글자 그대로). `ExportOffer`: surface 패널(`rounded-panel border border-hairline bg-surface p-4`, `result_panel`)에 `CircleCheck` 아이콘 + 제목(`result_title`), `showsExportActions` 가 참이면 `border-t border-hairline` 아래 안내(`export_note`, `text-ink-muted`)와 `Download` 아이콘 보조 버튼(`export_button`, `SavedNotice` 의 「열 맞춤 고치기」 버튼 클래스 재사용)을 둔다. 버튼은 `exportAllMappings(new Date())` 만 부른다. `ExportOffer` 는 이벤트를 안 보낸다(판정 요약 첫째). `ConvertScreen.convert()` 는 이 순서로 바꾼다: 결과 엑셀 내려받기(그대로) → `savePairMapping` → 성공이면 `void requestPersistenceOnce()` → `completionEvents` 입력(`recordConvert(now).isRepeatWithin7Days`·`isLockedDay(now)`·`isImportDay(now)`·`saved.ok && saved.pairAdded`)을 만들어 순서대로 `track` → `dispatch convert_finished`. 컴포넌트에 `offerSent = useRef(false)` 와 `useEffect(() => {...}, [state.result])` 를 두고 `shouldTrackOffer(offerSent.current, state.result?.pairCount ?? 0)` 이면 ref 를 true 로 바꾸고 `track({ name: 'mapping_export_offer', params: { place: 'result', pair_count } })`. 이 effect 는 결과 패널이 그려진 뒤에 돌아 `convert_complete`(와 `repeat_convert` 등) 뒤에 기록된다(TC-012 의 순서). `{state.result !== null && <ExportOffer direction pairCount={state.result.pairCount} />}` 를 `ConvertAction` 바로 뒤, 같은 `issue === null && data !== null && mapping !== null` 가드 안에 둔다.

**B9 `transfer.ts`·`state.ts`**: `decideImport(parsed, now, storage?)` 는 `parsed.ok` 가 false 면 `{ kind: 'invalid', events: [mapping_import(result invalid, pair_count 0)] }`, true 면 `importPairs(parsed.file, now, storage)`: 실패면 `{ kind: 'storage_failed', events: [] }`, 성공이면 `{ kind: 'imported', store, summary, events: [mapping_import(ok, summary.pairCount), mapping_import_ok(summary.pairCount)] }`. `recordImport`·`track`·`onImported` 는 호출하는 `MappingTransfer` 가 한다(순서는 events 를 `track` → `recordImport(now)` → `onImported(store)`). `mappings/state.ts` 에 `showsTransfer(state)`(`state.view === 'ready'`)를 더한다. 시험: 세 갈래의 `kind`·`events`(순서·매개변수), ok 일 때 저장본이 합쳐짐, 저장 실패 때 이벤트 0개, `showsTransfer` 는 loading·error false·ready(빈 목록 포함) true.

**B10 관리 화면**: `mappings/copy.ts` `MAPPINGS_COPY` 에 `transferTitle: '열 맞춤 파일'`, `transferNote`(brief 4.3 「열 맞춤 파일 안내」), `transferNoteEmpty`(「열 맞춤 파일 안내(empty)」), `exportButton`, `importButton`, `importResultTitle: (n) => ...`, `importResultDetail: (added, replaced) => ...`, `importErrorTitle`, `importErrorDetail` 를 brief 4.3 문구 표 글자 그대로 더한다. `MappingTransfer`: surface 패널(`transfer_panel`)에 제목, 안내(`pairCount > 0` 이면 `transferNote`, 아니면 `transferNoteEmpty`), 보조 버튼 둘을 폭 가득 위아래로(`flex flex-col gap-2`, `Download`·`Upload` 아이콘, `export_button` 은 `pairCount > 0` 일 때만 `exportAllMappings(new Date())` 호출), 숨은 입력(`import_input`), 그 아래 `border-t border-hairline` 결과 영역을 둔다. `imported` 면 `role="status"` 의 `import_result` 안에 `CircleCheck` + `import_result_title`·`import_result_detail`(ink-muted), `invalid` 면 `role="alert"` 의 `import_error` 안에 `CircleAlert`(`text-error`) + `import_error_title`(`text-error`)·`import_error_detail`, `storage_failed` 도 같은 `import_error` 영역에 `MAPPINGS_COPY.errorTitle`·`errorBody` 를 보인다. 파일을 고르면 먼저 결과를 비우고 `await readMappingFile(file)` → `decideImport(parsed, new Date())` → `events.forEach(track)` → `imported` 면 `recordImport(now)` 와 `onImported(store)` → 결과 상태 갱신. `MappingsScreen` 은 `onImported={(store) => dispatch({ type: 'loaded', result: { ok: true, store } })}` 로 기존 `loaded` 액션을 재사용하고, 반환 JSX 는 슬롯 순서 [`view === 'empty'` 안내, `showsTransfer(state)` 일 때 `MappingTransfer`, `list`] 로 고정한다(A8). `offerSent` ref 와 `useEffect(..., [savedCount])`(`savedCount = state.view === 'ready' ? state.pairs.length : 0`)로 `shouldTrackOffer` 가 참이면 `mapping_export_offer`(place `mappings`, `pair_count: savedCount`)를 한 번 보낸다. 빈 상태에서 들여온 뒤 `savedCount` 가 0 에서 올라갈 때 처음 보내진다.

## 4. 검증 매핑

화면 동작 V 의 순수 판정은 `unit`, 실제 흐름은 `integration`(인수 시험 TC)이 받는다. 이 저장소엔 렌더 시험 환경이 없어 `widget` 을 배정하지 않는다(5절). 인수 시험 실행은 래퍼 밖이라 메인 세션이 마지막에 한다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 8·10 | integration | `cd apps/web && npm run build:acceptance` 뒤 `npm run test:acceptance`. 8 번 이후 TC-001·007·010·012(결과 패널·영구화·`mapping_export_offer` 순서), 10 번 이후 TC-002·003·004·005·006·011·013(관리 화면·들여오기·지표·셀 값 없음)이 passed | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i3-001`·`002`·`003`·`004`·`005`·`006`·`007`·`010`·`011`·`012`·`013` 으로 시작하는 시험이 모두 passed 다(integration 층). |
| V1 | 7·9 | unit | `completionEvents` 이벤트 순서와 조건 분기, `shouldTrackOffer`, 결과 패널 리듀서(저장 실패면 제목만), `decideImport` 세 갈래·이벤트 순서, `showsTransfer`(저장 공간 막힘이면 패널 숨김) | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i3-001`·`002`·`003`·`004`·`005`·`006`·`007`·`010`·`011`·`012`·`013` 으로 시작하는 시험이 모두 passed 다(integration 층). |
| V2 | 6·8·10 | integration | 같은 리포트의 이전 증분 TC 를 batch 6 이후부터 돌려 Key 이동 회귀를 본다(암호 패널 「파일을 여는 중」 의 `01.progress` 포함). batch 6 의 `copy.test.ts` 두 파일이 i3 로 옮길 요소 이름 27개와 i2 로 남는 요소를 문자열로 먼저 대조한다 | 같은 리포트에서 이전 증분 시험 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 와 `TC-order-excel-courier-converter-i2-001`~`011` 로 시작하는 시험이 모두 passed 다(회귀). |
| V3 | 1~10 | unit | 래퍼가 batch 마다 tsc·eslint·vitest 를, 마지막에 `cd apps/web && npm ci && npm run build` 를 돌린다. 단위 시험 목록 전부: `buildMappingFile` 허용 칸(B4), `parseMappingFile` invalid 열두 가지(B5), `importPairs` 바꾸기·더하기·남기기·쓰기 실패(B3), `updatePairMapping` 시각 유지(B2), `requestPersistenceOnce` 다섯 결과(B1), `mappingFileName` Asia/Seoul 날짜(B4), `isImportDay` 날짜 경계(B2) | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `buildMappingFile` 이 저장본에 칸을 더해도(예: 짝에 `lastUsedAt`, 매핑에 `savedAt`) 최상위 셋·짝 셋·열 맞춤 셋 칸만 내는 시험, `parseMappingFile` 이 0 바이트·1,048,577 바이트·UTF-8 아님·JSON 아님·최상위 칸 하나 더·`version` 2·`courier` 빠짐·모르는 마켓·같은 짝 두 번·`pairs` 길이가 `targetHeaders` 와 다름·`source` 가 `sourceHeaders` 밖·`__proto__` 칸에서 모두 `invalid` 이고 예외를 던지지 않는 시험, `importPairs` 의 바꾸기(다른 방향 남김·`lastUsedAt` 유지)·더하기·파일에 없는 짝 남김·쓰기 실패 때 저장본 그대로 시험, `updatePairMapping` 이 `lastUsedAt`·`savedAt` 을 바꾸지 않는 시험, `requestPersistenceOnce` 의 `already`(persist 를 부르지 않음)·`granted`·`denied`(false 와 예외)·`unsupported`·두 번째 부름 `skipped` 시험, `mappingFileName` 이 Asia/Seoul 날짜로 `열맞춤_YYYYMMDD.json` 을 내는 시험, `isImportDay` 의 날짜 경계 시험. |
| V4 | 1·4·5·8·10 | static | `grep -n "savedAt\|lastUsedAt\|fetch\|sendBeacon\|XMLHttpRequest" apps/web/lib/mapping-file.ts apps/web/lib/persist.ts apps/web/components/ExportOffer.tsx apps/web/components/MappingTransfer.tsx` 가 0줄(주석 단어까지 포함, 3절 머리글 규칙) | `grep -n "savedAt\|lastUsedAt\|fetch\|sendBeacon\|XMLHttpRequest" apps/web/lib/mapping-file.ts apps/web/lib/persist.ts apps/web/components/ExportOffer.tsx apps/web/components/MappingTransfer.tsx` 결과가 0줄이다(파일에 시각 칸을 싣지 않고 이 코드가 네트워크를 쓰지 않는다). |
| V5 | 8·10 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V6 | 10 | static | `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse`·`/mappings` 를 375·1280 폭으로 찍어(저장본 없는 첫 방문) 가로 넘침 0, 결과 PNG 를 PR 에 붙인다 | `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse`·`/mappings` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 첫 방문). 세 화면 모두 두 폭에서 가로 넘침이 없고 `/mappings` 빈 상태에 「열 맞춤 파일 들여오기」 버튼이 보인다. |
| V6 | 10 | integration | TC-002 (나): 저장본 없는 `/mappings` 에서 `03.import_button` 이 보이고 `03.export_button` 이 안 보인다 | `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse`·`/mappings` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 첫 방문). 세 화면 모두 두 폭에서 가로 넘침이 없고 `/mappings` 빈 상태에 「열 맞춤 파일 들여오기」 버튼이 보인다. |
| V7 | 10 | static | `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 에 2절 22개 밖의 경로가 없고 금지 경로(`apps/web/test/`·`.github/`·`apps/web/public/`·`apps/web/scripts/`·`apps/web/lib/seo.ts`·`apps/web/app/layout.tsx`)가 없다(마지막 batch 에서 한 번) | `git diff --name-only epic/order-excel-courier-converter-i3...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/public/`·`apps/web/scripts/`·`apps/web/lib/seo.ts`·`apps/web/app/layout.tsx` 경로가 없다. |

## 5. 리스크·트레이드오프

- 리스크: TC-i3-001 의 품목명 기대(판정 요약 미결 사안)가 풀리지 않으면 V1 은 구현과 무관하게 red 다. 대응: 미결 사안으로 올려 QA·S3 쪽 결정을 기다린다. 앱 쪽에서 `suggestMapping` 을 고치는 길은 `lib/excel/**`(V7·task 제외 목록)라 열지 않는다.
- 리스크: `uxKey`·`mappingsKey` 는 fan-in 이 크다. graphify MCP 는 연결이 닫혀(`CONNECTION_CLOSED`) 쓰지 못했고 qmd 는 이 코드를 색인하지 않아 0건이라 Grep 으로 대신했다. `uxKey(`·`uxKeyOf01(` 는 정의 포함 10개 파일 31줄(ConvertScreen·FilePanel·IssuePanel·MappingPanel·StepTabs·ConvertAction·SavedNotice·MappingsLink·PasswordPanel·`copy.ts`), `mappingsKey(` 는 7개 파일 19줄(`app/mappings/page.tsx`·MappingsScreen·MappingRow·DeleteConfirm·EditPanel·StorageErrorPanel·`copy.ts`)이다. 대조군: 호출된다고 아는 `StepTabs` 의 `uxKey` 호출이 같은 Grep 에서 1줄로 잡혔다. 호출부를 하나도 고치지 않고 함수 안 요소 이름 집합만 바꾸므로 caller 5 초과의 분할 대신 호환성 전략(집합 밖 요소는 값이 그대로)을 쓰고, B6 시험이 레지스트리 전체를 문자열로 대조한다. graphify skip 사유: MCP 연결 실패.
- 리스크: i3 요소 이름 집합과 호출 요소 이름이 어긋나면(예: 오타) i2 값이 조용히 남는다. 대응: B6 시험이 집합을 시험 쪽 상수와 대조하고, 인수 시험(V1·V2)이 `keyI3` 로 직접 찾는다.
- 리스크: `ExportOffer` 가 이벤트를 안 보내므로 이 컴포넌트를 다른 화면에 쓰면 `mapping_export_offer` 가 빠진다. 현재 쓰는 곳은 `ConvertScreen` 하나이고 주석으로 책임 위치를 적는다.
- 리스크: `downloadBytes` 는 Blob MIME 을 xlsx 로 고정한다. JSON 파일도 그 MIME 으로 만들어지지만 `<a download>` 파일 이름 확장자(`.json`)로 저장되고 시험은 `.json` 으로 가른다. `lib/download.ts` 는 2절 밖이라 고치지 않는다. 대응: Notes 에 적어 후속 정리로 넘긴다.
- 리스크: 들여온 방향의 `savedAt` 이 들여온 시각이라 한 짝 안 방향 순서(`listRows` 가 `savedAt` 내림차순)가 바뀔 수 있다. 짝 간 순서는 `lastUsedAt` 유지로 지킨다. TC-004 는 두 방향의 심은 시각이 같아(동률은 `to_courier` 먼저) 바뀌지 않는다. 대응: B3 시험에 방향 순서 단언은 넣지 않고 ADR 문장(「바꾼 짝의 `lastUsedAt` 유지」)만 시험한다.
- 리스크: 렌더 시험 환경이 없어 JSX 가 순수 판정 함수 결과를 제대로 쓰는지는 단위로 못 본다(`showsExportActions`·`showsTransfer` 를 JSX 가 호출하는 한 줄). 대응: 두 함수를 JSX 가 그대로 분기에 쓰게 하고 V6 촬영(저장본 없는 첫 방문)과 인수 TC-002 (나)가 한 방향을 잡는다. 저장 공간 막힘 결과 패널(제목만)은 자동 TC 가 없다.
- 리스크: Firefox 는 `persist()` 때 브라우저 허락 창을 띄운다(ADR-0003 3절 Risks). 자동 시험은 chromium 만 본다.
- 대응(공통): batch 마다 래퍼 green 이 commit 전제이고, 인수 시험은 마지막에 한 번 돌려 실패 TC 를 batch 로 되짚는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 일부(`requestPersistenceOnce` 다섯 결과) 충족 · unit apps/web/lib/persist.test.ts(래퍼 `--only` green, 전체 래퍼 green). V4 `persist.ts` Grep 0줄 충족 · static | skip: 시그니처 불변(스텁 본문만 채움), 그래프 MCP 도 연결 실패 | 판별자 `if (requested) return 'skipped'` 줄을 지우면 「두 번째 부름은 skipped…」 가 red(expected 'granted' to be 'skipped'), 되돌리면 green | - 테스트: apps/web/lib/persist.test.ts ← V3 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 8·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 일부(`updatePairMapping` 시각 유지, `isImportDay` 날짜 경계) 충족 · unit apps/web/lib/mapping-store.test.ts(래퍼 `--only` green, 전체 래퍼 green) | skip: 공용 심볼의 시그니처·이름 불변(동작과 스텁 본문만 바뀜), 그래프 MCP 도 연결 실패 | `updatePairMapping` 의 `savedAt: stored.savedAt` 를 `new Date().toISOString()` 으로 되돌리면 「열 맞춤을 고쳐도…시각은 그대로다」 red, `isImportDay` 의 `seoulDateString(now)` 를 `now.toISOString().slice(0, 10)` 으로 바꾸면 「들여온 날 다음 날 서울 자정이 되면 false 이다」 red, 둘 다 원복 후 green | - 테스트: apps/web/lib/mapping-store.test.ts ← V3 — 케이스 6개 / 경계값 2·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0 (합계 5, 나머지 1개는 결함 종류 다섯 밖: `updatePairMapping` 시각 유지, V3 가 시험 항목으로 지목한 ADR-0002 2절 문장 회귀)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 5개는 V·결함 종류 대응, 1개(시각 유지)는 V3 가 명시해 남김<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 일부(`importPairs` 바꾸기·더하기·남기기·쓰기 실패) 충족 · unit apps/web/lib/mapping-store.test.ts(래퍼 `--only` green, 전체 래퍼 green) | skip: 스텁이던 export 의 시그니처 불변, 그래프 MCP 도 연결 실패(호출하는 곳 아직 없음) | `importPairs` 의 같은 짝 분기를 `{ ...existing, lastUsedAt: stamp, mappings: imported }` 로 바꾸면 「같은 짝은 파일에 든 방향만…」 과 「바꾼 짝은…원래 자리를 지킨다」 red, 원복 후 green | - 테스트: apps/web/lib/mapping-store.test.ts ← V3 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 6·null 빈값 1·화면 동작 0<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 일부(`buildMappingFile` 허용 칸, `mappingFileName` Asia/Seoul 날짜, `exportAllMappings` 세 갈래) 충족 · unit apps/web/lib/mapping-file.test.ts(래퍼 `--only` green, 전체 래퍼 green). V4 `mapping-file.ts` Grep 0줄 충족 · static(Grep 도구, 주석 포함) | skip: 스텁이던 export 의 시그니처 불변, 그래프 MCP 도 연결 실패(호출하는 곳 아직 없음) | `pickMapping` 의 `pairs` 를 `mapping.pairs` 로 바꾸면 「저장본에 시각·여분 칸이 더 있어도…」 red, `mappingFileName` 을 UTC 날짜(`toISOString().slice(0, 10)`)로 바꾸면 「UTC 로는 같은 날이어도 서울로 다음 날 0시이면…」 red, 둘 다 원복 후 green | - 테스트: apps/web/lib/mapping-file.test.ts ← V3 — 케이스 9개 / 경계값 2·단위 변환 1·판정 순서 4·null 빈값 1·화면 동작 0 (합계 8, 나머지 1개는 결함 종류 다섯 밖: 「허용 칸만 낸다」 는 V3 가 지목한 파일에 새는 칸 방지)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 8개는 V·결함 종류 대응, 1개(허용 칸)는 V3 가 명시해 남김<br>- 모킹: `./download` 의 `downloadBytes` ← V3(`exportAllMappings` 가 내려받았는지·안 받았는지의 유일한 관측점). 협력자 1개, 상한 미달<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 일부(`parseMappingFile` invalid 열두 가지와 예외 없음, `readMappingFile` 크기 상한) 충족 · unit apps/web/lib/mapping-file.test.ts(래퍼 `--only` green, `--only` 없는 전체 래퍼 green). V4 `mapping-file.ts`·`persist.ts` Grep 0줄 충족 · static(주석 포함) | skip: 스텁이던 export 의 시그니처 불변, 그래프 MCP 도 연결 실패(호출하는 곳 아직 없음) | `parseMappingFile` 의 상한 검사를 지우고 최상위 칸 이름 검사를 빼고 `readMappingFile` 의 크기 검사를 지우면 시험 5개 red(「1,048,577 바이트 이면…」·「최상위 칸이 하나 더…」·「__proto__ 칸이…」·「1,048,577 바이트 파일은 읽지 않고…」 등), 원복 후 green | - 테스트: apps/web/lib/mapping-file.test.ts ← V3 — 케이스 25개(batch 5 몫) / 경계값 9·단위 변환 1·판정 순서 0·null 빈값 4·화면 동작 0 (합계 14, 나머지 11개는 결함 종류 다섯 밖: V3 가 열거한 꼴 검사 항목과 정상 경로 양성 대조)<br>- 테스트 이름: 제목 25개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 25개 = 케이스 25개, invalid 케이스 18개는 같은 방향이지만 V3 가 열두 가지를 열거했고 검사 줄마다 지우면 다른 케이스가 못 잡아 남김. 마켓 여섯 택배사 여섯 조합이 이미 서로 다른 짝이라 서른일곱 짝 케이스는 만들 수 없어(중복이나 모르는 값에도 걸림) 서른여섯 짝 통과만 둠<br>- 모킹: `File` 대역(`size`·`arrayBuffer`) ← V3(`readMappingFile` 이 크기 초과 때 읽지 않는 유일한 관측점). 협력자 1개, 상한 미달<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V2 일부(Key 이동: 01·02 각 아홉, 03 열여덟을 i3 로, 나머지는 i2) 충족 · unit apps/web/components/convert/copy.test.ts·apps/web/components/mappings/copy.test.ts(래퍼 `--only` green, `--only` 없는 전체 래퍼 green). 이전 증분 인수 시험(integration) 회귀는 메인 세션 몫이라 이 batch 에서 안 돌림 | skip: `uxKey`·`mappingsKey` 시그니처 불변(함수 안 요소 집합만 더함), 그래프 MCP 연결 실패. Grep 대조는 impl 5절 그대로(호출 파일 10개·7개, 호출부 수정 없음) | `convert/copy.ts` 집합에서 `progress`, `mappings/copy.ts` 집합에서 `mapping_row` 를 빼면 「01·02 레지스트리에 오른 요소는…」·「03 레지스트리에 오른 요소는…」 두 시험 red(`..._i2.03.mapping_row` 를 받음), 원복 후 green | - 테스트: apps/web/components/convert/copy.test.ts·apps/web/components/mappings/copy.test.ts ← V2 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (4개 모두 결함 종류 다섯 밖: V2 가 batch 6 에 지목한 Key 접두 문자열 대조, 요소 이름 집합 오타가 i2 값으로 조용히 남는 회귀를 막는 몫)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, i3 로 옮김과 i2 로 남음이 방향이 반대인 쌍이라 둘 다 남김<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V1 unit 층(결과 패널 리듀서·저장 실패면 제목만, `completionEvents` 순서와 조건, `shouldTrackOffer`) 충족 · unit apps/web/components/convert/state-result.test.ts·apps/web/components/convert/events.test.ts(래퍼 `--only` green, `--only` 없는 전체 래퍼 green, 기존 `state-*.test.ts` 그대로 green). V1 integration 층은 batch 8·10 뒤 메인 세션 몫 | skip: `ScreenState` 에 `result` 칸을 더했지만 쓰는 곳이 `convert/state.ts`·`ConvertScreen.tsx`·`convert/*.test.ts` 뿐인 화면 내부 타입이고 tsc 가 전부 확인함, `events.ts` 는 새 파일(호출하는 곳 아직 없음), 그래프 MCP 연결 실패 | `CLEARS_RESULT` 에서 `pair_selected` 를 빼고, `showsExportActions` 를 `result !== null` 로 바꾸고, `completionEvents` 의 `import_convert` 를 `locked_convert` 앞으로 옮기며 `saved` 조건을 빼면 「…짝을 다른 짝으로 바꾸면 결과 패널이 사라진다」·「저장 공간이 막혀…제목만 보인다」·「조건이 모두 켜진 변환은…순서로」·「새로 정한 열 맞춤으로 변환하면…」 네 시험 red, 원복 후 green | - 테스트: apps/web/components/convert/state-result.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 4<br>- 테스트: apps/web/components/convert/events.test.ts ← V1 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 0·화면 동작 0 (나머지 1개 `shouldTrackOffer` 는 결함 종류 다섯 밖이고 test-conventions 「쓰지 않는 것」 의 분석 이벤트 판정이다. impl 4절이 V1 unit 으로 지목해 남겼다)<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개. 결과 패널이 사라지는 세 케이스(다른 파일·짝 바꾸기·다시 변환 시작)는 같은 방향이지만 리듀서 갈래가 각각 달라 하나를 지우면 다른 케이스가 그 변이를 못 잡아 남김<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | | | | |
| 9 | | | | |
| 10 | | | | |

## N. Notes

- 화면 문구·상태는 brief 4.1~4.3, UXDR-0004 는 4.6, DESIGN.md 는 4.7 이다. 파일 꼴·꼴 검사·합치기·이벤트는 `context/TASK-1.md` 2절·3절(ADR-0003, analytics-spec 사본), TC 원문은 같은 파일 4절이다.
- 인수 시험이 찾는 Key 는 `support/ui.ts`·`support/flows.ts` 를 읽어 옮겼다(`keyI3` 는 변환 버튼·`progress`(암호 패널 진행 표시 포함)·결과 패널·03 이전 요소와 새 요소, `keyI2` 는 짝 고르기·올리기·열 맞추기·03 지우기 확인·고치기 패널).
- TC-007 의 `persistCounterScript` 는 `persist()` 를 `Promise.reject` 로 거부할 수 있다. B1 의 try 가 삼켜 `pageerror` 가 없어야 한다.
- 후속 정리 후보: `lib/download.ts` 의 `downloadBytes` 에 선택 인자로 MIME 을 받게 하는 일(이 task 는 2절 밖이라 안 함).
