# Graph Report - wt-order-excel-courier-converter-i3-TASK-0d  (2026-11-18)

## Corpus Check
- 155 files · ~142,762 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 1, .rules 1)

## Summary
- 1389 nodes · 3523 edges · 72 communities (65 shown, 7 thin omitted)
- Extraction: 78% EXTRACTED · 22% INFERRED · 0% AMBIGUOUS · INFERRED: 760 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `96bdcb02`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- mapping-file.ts
- convert/state.ts
- ui.ts
- i3-import.test.ts
- order-excel-courier-converter/tasks/INDEX.md
- order-excel-courier-converter-i2/tasks/INDEX.md
- decrypt.ts
- i2-unlock.test.ts
- loadStore
- mappings/state.ts
- api-shape.test.ts
- mapping-store.ts
- PricingScreen
- seo.ts
- excel.ts
- track
- ConvertScreen.tsx
- convert.ts
- ConvertScreen
- acceptance/pricing.test.ts
- i3-persist.test.ts
- state.test.ts
- 2. 이 task 가 green 으로 만드는 TC 원문
- 3. 테스트 케이스(원문, TC-001~013)
- package.json
- xlsx-populate.d.ts
- 3. TC 원문(001~011)
- ConsentBanner
- i3-privacy.test.ts
- compilerOptions
- i3-og.test.ts
- 2. 테스트 계획 2절 TC 원문(TASK-0d 가 쓰는 아홉. 이 task 의 스텁이 컴파일 대상이다)
- next
- devDependencies
- 2. 테스트 계획 2절 TC 원문(이 task 가 쓰는 아홉)
- updatePairMapping
- .name
- 1. 이 task 가 green 으로 만드는 TC 원문
- 4. UX 요지
- TASK-2 정본 사본
- catalog.ts
- submitPreregistration
- make-encrypted.mjs
- browser.ts
- 4. 이 task 가 green 으로 만드는 TC(원문)
- read.test.ts
- 1. ADR-0001 7절 CI 체크
- TASK-2 정본 사본
- Impl: TASK-0d 인수 시험 아홉과 실행 환경
- TASK-2 정본 사본
- TASK-0a 정본 사본
- 2. ADR-0003 7절 CI 체크(원문)
- eslint.config.mjs
- dependencies
- server.ts
- 1. 7절 CI 체크(원문)
- Impl: TASK-0c CI job 이름 앞머리를 CIC-0006~0010 으로 바꾼다
- Impl: TASK-0c CI 골격과 Firebase 설정
- scripts
- TASK-0a 정본 사본
- Impl: TASK-0d 세 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key·허용 키 옮기기
- Impl: TASK-0d 두 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key 옮기기
- TASK-2: 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크
- route.tsx
- Workbook
- order-excel-courier-converter-i3 — Task Index
- TASK-1: 암호 파일 열기와 짝 저장본(v2)을 두 변환 화면에 붙인다
- postcss.config.mjs
- order-excel-courier-converter-i2/product-ref.md
- order-excel-courier-converter-i3/product-ref.md
- order-excel-courier-converter/product-ref.md
- README.md

## God Nodes (most connected - your core abstractions)
1. `ConvertScreen()` - 60 edges
2. `track()` - 45 edges
3. `batch 상세` - 45 edges
4. `updatePairMapping()` - 40 edges
5. `loadStore()` - 35 edges
6. `vitest` - 33 edges
7. `waitUntil()` - 32 edges
8. `6. 자가검증 기록` - 32 edges
9. `MappingsScreen()` - 31 edges
10. `react` - 30 edges

## Surprising Connections (you probably didn't know these)
- `V1 재확인(리뷰 반영 뒤)` --references--> `ConvertScreen()`  [INFERRED]
  .planning/epics/order-excel-courier-converter/impl/TASK-2.md → apps/web/components/ConvertScreen.tsx
