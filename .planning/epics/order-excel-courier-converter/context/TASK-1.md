# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 화면 문구·상태·UX Key 는 `brief.md` 4.1·4.2·4.4, 디자인 토큰은 brief 4.6 이다. 시험 공통 전략(GA4 수집 기록 방식 등)과 ADR-0001 6절 전체는 `context/TASK-0a.md` 1·4절에 있다.

## 1. 이 task 가 green 으로 만드는 TC 원문

원본: Product `epics/order-excel-courier-converter/test-plan.md` (git_blob `b4b2b1a31c4554eda08a7851537549bfc12bbaf9`)

### TC-order-excel-courier-converter-001 주문 엑셀이 택배사 양식으로 바뀌어 내려받아진다
verifies: AC-order-excel-courier-converter-001; observes: EVT-order-excel-courier-converter-01, EVT-order-excel-courier-converter-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트(localStorage 없음). GA4 수집 기록 준비. 주문 엑셀은 머리글 `주문번호·수취인명·수취인연락처·배송지주소·상품명` 에 20행이고 연락처가 모두 `010` 으로 시작하는 문자열 셀이다. 택배사 견본은 머리글 행만 있는 `받는분성명·받는분전화번호·받는분주소·고객주문번호·품목명` 이다. 페이지 시작 전에 `addInitScript` 로 `[data-ux-key="ux.order_excel_courier_converter.01.progress"]` 가 DOM 에 나타난 적이 있는지 기록하는 MutationObserver 를 단다.
- 동작: `/` 를 열고 동의를 수락한다. `01.market_select` 에서 스마트스토어, `01.courier_select` 에서 CJ대한통운을 고른다. `01.order_upload`·`01.template_upload` 로 두 파일을 올린다. `01.mapping_panel` 에서 받는분성명←수취인명, 받는분전화번호←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호 를 고르고 `01.convert_button` 을 누른다.
- 관측 결과: 진행 표시 기록이 참이다. 내려받은 파일의 첫 행이 견본 머리글 다섯과 같은 순서이고 데이터 행이 20개이며, 행 i 의 받는분전화번호 셀이 원본 행 i 의 연락처와 글자 그대로 같고 `0` 으로 시작하며 셀 타입이 문자열(`t: 's'`)이다. 고객주문번호·받는분성명·받는분주소도 같은 행 원본 값과 같다. 수집 기록에 `upload_view`(`ep.direction=to_courier`)와 `convert_complete`(`ep.direction=to_courier`, `ep.market=smartstore`, `ep.courier=cj`, `epn.row_count=20`, `ep.mapping_source=new`)가 각각 한 건 있다. 같은 페이지에 `01.privacy_note` 문구 「파일은 이 브라우저 안에서만 읽어요. 어디에도 보내지 않아요.」 와 서비스 이름 「송장 엑셀 변환기」 가 보인다(release.json `/` 스모크 문구).

### TC-order-excel-courier-converter-002 송장 회신 파일이 마켓 일괄 발송 양식으로 바뀐다
verifies: AC-order-excel-courier-converter-002; observes: EVT-order-excel-courier-converter-01, EVT-order-excel-courier-converter-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 회신 파일은 머리글 `고객주문번호·받는분성명·운송장번호` 에 20행이고 운송장번호가 모두 채워져 있다(행마다 다른 값). 마켓 견본은 머리글 행만 있는 `주문번호·택배사·송장번호` 다.
- 동작: `/reverse` 를 열고 동의를 수락한다. `02.market_select` 에서 쿠팡, `02.courier_select` 에서 한진을 고르고 `02.reply_upload`·`02.template_upload` 로 두 파일을 올린다. `02.mapping_panel` 에서 주문번호←고객주문번호, 송장번호←운송장번호 를 고르고 `02.convert_button` 을 누른다.
- 관측 결과: 내려받은 파일의 첫 행이 `주문번호·택배사·송장번호` 이고 데이터 행이 20개이며 행 i 의 (주문번호, 송장번호) 쌍이 회신 파일 행 i 의 (고객주문번호, 운송장번호) 와 글자 그대로 같다. 수집 기록에 `upload_view`(`ep.direction=to_market`)와 `convert_complete`(`ep.direction=to_market`, `ep.market=coupang`, `ep.courier=hanjin`, `epn.row_count=20`)가 있다. 페이지에 단계 탭 문구 「송장을 마켓 양식으로」 가 보인다(release.json `/reverse` 스모크 문구).

