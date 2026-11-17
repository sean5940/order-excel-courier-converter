<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i4
task-id: TASK-1
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 견본 매핑 안내 패널과 그 자리의 이메일 사전 등록(preset_mapping), 파생 이벤트, 품목명 「비워 두기」 를 주문→택배 변환 화면에 붙인다

## 판정 요약

- 만드는 것: `lib/preset.ts` 스텁을 채우고, `submitPreregistration` 이 `preset_mapping` 성공 뒤 `preset_preregister` 를 더 보내게 하며, `firestore.rules` 한 줄에 `preset_mapping` 을 더한다. 화면은 `PresetOffer` 패널(idle → form → 보내는 중·형식 오류·보내기 실패·완료)을 열 맞추기 패널 아래에 놓고 안내 판정을 `screenReducer` 에 둔다. 열 맞추기 선택 상자의 「비워 두기」 를 맨 끝으로 옮기고 변환 완료에 `offer_convert` 를 더한다. 영향 파일 16개(수정 13·신규 3), batch 5개.
- 지금 판정할 것(task V·brief·ADR 과 다르게 가는 결정 셋):
  1. **안내 판정을 `ConvertScreen` 이 `loadStore()` 로 하지 않고 `screenReducer` 안에서 한다.** 원문: ADR-0004 2절 「보일 때」·task 2절 「지킬 것」 첫 항목(`ConvertScreen` 이 읽은 `store`, 실패 시 null 로 `needsPresetOffer` 호출). 이 문서는 파일·짝이 바뀔 때 reducer 가 `state.store`(마운트 때 읽은 저장 짝 목록, 읽기 실패면 빈 목록)로 `{ version: 2, pairs }` 를 만들어 넘긴다. 이유: 판정과 「변환 뒤에도 패널이 남는다」 를 순수 함수 단위 시험으로 지킨다(이 저장소에는 컴포넌트 시험 환경이 없다). 보이는 결과는 같다(저장소 막힘 → 빈 목록 → 안내). `needsPresetOffer(null, …)` 분기는 `preset.test.ts` 가 지킨다.
  2. **열 맞추기 선택 상자 전부에 `aria-label="<대상 열>에 넣을 열"` 을 단다.** task·ADR 에 없다. QA 시험 `i4-items.test.ts` 의 `ITEM_SELECT`(`select[aria-label="품목명에 넣을 열"]`)가 이 속성으로 상자를 찾아 TC-007(V1)이 요구한다. 지금 `MappingPanel` 에는 없다.
  3. **ADR 6절대로 (a) 구현: `suggestMapping` 이 품목명 칸에 상품명을 먼저 고른다.** 원문: ADR-0004 6절 「`targetHeaders` 에 '품목명', `sourceHeaders` 에 '상품명' 이 있으면 그 짝의 source 는 '상품명'」. 옛 코드는 같은 뜻 묶음(`상품`·`품목`)의 열이 앞에 있으면(예: `['상품번호', '상품명']`) 그 열을 골랐다. batch 4 에서 오케스트레이터 결정으로 `convert.ts` 에 「품목명 ← 상품명」 단계를 뜻 묶음 매칭보다 앞에 더했다. 다른 대상 열의 제안 동작은 그대로다. 시험은 경쟁 열이 있는 경우와 없는 경우를 함께 쓴다.
- 남은 위험:
  - V9(TC-011)는 task 가 배포 뒤 사람 서명으로 넘겨 `out-of-scope` 다. 운영 규칙 배포와 GA4 전환 표시는 이 PR 로 확인되지 않는다.
  - V1·V2 인수 시험은 래퍼 밖이라 메인이 직접 돈다. 입력란 포커스·엔터·`aria-describedby`·`preset_offer` 마운트당 한 번은 인수 시험이 유일한 확인이다(제출 상태 전이만 단위로 뽑는다).
  - 시안 png 는 Product 에만 있어 워커가 못 본다. 시각은 brief 4.6 과 `ExportOffer`·`PasswordPanel` 클래스를 기준으로 맞춘다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| ADR 의 「상품명이 있으면 항상 상품명」 계약이 옛 `suggestMapping` 보다 강했다(`['상품번호', '상품명']` 이면 상품번호가 골라졌다) | 닫음(batch 4) | ADR 6절대로 (a) 구현. 오케스트레이터 결정으로 이 PR 의 batch 4 가 `convert.ts` 에 「품목명 ← 상품명」 단계를 뜻 묶음 앞에 더하고 `convert.test.ts` 로 지킨다 |

## 1. 가정·전제

- A1: 판정은 순수 함수·reducer 로 뽑아 단위 시험이 받는다. 이 저장소 vitest 는 node 환경이고 jsdom·testing-library 가 없어 `widget` 게이트는 쓰지 않는다. 결함 종류 중 새로 쓰는 것: 경계값(`isOfferDay` 서울 23:59/00:00), null·빈값(저장소 null, `to_market` 만 저장된 짝), 판정 순서(`offer_convert` 자리, `preregister_submit` → `preset_preregister`), 화면 동작 판정(`showsPresetOffer`, 제출 상태 전이). 새 시험 파일 3개와 기존 파일 4개에 케이스를 더한다.
- A2: `PresetOffer` 상태 6개는 컴포넌트 안에만 있다(ADR). 타입 `PresetOfferStatus` 는 `convert/state.ts` 에 정의하고 `PresetOffer.tsx` 가 `export type { PresetOfferStatus } from './convert/state'` 로 다시 낸다. `api-shape.test.ts` 의 단언이 그대로 통과하고 `state.ts` ↔ `PresetOffer.tsx` 순환 import 가 없다.
- A3: 스텁 인자의 `_` 접두는 뗀다(TASK-0a A2). 날짜는 `seoulDateString` 을 쓴다. `mapping-store.ts` 의 `defaultStorage` 는 비공개이고 그 파일을 안 고치므로 `preset.ts` 에 같은 네 줄을 둔다.
- A4: `lib/api-shape.test.ts` 는 고치지 않는다. `lib/excel/convert.ts` 는 판정 요약 3번대로 batch 4 에서 `suggestMapping` 의 품목명 단계만 고쳤다(계획 때는 고치지 않기로 적었다). `EMPTY_SOURCE_LABEL` 은 TASK-0a 가 이미 넣었고(7번째 줄) `api-shape.test.ts` 에 `PresetOffer`·`EMPTY_SOURCE_LABEL`·`submitPreregistration` 단언이 이미 있다.
- A5: 선택 상자의 「비워 두기」 글자는 `MappingPanel` 이 `EMPTY_SOURCE_LABEL` 로 쓴다. `COMMON_COPY.blankOption` 은 `/mappings` 고치기 패널(`mappings/state.ts` 118번째 줄)이 쓰므로 남기고(copy.ts 가 xlsx 를 끌어들이지 않게 한다) 같은 글자임을 `copy.test.ts` 가 지킨다(TASK-0a A8). `/mappings` 의 순서는 안 바꾼다.
- A6: task Notes 의 「선택지 순서를 index 로 단언하는 이전 단위 시험」 은 없다(`*.test.ts` 에서 `option`·`MappingPanel`·`비워 두기` Grep 결과 `api-shape.test.ts` 한 줄뿐). 고칠 이전 시험이 없다.
- A7: `data-ux-key` 는 `PresetOffer.tsx` 에 `ux.order_excel_courier_converter_i4.01.<이름>` 을 JSX 에 글자 그대로 쓴다(`uxKey` 는 i2·i3 만 만든다). V5 grep 출력만 봐도 접두가 보이게 한다. V5 의 `fetch|sendBeacon|XMLHttpRequest` grep 은 주석도 세므로 `PresetOffer.tsx`·`preset.ts` 의 주석·문자열에 이 낱말을 쓰지 않는다.
- A8: 이미 있는 화면(`/`)에 패널 하나를 더하는 task 라 컨테이너 대안은 ADR-0004·UXDR-0005 가 「화면 안 패널」 로 정했고 이 문서가 따른다.
- A9: 시각은 brief 4.6 이 기준이다. DESIGN·UXDR 가 보조 버튼을 「파란 테두리」, 보내는 중 버튼만 「control-border 테두리와 ink-muted 글자로 낮춘다」 고 적어, `ExportOffer` 의 `border-control-border` 와 달리 기본 꼴에 `border-primary` 를 쓴다. 새 색 없이 `app/globals.css` 토큰만 쓴다.
- A10: 각 batch 는 포함 파일만 `git add` 하고 커밋 메시지 끝에 `Refs: TASK-1` 을 둔다. 이 구현 문서와 자가검증 기록은 `.planning/` 별도 문서 커밋이라 V8 대조에서 뺀다(TASK-0a A7).