- `4.1 UX-order-excel-courier-converter-01 주문을 택배 양식으로` --references--> `saved()`  [INFERRED]
  .planning/epics/order-excel-courier-converter/brief.md → apps/web/components/mappings/state.test.ts
- `6. 자가검증 기록` --references--> `MappingsAction`  [INFERRED]
  .planning/epics/order-excel-courier-converter-i2/impl/TASK-2.md → apps/web/components/mappings/state.ts
- `5. ADR-0001 2절 「동의」·「지표」·「GA4 자동 수집 차단」·「변환」 원문` --references--> `track()`  [INFERRED]
  .planning/epics/order-excel-courier-converter/context/TASK-0a.md → apps/web/lib/analytics.ts
- `3. ADR-0003 2절 「지표」 첫 문단(원문)` --references--> `track()`  [INFERRED]
  .planning/epics/order-excel-courier-converter-i3/context/TASK-0a.md → apps/web/lib/analytics.ts

## Import Cycles
- None detected.

## Communities (72 total, 7 thin omitted)

### Community 0 - "mapping-file.ts"
Cohesion: 0.06
Nodes (69): ExportOffer(), MappingTransfer(), buildMappingFile(), exportAllMappings(), ExportResult, MAPPING_FILE_FORMAT, MAPPING_FILE_MAX_BYTES, MAPPING_FILE_VERSION (+61 more)

### Community 1 - "convert/state.ts"
Cohesion: 0.07
Nodes (39): afterDataRead(), afterFileLocked(), afterTemplateRead(), afterUnlockFailed(), FileSlot, initialState(), mappingOpen, ORDER (+31 more)

### Community 2 - "ui.ts"
Cohesion: 0.09
Nodes (43): env, expectPath(), ROW, expectPath(), expectPricingAt(), attachedCount(), attemptUpload(), clickInRow() (+35 more)

### Community 3 - "i3-import.test.ts"
Cohesion: 0.07
Nodes (37): env, expectPanelTitle(), ExportedPair, ROW, TRANSFER_PANEL, DIRECTIONS, env, IMPORT_ERROR (+29 more)

### Community 4 - "order-excel-courier-converter/tasks/INDEX.md"
Cohesion: 0.04
Nodes (39): 1. 승인, 2. S2 대상 파일, 3. S3 대상 파일, 4.1 UX-order-excel-courier-converter-01 주문을 택배 양식으로, 4.2 UX-order-excel-courier-converter-02 송장을 마켓 양식으로, 4.3 UX-order-excel-courier-converter-03 가격 안내·사전 등록, 4.4 UXDR-0001: 변환은 한 화면 한 열에서 올리기 → 열 맞추기 → 변환 순서로 끝낸다, 4.5 UXDR-0002: 가격 안내는 기능 하나에 월 9,900원을 보이고 결제가 없다고 밝힌다 (+31 more)

### Community 5 - "order-excel-courier-converter-i2/tasks/INDEX.md"
Cohesion: 0.04
Nodes (37): 1. 승인, 2. S2 대상 파일, 3. S3 대상 파일, 4.1 UX-order-excel-courier-converter-i2-01 주문을 택배 양식으로, 4.2 UX-order-excel-courier-converter-i2-02 송장을 마켓 양식으로, 4.3 UX-order-excel-courier-converter-i2-03 저장한 열 맞춤, 4.4 UXDR-0001: 변환은 한 화면 한 열에서 올리기 → 열 맞추기 → 변환 순서로 끝낸다, 4.5 UXDR-0003: 암호 입력은 파일 칸 아래 패널로, 짝은 파일 패널 맨 위 선택 상자로, 열 맞춤 관리는 줄 안에서 고치고 지우는 별도 화면으로 둔다 (+29 more)

### Community 6 - "decrypt.ts"
Cohesion: 0.08
Nodes (36): aesCbcDecryptRaw(), AgileParams, attrOf(), BLOCK_PACKAGE_KEY, BLOCK_VERIFIER_INPUT, BLOCK_VERIFIER_VALUE, Bytes, CFB (+28 more)