### TC-order-excel-courier-converter-003 저장된 매핑이 탭을 닫았다 다시 연 뒤 자동 적용된다
verifies: AC-order-excel-courier-converter-003; observes: EVT-order-excel-courier-converter-02; oracle: integration

- 전제: TC-001 과 같은 파일과 매핑으로 한 브라우저 컨텍스트에서 변환을 한 번 마쳤다. GA4 수집 기록 준비.
- 동작: 그 페이지를 닫고 같은 컨텍스트에서 새 페이지로 `/` 를 연다. 선택 상자는 건드리지 않고 같은 머리글의 다른 주문 엑셀(10행)만 `01.order_upload` 로 올린다. 택배사 견본은 올리지 않는다. `01.convert_button` 을 누른다.
- 관측 결과: 업로드 직후 `01.saved_notice` 가 보이고 문구가 「저장해 둔 열 맞춤을 불러왔어요」 이며 `01.mapping_panel` 은 보이지 않고 `01.convert_button` 이 눌릴 수 있는 상태다. `01.market_select`·`01.courier_select` 의 값이 스마트스토어·CJ대한통운이다. 내려받은 파일이 견본 머리글 순서의 10행이다. 이번 변환의 `convert_complete` 수집 기록에 `ep.mapping_source=saved` 가 있다.

### TC-order-excel-courier-converter-004 셀 값을 담은 요청과 허용 밖 이벤트 매개변수가 없다
verifies: AC-order-excel-courier-converter-004; observes: EVT-order-excel-courier-converter-02; oracle: integration

