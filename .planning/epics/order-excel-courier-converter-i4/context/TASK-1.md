# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 화면 명세·UX Key·UXDR-0005·DESIGN.md 원문은 brief.md 4절에 있다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0004-preset-offer-release-check.md` | `0cf672d95f06aa026e717c3a1be72529a56ffbfb` |
| Product `epics/order-excel-courier-converter-i4/test-plan.md` | `134272e90b6dbf2facbf02652d3f42dd86626311` |
| Product `epics/order-excel-courier-converter-i4/analytics-spec.md` | `987d95d08ba90efbc7fb95a7c2398e720756fc26` |
| Product `epics/order-excel-courier-converter-i4/ux/screens/UX-order-excel-courier-converter-i4-01.md` | `4f2602780728dd7253d1f1aee00786f5e8f41159` |

## 2. ADR-0004 2절 Decision(원문, 이 task 몫)

**결정**: 견본 매핑 안내는 `/` 의 `ConvertScreen` 이 주문 엑셀을 올린 시점에 고른 짝의 주문→택배 저장 매핑 유무로 판단해 새 컴포넌트 `PresetOffer` 로 그리고, 이메일은 기존 `submitPreregistration` 에 기능 이름 `preset_mapping` 을 더해 같은 Firestore 생성 전용 규칙으로 저장하며, 배포용 빌드 명령은 정적 빌드 뒤 `scripts/release-check.mjs` 가 운영 주소가 비었거나 산출물이 localhost 를 가리키면 실패하게 한다.