### Community 7 - "i2-unlock.test.ts"
Cohesion: 0.16
Nodes (33): env, clearedPasswordValue(), env, mapOrderAndConvert(), openOrderScreen(), plainOrder(), UNSUPPORTED_LINES, env (+25 more)

### Community 8 - "loadStore"
Cohesion: 0.17
Nodes (36): derive(), PasswordPanel(), pairLabel(), unlockWorkbook(), isEncryptedWorkbook(), defaultStorage(), isLockedDay(), loadMapping() (+28 more)

### Community 9 - "mappings/state.ts"
Cohesion: 0.17
Nodes (29): MappingsPage(), metadata, columnCountLabel(), directionLabel(), MAPPINGS_COPY, mappingsKey(), DeleteConfirm(), EditPanel() (+21 more)

### Community 10 - "api-shape.test.ts"
Cohesion: 0.05
Nodes (33): AnalyticsEvent, ColumnMapping, ConsentState, Courier, Direction, EncryptionKind, ExportPlace, ExportResult (+25 more)

### Community 11 - "mapping-store.ts"
Cohesion: 0.09
Nodes (32): newPairNoteOf(), pairOf(), dayNumber(), DIRECTIONS, emptyStore(), FIRST_CONVERT_KEY, IMPORT_DAY_KEY, ImportSummary (+24 more)

### Community 12 - "PricingScreen"
Cohesion: 0.12
Nodes (27): body(), dynamic, GET(), metadata, PricingPage(), PreregisterForm(), onKeyDown(), send() (+19 more)

### Community 13 - "seo.ts"
Cohesion: 0.13
Nodes (26): HomePage(), metadata, metadata, ReversePage(), dynamic, robots(), dynamic, sitemap() (+18 more)

### Community 14 - "excel.ts"
Cohesion: 0.09
Nodes (28): agileOrder(), env, ALLOWED_PARAM_KEYS, env, CFB, CFB_SIGNATURE, CfbContainer, CfbEntry (+20 more)

### Community 15 - "track"
Cohesion: 0.10
Nodes (28): ALLOWED_PARAM_KEYS, AnalyticsEvent, ENUM_VALUES, ExportPlace, ImportResult, MappingSource, measurementId(), pending (+20 more)

### Community 16 - "ConvertScreen.tsx"
Cohesion: 0.21
Nodes (20): ConvertAction(), COMMON_COPY, SCREEN_COPY, ScreenCopy, uxKey(), uxKeyOf01(), errorText(), IssuePanel() (+12 more)

### Community 17 - "convert.ts"
Cohesion: 0.11
Nodes (23): ColumnMapping, convertInChunks(), convertRow(), convertRows(), MEANING_GROUPS, meaningGroupOf(), sourceColumnIndexes(), suggestMapping() (+15 more)

### Community 18 - "ConvertScreen"
Cohesion: 0.16
Nodes (27): Issue, showsMarketCourier(), showsPairSelect(), showsSavedNotice(), ConvertScreen(), convert(), readData(), readTemplate() (+19 more)

### Community 19 - "acceptance/pricing.test.ts"
Cohesion: 0.15
Nodes (24): env, isolatedHarness(), submitPreregister(), env, clearEmulator(), EMULATOR_HOST, FirestoreDocument, FirestoreValue (+16 more)

### Community 20 - "i3-persist.test.ts"
Cohesion: 0.14
Nodes (21): lastEvent(), rowLabel(), env, ROW, eventsNamed(), TO_COURIER, persistCalls(), persistCounterScript() (+13 more)

### Community 21 - "state.test.ts"
Cohesion: 0.13
Nodes (19): reducer(), BOTH_DIRECTIONS, COURIER_ROW, deleted(), editing(), fakeStorage(), MARKET_ROW, opened() (+11 more)