- 전제: 비운 브라우저 컨텍스트. GA4 수집 기록 준비. 주문 엑셀과 회신 파일의 셀 값은 이 TC 표지(`ORD-TC004-…`·`수취인TC004…`·`010-4004-…`·`TC004로 …`)를 쓴다. `page.on('request')` 로 페이지가 낸 모든 요청의 URL·헤더·본문을 기록한다.
- 동작: `/` 에서 동의를 수락하고 TC-001 과 같은 순서로 주문→택배 변환을 한 번 한다. 이어서 `/reverse` 로 가서 TC-002 와 같은 순서로 회신→마켓 변환을 한 번 한다.
- 관측 결과: 기록한 요청 가운데 URL(퍼센트 디코딩 뒤)이나 본문에 표지 셀 값(수취인 이름·전화·주소·주문번호) 가운데 하나라도 든 요청이 0건이다. 수집 기록의 모든 이벤트에서 `ep.`·`epn.` 매개변수 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature` 밖에 없다. 수집 기록에 `convert_complete` 가 두 건(direction to_courier·to_market) 있다.

### TC-order-excel-courier-converter-007 암호 걸린 주문 엑셀에 풀어 저장하는 안내가 보인다
verifies: AC-order-excel-courier-converter-007; oracle: integration

- 전제: 비운 브라우저 컨텍스트. 고정 파일 `apps/web/test/acceptance/fixtures/encrypted-smartstore.xlsx`(암호로 보호한 OOXML, 4절).
- 동작: `/` 에서 `01.order_upload` 로 그 파일을 올린다.
- 관측 결과: `01.locked_guide` 가 보이고 `01.locked_title` 문구가 「암호가 걸린 파일이에요」 이며 패널 안에 「엑셀에서 파일을 열고 암호를 넣어요.」·「암호 설정에서 암호를 지우고 .xlsx 형식으로 저장해요.」·「새로 저장한 파일을 여기에 다시 올려요.」 세 문장과 `01.reupload_button`(「파일 다시 올리기」)이 있다. `01.mapping_panel`·`01.convert_button` 이 DOM 에 보이지 않고, 택배사 견본까지 올려도 5초 동안 download 이벤트가 0건이다.

### TC-order-excel-courier-converter-008 읽을 수 없는 파일·빈 파일·빠진 열에 원인과 다시 올리기가 보인다
verifies: AC-order-excel-courier-converter-008; oracle: integration

- 전제: 비운 브라우저 컨텍스트. 입력 셋: (가) 글자 몇 줄을 담은 `orders.txt`, (나) 주문 엑셀 머리글만 있고 데이터 행이 0인 .xlsx, (다) TC-001 매핑으로 한 번 변환해 저장한 뒤 올릴, `수취인연락처` 열을 뺀 주문 엑셀 5행.
- 동작과 관측 결과:
  1. `/` 에서 (가) 를 `01.order_upload` 로 올린다. `01.error_panel` 이 보이고 `01.error_title` 이 「엑셀 파일이 아니에요」 이며 `01.reupload_button` 이 보인다.
  2. `01.reupload_button` 으로 (나) 를 올린다. `01.error_title` 이 「주문 행이 없어요」 다.
  3. 새 컨텍스트에서 TC-001 과 같은 변환을 한 번 마친 뒤 (다) 를 `01.order_upload` 로 올린다. `01.error_title` 이 「필요한 열을 찾지 못했어요」 이고 `01.error_panel` 글자에 「수취인연락처」 가 든다.
  4. 1~3 각각에서 `01.mapping_panel`·`01.convert_button` 이 보이지 않고 택배사 견본을 올려도 5초 동안 download 이벤트가 0건이다.

### TC-order-excel-courier-converter-009 첫 변환 다음 날부터 7일 안의 저장 매핑 변환에만 재변환 이벤트가 난다
verifies: AC-order-excel-courier-converter-003; observes: EVT-order-excel-courier-converter-03; oracle: integration

- 전제: 브라우저 컨텍스트 시간대 `Asia/Seoul`. Playwright `page.clock` 으로 시계를 2026-12-01 10:00(KST)에 둔다. GA4 수집 기록 준비.
- 동작과 관측 결과:
  1. TC-001 과 같은 변환(새 매핑)을 한다. `repeat_convert` 수집 기록이 0건이다.
  2. 같은 날 21:00 으로 시계를 옮기고 저장된 매핑으로(고치지 않고) 다시 변환한다. `convert_complete`(`ep.mapping_source=saved`)는 나지만 `repeat_convert` 는 0건이다(첫 변환 날 당일).
  3. 2026-12-02 09:00 으로 옮겨 저장된 매핑으로 변환한다. `repeat_convert` 가 한 건이고 매개변수가 `ep.direction=to_courier`·`ep.market=smartstore`·`ep.courier=cj`·`epn.row_count=20` 이며 `convert_complete` 뒤에 기록된다.
  4. 2026-12-02 10:00 에 `01.edit_mapping` 으로 열 하나를 바꿔 변환한다. `convert_complete` 가 `ep.mapping_source=new` 이고 `repeat_convert` 는 이 단계에서 늘지 않는다.
  5. 2026-12-10 09:00(첫 변환 다음 날부터 7일이 지난 날)으로 옮겨 저장된 매핑으로 변환한다. `repeat_convert` 는 이 단계에서 늘지 않는다.

### TC-order-excel-courier-converter-011 운영 GA4 스트림에서 허용 밖 매개변수가 나가지 않는다
verifies: AC-order-excel-courier-converter-004; observes: EVT-order-excel-courier-converter-01, EVT-order-excel-courier-converter-02, EVT-order-excel-courier-converter-05; oracle: device_manual; web-path: /, /reverse, /pricing; phase: post_deploy

- 전제: S6 가 운영에 배포했고 운영 측정 ID 로 GA4 에 이벤트를 걸었다. 운영 웹 스트림의 향상된 측정 설정은 시험 측정 ID 를 쓰는 TC-004 가 볼 수 없다(ADR-0001 3절 Risks 첫 줄).
- 동작: GA4 관리 화면에서 운영 웹 스트림의 향상된 측정이 꺼져 있는지 본다. 운영 `/` 와 `/reverse` 에서 동의를 수락하고 시험용 파일로 변환을 한 번씩 하고 `/pricing` 을 연다. 브라우저 개발자 도구 네트워크 탭과 GA4 실시간(DebugView) 보고서를 함께 본다.
- 관측 결과: 향상된 측정이 꺼져 있다. 운영에서 나간 수집 요청의 이벤트 매개변수 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature` 밖에 없고(`percent_scrolled`·`file_name`·`form_id`·`link_url` 이 없다) 시험 파일의 셀 값이 든 요청이 없다. `upload_view`·`convert_complete`·`price_view` 가 실시간 보고서에 보인다.