- **보일 때**(REQ-order-excel-courier-converter-i4-001, AC-order-excel-courier-converter-i4-001): 방향이 `to_courier` 인 `ConvertScreen` 만 안내를 그린다. 주문 엑셀을 읽어 `ok` 가 된 순간과 마켓·택배사 짝이 바뀐 순간에 `needsPresetOffer(store, market, courier)` 로 한 번 판단하고 그 값을 다음 파일 올리기나 짝 바꾸기까지 그대로 쓴다. 판단은 `getStoredMapping(store, pairId(market, courier), 'to_courier')` 가 null 인지다(spec N절 「저장된 매핑이 없다」 는 주문→택배 방향 매핑이 없다는 뜻). 그래서 이 화면에서 변환을 마쳐 그 짝이 저장돼도 패널은 사라지지 않는다. 같은 짝으로 다음 파일을 올리면 저장 매핑이 있어 패널이 없다. 저장 공간이 막혀 `loadStore` 가 실패하면 저장 매핑이 없는 것으로 보고 안내를 보인다. 「같은 짝 안내」 가 보이는 경우(새 짝 만들기에서 이미 저장된 짝을 고름)는 저장 매핑이 있으므로 패널이 없다.
- **버튼 글자**: `presetButtonLabel(market, courier)` 가 `<마켓 이름> → <택배사 이름> 견본 매핑 받기(준비 중)` 를 만든다. 이름은 `MARKET_LABELS`·`COURIER_LABELS` 이고 `other` 는 「기타 마켓」·「기타 택배사」 다(UX-order-excel-courier-converter-i4-01 3절).
- **`preset_offer` 를 세는 범위**: 페이지 로드 안의 화면 한 벌, 곧 `ConvertScreen` 마운트 하나다(이전 증분 `mapping_export_offer` 와 같은 범위, ADR-0003 2절). `PresetOffer` 는 짝이 바뀌거나 파일을 올릴 때마다 다시 마운트되므로 컴포넌트 안에서는 한 번을 지킬 수 없다. 그래서 `PresetOffer` 는 처음 그려질 때 `onShown(market, courier)` 만 부르고 `ConvertScreen` 의 ref 플래그가 마운트 동안 첫 부름에서만 `preset_offer` 를 보낸다. `onShown` 은 부를 때마다 이 브라우저 localStorage `oecc.offer_day.v1` 에 그날 날짜(Asia/Seoul)를 적는다(아래 `offer_convert` 조건). `/reverse` 와 `/mappings` 는 안내를 그리지 않는다.
- **누름**(REQ-order-excel-courier-converter-i4-002, AC-order-excel-courier-converter-i4-002): 버튼을 누르면 `preset_request`(`market`, `courier`)를 한 번 보내고 같은 패널이 form 꼴로 바뀐다. 라우팅·상태 초기화가 없어 주소는 `/` 그대로이고 올린 주문 엑셀·견본·짝·열 맞춤 상태는 `ConvertScreen` 에 그대로 남는다. 패널 상태(`idle`·`form`·`sending`·`invalid`·`failed`·`done`)는 `PresetOffer` 안에만 있고 `key` 가 `<market>:<courier>:<파일 차례>` 라 다른 파일이나 짝이면 `idle` 로 돌아가고 적던 이메일은 버린다. 등록 여부는 어디에도 기억하지 않는다(spec N절).
- **사전 등록**(AC-order-excel-courier-converter-i4-003): 알림 받기는 첫 증분과 같은 `isValidEmail` 로 먼저 보고, 틀리면 요청 없이 `invalid` 상태(입력란 아래 `email_error`, 포커스 입력란)다. 맞으면 `sending` 상태로 버튼을 막고 `submitPreregistration(email, 'preset_mapping')` 을 부른다. 요청 꼴은 ADR-0001 의 `documents:commit`(서버 시각 transform, `currentDocument.exists: false`, 10초 제한) 그대로이고 `feature` 칸 값만 `preset_mapping` 이다. 성공하면 `done`, `network` 면 입력값을 둔 채 `failed`(`send_error`, `retry_button`)다. 다시 보내기는 새 문서 id 로 같은 이메일을 보낸다. 성공한 요청만 저장소에 남으므로 실패 뒤 다시 보내 성공하면 한 건이다. 버튼 클릭(엔터 키는 같은 처리)으로 보내고 `<form>` 제출을 쓰지 않는다(ADR-0001, 향상된 측정의 `form_id` 회피).
- **저장소 규칙**: `firestore.rules` 의 `feature in [...]` 에 `preset_mapping` 을 더한다. 다른 조건(세 칸만, 254자, 서버 시각, 읽기·고치기·지우기 금지)은 그대로다. `firebase.json` 이 규칙을 hosting 과 함께 배포하는 것도 그대로다(ADR-0001 3절 Risks).
- **기능 이름 나누기**: 잠긴 기능 버튼과 `/pricing` 의 `Feature`(`multi_market`·`bundle`)는 바꾸지 않는다. 사전 등록만 받는 넓은 타입 `PreregisterFeature = Feature | 'preset_mapping'` 을 새로 둔다. 그래서 `locked_feature_impression`·`price_view`·`featureFromQuery` 는 `preset_mapping` 을 받지 않고 `/pricing` 화면은 바뀌지 않는다(spec N절). `multi_market_preregister` 는 지금처럼 `feature` 가 `multi_market` 일 때만 난다(AC-order-excel-courier-converter-i4-003).
- **지표**(REQ-order-excel-courier-converter-i4-003, AC-order-excel-courier-converter-i4-004, analytics-spec): 이벤트는 여전히 `lib/analytics.ts` 의 `track` 하나로만 보낸다. `ALLOWED_PARAM_KEYS` 아홉은 그대로이고 `sanitizeParams` 의 `feature` 열거값에 `preset_mapping` 만 더한다. 새 이벤트는 spec 4절의 `preset_offer`·`preset_request` 와 판정용 파생 이벤트 `preset_preregister`·`offer_convert` 다.
  - `preset_preregister`(`feature: preset_mapping`)는 사전 등록 저장이 성공해 `preregister_submit` 을 보낸 바로 뒤 `feature` 가 `preset_mapping` 일 때만 한 번 더 보낸다. MET-order-excel-courier-converter-i4-02 의 분자 「`preregister_submit`(feature preset_mapping)」 를 이벤트 이름만으로 세려는 것이다(이전 증분 `multi_market_preregister` 와 같은 방식).
  - `offer_convert`(`direction`·`market`·`courier`·`row_count`)는 변환을 마쳐 `convert_complete` 를 `mapping_source: new` 로 보낸 뒤 이 브라우저 `oecc.offer_day.v1` 날짜가 오늘(Asia/Seoul)이면 한 번 보낸다. MET-order-excel-courier-converter-i4-03 의 분자 「안내를 본 사용자 가운데 같은 날 `convert_complete`(mapping_source new)」 다(이전 증분 `locked_convert`·`import_convert` 와 같은 방식).
  - 변환 완료 순서: `savePairMapping` → `requestPersistenceOnce`(기다리지 않음) → `convert_complete` → (`repeat_convert`) → (`locked_convert`) → (`import_convert`) → (`offer_convert`) → (`pair_add`) → 결과 패널 → (`mapping_export_offer`).