## 2. 영향 파일

16개. 기존 13개는 Read 로, 새 3개는 Glob 에 이름이 없고 부모 디렉토리가 있음으로 확인했다. qmd 인덱스가 0건이라 출처는 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/preset.ts` | 수정 | TASK-0a 스텁(항상 false·빈 문자열·빈 본문)을 채운다 | read |
| `apps/web/lib/preset.test.ts` | 신규 | 판정·버튼 글자·안내 본 날 경계 시험(V3) | read |
| `apps/web/lib/preregister.ts` | 수정 | `feature` 가 `preset_mapping` 이면 `preregister_submit` 뒤 `preset_preregister` 한 번 더(80번째 줄 아래 한 줄) | read |
| `apps/web/lib/preregister.test.ts` | 수정 | `buildCommitBody`·성공 이벤트 순서·실패 시 이벤트 없음 시험 | read |
| `firestore.rules` | 수정 | 12번째 줄 `feature in` 에 `preset_mapping` 만 더한다 | read |
| `apps/web/components/PresetOffer.tsx` | 수정 | 스텁(빈 `<div />`)을 패널 본문으로 채운다. `PresetOfferStatus` 는 `state.ts` 에서 다시 낸다 | read |
| `apps/web/components/ConvertScreen.tsx` | 수정 | 패널 배치(열 맞추기 아래)·`onShown`·`preset_offer` ref·`offerDay` 전달 | read |
| `apps/web/components/convert/state.ts` | 수정 | `uploadSeq`·`presetOffer` 상태와 판정, `showsPresetOffer`, `PresetOfferStatus`, 제출 상태 전이 함수 둘 | read |
| `apps/web/components/convert/state-preset.test.ts` | 신규 | 안내를 보일지 판정 시험(TC-001·010 의 판정) | read |
| `apps/web/components/convert/preset-status.test.ts` | 신규 | 제출 상태 전이 시험(TC-003 의 판정) | read |
| `apps/web/components/convert/copy.ts` | 수정 | `PRESET_COPY`(brief 4.1 「보이는 문구」 표 글자) 더하기 | read |
| `apps/web/components/convert/copy.test.ts` | 수정 | `blankOption` 과 `EMPTY_SOURCE_LABEL` 이 같은 글자임을 지킨다(A5) | read |
| `apps/web/components/convert/MappingPanel.tsx` | 수정 | 「비워 두기」 를 맨 끝으로, 글자를 `EMPTY_SOURCE_LABEL` 로, 선택 상자에 `aria-label` | read |
| `apps/web/components/convert/events.ts` | 수정 | `CompletionInput.offerDay` 와 `offer_convert` 갈래 | read |
| `apps/web/components/convert/events.test.ts` | 수정 | `BASE` 에 `offerDay` 를 더하고 `offer_convert` 자리·조건 시험 | read |
| `apps/web/lib/excel/convert.test.ts` | 수정 | `suggestMapping` 의 품목명 ← 상품명 계약 시험 | read |

**손대지 말 것**: `lib/excel/convert.ts`(`suggestMapping`·`EMPTY_SOURCE_LABEL` 포함, A4), `lib/api-shape.test.ts`, `lib/analytics.ts`·`lib/mapping-store.ts`(읽기만), `lib/catalog.ts`·`lib/pricing.ts`·`PreregisterForm.tsx`·`PricingScreen.tsx`·`LockedFeatures.tsx`(`/pricing`·`Feature` 타입·`multi_market_preregister`), `components/mappings/**`(고치기 패널 순서), `ExportOffer.tsx`·`PasswordPanel.tsx`(읽기만, 본보기), `lib/consent.ts`·`ConsentBanner.tsx`, `apps/web/test/**`(QA), `apps/web/scripts/**`·`app/**`·`public/`·`.github/`·`package.json`·의존성.

## 3. Commit 로드맵

검증은 게이트 래퍼 한 줄 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4` 로만 돈다(`~` 를 풀지 않는다). batch 중간은 `--only <시험 파일>`, 커밋 전에는 `--only` 없이 전체를 돌린다. tsc·eslint·vitest 를 직접 부르지 않는다. 래퍼 밖(V1·V2 인수 시험, V5~V8)은 메인이 마지막에 돈다. 순서(1 → 5)로 각 커밋이 단독 tsc green 이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 안내 판정·버튼 글자·안내 본 날 기록, 사전 등록 파생 이벤트, 저장소 규칙 | `apps/web/lib/preset.ts`, `apps/web/lib/preset.test.ts`, `apps/web/lib/preregister.ts`, `apps/web/lib/preregister.test.ts`, `firestore.rules` | 새 시험 파일 `apps/web/lib/preset.test.ts`(경계값·null 빈값), 기존 `apps/web/lib/preregister.test.ts`(판정 순서). `--only` 두 파일 → 전체 래퍼. `firestore.rules` 는 `git diff` 한 줄만 바뀐 것을 본다 |
| 2 | 견본 매핑 안내 패널을 열 맞추기 아래에 놓고 누르면 이메일 입력란을 연다(UI) | `apps/web/components/convert/state.ts`, `apps/web/components/convert/state-preset.test.ts`, `apps/web/components/convert/copy.ts`, `apps/web/components/PresetOffer.tsx`, `apps/web/components/ConvertScreen.tsx` | 새 시험 파일 `apps/web/components/convert/state-preset.test.ts`(화면 동작 판정). `--only` → 전체 래퍼 |
| 3 | 이메일 사전 등록 흐름(형식 오류·보내는 중·보내기 실패·완료)(UI) | `apps/web/components/PresetOffer.tsx`, `apps/web/components/convert/state.ts`, `apps/web/components/convert/preset-status.test.ts` | 새 시험 파일 `apps/web/components/convert/preset-status.test.ts`(화면 동작 판정, null 빈값). `--only` → 전체 래퍼. 이어 메인이 V5 grep |
| 4 | 열 맞추기 「비워 두기」 를 맨 끝으로 옮기고 품목명 계약을 시험으로 지킨다(UI) | `apps/web/components/convert/MappingPanel.tsx`, `apps/web/components/convert/copy.test.ts`, `apps/web/lib/excel/convert.test.ts` | `copy.test.ts`(상수 일치)·`convert.test.ts`(계약)를 더한다. 맨 끝 순서와 `aria-label` 은 단위로 못 받아 인수 시험 TC-007 이 본다. `--only` → 전체 래퍼 |
| 5 | 변환 완료에 `offer_convert` 를 더한다 | `apps/web/components/convert/events.ts`, `apps/web/components/convert/events.test.ts`, `apps/web/components/ConvertScreen.tsx` | `events.test.ts`(판정 순서). `--only` → 전체 래퍼. 이어 메인이 V1·V2·V5~V8 을 돈다 |

batch 2~4 는 화면에 보이는 커밋이다. 패널 본문(`PresetOffer`)과 배치(`ConvertScreen`)는 batch 2 한 커밋이다. 패널은 상태로 나눠 batch 2 가 idle·form(준비 중 안내·입력란)까지, batch 3 이 「알림 받기」 버튼과 오류·완료를 더한다. batch 2 의 form 에는 버튼이 아직 없다(눌러도 아무 일 없는 버튼을 커밋에 남기지 않으려는 것이다).

### batch 1 상세

`preset.ts`(스텁 본문만 채우고 export 이름·시그니처·`OFFER_DAY_KEY` 는 그대로, 인자의 `_` 를 뗀다):

- `needsPresetOffer`: `store === null || getStoredMapping(store, pairId(market, courier), 'to_courier') === null`(`mapping-store` 에서 value import).
- `presetButtonLabel`: `` `${PRESET_MARKET_LABELS[market]} → ${PRESET_COURIER_LABELS[courier]} 견본 매핑 받기(준비 중)` ``(`catalog` 의 `PRESET_*_LABELS` 는 TASK-0a 가 넣었다).
- `recordOffer`·`isOfferDay`: `recordLocked`·`isLockedDay`(`mapping-store.ts` 253~267번째 줄)와 같은 try/catch 모양에 키만 `OFFER_DAY_KEY`, 날짜는 `seoulDateString(now)`. 쓰기 예외는 삼키고 읽기 예외는 false(A3).

`preset.test.ts`(새 파일. `fakeStorage`·`throwingStorage` 는 `mapping-store.test.ts` 의 같은 모양을 파일 안에 둔다. 제목은 결과만 쓴다):

- `needsPresetOffer`: 주문→택배 열 맞춤이 저장된 짝이면 false / 저장된 짝이 없으면 true / 송장→마켓만 저장된 짝이면 true / 저장소가 null 이면 true. 스토어는 `{ version: 2, pairs: [...] }` 리터럴(스마트스토어·CJ대한통운).
- `presetButtonLabel`: 기타 마켓·기타 택배사면 「기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)」(V3 원문), 일반 이름 한 쌍이면 「스마트스토어 → CJ대한통운 견본 매핑 받기(준비 중)」.
- `recordOffer`·`isOfferDay`: UTC 로는 전날이어도 서울 날짜로 적는다(`2026-12-01T15:30:00Z` → `2026-12-02`) / 서울 23:59:59(`2026-12-02T14:59:59Z`)는 true, 서울 00:00(`2026-12-02T15:00:00Z`)은 false(V3 경계 한 쌍) / 적은 적이 없으면 false / 저장소가 막혀 있으면 적을 때도 읽을 때도 던지지 않고 읽으면 false.

`preregister.ts`: 80번째 줄 아래에 `if (feature === 'preset_mapping') track({ name: 'preset_preregister', params: { feature } })` 한 줄만 더한다(분기 안에서 `feature` 가 좁혀져 그대로 컴파일된다).

`preregister.test.ts`(기존 `describe('buildCommitBody')`·`describe('submitPreregistration')` 안에 더한다. 기존 시험은 지우지 않는다):

- `buildCommitBody('proj-1', 'doc123', 'name@example.com', 'preset_mapping')` 의 `fields.feature` 가 `{ stringValue: 'preset_mapping' }` 이고 칸은 email·feature 둘뿐이다(V3 원문).
- 견본 매핑 알림 신청이 성공하면 `track` 호출이 `[preregister_submit(feature preset_mapping)]`, `[preset_preregister(feature preset_mapping)]` 순서 둘이고 `multi_market_preregister` 는 없다(V3 원문. 기존 multi_market 시험과 같은 `emulatorMode()`·`fetchMock` 틀).
- 서버가 500 으로 답하면 `network` 를 돌려주고 `track` 이 한 번도 불리지 않는다(`preset_preregister` 가 성공 분기 안에만 있음을 지킨다).

`firestore.rules`: 12번째 줄만 `... .feature in ['multi_market', 'bundle', 'preset_mapping']` 로 바꾼다(들여쓰기·`&&` 위치·다른 줄은 그대로).

### batch 2 상세

`state.ts`(기존 필드·액션은 안 바꾼다. `needsPresetOffer` 를 `../../lib/preset` 에서 import 한다):

- `export type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'`(A2).
- `ScreenState` 에 `uploadSeq: number`(주문 엑셀을 읽어 열 때마다 1 증가, `PresetOffer` 의 key 에 쓴다)와 `presetOffer: boolean`(마지막으로 판정한 값)을 더한다. `initialState` 는 `0`·`false`.
- `judgePresetOffer(prev, next)`: `next.direction !== 'to_courier'` 면 `next` 그대로. `fileChanged = next.data !== prev.data`(읽을 때마다 새 객체라 같은 파일을 다시 골라도 참), `pairChanged = market 또는 courier 가 바뀜`. 둘 다 거짓이면 `next` 그대로(그래서 `convert_finished` 가 짝을 저장해도 판정이 안 바뀌고 패널이 남는다). 아니면 `uploadSeq` 는 `fileChanged && next.data !== null` 일 때만 +1, `presetOffer` 는 `next.data !== null && needsPresetOffer({ version: 2, pairs: next.store }, next.market, next.courier)`.
- `screenReducer` 는 `const next = judgePresetOffer(state, reduce(state, action))` 로 바꾼 뒤 기존 `CLEARS_RESULT` 처리를 이어 간다.
- `showsPresetOffer(state)`: `direction === 'to_courier' && presetOffer && data !== null && issue === null && locked === null`.

`state-preset.test.ts`(새 파일. `state-result.test.ts` 의 `savedPair`·`ORDER_READ`·`finished` 틀을 복사해 쓴다. 제목은 조작 → 결과):

- 저장한 짝이 없는 브라우저에서 주문 엑셀을 읽으면 안내가 보인다.
- 주문→택배 열 맞춤이 저장된 짝으로 주문 엑셀을 읽으면 안내가 없다(`store_loaded` 로 그 짝이 골라진 뒤 `data_read`).
- 송장→마켓 열 맞춤만 저장된 짝으로 읽으면 안내가 보인다(TC-010).
- 변환을 마쳐 같은 짝이 저장돼도 안내는 남고, 같은 짝으로 다음 주문 엑셀을 읽으면 안내가 사라진다(두 단언 한 시나리오 흐름: `finished` 뒤 상태 → `data_read`).
- 안내가 있던 짝에서 저장된 짝으로 마켓·택배사를 바꾸면 안내가 사라진다(`pair_selected`).
- 오류 파일(`not_excel`)·암호 파일(`file_locked`)로 바꾸면 안내가 없다.
- 송장→마켓 화면(`initialState('to_market')`)에서는 어떤 파일을 읽어도 안내가 없다.
- 주문 엑셀을 읽을 때마다 `uploadSeq` 가 1 늘고 마켓을 바꿀 때는 그대로다(key 가 파일·짝으로만 바뀌는 근거).

`copy.ts`: `COMMON_COPY` 아래에 `PRESET_COPY`(`as const`)를 더한다. 키는 `note`·`ready`·`emailLabel`·`emailUse`·`submit`·`sending`·`emailError`·`sendError`·`retry`·`doneTitle`·`doneDetail` 열한 개이고 글자는 brief 4.1 「보이는 문구」 표의 같은 뜻 줄 그대로다(마켓·택배사 이름이 든 버튼 글자는 `presetButtonLabel` 이 만든다. 이름을 코드 상수로 옮기지 않는다).

`PresetOffer.tsx`(batch 2 분. `'use client'`, 맨 위에 `export type { PresetOfferStatus } from './convert/state'` 로 타입을 다시 내고 같은 이름을 `import type` 으로도 가져온다. props 는 그대로 `{ market; courier; onShown }`):

- 상태 `status`(처음 `idle`), `email`(처음 `''`), `inputRef`. `useEffect(() => { onShown(market, courier) }, [market, courier, onShown])` 로 처음 그려질 때 한 번 부른다(`onShown` 은 `ConvertScreen` 이 `useCallback` 으로 고정해 넘긴다).
- `idle`: `<section data-ux-key="ux.order_excel_courier_converter_i4.01.preset_panel">` 안에 안내 한 줄 `PRESET_COPY.note`(`text-label text-ink-muted`)와 폭 가득 보조 버튼 `data-ux-key="…preset_offer_button"`, 글자 `presetButtonLabel(market, courier)`, 앞에 목록 선 아이콘(`lucide-react` 의 `List`, `aria-hidden`·`strokeWidth={1.75}`·`className="size-5 shrink-0"`). 누르면 `track({ name: 'preset_request', params: { market, courier } })` 한 번 뒤 `setStatus('form')`. 라우팅·부모 상태·`<form>` 을 쓰지 않는다.
- `form`: 버튼 자리가 아래로 바뀐다. 굵은 안내 `data-ux-key="…preset_note"`(`PRESET_COPY.ready`), 라벨 `PRESET_COPY.emailLabel` + 입력란 `data-ux-key="…email_input"`(`type="email"`, `autoComplete="email"`, `inputMode="email"`, 제어형 `value`), 쓰임 안내 `PRESET_COPY.emailUse`(`id={noteId}`). `useEffect(() => { if (status === 'form') inputRef.current?.focus() }, [status])` 로 입력란에 포커스를 준다.
- 클래스(전부 이미 있는 토큰): 패널 `flex flex-col gap-3 rounded-panel border border-hairline bg-surface p-4`(`ExportOffer` 와 같다). 보조 버튼 `inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-button border border-primary bg-surface px-4 py-2 text-center text-(length:--text-input) font-bold text-primary`(글자가 길면 두 줄로 감싼다, A9). 굵은 안내 `text-(length:--text-input) font-semibold text-ink`(15px·600). 라벨 `text-label font-semibold text-ink-muted`. 입력란 `PasswordPanel` 의 `INPUT` 문자열에 `border-control-border`. 쓰임 안내 `text-label text-ink-muted`. 색 리터럴과 이모지를 쓰지 않는다.

`ConvertScreen.tsx`(batch 2 분):

- import: `PresetOffer`, `recordOffer`(`../lib/preset`), `showsPresetOffer`(`./convert/state`), `useCallback`.
- `offerSent` ref 옆에 `presetSent = useRef(false)` 와 `onPresetShown = useCallback((market, courier) => {...}, [])` 를 둔다. 본문: `recordOffer(new Date())`(부를 때마다, 동의·서버와 상관없음) → `presetSent.current` 가 참이면 끝 → 참으로 바꾸고 `track({ name: 'preset_offer', params: { market, courier } })`.
- JSX: 지금의 `{issue === null && data !== null && mapping !== null && (<>…</>)}` 조각을 같은 부모의 납작한 형제 조건들로 푼다. `ready = issue === null && data !== null && mapping !== null` 로 두고 순서는 `{ready && (SavedNotice | MappingPanel)}` → `{showsPresetOffer(state) && <PresetOffer key={`${state.market}:${state.courier}:${state.uploadSeq}`} market={state.market} courier={state.courier} onShown={onPresetShown} />}` → `{ready && <ConvertAction/>}` → `{ready && state.result !== null && <ExportOffer/>}`. 형제 자리가 고정되므로 견본을 올려 열 맞추기 패널이 끼어들어도 `PresetOffer` 가 다시 마운트되지 않아 입력 중인 이메일과 form 꼴이 유지된다(리셋은 `key` 의 짝·파일 차례가 바뀔 때뿐). 이 순서가 「견본 전에는 파일 패널 아래, 견본 뒤에는 열 맞추기 패널 아래, 변환 버튼은 그 아래로 밀린다」 를 만든다.

### batch 3 상세

`state.ts`(batch 2 에 이어 순수 함수 둘. `isValidEmail`·`PreregisterResult` 를 `../../lib/preregister` 에서 import):

- `presetStatusAfterSubmit(status, email): 'invalid' | 'sending' | null` — `status` 가 `form`·`invalid`·`failed` 가 아니면(보내는 중·idle·done) `null`(아무것도 하지 않음). 맞으면 `isValidEmail(email) ? 'sending' : 'invalid'`.
- `presetStatusAfterResult(result): 'done' | 'failed' | 'invalid'` — ok 면 `done`, `reason === 'network'` 면 `failed`, 그 밖(`invalid_email`, 형식은 이미 봐서 거의 안 옴)은 `invalid`.

`preset-status.test.ts`(새 파일, 모킹 0개): 형식이 틀린 이메일로 form·invalid·failed 에서 누르면 `invalid` 다(요청 없음의 근거) / 맞는 이메일이면 `sending` / 앞뒤 공백이 있어도 형식이 맞으면 `sending`(`isValidEmail` 이 trim) / 보내는 중이면 null 이라 두 번 눌러도 요청이 하나 / idle·done 에서는 null / 결과 ok 면 `done`, network 면 `failed`, invalid_email 이면 `invalid`.

`PresetOffer.tsx`(batch 3 분. 기존 idle·form 위에 더한다):

- 보내기 함수 `send()` 하나를 「알림 받기」 버튼 `onClick` 과 입력란 `onKeyDown`(엔터, `PreregisterForm` 의 한글 조합 중 엔터 무시 `isComposing || keyCode === 229` 그대로)이 부른다. `<form>`·`onSubmit` 을 쓰지 않는다. 흐름: `next = presetStatusAfterSubmit(status, email)` 가 null 이면 끝 → `setStatus(next)` → `invalid` 면 `inputRef.current?.focus()` 하고 끝(이미 invalid 에서 다시 눌러도 포커스가 돌아온다) → `await submitPreregistration(email, 'preset_mapping')` 의 결과를 `presetStatusAfterResult` 로 `setStatus`.

- 요소와 Key(전부 글자 그대로 `ux.order_excel_courier_converter_i4.01.<이름>`): 버튼 `email_submit`(`form`·`invalid`·`sending` 에서. `sending` 이면 글자 `PRESET_COPY.sending`, `disabled`), 입력란 `readOnly={status === 'sending'}`, `invalid` 면 `aria-invalid`, 입력란 바로 아래 `email_error`(`id={errorId}`, `PRESET_COPY.emailError`), `failed` 면 `send_error`(`id={sendErrorId}`, `role="alert"`, `PRESET_COPY.sendError`)와 버튼 `retry_button`(글자 `PRESET_COPY.retry`, `email_submit` 자리를 대신하고 입력값은 유지). 입력란 `aria-describedby` 는 쓰임 안내 id 에 `invalid` 면 `errorId`, `failed` 면 `sendErrorId` 를 더한 공백 구분 목록이다. `done` 이면 입력란·버튼을 그리지 않고 확인 선 아이콘(`CircleCheck`) + `preset_done`(제목 `PRESET_COPY.doneTitle`, `text-section font-bold`) + `preset_done_detail`(`PRESET_COPY.doneDetail`, `text-label text-ink-muted`)만 그린다(`role="status"`). 이메일은 화면에 다시 보이지 않는다.
- 클래스: 「알림 받기」·「다시 보내기」 는 batch 2 의 보조 버튼에서 `w-full` 을 빼고 `self-start` 를 더한다. 「보내는 중」 은 `disabled:cursor-not-allowed disabled:border-control-border disabled:text-ink-muted`(control-border 테두리와 ink-muted 글자로 낮춘다). 오류 줄 `flex items-start gap-2 text-sm font-semibold text-error`(14px·600, 테마에 14px 토큰이 없어 기본 `text-sm`)와 앞의 `CircleAlert`(`size-4 shrink-0`, `strokeWidth={1.75}`, `aria-hidden`). 오류 입력란은 `border-2 border-error`(`invalid` 일 때만, 그 밖에는 `border-control-border`). 색은 오류 입력란 테두리·오류 줄에만 `error` 를 쓰고 노란 테이프(`bg-tape`)는 쓰지 않는다.
- 본보기(읽기만): 결과 패널 `ExportOffer.tsx`(패널·보조 버튼·확인 아이콘), 입력란·오류 `PasswordPanel.tsx`(라벨 + 입력란 + `aria-describedby` + `CircleAlert` 오류 줄), 버튼 클릭·엔터·`invalid` 포커스 `PreregisterForm.tsx`(이 task 는 `'preset_mapping'` 고정).
- `fetch`·`sendBeacon`·`XMLHttpRequest` 를 부르지 않는다(A7). 네트워크는 `submitPreregistration` 한 곳이다.

### batch 4 상세

`MappingPanel.tsx`: 선택 상자 안의 `<option value="">{COMMON_COPY.blankOption}</option>` 한 줄을 지우고 `mapping.sourceHeaders.map(...)` 뒤로 옮긴다. 글자는 `EMPTY_SOURCE_LABEL`(`../../lib/excel/convert` import 에 더한다), `<select>` 에 `aria-label={`${pair.target}에 넣을 열`}` 을 더한다(판정 요약 2). 나머지(`value={pair.source ?? ''}`·`onChange` 의 `'' → null`·`id`·`label htmlFor`)는 그대로다. `/`·`/reverse` 가 같은 컴포넌트다.

`copy.test.ts`: `COMMON_COPY.blankOption` 이 `EMPTY_SOURCE_LABEL` 과 같은 글자인 시험 하나를 `describe` 하나로 더한다(제목: 고치기 패널과 열 맞추기 패널의 「비워 두기」 글자가 같다).

`convert.test.ts`(`describe('suggestMapping')` 안에 더한다. 코드를 안 고치는 계약 고정 시험이다):

- 원본에 상품명이 있고 견본에 품목명이 있으면 품목명 칸이 상품명으로 골라진다(원본 `['주문번호', '수취인명', '상품명', '배송메모']`, 견본 `['받는분성명', '품목명']`).
- 견본에 상품명 열도 있어 상품명이 이미 쓰였어도 품목명 칸은 상품명을 다시 쓴다(원본 `['상품명']`, 견본 `['상품명', '품목명']` → 둘 다 source 상품명).

### batch 5 상세

`events.ts`: `CompletionInput` 에 `offerDay: boolean`(이 브라우저가 오늘 안내를 본 날인가)을 더하고 `completionEvents` 의 `import_convert` 줄과 `pair_add` 줄 사이에 `if (mappingSource === 'new' && input.offerDay) events.push({ name: 'offer_convert', params: conversion })` 를 더한다(`conversion` 이 `direction`·`market`·`courier`·`row_count` 라 매개변수와 같다).

`events.test.ts`: `BASE` 에 `offerDay: false` 를 더하고(필수 필드라 안 더하면 tsc red), 시험 둘을 더한다. 새로 정한 열 맞춤이고 안내를 본 날이면 `convert_complete` → `locked_convert` → `offer_convert` → `pair_add` 순서(`lockedDay`·`pairAdded` 도 켠다) / 저장한 열 맞춤으로 변환하면 안내를 본 날이어도 `offer_convert` 가 없다. 기존 시험 둘은 그대로 둔다.

`ConvertScreen.tsx`: `isOfferDay` 를 `../lib/preset` import 에 더하고 `convert()` 의 `completionEvents({...})` 입력에 `offerDay: isOfferDay(now)` 한 줄을 `importDay` 아래에 더한다. 같은 `now` 를 쓴다. 호출 순서(`savePairMapping` → `requestPersistenceOnce` → `completionEvents` 의 `track` 반복 → `convert_finished`)는 그대로다. `/reverse` 도 같은 컴포넌트라 같은 조건에서 난다(TC-009 3단계).

## 4. 검증 매핑

V 번호는 task 의 V1~V9 다. 게이트 래퍼가 돌리는 것은 tsc·eslint·`npm ci`·vitest(`--exclude 'test/acceptance/**'`)·`npm run build` 다(V3). 인수 시험·grep·`ui_lint`·`web_shot`·`git diff` 는 래퍼 밖이라 메인이 마지막에 돈다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 5 | integration | 메인이 batch 5 커밋 뒤 `build:acceptance` → `test:acceptance` 로 TC-001·002·003·004·007·009·010 을 돌려 리포트의 passed 를 본다 | `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i4-001`·`002`·`003`·`004`·`007`·`009`·`010` 으로 시작하는 시험이 모두 passed 다(integration 층). |
| V1 | 2 | unit | `state-preset.test.ts`: 저장 없는 짝 true, 저장된 짝 false, to_market 만 저장된 짝 true, 변환 뒤에도 남음, 오류·암호·`/reverse` 에서는 없음 | 위 V1 과 같은 문구 |
| V1 | 3 | unit | `preset-status.test.ts`: 형식 오류는 invalid(요청 없음), 보내는 중 null(두 번 눌러도 한 건), 결과 ok·network 에 따른 done·failed | 위 V1 과 같은 문구 |
| V1 | 4 | unit | `copy.test.ts` 의 「비워 두기」 글자 일치, `convert.test.ts` 의 품목명 ← 상품명(맨 끝 순서 자체는 TC-007 integration 이 본다) | 위 V1 과 같은 문구 |
| V1 | 5 | unit | `events.test.ts`: 새 열 맞춤이고 안내를 본 날이면 `convert_complete` 뒤·`pair_add` 앞에 `offer_convert`, 저장 열 맞춤이면 없음 | 위 V1 과 같은 문구 |
| V2 | 5 | integration | 같은 `test:acceptance` 리포트에서 이전 증분 시험 전부와 i3-013. `submitPreregistration`·`MappingPanel`·`ConvertScreen` JSX 가 회귀 가능한 곳이다 | 같은 리포트에서 이전 증분 자동 시험(`TC-order-excel-courier-converter-0`, `TC-order-excel-courier-converter-i2-`, `TC-order-excel-courier-converter-i3-` 로 시작하는 것)이 모두 passed 다(회귀). `TC-order-excel-courier-converter-i3-013`(`multi_market_preregister`)도 passed 다. |
| V3 | 5 | static | 마지막 batch 에서 래퍼 전체(`tsc`·`eslint`). batch 1~4 도 각자 커밋 전에 전체 래퍼 | 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `needsPresetOffer` 의 저장 짝(false)·미저장 짝(true)·to_market 만 저장된 짝(true)·저장소 null(true), `presetButtonLabel` 의 기타 이름(「기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)」), `recordOffer`/`isOfferDay` 의 Asia/Seoul 날짜 경계(23:59 와 00:00), `buildCommitBody` 의 `feature: preset_mapping`, `submitPreregistration` 성공 때 `preregister_submit` → `preset_preregister` 순서와 `multi_market_preregister` 없음, `suggestMapping` 의 품목명 ← 상품명. |
| V3 | 1 | unit | `preset.test.ts`(판정 넷·기타 이름·서울 날짜 경계 한 쌍)와 `preregister.test.ts`(`buildCommitBody`·성공 이벤트 순서·`multi_market_preregister` 없음). 래퍼의 vitest 줄이 `.ultra/test-report.json` 을 만든다 | 위 V3 과 같은 문구 |
| V3 | 4 | unit | `convert.test.ts` 의 품목명 ← 상품명 두 시험(코드 변경 없는 계약 고정이라 revert-to-red 는 `MEANING_GROUPS` 의 `['상품', '품목']` 묶음을 임시로 지워 본다) | 위 V3 과 같은 문구 |
| V3 | 5 | integration | 래퍼 마지막 줄 `npm ci && npm run build` 가 `output: 'export'` 로 `apps/web/out/` 을 만든다 | 위 V3 과 같은 문구 |
| V4 | 1 | static | `git diff origin/epic/order-excel-courier-converter-i4...HEAD -- firestore.rules` 가 12번째 줄 한 줄만 바꾼 것을 본다(규칙이 실제로 받는지는 TC-003 이 본다) | `firestore.rules` 의 `feature in` 목록이 `['multi_market', 'bundle', 'preset_mapping']` 이고 다른 줄은 바뀌지 않았다(`git diff epic/order-excel-courier-converter-i4...HEAD -- firestore.rules` 가 그 한 줄만 바꾼다). |
| V5 | 3 | static | batch 3 커밋 뒤 메인이 두 grep 을 돌린다(A7). 첫째는 0줄, 둘째 출력은 전부 `ux.order_excel_courier_converter_i4.01.` 로 시작 | `grep -n "fetch\|sendBeacon\|XMLHttpRequest" apps/web/components/PresetOffer.tsx apps/web/lib/preset.ts` 결과가 0줄이다. `grep -rn "data-ux-key" apps/web/components/PresetOffer.tsx` 가 낸 Key 가 모두 `ux.order_excel_courier_converter_i4.01.` 으로 시작한다. |
| V6 | 5 | static | 메인이 worktree 루트에서 `ui_lint.py` 를 돈다. 먼저 `PresetOffer.tsx`·`copy.ts` 에 `...`·영문 대문자 라벨·색 리터럴이 없는지 본다 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V7 | 5 | integration | 메인이 `web_shot.py --out apps/web/.ultra/shots /` 로 찍어 `WEB_SHOT_RESULT=ok`(가로 넘침·콘솔 오류를 스크립트가 판정)를 확인하고 스크린숏을 PR 에 붙인다 | `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 첫 방문 empty 상태). 두 폭에서 가로 넘침이 없다. 견본 매핑 패널의 default·form·error·offline·done 꼴은 V1 인수 시험이 보므로 스크린숏은 붙이지 않아도 된다. |
| V8 | 5 | static | 코드 batch 커밋 뒤 메인이 `git diff --name-only origin/epic/order-excel-courier-converter-i4...HEAD` 가 2절 표 16개 경로의 부분집합인지 대조한다. `.planning/` 문서 커밋은 뺀다(A10) | `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/scripts/`·`apps/web/public/`·`apps/web/app/`·`apps/web/package.json` 경로가 없다. |
| V9 | 5 | out-of-scope | task V9 가 스스로 「이 task 에서 돌리지 않고 운영 배포 뒤 사람이 … 서명한다(S5 가 배포 뒤로 넘긴다)」 라고 적었다. 판정 요약 「남은 위험」 에 올렸다 | TC-order-excel-courier-converter-i4-011 은 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 GA4 관리 화면·실시간 보고서와 Firebase 콘솔로 확인해 서명한다(S5 가 배포 뒤로 넘긴다). |

## 5. 리스크·트레이드오프

- 리스크 1(공용 심볼 fan-in): graphify skip 사유: graphify MCP 가 `CONNECTION_CLOSED` 라 단일 파일 Grep 으로 갈음했다. 호출부: `screenReducer`·`initialState`·`ScreenState`(`ConvertScreen.tsx` + `state-*` 시험 5개, 6곳으로 5 초과), `completionEvents`·`CompletionInput`(`ConvertScreen.tsx`, `events.test.ts`), `submitPreregistration`(`PreregisterForm.tsx`, 신규 `PresetOffer.tsx`, `preregister.test.ts`), `MappingPanel`(`ConvertScreen.tsx`). 호환성 전략: `ScreenState` 는 필드 둘만 더하고 기존 시험은 `initialState()` 로 시작해 필드 단위로 단언한다(상태 전체를 `toEqual` 로 견주는 곳이 없음을 Grep 으로 확인). `CompletionInput.offerDay` 는 필수 필드라 `events.test.ts` 의 `BASE` 가 같은 batch(5)에서 따라간다. `submitPreregistration` 은 시그니처를 안 바꾸고 성공 분기에 한 줄만 더한다. caller 0 판정은 쓰지 않았다.
- 리스크 2(계약 불일치): 판정 요약 3·미결 사안. 상품번호 열이 상품명 앞에 있는 원본에서는 품목명이 상품번호로 제안될 수 있다(선택 상자에서 바꾸거나 「비워 두기」 가능). TC-007 픽스처(상품명이 맨 끝 열)는 영향이 없다.
- 리스크 3(`preset_offer` 마운트당 한 번): `presetSent` ref 는 `ConvertScreen` 마운트 동안 값이라 `/` → `/reverse` → `/` 이동은 새 마운트로 다시 난다(ADR 의 「화면 한 벌」). 컴포넌트 시험이 없어 TC-001·010 이 유일한 확인이다.
- 리스크 4(보내는 중에 짝·파일을 바꿈): `key` 가 바뀌어 패널이 사라져도 진행 중인 요청은 끝까지 돌아 `preregister_submit`·`preset_preregister` 를 보낸다. 사용자가 이미 누른 요청이라 막지 않는다.
- 리스크 5(`aria-label`): 선택 상자의 접근 가능 이름이 「<대상 열>에 넣을 열」 로 바뀐다. 보이는 글자를 포함해 레이블 이름 일치는 지키고, 이전 증분 인수 시험은 행의 보이는 글자로 상자를 찾아 영향이 없다(V2 가 확인).
- 리스크 6(상태 손실): `PresetOffer` 를 `MappingPanel` 과 `ConvertAction` 사이 고정 자리에 둬야 견본을 올려도 form 꼴이 남는다(TC-002 후반이 같은 흐름).
- 트레이드오프: 판정을 reducer 에 두어 `state.ts` 가 `lib/preset`·`lib/preregister` 를 import 한다(이미 `lib/mapping-store`·`lib/excel` 을 import 하는 파일이라 의존 방향은 같다). 대신 이펙트 판정보다 시험이 쉽고 「변환 뒤에도 남는다」 가 한 곳에 고정된다. batch 를 다섯으로 쪼개 커밋이 늘지만 각 커밋이 단독 green 이다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · unit apps/web/lib/preset.test.ts, apps/web/lib/preregister.test.ts + static 래퍼 전체(tsc·eslint·vitest·build) green. V4 충족 · static `git diff -U0 -- firestore.rules` 가 `feature in` 한 줄만 바꿈(규칙이 실제로 받는지는 TC-003 인수 시험이 본다, 이 batch 밖) | skip: graphify MCP 가 CONNECTION_CLOSED 로 연결 실패. 이 batch 는 export 시그니처·이름을 안 바꿨다(`preset.ts` 스텁은 인자 `_` 접두만 뗐고 타입은 그대로, `preregister.ts` 는 성공 분기에 한 줄 추가) | 구현 전 같은 시험 파일을 돌려 8건 red(preset.test.ts 시험 대부분, preregister.test.ts 견본 매핑 이벤트 순서)를 본 뒤 구현해 green. 구현 되돌린 판은 이 red 로 갈음 | - 테스트: apps/web/lib/preset.test.ts ← V3 — 케이스 10개 / 경계값 1·단위 변환 1·판정 순서 0·null 빈값 4·화면 동작 4<br>- 테스트: apps/web/lib/preregister.test.ts ← V3 — 새 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2(성공 분기에서만 `preset_preregister`)·null 빈값 0·화면 동작 0. `buildCommitBody` 케이스 1개는 결함 종류에 안 든다(필드 옮김). 규칙 허용 칸 계약이라 V3 원문이 요구해 남긴다<br>- 테스트 이름: 제목 13개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 13개 = 케이스 13개. 두 파일의 서울 경계 쌍은 방향이 반대인 한 시나리오로 한 테스트에 두었다. 모두 V3 대응, 결함 종류 대응은 위 줄의 예외 1건 제외<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2 몫) 충족 · unit apps/web/components/convert/state-preset.test.ts(`--only` green) + 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=598e506 tree=5a04e3bc85198cbfb10af0389b375abc05cdbfaa tests=unset`. 인수 시험 TC-001·002·010 은 이 batch 밖(메인이 batch 5 뒤 돈다). form 의 「알림 받기」 버튼은 batch 3 몫이라 아직 없다 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), CLI 는 `graphify-out/graph.json` 이 없다. 대신 Grep: `convert/state` 를 부르는 곳은 `ConvertScreen.tsx`·`ExportOffer.tsx`·`PresetOffer.tsx`·convert 패널 4개·`state-*.test.ts` 5개. `ScreenState` 는 필드 둘(`uploadSeq`·`presetOffer`)만 더했고 기존 시험은 `initialState()` 로 시작해 필드 단위로 단언해 전체 래퍼 green. `PresetOfferStatus` 는 `state.ts` 로 옮기고 `PresetOffer.tsx` 가 다시 내 `api-shape.test.ts` 그대로 통과 | 구현 전 `showsPresetOffer` 를 항상 false 로 둔 판에서 5건 red(보임 4건·파일 읽은 횟수 1건). 구현 뒤 `judgePresetOffer` 의 「파일·짝이 그대로면 판정을 두는」 줄을 지운 변이에서 「변환을 마쳐 그 짝의 열 맞춤이 저장돼도 안내가 남는다」 1건 red 를 보고 되돌렸다 | - 테스트: apps/web/components/convert/state-preset.test.ts ← V1 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 7<br>- 테스트 이름: 제목 10개 대조, 「파일 읽은 횟수가 1 늘고 마켓을 바꾸면 그대로다」 → 「같은 짝으로 주문 엑셀을 다시 읽으면 파일 읽은 횟수가 1 늘어 패널이 처음 꼴로 돌아간다」(결과 둘을 하나로, 「차례」 라는 즉석 용어를 뺐다)<br>- 케이스 판단: 시나리오 10개 = 케이스 10개. 계획의 「변환 뒤 남고 다음 파일에서 사라진다」 한 흐름은 결과가 둘이라 두 시험으로 나눴다. 「마켓을 바꾸면 횟수 그대로」 단언은 짝이 바뀌면 key 가 어차피 바뀌어 아무 변이도 물지 않아 뺐다. 계획의 `not_excel` 은 주문 칸이 아니라 견본 칸 오류로 잡았다(주문 칸 오류는 표가 비어 판정이 저절로 거짓이 되고, 견본 칸 오류만 `issue === null` 조건을 시험한다)<br>- 주석 문체: `PresetOffer.tsx` 「ConvertScreen 이 정한다」·「ConvertScreen 이 key 를 바꿔 되돌린다」 → 「onShown 에서 한다」·「key 가 바뀌어 돌아간다」. 고친 뒤 직역·의인화·자리 0건 |
| 3 | V1(batch 3 몫) 충족 · unit apps/web/components/convert/preset-status.test.ts(`--only` green) + 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=1552439 tree=144fc9fb1dd01f69462cd8b9d067e2c7bff24e00 tests=unset`. 입력란 포커스·엔터·`aria-describedby`·문서 순서는 인수 시험 TC-002·003 몫이라 이 batch 밖(메인이 batch 5 뒤 돈다). V5 는 워커가 Grep 으로 미리 봤다: `PresetOffer.tsx`·`lib/preset.ts` 에서 `fetch\|sendBeacon\|XMLHttpRequest` 0줄, `data-ux-key` 10줄이 모두 `ux.order_excel_courier_converter_i4.01.` 로 시작(정식 대조는 메인 몫) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), CLI 는 `graphify-out/graph.json` 이 없다. 이 batch 는 `state.ts` 에 새 export 함수 둘(`presetStatusAfterSubmit`·`presetStatusAfterResult`)을 더했을 뿐 기존 export 의 이름·시그니처를 안 바꿨다. 부르는 곳은 `PresetOffer.tsx` 와 새 시험 하나다 | 구현 전 두 함수를 `null`·`'failed'` 만 돌려주는 스텁으로 둔 판에서 6건 red(스텁 값과 우연히 같은 2건 제외). 구현 뒤 상태 게이트 줄(form·invalid·failed 가 아니면 null)을 지운 변이에서 「보내는 중에 다시 누르면 아무 일도 없어 요청이 하나만 나간다」 1건 red 를 보고 되돌렸다 | - 테스트: apps/web/components/convert/preset-status.test.ts ← V1 — 케이스 8개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 7<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V1·결함 종류 대응. 「보내는 중이 된다」 셋(form·invalid·failed)은 허용 상태 목록에서 하나씩 빼는 변이를 각자 문다. 계획의 「앞뒤 공백」 케이스는 `isValidEmail` 의 trim 을 `lib/preregister.test.ts` 37번째 줄이 이미 지켜 뺐다. 「idle·done 에서는 null」 은 두 상태에서 버튼을 그리지 않아 닿지 않는 입력이라 뺐다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(batch 4 몫) 충족 · unit apps/web/components/convert/copy.test.ts, apps/web/lib/excel/convert.test.ts(`--only` green). V3(batch 4 몫) 충족 · unit apps/web/lib/excel/convert.test.ts + 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=0d24b7d tree=8f5b14880a8ce931bc795ea0eb9e1753508e95ca tests=unset`. 「비워 두기」 맨 끝 순서와 `aria-label="품목명에 넣을 열"` 은 단위로 못 받아 인수 시험 TC-007 몫이다(메인이 batch 5 뒤 돈다). 계획과 다른 점: 오케스트레이터 결정으로 `apps/web/lib/excel/convert.ts` 를 고쳤다(판정 요약 3) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), CLI 는 있으나 `graphify-out/graph.json` 이 없다. export 이름·시그니처·props 는 안 바꿨다(`suggestMapping` 동작만, `MappingPanel` 은 내부 JSX). Grep 으로 `suggestMapping(` 을 부르는 앱 코드는 `components/convert/state.ts` 한 곳이고 그 시험을 포함한 전체 래퍼가 green | 구현 전 시험만 더한 판에서 2건 red(상품번호가 앞선 경우, 상품명이 이미 짝지어진 경우). 구현 뒤 조건 `sourceHeaders.includes('상품명')` 을 `!used.has('상품명')` 로 바꾼 변이에서 「이미 짝지어졌어도」·「상품명 열이 없으면」 2건 red 를 보고 되돌렸다 | - 테스트: apps/web/lib/excel/convert.test.ts ← V3·V1 — 새 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 2(뜻 묶음·이미 쓴 열보다 상품명 먼저)·null 빈값 1(원본에 상품명 없음)·화면 동작 0<br>- 테스트: apps/web/components/convert/copy.test.ts ← V1 — 케이스 1개 / 결함 종류 0. 고치기 패널(`COMMON_COPY.blankOption`)과 열 맞추기 패널(`EMPTY_SOURCE_LABEL`)이 따로 든 같은 글자를 지키는 계획 지정 시험이라 남겼다(A5)<br>- 테스트 이름: 제목 4개 대조, 「견본의 상품명 칸이 원본 상품명을 먼저 가져가도」 → 「견본에 상품명 칸이 있어 원본 상품명이 이미 짝지어졌어도」(칸을 주어로 세운 의인화를 뺐다)<br>- 케이스 판단: 시나리오 4개 = 케이스 4개. 계획의 경쟁 열 없는 케이스(`['주문번호', '수취인명', '상품명', '배송메모']`)는 기존 「원본 열마다 같은 뜻의 견본 열을 하나씩 추천」 시험이 같은 결과(품목명 ← 상품명)를 이미 보고 어떤 변이도 따로 물지 않아 더하지 않았다. 대신 상품명이 없는 원본에서 뜻 묶음 매칭이 그대로인지 보는 케이스를 더했다(다른 열 동작 유지)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(batch 5 unit 몫) 충족 · unit apps/web/components/convert/events.test.ts(`--only` green). V3(batch 5 static·integration 몫) 충족 · static·integration 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=2e298b4 tree=4388f3b492d860bfe668b3611794831978560c87 tests=unset`(tsc·eslint·vitest·`npm ci && npm run build`). V8 은 워커가 미리 봤다: `git diff --name-only origin/epic/order-excel-courier-converter-i4...HEAD` 에 이 batch 의 `events.ts`·`events.test.ts` 를 더한 목록이 2절 16개와 오케스트레이터가 batch 4 에 허용한 `lib/excel/convert.ts` 안에 있고 `apps/web/test/`·`.github/`·`apps/web/scripts/`·`public/`·`app/`·`package.json` 이 없다(정식 대조는 메인 몫). V1·V2 인수 시험(integration)·V6 `ui_lint`·V7 `web_shot` 은 4절대로 래퍼 밖이라 메인이 돈다. V9 out-of-scope | skip: graphify MCP 연결 실패(CONNECTION_CLOSED), CLI 는 있으나 `graphify-out/graph.json` 이 없다. export 타입 `CompletionInput` 에 필수 필드 `offerDay` 를 더했다. Grep 으로 `completionEvents(`·`CompletionInput` 을 쓰는 곳은 `components/ConvertScreen.tsx`(같은 batch 에서 `offerDay: isOfferDay(now)` 를 넘김)와 `events.test.ts`(`BASE` 에 더함) 둘이고 전체 래퍼 tsc 가 green | 구현 전 시험만 더한 판에서 「안내를 본 날 새 열 맞춤이면 offer_convert」 1건 red. 구현 뒤 조건에서 `mappingSource === 'new' &&` 를 지운 변이에서 「저장한 열 맞춤이면 offer_convert 가 없다」 1건 red 를 보고 되돌렸다 | - 테스트: apps/web/components/convert/events.test.ts ← V1 — 새 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 1(locked_convert 뒤·pair_add 앞)·null 빈값 0·화면 동작 1(저장 열 맞춤이면 안 냄). 분석 이벤트 판정이라 「쓰지 않는 것」 항목에 걸리지만 계획 4절 V1 batch 5 행이 이 시험을 배정했고 이벤트 순서가 인수 시험 TC-009 의 계약이라 남겼다<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개. 부정 단언(저장 열 맞춤이면 없다)은 같은 `offerDay: true` 에서 새 열 맞춤이면 나타나는 첫 케이스가 양성 대조다. 기존 시험 둘은 그대로 뒀다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V3 충족 · unit apps/web/lib/excel/convert.test.ts + 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=cc452e3 tree=9ba5bdba75efa703b6f0b2e6692d6191086fb01f tests=unset`. 사전 리뷰가 batch 4 의 품목명 분기가 「상품명」 을 쓴 열로 표시해 견본에서 품목명이 상품명보다 앞서면 견본 상품명 칸이 상품번호로 밀린다고 짚었다. 표시를 뺐다 | skip: graphify 연결 실패. `suggestMapping` 동작만 바꿨고 시그니처는 그대로 | 고치기 전 새 시험이 red(견본 상품명 칸 ← 상품번호)인 것을 `--only` 로 보고 고친 뒤 green | - 테스트: apps/web/lib/excel/convert.test.ts ← V3 — 새 케이스 1개 「견본에서 품목명 칸이 상품명 칸보다 앞서도 상품명 칸은 원본 상품명으로 추천한다」 / 판정 순서 1<br>- 주석 문체: 직역·의인화·자리 0건 |

### 메인 검증(마지막 커밋 전)

- V1·V2: `npm run build:acceptance` 뒤 `npm run test:acceptance` — 19파일 41건 중 40건 passed. i4-001·002·003·004·007·009·010 과 이전 증분(0·i2·i3, i3-013 포함) 모두 passed. 실패 1건은 TC-order-excel-courier-converter-i4-005(배포 전 검사 `scripts/release-check.mjs`)로 TASK-2 몫이다(task 3절·Notes, 이 PR 은 그 파일을 건드리지 않는다).
- V4: `git diff origin/epic/order-excel-courier-converter-i4...HEAD -- firestore.rules` 가 `feature in` 한 줄만 바꾼다.
- V5: `PresetOffer.tsx`·`lib/preset.ts` 에 fetch·sendBeacon·XMLHttpRequest 0줄. `data-ux-key` 10개 모두 `ux.order_excel_courier_converter_i4.01.` 로 시작.
- V6: `ui_lint.py apps/web --stack nextjs` 종료 코드 0.
- V8: 바뀐 파일이 2절 범위와 이 impl 문서 안이다. 금지 경로 없음.

## N. Notes

- 입력 사본: `context/TASK-1.md`(ADR-0004 2절·6절, analytics-spec, TC 요지). 문구·상태·Key 는 brief 4.1, UXDR-0005 는 4.5, 토큰은 4.6 이다. stack_references 의 문서는 읽지 않았다(이 task 는 기존 토큰·컴포넌트를 따른다).
- 조사 사실: ESLint 는 `no-console`·`no-restricted-globals`(fetch·XMLHttpRequest)·`no-unused-vars`(`_` 접두 예외)이고 `lib/preregister.ts`·`lib/consent.ts` 만 네트워크 규칙이 꺼져 있다. 토큰(`app/globals.css`): 색 `canvas·surface·ink·ink-muted·primary·on-primary·control-border·hairline·tape·on-tape·error`, 반경 `rounded-input·button·panel·chip`, 글자 `text-label(13)·input(15)·body(16)·section(17)`. qmd 인덱스가 0건이라 Read·Glob·Grep 으로 확인했다.
- 인수 시험이 요구하는 DOM(읽기만): `email_error` 에 `id`(`aria-describedby` 가 가리킴), 보내는 중 `email_submit` 글자 「보내는 중」, 실패 뒤 `retry_button`, 완료 뒤 `email_input` 숨김. 시험이 `oecc.offer_day.v1` 을 localStorage 에서 직접 읽는다.
- `verify_gate_mapping.py` 결과: `GATE_MAPPING=green`(경고 1건은 V9 의 `out-of-scope`, task 원문과 대조한 사유는 4절 V9 행).