## 2. ADR-0001 2절 해당 부분

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- **변환**: SheetJS 를 CDN 배포본 `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` 로 고정한다. npm 레지스트리의 `xlsx@0.18.5` 는 알려진 취약점(프로토타입 오염 CVE-2023-30533, ReDoS CVE-2024-22363)이 고쳐지지 않은 판이라 쓰지 않는다. 읽을 때는 셀의 표시 문자열(`raw: false`, 빈 칸은 `''`)을 쓰고 쓸 때는 모든 셀을 문자열 셀(`t: 's'`, 서식 `@`)로 만든다. 그래서 `010…` 전화번호의 앞자리 0 이 남는다(AC-001).
- **입력 오류**(AC-007·008): 파일을 SheetJS 로 열기 전에 CFB 컨테이너에 `EncryptionInfo`·`EncryptedPackage` 가 있는지 보고, SheetJS 가 암호 오류를 던져도 `encrypted` 로 분류한다. 엑셀로 읽히지 않으면 `not_excel`, 머리글 아래 행이 0 이면 `no_rows`, 저장한 매핑의 원본 열이 없으면 `missing_columns`(빠진 열 이름 목록)다. 어느 오류든 변환 함수를 부르지 않아 결과 파일이 생기지 않는다. 암호를 브라우저에서 푸는 기능은 다음 증분이다(spec 6절).
- **매핑 저장**(AC-003): 방향마다 localStorage 키 하나(`oecc.mapping.v1.to_courier`·`oecc.mapping.v1.to_market`)에 마켓·택배사·원본 머리글·견본 머리글·짝 목록을 JSON 으로 둔다. 다른 마켓·택배사 짝으로 변환하면 덮어쓴다(spec N. Notes 무료 범위). 화면을 열면 저장한 짝으로 선택 상자를 채우고, 고른 짝이 저장본과 같고 올린 파일 머리글에 저장한 원본 열이 모두 있으면 매핑을 그대로 적용한다(saved). 셀 값은 저장하지 않는다.
- **진행 표시**(AC-001): 변환은 500행씩 끊어 돌며 사이마다 이벤트 루프에 양보하고 처리 행 수를 알린다. 끝나면 Blob URL 과 `<a download>` 로 내려받기를 시작하고 바로 그 자리에서 `convert_complete` 를 보낸다.
- **GA4 자동 수집 차단**: 향상된 측정(스크롤·파일 내려받기·양식 상호작용·외부 링크)은 허용 목록 밖 매개변수(`percent_scrolled`·`file_name`·`form_id` 등)를 보낸다. 운영 웹 스트림에서 향상된 측정을 끈다(N절). 코드에서도 기대지 않게 내려받기는 확장자 없는 Blob URL 로 하고 사전 등록은 `<form>` 제출 대신 버튼 클릭(엔터 키는 같은 처리로 잇는다)으로 보낸다.
- **검색 노출**(발췌): 정적 내보내기라 `/`·`/reverse`·`/pricing` 의 제목·안내 문구가 HTML 본문에 들어간다. 페이지 껍데기는 서버 컴포넌트로 두고 파일 올리기·매핑만 클라이언트 컴포넌트로 둔다.

## 3. ADR-0001 6절 이 task 가 채우는 시그니처

원본: 같은 파일 (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`). 6절 전체는 `context/TASK-0a.md` 4절이다.

```text
apps/web/lib/excel/read.ts
  export type SheetData = { fileName: string; headers: string[]; rows: string[][] }
  export type ReadError =
    | { kind: 'not_excel' }
    | { kind: 'encrypted' }
    | { kind: 'no_rows' }
  export type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: ReadError }
  export function isEncryptedWorkbook(data: ArrayBuffer): boolean
  export function parseDataFile(data: ArrayBuffer, fileName: string): ReadResult          // 주문 엑셀·송장 회신 파일. 행 0 이면 no_rows
  export function parseTemplateFile(data: ArrayBuffer, fileName: string):
    { ok: true; headers: string[] } | { ok: false; error: Exclude<ReadError, { kind: 'no_rows' }> }  // 견본은 머리글 행만 있어도 된다
  export async function readFile(file: File, as: 'data'): Promise<ReadResult>
  export async function readFile(file: File, as: 'template'): Promise<ReturnType<typeof parseTemplateFile>>