- **동의**: ADR-0001 그대로다. 동의 전에는 GA4 를 부르지 않고 새 이벤트도 같은 메모리 큐를 탄다. `oecc.offer_day.v1` 은 이벤트가 아니라 같은 브라우저의 판정 조건이라 동의와 상관없이 적고 서버로 보내지 않는다.
- **네트워크**: 새 코드는 `fetch` 를 부르지 않는다. 네트워크로 나가는 길은 여전히 `lib/preregister.ts`(사전 등록 commit)와 `lib/consent.ts`(gtag.js)뿐이고 ESLint 제한(ADR-0001 CIC-0002)이 그대로 막는다. 이메일은 commit 요청 본문에만 실린다(AC-order-excel-courier-converter-i4-004).
- **연결이 끊겼을 때**: 패널 표시·누름·form 꼴 바꾸기·형식 검사는 모두 브라우저 안이라 연결과 상관없다. 연결이 필요한 것은 commit 요청 하나이고 실패는 위 `failed` 상태다.
- **품목명**(REQ-order-excel-courier-converter-i4-005, AC-order-excel-courier-converter-i4-007): `suggestMapping` 은 지금처럼 견본 머리글 「품목명」 에 원본 머리글 「상품명」 을 짝짓는다. 이 동작을 계약으로 올려 단위 시험이 지킨다. 열 맞추기 행의 원본 열 선택 상자 맨 끝에 `value` 빈 문자열, 글자 `EMPTY_SOURCE_LABEL`(「비워 두기」)인 선택지를 둔다. 고르면 그 행의 `MappingPair.source` 가 null 이 되고, `convertRows` 는 null 인 열을 빈 칸으로 쓰며, `savePairMapping` 이 그 짝을 `source: null` 로 저장한다. 이 선택 상자는 `/`·`/reverse` 가 같은 컴포넌트라 두 화면 모두 이 글자를 쓴다. 이미 빈 선택지가 다른 글자로 있으면 이 상수로 맞춘다.
- **UX Key**: 이번 증분 레지스트리의 열 Key(`ux.order_excel_courier_converter_i4.01.*`)를 `PresetOffer` 의 요소에 `data-ux-key` 로 단다. 나머지 요소는 이전 증분 값 그대로다(keys.md N절). `email_input` 은 `type="email"`·`autocomplete="email"`·`aria-describedby` 로 `email_error`·`send_error` 를 잇는다.

## 3. ADR-0004 6절 이 task 몫 시그니처(원문 발췌)