### Community 22 - "2. 이 task 가 green 으로 만드는 TC 원문"
Cohesion: 0.10
Nodes (19): 1. 출처, 2. 이 task 가 green 으로 만드는 TC 원문, 4. analytics-spec 이벤트(원문, EVT-01~06), EVT-order-excel-courier-converter-i2-01 암호 걸린 파일을 골랐다, EVT-order-excel-courier-converter-i2-02 맞는 암호로 파일이 열렸다, EVT-order-excel-courier-converter-i2-03 암호 파일을 고른 날 변환을 끝냈다, EVT-order-excel-courier-converter-i2-04 변환을 끝냈다(결과 엑셀 내려받기 시작), EVT-order-excel-courier-converter-i2-05 첫 변환 다음 날부터 7일 안에 저장된 매핑으로 다시 변환했다 (+11 more)

### Community 23 - "3. 테스트 케이스(원문, TC-001~013)"
Cohesion: 0.10
Nodes (19): 1. 출처, 3. 테스트 케이스(원문, TC-001~013), 4. 테스트 계획 4절 실행 환경(원문), 5. 테스트 계획 5절 회귀 보존(원문), 6. ADR-0003 7절 CIC-0015 「환경」(원문), TASK-0d 정본 사본, TC-order-excel-courier-converter-i3-001 변환 결과에서 저장된 모든 짝의 열 맞춤 파일을 내려받는다, TC-order-excel-courier-converter-i3-002 관리 화면은 저장된 매핑이 있으면 내려받기와 들여오기를, 없으면 들여오기만 보인다 (+11 more)

### Community 24 - "package.json"
Cohesion: 0.11
Nodes (18): name, private, type, version, class-variance-authority, clsx, eslint, eslint-config-next (+10 more)

### Community 25 - "xlsx-populate.d.ts"
Cohesion: 0.13
Nodes (9): Cell, CellValue, FromDataOptions, OutputOptions, Range, Sheet, xlsx-populate, XlsxPopulate (+1 more)

### Community 26 - "3. TC 원문(001~011)"
Cohesion: 0.11
Nodes (18): 1. 출처, 2. test-plan 머리말과 1절 범위와 전략(원문), 3. TC 원문(001~011), 4. test-plan 4절 실행 환경(원문), 5. test-plan 5절 회귀 보존(원문), 7. 이 task 의 시험 파일 배치(계획), TASK-0d 정본 사본, TC-order-excel-courier-converter-i2-001 맞는 암호로 암호 파일이 열려 변환까지 끝난다 (+10 more)

### Community 27 - "ConsentBanner"
Cohesion: 0.22
Nodes (13): ConsentBanner(), apply(), applyStoredConsent(), CONSENT_STORAGE_KEY, ConsentState, getConsent(), loadGtag(), resolveStorage() (+5 more)

### Community 28 - "i3-privacy.test.ts"
Cohesion: 0.17
Nodes (16): ALLOWED_PARAM_KEYS, decoded(), env, MAPPING_EVENT_KEYS, MAPPING_EVENT_NAMES, requestsWith(), downloadKind, downloadPayload() (+8 more)

### Community 29 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 30 - "i3-og.test.ts"
Cohesion: 0.18
Nodes (12): env, TitleBox, expectedSiteOrigin(), fetchResource(), metaContents(), MetaTag, OG_PNG_PATH, OG_SOURCE_HTML (+4 more)

### Community 31 - "2. 테스트 계획 2절 TC 원문(TASK-0d 가 쓰는 아홉. 이 task 의 스텁이 컴파일 대상이다)"
Cohesion: 0.12
Nodes (16): 1. 테스트 계획 1절 범위와 전략, 2. 테스트 계획 2절 TC 원문(TASK-0d 가 쓰는 아홉. 이 task 의 스텁이 컴파일 대상이다), 3. 테스트 계획 4절 실행 환경·5절 회귀 보존, 4. ADR-0001 6절 공개 API 시그니처, 5. ADR-0001 2절 「동의」·「지표」·「GA4 자동 수집 차단」·「변환」 원문, 6. ADR-0001 7절 CI 체크(명령)와 N절 로컬 게이트, TASK-0a 정본 사본, TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다 (+8 more)