apps/web/lib/excel/convert.ts
  export type MappingPair = { target: string; source: string | null }   // target 은 견본 머리글, source 는 원본 머리글(null 이면 빈 칸)
  export type ColumnMapping = { sourceHeaders: string[]; targetHeaders: string[]; pairs: MappingPair[] }
  export function suggestMapping(sourceHeaders: string[], targetHeaders: string[]): ColumnMapping
  export function findMissingColumns(mapping: ColumnMapping, sourceHeaders: string[]): string[]
  export function convertRows(sheet: SheetData, mapping: ColumnMapping): string[][]      // 첫 행은 targetHeaders, 이후 원본 행 순서 그대로
  export async function convertInChunks(sheet: SheetData, mapping: ColumnMapping,
    onProgress: (done: number, total: number) => void, chunkSize?: number /* 기본 500 */): Promise<string[][]>
  export function writeWorkbook(aoa: string[][]): Uint8Array                              // .xlsx, 모든 셀 t:'s' 서식 '@'
  export function resultFileName(direction: Direction, now: Date): string                 // 예: 택배사업로드_20261116.xlsx, 마켓발송_20261116.xlsx

apps/web/lib/download.ts
  export function downloadBytes(bytes: Uint8Array, fileName: string): void               // Blob URL + <a download>

apps/web/lib/mapping-store.ts
  export type SavedMapping = { version: 1; direction: Direction; market: Market; courier: Courier;
    mapping: ColumnMapping; savedAt: string }
  export function mappingStorageKey(direction: Direction): string                         // 'oecc.mapping.v1.' + direction
  export function loadMapping(direction: Direction, storage?: Storage): SavedMapping | null  // 깨진 JSON·다른 version 은 null
  export function saveMapping(entry: SavedMapping, storage?: Storage): void                // 그 방향의 이전 값을 덮어쓴다
  export type SavedMatch =
    | { kind: 'none' }
    | { kind: 'applied'; mapping: ColumnMapping }
    | { kind: 'missing'; columns: string[] }
  export function matchSaved(saved: SavedMapping | null, market: Market, courier: Courier,
    sourceHeaders: string[]): SavedMatch
  export const FIRST_CONVERT_KEY = 'oecc.first_convert.v1'
  export function recordConvert(now: Date, storage?: Storage): { isRepeatWithin7Days: boolean }
    // 첫 변환 날(Asia/Seoul 날짜)을 한 번 적고, now 가 그 다음 날부터 7일 안이면 true

apps/web/components/ConvertScreen.tsx
  export function ConvertScreen(props: { direction: Direction }): JSX.Element
    // UX-01(to_courier)·UX-02(to_market) 의 상태 empty·default·loading·error·locked·saved 를 그린다

apps/web/app/page.tsx              // '/', <ConvertScreen direction="to_courier" />, 열리면 upload_view
apps/web/app/reverse/page.tsx      // '/reverse', <ConvertScreen direction="to_market" />, 열리면 upload_view
```

이 task 가 부르는 TASK-0a 의 함수: `track(event: AnalyticsEvent)`(`lib/analytics.ts`), 타입 `Direction`·`Market`·`Courier`·`MARKET_LABELS`·`COURIER_LABELS`(`lib/catalog.ts`).

## 4. 지표 이벤트 명세 EVT-01·02·03 세는 시점

원본: Product `epics/order-excel-courier-converter/analytics-spec.md` (git_blob `64afb515f6f6b964728a37a1581954ea2a967815`)

- EVT-01 `upload_view`: 매개변수 `direction`(`/` 는 to_courier, `/reverse` 는 to_market). 세는 시점: `/` 나 `/reverse` 를 연 페이지 보기마다 한 번. 쿠키 동의 전에 열렸으면 그 페이지 메모리에 쥐었다가 수락하면 보낸다. 거절하면 버린다.
- EVT-02 `convert_complete`: 매개변수 `direction`·`market`·`courier`·`row_count`·`mapping_source`. 세는 시점: 변환 버튼으로 결과 엑셀 내려받기가 시작된 직후 한 번(spec 4절). `/reverse` 에서도 같은 이벤트가 direction to_market 으로 난다.
- EVT-03 `repeat_convert`: 매개변수 `direction`·`market`·`courier`·`row_count`. 세는 시점: `convert_complete` 의 `mapping_source` 가 saved 이고, 이 브라우저에 적힌 첫 변환 날(Asia/Seoul 날짜, localStorage `oecc.first_convert.v1`)의 다음 날부터 7일 안일 때 `convert_complete` 바로 뒤에 한 번 더 보낸다. 첫 변환 날 자체는 이벤트에 싣지 않는다.