```text
apps/web/lib/preset.ts                  // 새 파일
  export function needsPresetOffer(store: MappingStoreV2 | null, market: Market, courier: Courier): boolean
    // store 가 null(저장 공간 막힘)이면 true. 아니면 getStoredMapping(store, pairId(market, courier), 'to_courier') === null
  export function presetButtonLabel(market: Market, courier: Courier): string
    // `${PRESET_MARKET_LABELS[market]} → ${PRESET_COURIER_LABELS[courier]} 견본 매핑 받기(준비 중)`
  export const OFFER_DAY_KEY = 'oecc.offer_day.v1'
  export function recordOffer(now: Date, storage?: Storage): void     // Asia/Seoul 날짜(YYYY-MM-DD)만 적는다. 쓰기 예외는 삼킨다
  export function isOfferDay(now: Date, storage?: Storage): boolean   // 적힌 날짜가 now 의 Asia/Seoul 날짜와 같은가

apps/web/lib/excel/convert.ts
  export function suggestMapping(sourceHeaders: string[], targetHeaders: string[]): ColumnMapping
    // 시그니처 그대로. 계약: targetHeaders 에 '품목명', sourceHeaders 에 '상품명' 이 있으면 그 짝의 source 는 '상품명'
  export const EMPTY_SOURCE_LABEL = '비워 두기'   // 원본 열 선택 상자 맨 끝 선택지 글자, value 는 '' 이고 고르면 source null

apps/web/lib/preregister.ts
  export async function submitPreregistration(email: string, feature: PreregisterFeature,
    opts?: { timeoutMs?: number /* 기본 10000 */ }): Promise<PreregisterResult>
    // 요청 꼴 그대로(fields.feature 만 preset_mapping 일 수 있다). 성공하면 preregister_submit,
    // feature 가 multi_market 이면 그 뒤 multi_market_preregister, preset_mapping 이면 그 뒤 preset_preregister
  export function buildCommitBody(projectId: string, docId: string, email: string, feature: PreregisterFeature): unknown

apps/web/components/PresetOffer.tsx      // 새 파일. UX-i4-01 의 견본 매핑 안내 패널(preset_panel 이하 열 Key)
  export type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'
  export function PresetOffer(props: { market: Market; courier: Courier;
    onShown: (market: Market, courier: Courier) => void }): JSX.Element
    // 처음 그려질 때 onShown 한 번. 버튼을 누르면 track(preset_request) 뒤 form, 입력란 포커스.
    // 알림 받기: isValidEmail 거짓이면 invalid(요청 없음), 참이면 sending → submitPreregistration(email, 'preset_mapping')
    //   → ok 면 done, network 면 failed(입력값 유지, 다시 보내기). 라우팅·부모 상태를 건드리지 않는다

apps/web/components/ConvertScreen.tsx
  export function ConvertScreen(props: { direction: Direction }): JSX.Element
    // to_courier 이고 주문 엑셀이 ok 이며 올린 시점·짝 바꾼 시점의 needsPresetOffer 가 참이면
    // 파일 패널 아래(견본을 올린 뒤에는 열 맞추기 패널 아래)에
    //   <PresetOffer key={`${market}:${courier}:${uploadSeq}`} ... /> 를 그린다.
    // onShown: recordOffer(now) 를 하고, 마운트 동안 첫 부름에서만 track(preset_offer).
    // 변환 완료 순서는 2절 「지표」(offer_convert 는 mapping_source new 이고 isOfferDay(now) 일 때)

firestore.rules
  match /databases/{db}/documents/preregistrations/{id}
    allow create: if /* ADR-0001 6절 조건 그대로 */
                     && request.resource.data.feature in ['multi_market', 'bundle', 'preset_mapping']
    allow read, update, delete: if false
```

## 4. analytics-spec 1절 이벤트(원문)

### EVT-order-excel-courier-converter-i4-01 견본 매핑 안내를 봤다
instruments: MET-order-excel-courier-converter-i4-01, MET-order-excel-courier-converter-i4-03; event-name: preset_offer; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `market`·`courier`(그때 고른 짝).
세는 시점: `/` 에서 주문 엑셀을 올렸는데 고른 짝의 주문→택배 매핑이 이 브라우저에 저장돼 있지 않아 「<마켓> → <택배사> 견본 매핑 받기(준비 중)」 버튼이 처음 보일 때. 세는 범위는 페이지 로드 안의 화면 한 벌(`ConvertScreen` 마운트 하나)이다. 같은 페이지에서 다른 파일을 올리거나 다른 미저장 짝으로 바꿔 버튼이 다시 보여도 보내지 않는다. 버튼이 보일 때마다 이 브라우저 localStorage `oecc.offer_day.v1` 에 그날 날짜(Asia/Seoul)만 적는다(EVT-05 의 조건). 페이지를 새로 열면 다시 셀 수 있고 지표는 사용자 수로 센다.

### EVT-order-excel-courier-converter-i4-02 견본 매핑 받기를 눌렀다
instruments: MET-order-excel-courier-converter-i4-01, MET-order-excel-courier-converter-i4-02; event-name: preset_request; trigger-path: /; trigger: flow; conversion: true; collects: ga4_cookie

매개변수: `market`·`courier`(누른 버튼의 짝).
세는 시점: 버튼을 누른 순간 한 번. 누르면 버튼이 준비 중 안내로 바뀌어 같은 패널에서 다시 누를 수 없다. 다른 파일이나 짝으로 패널이 돌아오면 다시 누를 수 있고 그때마다 난다. North Star(MET-01)의 분자라 GA4 전환으로 표시한다.

### EVT-order-excel-courier-converter-i4-03 견본 매핑 알림 사전 등록을 했다
instruments: MET-order-excel-courier-converter-i4-02; event-name: preset_preregister; trigger-path: /; trigger: flow; conversion: false; collects: preregister_email

매개변수: `feature`(늘 `preset_mapping`).
세는 시점: 사전 등록 저장이 성공해 `preregister_submit`(`feature: preset_mapping`)을 보낸 바로 뒤 한 번 더. MET-02 분자 「`preregister_submit`(feature preset_mapping)을 보낸 사용자」 를 이벤트 이름만으로 세려고 둔 파생 이벤트다(이전 증분 `multi_market_preregister` 와 같은 방식). 이메일은 이벤트에 싣지 않는다.