### Community 32 - "next"
Cohesion: 0.15
Nodes (11): metadata, RootLayout(), SiteFooter(), nextConfig, 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준 (+3 more)

### Community 33 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, eslint, eslint-config-next, @eslint/eslintrc, firebase-tools, @fontsource/noto-sans-kr, officecrypto-tool, playwright (+8 more)

### Community 34 - "2. 테스트 계획 2절 TC 원문(이 task 가 쓰는 아홉)"
Cohesion: 0.12
Nodes (15): 1. 테스트 계획 1절 범위와 전략, 2. 테스트 계획 2절 TC 원문(이 task 가 쓰는 아홉), 3. 테스트 계획 4절 실행 환경·5절 회귀 보존, 4. ADR-0001 2절 「입력 오류」(고정 파일이 걸려야 할 판정), 5. ADR-0001 7절 CIC-0005(인수 시험 job), TASK-0d 정본 사본, TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다, TC-order-excel-courier-converter-002 송장 회신 파일이 마켓 일괄 발송 양식으로 바뀐다 (+7 more)

### Community 35 - "updatePairMapping"
Cohesion: 0.25
Nodes (13): deletePairMapping(), listPairs(), updatePairMapping(), writeStore(), 3. ADR-0002 2절 결정(원문, 이 task 에 해당하는 항목), 1. 가정·전제, 3. Commit 로드맵, 5. 리스크·트레이드오프 (+5 more)

### Community 36 - ".name"
Cohesion: 0.19
Nodes (13): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-0c: CI job 이름 앞머리를 이번 증분 CIC 번호로 바꾼다, 1. 목적, 2. 범위 (+5 more)

### Community 37 - "1. 이 task 가 green 으로 만드는 TC 원문"
Cohesion: 0.14
Nodes (13): 1. 이 task 가 green 으로 만드는 TC 원문, 2. ADR-0001 2절 해당 부분, 3. ADR-0001 6절 이 task 가 채우는 시그니처, 4. 지표 이벤트 명세 EVT-01·02·03 세는 시점, TASK-1 정본 사본, TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다, TC-order-excel-courier-converter-002 송장 회신 파일이 마켓 일괄 발송 양식으로 바뀐다, TC-order-excel-courier-converter-003 저장된 매핑이 탭을 닫았다 다시 연 뒤 자동 적용된다 (+5 more)

### Community 38 - "4. UX 요지"
Cohesion: 0.15
Nodes (12): 1. 승인, 2. S2 대상 파일, 3. S3 대상 파일, 4.1 UX-order-excel-courier-converter-i3-01 주문을 택배 양식으로, 4.2 UX-order-excel-courier-converter-i3-02 송장을 마켓 양식으로, 4.3 UX-order-excel-courier-converter-i3-03 저장한 열 맞춤, 4.4 UXDR-0001: 변환은 한 화면 한 열에서 올리기 → 열 맞추기 → 변환 순서로 끝낸다, 4.5 UXDR-0003: 암호 입력은 파일 칸 아래 패널로, 짝은 파일 패널 맨 위 선택 상자로, 열 맞춤 관리는 줄 안에서 고치고 지우는 별도 화면으로 둔다 (+4 more)

### Community 39 - "TASK-2 정본 사본"
Cohesion: 0.15
Nodes (12): 1. 출처, 2. ADR-0003 2절 해당 문단(원문), 3. ADR-0003 6절 해당 부분(원문 발췌), 4. ADR-0003 7절 해당 체크(원문 발췌), 5. PRD(spec) 해당 항목(원문), 6. 이 task 가 green 으로 만드는 TC(원문), AC-order-excel-courier-converter-i3-008 색인 페이지가 글자 있는 Open Graph 이미지를 가리킨다, REQ-order-excel-courier-converter-i3-005 링크 미리보기에 서비스 이름이 든 이미지를 보인다 (+4 more)

