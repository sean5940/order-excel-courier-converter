# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0004-preset-offer-release-check.md` | `0cf672d95f06aa026e717c3a1be72529a56ffbfb` |
| Product `epics/order-excel-courier-converter-i4/test-plan.md` | `134272e90b6dbf2facbf02652d3f42dd86626311` |

## 2. ADR-0004 6절 공개 API 시그니처(원문)

경로는 Source 저장소 기준이고 앱 루트는 `apps/web` 이다. 여기 없는 심볼은 ADR-0001·0002·0003 6절 그대로다. 화면 요소는 이번 증분 `ux/keys.md` 의 Key 를 `data-ux-key` 로 단다(다시 올리지 않은 요소는 이전 증분 값).
기존 응답 타입에 필수 칸을 더하지 않는다. `AnalyticsEvent` 는 유니온 갈래를 더하고 `preregister_submit` 의 `feature` 타입을 넓힐 뿐이며 `ALLOWED_PARAM_KEYS` 는 그대로 아홉이다. 다만 `sanitizeParams` 의 `feature` 열거값을 통째로 견주는 단위 시험과 허용 키를 여섯으로 보는 인수 시험 `privacy.test.ts`(이전 증분 발견 TASK-0a PR #15)는 같은 증분에서 고친다. 앞의 것은 열거값을 늘리는 task 가, 뒤의 것은 QA 인수 시험 task 가 아홉 목록으로 옮긴다(AC-order-excel-courier-converter-i4-004). TC-order-excel-courier-converter-i3-001 의 품목명 `source: null` 단언은 2절 「품목명」 대로 사용자가 「비워 두기」 를 고르는 단계를 더해 QA 가 고친다.

```text
apps/web/lib/catalog.ts
  // MARKETS·COURIERS·라벨·Direction·Feature·pairLabel 그대로(Feature 는 'multi_market' | 'bundle' 그대로)
  export type PreregisterFeature = Feature | 'preset_mapping'
  export const PRESET_MARKET_LABELS: Record<Market, string>    // MARKET_LABELS 와 같고 other 만 '기타 마켓'
  export const PRESET_COURIER_LABELS: Record<Courier, string>  // COURIER_LABELS 와 같고 other 만 '기타 택배사'

apps/web/lib/preset.ts                  // 새 파일
  export function needsPresetOffer(store: MappingStoreV2 | null, market: Market, courier: Courier): boolean
    // store 가 null(저장 공간 막힘)이면 true. 아니면 getStoredMapping(store, pairId(market, courier), 'to_courier') === null
  export function presetButtonLabel(market: Market, courier: Courier): string
    // `${PRESET_MARKET_LABELS[market]} → ${PRESET_COURIER_LABELS[courier]} 견본 매핑 받기(준비 중)`
  export const OFFER_DAY_KEY = 'oecc.offer_day.v1'
  export function recordOffer(now: Date, storage?: Storage): void     // Asia/Seoul 날짜(YYYY-MM-DD)만 적는다. 쓰기 예외는 삼킨다
  export function isOfferDay(now: Date, storage?: Storage): boolean   // 적힌 날짜가 now 의 Asia/Seoul 날짜와 같은가

apps/web/lib/excel/convert.ts
  // MappingPair·ColumnMapping·findMissingColumns·convertRows·convertInChunks·writeWorkbook·resultFileName 그대로
  export function suggestMapping(sourceHeaders: string[], targetHeaders: string[]): ColumnMapping
    // 시그니처 그대로. 계약: targetHeaders 에 '품목명', sourceHeaders 에 '상품명' 이 있으면 그 짝의 source 는 '상품명'
  export const EMPTY_SOURCE_LABEL = '비워 두기'   // 원본 열 선택 상자 맨 끝 선택지 글자, value 는 '' 이고 고르면 source null

apps/web/lib/analytics.ts
  // ALLOWED_PARAM_KEYS 아홉·MappingSource·ExportPlace·ImportResult·track 그대로
  export type AnalyticsEvent =
    | /* ADR-0001·0002·0003 의 갈래 그대로. 단 preregister_submit 만 아래로 바뀐다 */
    | { name: 'preregister_submit'; params: { feature: PreregisterFeature } }
    | { name: 'preset_offer'; params: { market: Market; courier: Courier } }
    | { name: 'preset_request'; params: { market: Market; courier: Courier } }
    | { name: 'preset_preregister'; params: { feature: 'preset_mapping' } }
    | { name: 'offer_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  export function sanitizeParams(params: Record<string, unknown>): Record<string, string | number>
    // 시그니처 그대로. feature 열거값이 multi_market·bundle·preset_mapping 셋이 된다

apps/web/lib/preregister.ts
  // isValidEmail·PreregisterResult·buildCommitBody 꼴·newDocId 그대로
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

apps/web/scripts/release-check.mjs      // 새 파일. 배포 전 검사
  export function checkReleaseOutput(outDir: string, siteUrl: string | undefined):
    { ok: true; origin: string } | { ok: false; problems: { code: 'site_url_empty' | 'site_url_invalid' | 'origin_mismatch' | 'localhost_url'; file?: string; message: string }[] }
  // CLI: node scripts/release-check.mjs <outDir>
  //   siteUrl = process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL. 실패면 표준 오류에 message 줄들과 종료 1,
  //   통과면 표준 출력에 '운영 주소 <origin> 확인' 과 종료 0. console 을 쓰지 않는다

apps/web/lib/site.ts
  export function siteUrl(): string       // 그대로(SDLC_SITE_URL → SITE_BASE_URL → 'http://localhost:3000', 끝 '/' 없음)

firestore.rules
  match /databases/{db}/documents/preregistrations/{id}
    allow create: if /* ADR-0001 6절 조건 그대로 */
                     && request.resource.data.feature in ['multi_market', 'bundle', 'preset_mapping']
    allow read, update, delete: if false
```

## 3. ADR-0004 2절 해당 부분(원문)

- **기능 이름 나누기**: 잠긴 기능 버튼과 `/pricing` 의 `Feature`(`multi_market`·`bundle`)는 바꾸지 않는다. 사전 등록만 받는 넓은 타입 `PreregisterFeature = Feature | 'preset_mapping'` 을 새로 둔다. 그래서 `locked_feature_impression`·`price_view`·`featureFromQuery` 는 `preset_mapping` 을 받지 않고 `/pricing` 화면은 바뀌지 않는다(spec N절). `multi_market_preregister` 는 지금처럼 `feature` 가 `multi_market` 일 때만 난다(AC-order-excel-courier-converter-i4-003).
- **지표**(REQ-order-excel-courier-converter-i4-003, AC-order-excel-courier-converter-i4-004, analytics-spec): 이벤트는 여전히 `lib/analytics.ts` 의 `track` 하나로만 보낸다. `ALLOWED_PARAM_KEYS` 아홉은 그대로이고 `sanitizeParams` 의 `feature` 열거값에 `preset_mapping` 만 더한다. 새 이벤트는 spec 4절의 `preset_offer`·`preset_request` 와 판정용 파생 이벤트 `preset_preregister`·`offer_convert` 다.

## 4. ADR-0004 7절 CIC-0020 「환경」(원문)

- 명령: `cd apps/web && SDLC_SITE_URL=https://songjang-excel.web.app npm run build && rm -rf .ultra/out-release && mkdir -p .ultra && cp -R out .ultra/out-release && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
- 환경: ADR-0003 CIC-0015 와 같다(`.tool-versions` 의 Java 21, `firestore-debug.log` gitignore, vitest 안 playwright chromium 이 `out/` 정적 서버를 연다). 첫 빌드는 운영 주소를 넘긴 배포용 빌드라 `.ultra/out-release` 로 옮겨 두고, 둘째 빌드(에뮬레이터·시험 측정 ID, 운영 주소 없음)가 `out/` 을 채운다.

## 5. 지금 Source 의 관련 사실(참고, 2026-11-18 epic root 기준)

- `apps/web/package.json` 의 `build:acceptance` 는 `NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 next build` 하나다.
- `apps/web/components/convert/copy.ts` 에 `blankOption: '비워 두기'` 가 이미 있고 `MappingPanel.tsx` 는 그 선택지를 원본 열 선택 상자 맨 앞에 둔다. 맨 끝으로 옮기는 일은 TASK-1 이다.
- `lib/catalog.ts` 의 `MARKET_LABELS.other`·`COURIER_LABELS.other` 는 「기타」 다. 화면 버튼 글자만 「기타 마켓」·「기타 택배사」 를 쓰려고 `PRESET_*_LABELS` 를 따로 둔다.