### EVT-order-excel-courier-converter-i4-04 사전 등록을 했다
instruments: MET-order-excel-courier-converter-i4-02; event-name: preregister_submit; trigger-path: /; trigger: flow; conversion: true; collects: preregister_email

매개변수: `feature`.
세는 시점: 첫 증분과 같다. 사전 등록 저장이 성공한 직후 한 번. 이번 증분은 변환 화면의 견본 매핑 패널에서도 `feature: preset_mapping` 으로 난다. `/pricing` 의 `multi_market`·`bundle` 등록도 그대로 나서 trigger-path 는 이번 증분 자리인 `/` 로 적었다. 이전 증분부터 GA4 전환이라 전환 표시를 유지한다.

### EVT-order-excel-courier-converter-i4-05 견본 매핑 안내를 본 날 새 매핑으로 변환을 끝냈다
instruments: MET-order-excel-courier-converter-i4-03; event-name: offer_convert; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`·`market`·`courier`·`row_count`.
세는 시점: 변환을 마쳐 `convert_complete` 를 `mapping_source: new` 로 보낸 뒤, 이 브라우저의 `oecc.offer_day.v1` 날짜가 오늘(Asia/Seoul)이면 한 번. MET-03 분자 「안내를 본 사용자 가운데 같은 날 `convert_complete`(mapping_source new)를 보낸 사용자」 를 GA4 사용자 수로 그대로 세려는 파생 이벤트다(이전 증분 `locked_convert`·`import_convert` 와 같은 방식). `/reverse` 에서도 같은 조건이면 난다.

### EVT-order-excel-courier-converter-i4-06 변환을 끝냈다(결과 엑셀 내려받기 시작)
instruments: MET-order-excel-courier-converter-i4-03; event-name: convert_complete; trigger-path: /; trigger: flow; conversion: false; collects: ga4_cookie

매개변수: `direction`·`market`·`courier`·`row_count`·`mapping_source`.
세는 시점: 이전 증분과 같다. 변환 버튼으로 결과 엑셀 내려받기가 시작된 직후 한 번. 견본 매핑 패널을 눌렀든 아니든 사용자가 열을 맞춰 변환하면 `mapping_source` 는 new 다(AC-order-excel-courier-converter-i4-002).

analytics-spec 2절(원문 발췌): 동의 전에 생긴 이벤트(첫 방문에 주문 엑셀을 올린 사용자의 `preset_offer` 등)는 그 페이지 메모리에만 쥐었다가 수락하면 보내고 거절하거나 페이지를 떠나면 버린다. `oecc.offer_day.v1` 의 날짜 기록은 이벤트가 아니라 같은 브라우저의 판정 조건이라 동의와 상관없이 적고 서버로 보내지 않는다. 사전 등록 저장(이메일)은 GA4 동의와 상관없는 사용자 요청이다. 이메일은 사전 등록 commit 요청 본문에만 실린다. 이메일 입력은 `<form>` 제출이 아니라 버튼 클릭으로 보내 향상된 측정의 양식 이벤트(`form_id`)가 기대지 않는다.

## 5. 이 task 가 green 으로 만드는 TC

TC 원문 001·002·003·004·007·009·010 과 test-plan 1절은 `context/TASK-0d.md` 3절·2절에 글자 그대로 있다(같은 test-plan blob `134272e90b6dbf2facbf02652d3f42dd86626311`). 구현 판단에 쓰는 요지:

- TC-001: 견본 전 패널은 파일 패널 아래, 견본 뒤 문서 순서상 `i2:01.mapping_panel` 뒤. 다른 미저장 짝으로 다시 올려도 `preset_offer` 는 시험 전체에서 한 건. 저장 짝(저장한 짝 고르기·새 짝 만들기로 같은 짝)은 패널 없음.
- TC-002: 누른 뒤 경로 `/`, `preset_offer_button` 사라짐, `preset_note`·`email_input`(라벨 「이메일」, 포커스)·`email_submit`(「알림 받기」), 페이지 다시 그리기 없음(`window.__tc002` 유지), 이어서 변환 `convert_complete`(`mapping_source=new`, `row_count=20`).
- TC-003: commit 을 붙잡은 동안 「보내는 중」·`disabled`, 두 번 눌러도 commit 1건. 완료 문구 둘, 저장소 `feature: preset_mapping` 한 건, 순서 `preregister_submit` → `preset_preregister`, `multi_market_preregister` 0건. 형식 오류는 `email_error` 와 `aria-describedby`, 포커스 입력란, 요청 0건. 오프라인은 10초 안에 `send_error`·`retry_button`, 값 유지, 연결 뒤 다시 보내기로 한 건.
- TC-004: 이벤트 매개변수 키는 아홉 안, `preset_offer`·`preset_request` 는 `market`·`courier` 만. 셀 값·머리글·파일 이름이 든 요청 0건, 이메일이 든 요청은 commit POST 하나.
- TC-007: 「품목명에 넣을 열」 의 선택값이 상품명, 마지막 option 이 「비워 두기」(`value` 빈 문자열). 고르면 결과 품목명 열이 빈 칸이고 저장된 품목명 짝 `source` null.
- TC-009: `oecc.offer_day.v1` 은 패널이 보일 때 그날 날짜. `convert_complete`(new) 뒤 `offer_convert`. saved 변환에는 없음. 자정이 지나면 `/reverse` 변환에도 없음. 새 날 패널을 다시 보면 날짜가 바뀌고 `offer_convert` 가 난다.
- TC-010: `/reverse` 에는 패널 DOM 이 없다. to_market 만 저장된 짝은 패널이 보인다. 기타 짝 버튼 글자 「기타 마켓 → 기타 택배사 견본 매핑 받기(준비 중)」, `preset_offer` 는 한 건.

### TC-order-excel-courier-converter-i4-011 운영에서 견본 매핑 사전 등록이 저장되고 새 이벤트가 허용 매개변수로 잡히며 preset_request 가 전환이다(원문)
verifies: AC-order-excel-courier-converter-i4-003, AC-order-excel-courier-converter-i4-004; observes: EVT-order-excel-courier-converter-i4-01, EVT-order-excel-courier-converter-i4-02, EVT-order-excel-courier-converter-i4-03, EVT-order-excel-courier-converter-i4-04; oracle: device_manual; web-path: /; phase: post_deploy

- 전제: S6 가 운영에 배포했고 운영 측정 ID 로 GA4 에 이벤트와 전환을 걸었다. 운영 Firestore 규칙(`preset_mapping` 허용, ADR-0004 3절 Risks)·운영 측정 ID·전환 표시는 에뮬레이터와 시험 측정 ID 를 쓰는 자동 TC 가 볼 수 없다.
- 동작: GA4 관리 화면에서 `preset_request` 가 주요 이벤트(전환)인지 본다. 운영 `/` 에서 동의를 수락하고 표지 값만 담은 시험 엑셀로 저장하지 않은 짝을 골라 올린 뒤 견본 매핑 받기를 누르고 확인용 이메일로 알림 받기를 누른다. 개발자 도구 네트워크 탭과 GA4 실시간(DebugView)을 함께 본다. Firebase 콘솔에서 `preregistrations` 를 본다.
- 관측 결과: `preset_request` 가 전환이다. 패널이 「알림을 신청했어요」 로 바뀌고 콘솔에 그 이메일·`feature: preset_mapping` 문서가 한 건 생긴다. 실시간 보고서에 `preset_offer`·`preset_request`·`preregister_submit`·`preset_preregister` 가 보이고 수집 요청의 매개변수 키가 아홉 허용 키 밖에 없으며 시험 셀 값·이메일이 든 수집 요청이 없다. 서명에 이 사실과 확인 날짜만 적고 확인한 이메일 값은 적지 않는다. 확인용 문서는 사람이 콘솔에서 지운다.

## 6. 지금 Source 의 관련 사실(참고, 2026-11-18 epic root 기준)

- `apps/web/components/convert/MappingPanel.tsx` 는 원본 열 선택 상자 맨 앞에 `<option value="">{COMMON_COPY.blankOption}</option>`(「비워 두기」)를 둔다.
- `firestore.rules` 12행이 `request.resource.data.feature in ['multi_market', 'bundle']` 이다.
- `lib/excel/convert.ts` 의 `seoulDateString(now)` 가 Asia/Seoul `YYYY-MM-DD` 를 낸다. `lib/mapping-store.ts` 의 `recordLocked`·`recordImport` 가 같은 방식으로 날짜를 적는다.