### Community 40 - "catalog.ts"
Cohesion: 0.29
Nodes (9): FilePanel(), FileSlot(), Courier, COURIER_LABELS, COURIERS, Market, MARKET_LABELS, MARKETS (+1 more)

### Community 41 - "submitPreregistration"
Cohesion: 0.29
Nodes (7): buildCommitBody(), findTarget(), newDocId(), PreregisterResult, submitPreregistration(), Target, batch 1 설계 요지

### Community 42 - "make-encrypted.mjs"
Cohesion: 0.17
Nodes (11): book, hasInfo, hasPackage, hasSignature, ADR-0001, OUT, plain, rows (+3 more)

### Community 43 - "browser.ts"
Cohesion: 0.23
Nodes (11): CollectedEvent, eventParamKeys(), Harness, isEventParam(), launchBrowser(), newHarness(), parseCollect(), pickEventParams() (+3 more)

### Community 44 - "4. 이 task 가 green 으로 만드는 TC(원문)"
Cohesion: 0.17
Nodes (12): 4. 이 task 가 green 으로 만드는 TC(원문), TC-order-excel-courier-converter-i3-001 변환 결과에서 저장된 모든 짝의 열 맞춤 파일을 내려받는다, TC-order-excel-courier-converter-i3-002 관리 화면은 저장된 매핑이 있으면 내려받기와 들여오기를, 없으면 들여오기만 보인다, TC-order-excel-courier-converter-i3-003 다른 브라우저에서 들여온 열 맞춤으로 열 맞추기 없이 변환한다, TC-order-excel-courier-converter-i3-004 들여온 짝은 같은 짝·방향만 바꾸고 나머지는 자리와 함께 남는다, TC-order-excel-courier-converter-i3-005 꼴이 틀린 파일은 저장된 매핑을 바꾸지 않고 원인을 보인다, TC-order-excel-courier-converter-i3-006 열 맞춤 파일·요청·이벤트에 셀 값이 없다, TC-order-excel-courier-converter-i3-007 변환해 매핑을 저장할 때 영구화를 한 번 요청하고 거부·미지원에도 변환이 끝난다 (+4 more)

### Community 45 - "read.test.ts"
Cohesion: 0.27
Nodes (10): CFB, CFB_SIGNATURE, CfbContainer, cfbWithStream(), ENCRYPTED_FIXTURE, encryptedFixture(), standardEncrypted(), textBuffer() (+2 more)

### Community 46 - "1. ADR-0001 7절 CI 체크"
Cohesion: 0.18
Nodes (10): 1. ADR-0001 7절 CI 체크, 2. ADR-0001 N절 로컬 게이트 맞춤, 3. S4a 가 쓴 `ultra.config.json` 의 gates(저장소 루트, git 이 추적하지 않는다), 4. Firebase 설정(`firebase.json`)의 근거, CIC-0001 타입 검사, CIC-0002 린트, CIC-0003 단위 시험, CIC-0004 정적 빌드 (+2 more)

### Community 47 - "TASK-2 정본 사본"
Cohesion: 0.18
Nodes (10): 1. 출처, 2. 이 task 가 green 으로 만드는 TC 원문, 4. analytics-spec EVT-07(원문), 5. spec 의 이 task 해당 원문, EVT-order-excel-courier-converter-i2-07 여러 마켓 합치기 사전 등록을 했다, TASK-2 정본 사본, TC-order-excel-courier-converter-i2-006 옮겨 온 매핑이 관리 화면에 보이고 고친 매핑이 다음 변환에 쓰인다, TC-order-excel-courier-converter-i2-007 지운 매핑은 다시 쓰이지 않고 마지막까지 지우면 빈 상태가 보인다 (+2 more)

### Community 48 - "Impl: TASK-0d 인수 시험 아홉과 실행 환경"
Cohesion: 0.18
Nodes (10): 1. 가정·전제, 2. 영향 파일, 3. Commit 로드맵, 4. 검증 매핑, 5. 리스크·트레이드오프, 6. 자가검증 기록, Impl: TASK-0d 인수 시험 아홉과 실행 환경, N. Notes (+2 more)

### Community 49 - "TASK-2 정본 사본"
Cohesion: 0.20
Nodes (9): 1. 이 task 가 green 으로 만드는 TC 원문, 2. ADR-0001 2절 해당 부분, 3. ADR-0001 6절 이 task 가 채우는 시그니처, 4. 지표 이벤트 명세 EVT-04·05·06 세는 시점, 5. release.json 에서 이 task 가 맞출 값, TASK-2 정본 사본, TC-order-excel-courier-converter-005 잠긴 기능 버튼이 가격 안내로 이어진다, TC-order-excel-courier-converter-006 사전 등록이 저장되고 형식 오류와 연결 실패를 알린다 (+1 more)

### Community 50 - "TASK-0a 정본 사본"
Cohesion: 0.20
Nodes (9): 1. 출처, 2. ADR-0002 6절 공개 API 시그니처(원문), 3. ADR-0002 2절 「시험 자료」(원문), 4. ADR-0002 7절 해당 체크(원문), 5. test-plan 이 이 task 의 상수를 직접 쓰는 곳(원문 발췌), CIC-0007 린트, CIC-0008 단위 시험, CIC-0009 정적 빌드 (+1 more)

### Community 51 - "2. ADR-0003 7절 CI 체크(원문)"
Cohesion: 0.20
Nodes (9): 1. 출처, 2. ADR-0003 7절 CI 체크(원문), 3. ADR-0003 N절 해당 줄(원문), 4. 지금 `.github/workflows/ci.yml` 의 이름(참고), CIC-0011 타입 검사, CIC-0012 린트, CIC-0014 정적 빌드, CIC-0015 acceptance 인수 시험 (+1 more)

### Community 52 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): appImportRule, compat, eslintConfig, networkRules, networkRulesOff, @eslint/eslintrc

### Community 53 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, class-variance-authority, clsx, lucide-react, next, react, react-dom, tailwind-merge (+1 more)

### Community 54 - "server.ts"
Cohesion: 0.25
Nodes (5): MIME, OUT_DIR, resolveFile(), startStaticServer(), StaticServer

### Community 55 - "1. 7절 CI 체크(원문)"
Cohesion: 0.22
Nodes (8): 1. 7절 CI 체크(원문), 2. N절 해당 줄(원문), CIC-0006 타입 검사, CIC-0007 린트, CIC-0008 단위 시험, CIC-0009 정적 빌드, CIC-0010 acceptance 인수 시험, TASK-0c 정본 사본

### Community 56 - "Impl: TASK-0c CI job 이름 앞머리를 CIC-0006~0010 으로 바꾼다"
Cohesion: 0.22
Nodes (8): 1. 가정·전제, 2. 영향 파일, 3. commit 로드맵, 4. 검증 매핑, 6. 자가검증 기록, batch 1, Impl: TASK-0c CI job 이름 앞머리를 CIC-0006~0010 으로 바꾼다, 판정 요약

### Community 57 - "Impl: TASK-0c CI 골격과 Firebase 설정"
Cohesion: 0.22
Nodes (8): 1. 가정·전제, 2. 영향 파일, 3. commit 로드맵, 4. 검증 매핑, 6. 자가검증 기록, batch 1, Impl: TASK-0c CI 골격과 Firebase 설정, 판정 요약

### Community 58 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, build:acceptance, dev, lint, test, test:acceptance, typecheck

### Community 59 - "TASK-0a 정본 사본"
Cohesion: 0.25
Nodes (7): 1. 출처, 2. ADR-0003 6절 공개 API 시그니처(원문), 3. ADR-0003 2절 「지표」 첫 문단(원문), 4. ADR-0003 7절 해당 체크(원문), 5. ADR-0003 2절 「Open Graph 이미지」 의 글꼴 문장(원문 발췌), CIC-0012 린트, TASK-0a 정본 사본

### Community 60 - "Impl: TASK-0d 세 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key·허용 키 옮기기"
Cohesion: 0.25
Nodes (7): 4. 검증 매핑, 6. 자가검증 기록, Impl: TASK-0d 세 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key·허용 키 옮기기, N. Notes, 메인 세션 마지막 확인 (2026-11-18), 사전 리뷰 반영 (2026-11-18), 판정 요약

### Community 61 - "Impl: TASK-0d 두 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key 옮기기"
Cohesion: 0.29
Nodes (6): 3. Commit 로드맵, 4. 검증 매핑, 5. 리스크·트레이드오프, Impl: TASK-0d 두 번째 증분 인수 시험과 실행 도우미, 이전 증분 시험의 Key 옮기기, N. Notes, 판정 요약

### Community 62 - "TASK-2: 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크"
Cohesion: 0.33
Nodes (6): 1. 목적, 2. 범위, 3. 의존성, 4. 검증 기준, N. Notes, TASK-2: 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크

### Community 65 - "order-excel-courier-converter-i3 — Task Index"
Cohesion: 0.40
Nodes (5): 1. 개요, 2. Task 목록, 3. 실행 순서, N. Notes, order-excel-courier-converter-i3 — Task Index

### Community 66 - "TASK-1: 암호 파일 열기와 짝 저장본(v2)을 두 변환 화면에 붙인다"
Cohesion: 0.50
Nodes (4): 1. 목적, 3. 의존성, N. Notes, TASK-1: 암호 파일 열기와 짝 저장본(v2)을 두 변환 화면에 붙인다

## Knowledge Gaps
- **23 isolated node(s):** `ADR-0002`, `ADR-0002`, `ADR-0002`, `ADR-0001`, `ADR-0002` (+18 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 622 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `excel.ts` to `convert/state.ts`, `ui.ts`, `i3-import.test.ts`, `decrypt.ts`, `i2-unlock.test.ts`, `api-shape.test.ts`, `mapping-store.ts`, `PricingScreen`, `seo.ts`, `track`, `convert.ts`, `acceptance/pricing.test.ts`, `i3-persist.test.ts`, `state.test.ts`, `package.json`, `ConsentBanner`, `i3-privacy.test.ts`, `i3-og.test.ts`, `catalog.ts`, `submitPreregistration`, `read.test.ts`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `ConvertScreen()` (e.g. with `initialState()` and `screenReducer()`) actually correct?**
  _`ConvertScreen()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0002`, `ADR-0002`, `ADR-0002` to the rest of the system?**
  _23 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mapping-file.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.055176890619928594 - nodes in this community are weakly interconnected._
- **Why does `track()` connect `track` to `mapping-file.ts`, `updatePairMapping`, `order-excel-courier-converter/tasks/INDEX.md`, `loadStore`, `submitPreregistration`, `mappings/state.ts`, `ConsentBanner`, `PricingScreen`, `seo.ts`, `ConvertScreen.tsx`, `ConvertScreen`, `2. 이 task 가 green 으로 만드는 TC 원문`, `TASK-0a 정본 사본`, `TASK-2: 잠긴 기능·가격 안내·사전 등록과 검색 노출·바닥 법적 링크`, `2. 테스트 계획 2절 TC 원문(TASK-0d 가 쓰는 아홉. 이 task 의 스텁이 컴파일 대상이다)`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Are the 30 inferred relationships involving `track()` (e.g. with `preregister.test.ts` and `5. ADR-0001 2절 「동의」·「지표」·「GA4 자동 수집 차단」·「변환」 원문`) actually correct?**
  _`track()` has 30 INFERRED edges - model-reasoned connections that need verification._
- **Should `convert/state.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07397959183673469 - nodes in this community are weakly interconnected._