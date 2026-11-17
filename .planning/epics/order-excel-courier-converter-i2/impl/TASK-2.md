<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i2
task-id: TASK-2
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 매핑 관리 화면·사전 등록 파생 이벤트·검색 노출과 통합 확인

## 판정 요약

- 만드는 것: `/mappings` 화면(서버 컴포넌트 머리 + 클라이언트 목록·줄 안 고치기·줄 안 지우기·빈 상태·저장 공간 오류), `submitPreregistration` 의 `multi_market_preregister` 파생 이벤트, `/` 제목·설명의 「스마트스토어 주문 엑셀 비밀번호」. 화면 명세(brief 4.3 문구·상태·Key 표)가 있는 UI task 다. batch 6개.
- UX 요지와 다르게 간 곳: 없음. 문구·Key 는 brief 4.3 표 그대로다.
- 지금 판정할 것(brief 에 근거가 없어 이 문서가 정한 기본값):
  1. 지우기 저장 실패(저장 공간 막힘): 4.3 은 고치기 저장 실패만 적었다. 지우기도 같은 이유로 실패하면 확인 영역 안에 같은 오류 제목·설명을 보이고 확인을 열어 둔다.
  2. 줄 순서: 짝은 `listPairs` 순서(마지막으로 쓴 순서), 한 짝 안의 두 방향은 `savedAt` 늦은 쪽이 먼저다.
  3. 02 방향(to_market) 고치기 패널은 변환 화면 02 와 같이 `marketVisibleTargets` 로 보이는 대상 열만 보이고(보이지 않는 열의 source 는 그대로 저장), 대상 열 수도 그 보이는 열 수다. 4.3 은 「대상 열마다 한 줄」 이라고만 썼다.
  4. 고치기 선택지에 「비워 두기」(`COMMON_COPY.blankOption`)를 더한다. 4.3 은 「머리글 목록」 만 적었으나 저장된 source 가 null 인 열을 보일 선택지가 필요하다.
  5. 서비스 이름 「송장 엑셀 변환기」 는 `<h1>` 이 아니라 머리 줄의 일반 글자다. `<h1>` 은 화면 제목 하나여야 한다(`seo_static` `page_h1_not_one`).
  6. 변환 화면 링크 Key 는 `03.back_link`·`03.empty_link` 둘 다 `/` 로 가는 `next/link` 다.
  7. 짝·방향이 다른 탭에서 먼저 지워져 `updatePairMapping` 이 `not_found` 를 돌려주면 저장소를 다시 읽어 목록을 새로 그린다(문구 없음).
- 남은 위험: V1·V2 인수 시험은 에뮬레이터(Java)·크로미엄·gtag 인터넷이 필요해 `gate_verify.sh` 가 돌리지 않는다(메인이 따로 시도한다). V6 은 `device`(사람이 PR 에 사진을 붙인다). V8(TC-013)은 `out-of-scope`(운영 배포 뒤 사람 서명). 개인 정보 보호 창의 저장 공간 오류는 자동 TC 가 없어 단위 시험(reducer)으로만 본다. `analytics.ts` 유니온에 `multi_market_preregister` 가 이미 있어(17줄) 막히지 않는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1(시험 층): `apps/web` 에 vitest 설정 파일이 없어 기본 node 환경이고 jsdom·testing-library 도 없다(`package.json` 의존성 확인). `widget` 게이트가 없다. 화면 판정(행 목록·고치기 값·지우기 결과·빈·오류 갈래)은 `components/mappings/state.ts` 의 순수 reducer·선택자로 뽑아 `unit`(`state.test.ts`)으로, DOM 에 닿는 동작은 인수 시험 `i2-mappings.test.ts`(`integration`)로 본다. 컴포넌트(`.tsx`)는 DOM 시험을 새로 만들지 않는다.
- A2(저장본 API): 목록·고치기·지우기는 TASK-1 이 채운 `loadStore`·`listPairs`·`updatePairMapping`·`deletePairMapping`·`pairLabel` 만 쓴다(`lib/mapping-store.ts`·`lib/catalog.ts` Read 로 확인). `updatePairMapping(id, direction, pairs)` 는 `savedAt` 을 지금 시각으로 바꾸고 `lastUsedAt` 은 건드리지 않는다(TASK-1 A7). 이 task 는 두 파일을 고치지 않는다. 결함을 찾으면 PR 에 적는다.
- A3(reducer 가 저장 결과를 받는다): reducer 가 `loadStore`·`updatePairMapping`·`deletePairMapping` 의 반환값을 액션 페이로드로 직접 받아 `ok`·`storage_unavailable`·`not_found` 를 가른다. 화면은 저장소를 부르고 결과를 dispatch 할 뿐이라 `storage_unavailable` 갈래가 node 에서 시험된다. 시험은 모듈을 모킹하지 않고 `Map` 으로 만든 가짜 `Storage` 를 함수의 `storage` 인자로 넘긴다(쓰기 실패는 `setItem` 이 던지는 가짜).
- A4(렌더 시점): `MappingsScreen` 은 `'use client'` 이고 첫 렌더(정적 HTML 포함)는 `loading` 이라 빈 자리 표시만 낸다. 저장본은 `useEffect` 에서 읽는다. 서버와 클라이언트 첫 그림이 같아 하이드레이션 불일치가 없다. `loading`·`offline` 은 명세가 `na` 라 따로 그리지 않는다.
- A5(컨테이너 대안): 고치기 패널과 지우기 확인은 목록 줄 안에서 펼친다(UXDR-0003). 대화 상자·바텀시트는 같은 결정이 배제했다(지우기는 대화 상자 없이 줄 안 확인, task 2절). 별도 라우트(`/mappings/edit`)는 한 번에 한 줄만 펼친다는 명세와 인수 시험의 「저장 뒤 edit_panel 이 사라진다」 흐름에 이득이 없고 줄 상태를 URL 로 옮겨야 해 배제한다.
- A6(Key 와 선택자): 요소는 `data-ux-key="ux.order_excel_courier_converter_i2.03.<element>"` 로 단다. 인수 시험(`i2-mappings.test.ts`·`support/ui.ts`)이 정한 규칙을 지킨다. `edit_button`·`delete_button`·`edit_panel`·`delete_confirm`·`keep_button`·`confirm_delete_button` 은 `mapping_row` 안에 있어야 한다(`clickInRow`). `chooseMapping` 이 쓰는 고치기 행은 「선택 상자 하나만 품은 가장 큰 조상」 이고 그 안 선택 상자 밖 글자 중 대상 열 이름과 정확히 같은 글자 노드가 있어야 한다. 그래서 대상 열 칩은 글자 노드 하나(`{target}`)로 두고 선택지 글자는 「열 문자 + 공백 + 머리글」(`columnLetter`)이다. `save_button`·`cancel_button`·고치기 안내 문장은 `edit_panel` 안에 둔다(저장하면 패널과 함께 사라진다). 한 번에 한 줄만 펼치므로 `edit_panel`·`delete_confirm`·`error_panel` 은 화면에 하나뿐이고 `clickKey`·`expectText` 가 단일 요소를 가리킨다.
- A7(줄 글자): 인수 시험은 `mapping_row` 를 「짝 이름 + 방향」 글자로 가린다. 줄 안 다른 글자(지우기 설명·고치기 안내·오류 설명)에 「주문을 택배 양식으로」·「송장을 마켓 양식으로」 가 들면 TC-007 의 「그 글자가 든 줄 수 0」 이 어긋난다. 4.3 문구 표 글자 그대로 쓰면 겹치지 않는다(대조함).
- A8(토큰): `app/globals.css` 에 4.6 DESIGN.md 색·반경·글자 크기 토큰이 이미 있다(`--color-error`·`--color-tape`·`--radius-panel` 등 Read 로 확인). 새 색·토큰을 들이지 않는다. 오류 색(`text-error`·`border-error`)은 지우기 확인 버튼(과 오류 패널 제목·아이콘)에만 쓴다. 노란 테이프는 대상 열 칩에만 쓴다. 그림자 없음, 패널은 hairline 1px 테두리, 자식 반경이 부모보다 작다(패널 12 > 버튼 10 > 입력란 8 > 칩 4).
- A9(변환 화면 재사용): `columnLetter`(`components/convert/state.ts`)와 `COMMON_COPY`(`components/convert/copy.ts`: `navOrder`·`navReverse`·`blankOption`)를 import 해서만 쓴다. 두 파일은 TASK-1 소유라 고치지 않는다. 칩+선택 상자 행 마크업은 `MappingPanel` 의 것을 새 파일에 다시 쓴다(그 파일을 고치지 않으려는 비용이다).
- A10(이벤트): `AnalyticsEvent` 유니온에 `{ name: 'multi_market_preregister'; params: { feature: 'multi_market' } }` 가 이미 있다(`lib/analytics.ts` 17줄 Read). `feature === 'multi_market'` 가드 안에서 `feature` 가 좁혀져 타입이 맞는다. 허용 매개변수 키 여섯은 바꾸지 않는다.
- A11(검색 노출): `/` 는 `app/page.tsx` 가 `pageMetadata('home')` 를 내보내므로 `lib/seo.ts` 의 `PAGE_COPY.home` 만 고친다. `PAGE_COPY.home.description` 은 `JsonLd`·`app/llms.txt/route.ts` 도 읽어 두 곳에 같은 문장이 따라간다(파일은 고치지 않는다). `/mappings` 의 `metadata`(noindex·follow)는 TASK-0a 가 둔 그대로다. `sitemap.ts` 는 `SITE_PATHS` 키만 돌므로 `/mappings` 가 들어가지 않는다.

## 2. 영향 파일

실재를 Read·Grep·ls 로 확인했다(qmd 색인이 0건이라 출처는 `read`). graphify MCP 는 연결 실패(`CONNECTION_CLOSED`)라 쓰지 못했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/preregister.ts` | 수정 | `submitPreregistration` 성공 분기(`track(preregister_submit)` 뒤)에 `feature === 'multi_market'` 일 때만 `track(multi_market_preregister)` 를 한 번 더 보낸다. 시그니처는 그대로 | read |
| `apps/web/lib/preregister.test.ts` | 수정 | multi_market 성공은 두 이벤트가 이 순서로 한 번씩, bundle 성공·실패(network·invalid_email)는 파생 이벤트 0건 | read |
| `apps/web/lib/seo.ts` | 수정 | `PAGE_COPY.home` 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 를 더한다 | read |
| `apps/web/lib/seo.test.ts` | 수정 | `/` 제목·설명(`PAGE_COPY`·`pageMetadata('home')`)에 그 검색어가 들고 `/reverse`·`/pricing` 에는 없다. 사이트맵 경로에 `mappings` 가 없다 | read |
| `apps/web/app/mappings/page.tsx` | 수정 | metadata 는 그대로 두고 서버 컴포넌트 머리(`back_link`·`screen_title`·`storage_note`)를 정적 HTML 로 더한다. 지금은 `<MappingsScreen />` 만 돌려준다 | read |
| `apps/web/components/MappingsScreen.tsx` | 수정 | 빈 `<div />` 스텁을 `useReducer`·저장소 호출·목록·빈 상태·오류 패널로 채운다 | read |
| `apps/web/components/mappings/copy.ts` | 신규 | 4.3 문구와 `mappingsKey(element)` 헬퍼(`ux.order_excel_courier_converter_i2.03.` 접두), 방향 라벨. 서버 머리와 클라이언트 컴포넌트가 함께 import 한다 | read |
| `apps/web/components/mappings/state.ts` | 신규 | 순수 상태: `MappingsState`·`reducer`·`listRows`·`editRows`·`editedPairs`·`viewOf` | read |
| `apps/web/components/mappings/state.test.ts` | 신규 | 행 목록·순서·열 수, 빈·오류 갈래, 고치기 열기·값 바꾸기·저장 성공·저장 실패·`not_found`, 지우기 열기·그대로 두기·지우기 성공(두 방향·마지막 짝)·지우기 실패 | read |
| `apps/web/components/mappings/StorageErrorPanel.tsx` | 신규 | 목록 자리와 펼친 줄 안에서 같이 쓰는 오류 패널(`error_panel`·`error_title`) | read |
| `apps/web/components/mappings/MappingRow.tsx` | 신규 | 목록 줄(`mapping_row`): 짝 이름·방향·열 수·고치기·지우기 버튼과 펼친 자식 | read |
| `apps/web/components/mappings/DeleteConfirm.tsx` | 신규 | 줄 안 지우기 확인(`delete_confirm`·`delete_question`·`confirm_delete_button`·`keep_button`) | read |
| `apps/web/components/mappings/EditPanel.tsx` | 신규 | 고치기 패널(`edit_panel`): 칩+선택 상자 행, 안내, `save_button`·`cancel_button` | read |

읽기만 하는 파일(고치지 않는다): `lib/mapping-store.ts`·`lib/catalog.ts`·`lib/excel/convert.ts`(`MappingPair`·`ColumnMapping`·`marketVisibleTargets`)·`lib/analytics.ts`·`components/convert/copy.ts`·`components/convert/state.ts`·`app/globals.css`·`app/sitemap.ts`·`app/llms.txt/route.ts`·`test/acceptance/i2-mappings.test.ts`·`test/acceptance/support/ui.ts`.

**손대지 말 것**: `lib/mapping-store.ts`·`lib/excel/**`(TASK-1, 결함을 찾으면 PR 에 적는다), `lib/analytics.ts`·`lib/consent.ts`, `components/convert/**`·`ConvertScreen`·`PasswordPanel`(TASK-1 의 변환 화면과 저장본), `PricingScreen`·`PreregisterForm`(화면과 Key 그대로), `apps/web/test/**`(인수 시험·support·fixtures, QA 소유), `.github/**`, `app/sitemap.ts`·`app/llms.txt/route.ts`·`app/page.tsx`·`app/reverse/**`·`app/pricing/**`, `app/layout.tsx`·`SiteFooter`(바닥 법적 링크), `package.json` 의존성. `/mappings` 에 FAQ·JSON-LD 를 두지 않는다.

## 3. Commit 로드맵

batch 하나가 commit 하나다. 모든 commit 메시지 끝에 `Refs: TASK-2`. 게이트(전체): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i2`(`tsc`·`eslint`·`vitest` 단위·`build`). batch 중간은 같은 명령에 `--only <시험 파일>` 을 붙이고(경로는 저장소 루트 기준), 커밋 전 마지막 한 번은 `--only` 없이 돌린다. 인수 시험은 래퍼가 돌리지 않는다(V1 절 참고).
요청 권장안(비화면 1·화면 1)을 책임 단위로 나눴다: 비화면은 이벤트(1)와 검색어(2)가 다른 책임이라 둘이고, 화면은 서버 머리(3)·읽기 목록(4)·지우기(5)·고치기(6)로 batch 마다 화면에 보이는 변화가 하나다. 모든 batch 가 파일 5개 이하다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 여러 마켓 합치기 사전 등록 파생 이벤트 | `apps/web/lib/preregister.ts`, `apps/web/lib/preregister.test.ts` | `--only apps/web/lib/preregister.test.ts`, 전체 게이트 |
| 2 | `/` 검색어 | `apps/web/lib/seo.ts`, `apps/web/lib/seo.test.ts` | `--only apps/web/lib/seo.test.ts`, 전체 게이트 |
| 3 | `/mappings` 서버 머리와 문구 | `apps/web/app/mappings/page.tsx`, `apps/web/components/mappings/copy.ts` | 전체 게이트, `out/mappings/index.html` 에 `저장한 열 맞춤`·`noindex` 확인, `ui_lint.py` |
| 4 | 저장한 열 맞춤 목록·빈 상태·저장 공간 오류 | `apps/web/components/mappings/state.ts`, `apps/web/components/mappings/state.test.ts`, `apps/web/components/mappings/StorageErrorPanel.tsx`, `apps/web/components/mappings/MappingRow.tsx`, `apps/web/components/MappingsScreen.tsx` | `--only apps/web/components/mappings/state.test.ts`, 전체 게이트, `ui_lint.py` |
| 5 | 줄 안 지우기 확인 | `apps/web/components/mappings/state.ts`, `apps/web/components/mappings/state.test.ts`, `apps/web/components/mappings/DeleteConfirm.tsx`, `apps/web/components/mappings/MappingRow.tsx`, `apps/web/components/MappingsScreen.tsx` | `--only` 상태 시험, 전체 게이트, 인수 TC-007 |
| 6 | 줄 안 고치기 패널 | `apps/web/components/mappings/state.ts`, `apps/web/components/mappings/state.test.ts`, `apps/web/components/mappings/EditPanel.tsx`, `apps/web/components/mappings/MappingRow.tsx`, `apps/web/components/MappingsScreen.tsx` | `--only` 상태 시험, 전체 게이트, 인수 TC-006, 마무리 V1~V7 |

### batch 상세

공통: 새 문구는 brief 4.3 「보이는 문구」 표 글자 그대로, Key 는 `uxkey:` 를 뗀 값. 색 리터럴·`...`·이모지·영문 대문자 라벨·버튼 끝 화살표 금지(`ui_lint`). 아이콘은 `lucide-react` 선 아이콘(`strokeWidth={1.75}`, `aria-hidden`) 하나만 쓴다. 터치 대상은 `min-h-11`. 간격은 4 단위 스케일.

1. `submitPreregistration` 의 `track({ name: 'preregister_submit', params: { feature } })` 바로 아래에 `if (feature === 'multi_market') track({ name: 'multi_market_preregister', params: { feature } })`. 실패 경로(`invalid_email`·응답 실패·`catch`)는 그대로라 어느 이벤트도 안 난다. 시험(`preregister.test.ts`, 기존 `fetchMock`·`track` 모킹 틀을 이어 쓴다): ① multi_market 성공 → `track` 이 정확히 두 번이고 첫 호출 `{preregister_submit, {feature:'multi_market'}}`·둘째 `{multi_market_preregister, {feature:'multi_market'}}`(순서 단언은 `mock.calls`), ② bundle 성공 → `multi_market_preregister` 호출 0건(기존 bundle 시험의 `toHaveBeenCalledTimes(1)` 도 그대로 통과), ③ multi_market 인데 commit 응답이 실패 → `track` 0건, ④ multi_market 인데 이메일이 잘못 → `track` 0건. 이메일 값이 이벤트 인자에 없음은 `JSON.stringify(calls)` 에 이메일이 없다는 단언으로 본다(TC-011 3단계).
2. `PAGE_COPY.home.title` 을 `송장 엑셀 변환기 - 스마트스토어 주문 엑셀 비밀번호 풀고 택배사 양식으로`, `description` 을 `스마트스토어 주문 엑셀 비밀번호가 걸려 있어도 이 브라우저에서 열어 CJ대한통운·우체국·한진·로젠·롯데 송장 양식으로 바꿔요. 파일과 암호는 브라우저 안에서만 써요.` 꼴로 바꾼다(문장은 워커가 자연스럽게 다듬되 「스마트스토어 주문 엑셀 비밀번호」 열 글자가 한 덩어리로 제목·설명에 다 든다. 제목에 `SERVICE_NAME` 이 남고 `/reverse`·`/pricing` 문구와 달라야 한다. 기존 시험의 「제목·설명이 페이지마다 다르다」 가 지킨다). 시험: ① `PAGE_COPY.home.title`·`description` 이 그 검색어를 품는다, ② `pageMetadata('home').title`·`.description` 도 품는다(V3 의 「`/` metadata 제목·설명」 문구 그대로), ③ `reverse`·`pricing` 제목·설명에는 그 검색어가 없다, ④ `Object.values(SITE_PATHS)` 에 `mappings` 가 든 경로가 없다(사이트맵 원천).
3. `page.tsx`: `metadata` 는 한 글자도 안 고친다. 기본 export 가 `<main className="mx-auto w-full max-w-[720px] px-4 py-6">` 안에 머리 줄(서비스 이름 `<p>` + `03.back_link` `next/link` href `/`, 글자 「변환으로 돌아가기」, `min-h-11`)·`<h1 data-ux-key=03.screen_title>`(「저장한 열 맞춤」, `text-title font-bold`)·`<p data-ux-key=03.storage_note>`(저장 위치 안내, `text-label text-ink-muted`)·`<MappingsScreen />` 을 둔다. 서버 컴포넌트라 `'use client'` 없음. `copy.ts`: `MAPPINGS_COPY`(표의 모든 문구)·`mappingsKey(element)`·`directionLabel(direction)`(`COMMON_COPY.navOrder`·`navReverse` 재사용)·`columnCountLabel(count)`(`${count}열`). 확인: `npm run build` 뒤 `out/mappings/index.html` 에 `저장한 열 맞춤`·`noindex` 가 있고 `<h1>` 이 하나다.
4. `state.ts`(node 에서 돌게 React·`window` 를 import 하지 않는다): `RowKey = {pairId, direction}`, `MappingsState = {view:'loading'} | {view:'error'} | {view:'ready', pairs: SavedPair[], open: null}`(open 은 batch 5·6 이 채운다). 액션 `loaded{result: ReturnType<typeof loadStore>}`: `ok` 면 `listPairs(store)` 로 `ready`, `storage_unavailable` 이면 `error`. 선택자 `listRows(pairs)` → `{key, rowId, pairName(pairLabel), directionLabel, columnCount}[]`(짝 순서 그대로, 한 짝 안은 `savedAt` 내림차순), `viewOf(state)` → `loading`·`error`·`empty`(ready 이고 행 0)·`list`. `columnCount` 는 `editRows` 가 보일 열 수와 같게 `visibleIndexes(direction, mapping)`(to_market 이면 `marketVisibleTargets` 에 든 열, 아니면 전부)를 쓴다. 시험: 두 방향이 있는 짝은 두 줄·방향 라벨이 맞음, 짝 둘은 `lastUsedAt` 내림차순, 한 방향만 있는 짝은 한 줄, `to_market` 의 열 수가 보이는 열 수(주문번호·송장 둘)이고 목록이 비면 `empty`, `loaded` 에 `storage_unavailable` 을 주면 `error`(고치기·지우기를 낼 `rows` 가 없다), `loadStore` 가 v1 두 키를 옮겨 온 결과가 한 짝 한 줄로 보임(가짜 Storage 에 v1 키 심기). `StorageErrorPanel`: `<section role="alert" data-ux-key=03.error_panel>`에 `CircleAlert` 아이콘+`<h2 data-ux-key=03.error_title class="text-error">`(「저장한 열 맞춤을 읽지 못했어요」)+설명 `<p>`. 오류 색은 제목·아이콘에만 쓴다. `MappingRow`(이 batch 는 버튼 없이): `<li data-ux-key=03.mapping_row>` 안에 짝 이름(`font-bold break-keep`), 방향 글자(`text-label text-ink-muted`)와 열 수(`font-mono tabular-nums`). `MappingsScreen`: `useReducer`, `useEffect` 에서 `loadStore()` 를 한 번 읽어 `loaded` dispatch, `loading` 은 `min-h-24` 빈 자리(`aria-busy`), `empty` 는 `03.empty_message`(`<h2>` 「저장한 열 맞춤이 없어요」)·설명·`03.empty_link`(`next/link` `/`, 「주문을 택배 양식으로 변환하기」, `text-primary underline`), `error` 는 `StorageErrorPanel`(고치기·지우기 버튼 없음), `list` 는 `<ul data-ux-key=03.mapping_list>` 에 `MappingRow`.
5. 상태에 `open: {kind:'delete', key, failed:boolean} | null` 을 쓴다. 액션: `delete_opened{key}`(없는 행이면 무시, 다른 줄이 열려 있으면 그 줄을 닫고 이 줄만 연다), `delete_closed`, `delete_done{result: ReturnType<typeof deletePairMapping>}`(`ok` 면 `listPairs(result.store)` 로 목록 갱신·open null, `storage_unavailable` 이면 `open.failed=true` 로 확인을 연 채 둠). `DeleteConfirm`: `<div role="group" data-ux-key=03.delete_confirm>` 안에 `<p data-ux-key=03.delete_question>`(「이 열 맞춤을 지울까요?」)·설명 `<p>`·`03.confirm_delete_button`(「지우기」, `border border-error text-error bg-surface`, 이 task 에서 오류 색을 쓰는 유일한 버튼)·`03.keep_button`(「그대로 두기」, 보조). `failed` 면 `StorageErrorPanel` 을 확인 영역 안에 보인다. 확인이 열린 줄은 그 줄의 고치기·지우기 버튼을 숨긴다(그대로 두기를 누르면 돌아온다). 확인이 열릴 때 `keep_button` 에 `autoFocus`(되돌릴 수 있는 쪽이 기본). `MappingsScreen` 의 핸들러가 `deletePairMapping(pairId, direction)` 을 부르고 결과를 dispatch 한다. 시험: 지우기 열기→닫기(목록 그대로), 두 방향 있는 짝의 한 방향 지우기→그 줄만 사라지고 다른 방향 줄 유지, 한 방향뿐인 짝 지우기→짝째 사라짐, 마지막 줄 지우기→`viewOf` 가 `empty`(TC-007 3단계), 지운 뒤 같은 저장소를 `loadStore` 로 다시 읽어도 v1 이 되살아나지 않음(가짜 Storage 에 v1 두 키 심고 두 방향 다 지운 뒤 재로드해 `listRows` 0, TC-007 5단계), 쓰기가 막힌 가짜 Storage 로 지우기→`failed=true`·목록 그대로, 다른 줄을 열면 앞 줄이 닫힘(한 번에 한 줄).
6. 상태 `open` 에 `{kind:'edit', key, sources:(string|null)[], failed:boolean}` 를 더한다(sources 는 그 매핑의 `pairs[i].source` 로 시작). 액션: `edit_opened{key}`(열려 있던 지우기 확인·다른 고치기 패널은 닫힘), `edit_changed{index, source}`, `edit_closed`, `edit_saved{result: ReturnType<typeof updatePairMapping>}`(`ok` → `listPairs` 로 갱신·open null, `storage_unavailable` → `failed=true` 이고 `sources` 그대로, `not_found` → open null 이고 목록은 그대로). 선택자 `editRows(mapping, direction)` → `{index, target, source, options:[{value,label}]}[]`(`options` 는 `sourceHeaders` 마다 `{value: header, label: `${columnLetter(i)} ${header}`}`, 앞에 `{value:'', label: blankOption}`), `editedPairs(mapping, sources)` → 모든 `pairs` 의 target 은 그대로이고 source 만 `sources[i]` 로 바꾼 `MappingPair[]`(보이지 않는 열 포함, `updatePairMapping` 에 그대로 넘긴다). `EditPanel`: `<div data-ux-key=03.edit_panel>` 안에 `<ul>` 의 `<li>` 마다 `<label>`+칩(`<span class="rounded-chip bg-tape text-on-tape">{target}</span>`, 글자 노드 하나)과 `<select value={source ?? ''}>`(`min-h-11 rounded-input border-control-border`), 이어 안내 문장(「원본 열은 이 열 맞춤을 만들 때…」, `text-label text-ink-muted`)·`failed` 이면 `StorageErrorPanel`·`03.save_button`(「고친 열 맞춤 저장」, primary)·`03.cancel_button`(「고치지 않고 닫기」, 보조). 저장 핸들러는 `updatePairMapping(pairId, direction, editedPairs(...))` 결과를 dispatch 하고 `not_found` 면 `loadStore()` 를 다시 읽어 `loaded` 를 dispatch 한다(판정 7). 확인: 저장하면 줄이 접히고(`edit_panel` 이 사라짐) 같은 저장소에서 읽은 매핑의 source 가 바뀌어 있다. 시험: 열기 때 `sources` 가 저장된 source 와 같음, `edit_changed` 가 그 열만 바꿈, `editRows` 의 선택지 글자가 「열 문자 + 공백 + 머리글」 이고 첫 선택지가 비워 두기, `to_market` 은 보이는 열만 `editRows` 에 있고 `editedPairs` 는 숨은 열 source 를 보존, 저장 성공 뒤 목록의 매핑이 바뀌고 open null(그 짝의 `sourceHeaders`·`targetHeaders`와 다른 방향 매핑은 그대로), 쓰기가 막힌 가짜 Storage 로 저장→`failed=true`·`sources` 보존(「펼친 내용은 그대로 둔다」), `not_found`→open null, 한 줄을 연 채 다른 줄 `edit_opened`→앞 줄 닫힘, 지우기 확인이 열린 줄에서 고치기를 열면 확인이 닫힘.

## 4. 검증 매핑

V1·V2 는 인수 시험이라 `gate_verify.sh` 가 돌리지 않는다(래퍼의 vitest 줄이 `test/acceptance/**` 를 뺀다). 게이트 값은 `integration` 이다. 실행 조건은 `package.json` 스크립트로 확인했다: `build:acceptance` 가 환경값을 박아 `apps/web/out` 을 만들고, `test:acceptance` 는 `firebase emulators:exec --only firestore`(Java·포트 8080) 안에서 `vitest run test/acceptance` 를 돈다. 정적 서버가 `out` 을 읽고 `playwright` 크로미엄과 `googletagmanager.com` 인터넷이 필요하다. 워커 환경에서 못 돌면 메인이 따로 시도한다(요청 사항). `i2-mappings.test.ts`(006·007)는 `setupAcceptanceEnv()` 인자가 없어 에뮬레이터 없이 `cd apps/web && npx vitest run test/acceptance/i2-mappings.test.ts` 로 돌 수 있다. `i2-preregister.test.ts`(011)는 `clearEmulator`·`isolateEmulatorProject` 를 써서 Firestore 에뮬레이터(Java)가 필요하다(Read 로 확인).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 6 | integration | 빌드 뒤 `i2-mappings.test.ts`(TC-006·007)와 `i2-preregister.test.ts`(TC-011) 시험을 리포트에서 확인. 중간 확인은 batch 5(007)·6(006)·1(011) | V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-006`·`007`·`011` 로 시작하는 시험이 모두 passed 다(integration 층). |
| V1 | 6 | unit | `state.test.ts` 가 화면 동작 판정(옮겨 온 v1 매핑이 한 줄·고친 source 저장·지우기 한 방향·두 방향·마지막 짝→빈 상태·v1 부활 없음·저장 공간 오류 갈래)을 reducer 로 단언. `preregister.test.ts` 가 TC-011 의 이벤트 순서·매개변수·이메일 부재를 단언 | V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-006`·`007`·`011` 로 시작하는 시험이 모두 passed 다(integration 층). |
| V2 | 6 | integration | 같은 리포트에서 이번 증분 TC-i2-001~011 과 이전 증분 TC-order-excel-courier-converter-001·002·003·004·005·006·008·009 가 모두 passed. 변환 화면·저장본·`/pricing` 은 이 task 가 안 고쳐 회귀가 나지 않아야 한다 | V2: 같은 리포트의 시험이 하나도 실패하지 않는다. 이번 증분 TC-i2-001~011 과 이전 증분 TC-order-excel-courier-converter-001·002·003·004·005·006·008·009 가 모두 passed 다(통합 흐름). |
| V3 | 1 | unit | `preregister.test.ts`: multi_market 성공에서만 `multi_market_preregister` 가 `preregister_submit` 뒤 한 번, bundle 성공·실패에서는 0건 | V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 `multi_market_preregister` 가 feature multi_market 성공에서만 한 번 나는 시험과 `/` metadata 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 가 드는 시험이 있다. |
| V3 | 2 | unit | `seo.test.ts`: `pageMetadata('home')` 의 `title`·`description` 에 「스마트스토어 주문 엑셀 비밀번호」, `reverse`·`pricing` 에는 없음 | V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 `multi_market_preregister` 가 feature multi_market 성공에서만 한 번 나는 시험과 `/` metadata 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 가 드는 시험이 있다. |
| V3 | 6 | static | 매 batch 전체 게이트 `gate_verify.sh --base origin/epic/order-excel-courier-converter-i2`(`tsc`·`eslint`·`vitest` 단위·`npm ci && build`)가 `GATE_VERIFY_RESULT=green` | V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 `multi_market_preregister` 가 feature multi_market 성공에서만 한 번 나는 시험과 `/` metadata 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 가 드는 시험이 있다. |
| V4 | 6 | static | batch 3 과 6 뒤 `npm run build` → `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 종료 코드 0. `Grep` 으로 `apps/web/out/mappings/index.html` 에서 `noindex`·`저장한 열 맞춤`, `apps/web/out/sitemap.xml`·`out/llms.txt` 에서 `mappings` 0건을 확인(`seo_static` 은 사이트맵에 든 페이지만 본다) | V4: `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 가 찾는 것이 0건이다(종료 코드 0). `out/mappings/index.html` 에 `noindex` 가 있고 `저장한 열 맞춤` 글자가 정적 HTML 에 들어 있으며 `out/sitemap.xml`·`out/llms.txt` 에 `/mappings` 가 없다. |
| V5 | 6 | static | 화면 batch 3~6 마다 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0 | V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V6 | 6 | device | `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/mappings` 를 375·1280 폭으로 찍는다(저장본 없는 빈 상태). 기록 경로 `.planning/epics/order-excel-courier-converter-i2/measurements/YYYY-MM-DD-TASK-2-shots.md` 에 사진 위치와 가로 넘침 여부를 적고 PR 에 붙인다. 저장본 있는 목록·펼친 줄은 인수 시험이 보므로 이 두 장은 빈 상태만이다 | V6: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/mappings` 를 375·1280 폭으로 찍어 PR 에 붙인다(저장본 없는 빈 상태). 두 폭 모두 가로 넘침이 없다. |
| V7 | 6 | static | 마지막 batch 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i2...HEAD` 가 2절 표 파일 목록(13개)과 이 문서·측정 기록의 부분집합이고 `apps/web/test/`·`.github/`·`apps/web/lib/mapping-store.ts`·`apps/web/lib/excel/` 경로가 없다 | V7: `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/lib/mapping-store.ts`·`apps/web/lib/excel/` 아래 경로가 없다. |
| V8 | 6 | out-of-scope | task V 가 스스로 「이 task 에서 돌리지 않고 운영 배포 뒤 사람이 서명한다」(device_manual, `phase: post_deploy`)고 적었다. 운영 GA4 설정은 시험 측정 ID 의 자동 TC 가 못 본다 | V8: TC-order-excel-courier-converter-i2-013 은 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 서명한다(S5 가 배포 뒤로 넘긴다). |

## 5. 리스크·트레이드오프

- 리스크: 인수 시험의 줄·선택 상자 규칙(A6)이 한 글자만 어긋나도 TC-006·007 이 깨진다(예: 칩 글자가 여러 노드로 쪼개짐, `edit_button` 이 `mapping_row` 밖). 대응: 줄 컴포넌트가 `data-ux-key` 와 안쪽 Key 를 한 `<li>` 아래에 모으고 칩은 `{target}` 글자 노드 하나로 둔다. batch 5·6 마무리에서 `i2-mappings.test.ts` 를 돌려 먼저 본다.
- 리스크: `i2-mappings.test.ts` 와 TC-011 은 크로미엄·에뮬레이터·인터넷 접속이 필요하다. 워커 환경에서 못 돌 수 있다. 대응: reducer 단위 시험과 전체 게이트로 로직을 먼저 닫고 V1·V2 는 메인이 따로 시도한다(`integration` 으로 남긴다).
- 리스크: `/mappings` 를 `seo_static` 이 어떻게 볼지. 대응: 이 스크립트는 사이트맵에 든 페이지만 H1·제목·설명을 본다(`seo_static.py` `_page_checks` Read). `/mappings` 는 사이트맵에 없으므로 대상이 아니고, `<h1>` 하나·정적 문구는 V4 의 직접 확인(`Grep`)으로 본다. `/` 의 제목·설명이 `/reverse`·`/pricing` 과 겹치지 않게 batch 2 시험이 지킨다.
- 리스크: 정적 HTML 에는 목록이 없고 클라이언트가 그린다. 저장본이 많아도 렌더가 가볍다. 대응: 첫 그림은 `loading` 빈 자리라 서버·클라이언트가 같다(A4). 목록이 늦게 뜨는 짧은 깜박임은 감수한다(저장본이 브라우저마다 달라 서버에서 그릴 수 없다).
- 리스크(공용 심볼 fan-in): 수정하는 export 는 `submitPreregistration`(시그니처 불변, caller `PreregisterForm.tsx`·`preregister.test.ts`·`api-shape.test.ts` 셋)과 `PAGE_COPY`(caller `JsonLd.tsx`·`app/llms.txt/route.ts`·`seo.ts`·`seo.test.ts` 넷, 값만 바뀜)다. 둘 다 5 이하이고 호환이 깨지지 않는다. `MappingsScreen` 은 `app/mappings/page.tsx` 하나가 쓴다. 새 export 는 신규 파일뿐이다. graphify skip 사유: MCP 연결 실패(`CONNECTION_CLOSED`). 대신 `Grep`(`files_with_matches`)으로 caller 를 셌다. 대조군: 같은 방식으로 `MappingsScreen` 도 셌고 기대한 두 파일(`page.tsx`·자기 파일)이 나왔다.
- 리스크: `PAGE_COPY.home.description` 이 `llms.txt` 와 JSON-LD 에도 따라간다. 대응: 의도된 것이다(같은 검색어가 세 곳에서 같게 보인다). `llms.txt` 파일 코드는 고치지 않는다.
- 트레이드오프: reducer 가 저장소 반환값을 직접 받아(A3) 단위 시험이 모킹 없이 닫히지만, 화면 핸들러가 `loadStore`·`updatePairMapping`·`deletePairMapping` 을 부르는 한 줄은 인수 시험만 닿는다.
- 트레이드오프: 칩+선택 상자 행 마크업을 `MappingPanel` 과 중복해 쓴다(A9). 공용 컴포넌트로 뽑으려면 TASK-1 파일을 고쳐야 해서 이 task 범위 밖이다.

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
| 1 | V3 충족 · unit apps/web/lib/preregister.test.ts (multi_market 성공만 파생 이벤트 한 번, 순서·이메일 부재 단언), 전체 게이트 GATE_VERIFY_RESULT=green. V1 의 TC-011 integration 은 이 batch 에서 미실행(래퍼가 인수 시험을 안 돌림, 메인이 따로 시도) | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 시그니처 불변이라 4a 대상 아님. Grep 으로 caller 3개 파일(PreregisterForm.tsx·preregister.test.ts·api-shape.test.ts) 확인 | 시험을 구현 전에 써서 red 확인(GATE_PARTIAL_RESULT=red, 파생 이벤트 호출이 빠졌다는 단언 실패) 뒤 구현해 green. 구현 줄을 되돌린 상태가 곧 red 판별자다 | - 테스트: apps/web/lib/preregister.test.ts ← V3 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0(남은 셋은 판정 분기: 이벤트 가르기)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3 대응. 「commit 응답 실패 시 track 0건」 은 기존 500·연결 실패 시험이 multi_market 로 이미 단언해 새로 쓰지 않음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족 · unit apps/web/lib/seo.test.ts (`/` 제목·설명에 검색어, reverse·pricing 에는 없음, 사이트맵 원천에 mappings 없음), 전체 게이트 GATE_VERIFY_RESULT=green | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). export 시그니처 불변·값만 변경. Grep 으로 `PAGE_COPY` caller 4개 파일(JsonLd.tsx·llms.txt/route.ts·seo.ts·seo.test.ts) 확인 | 시험을 구현 전에 써서 red 확인(제목에 검색어가 없다는 단언 실패) 뒤 구현해 green | - 테스트: apps/web/lib/seo.test.ts ← V3 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0(문구 포함 여부 3건, 검색 노출 요구 V3 의 직접 단언)<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V3 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | 이 batch 에 매핑된 V 없음(검증 열: 전체 게이트·정적 HTML·ui_lint). 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=c3c9cca`. `out/mappings/index.html` 에 `noindex`·`<h1 data-ux-key=…03.screen_title>저장한 열 맞춤` 하나·저장 위치 안내 확인(Grep). ui_lint `--stack nextjs` 종료 0. V4·V5 의 최종 대조는 batch 6 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 새 export 는 신규 파일 `components/mappings/copy.ts` 뿐이고 `MappingsPage` 기본 export 는 시그니처 그대로라 4a 대상 아님 | 해당 없음: 판정 분기가 없는 정적 머리·문구 상수라 되돌려 빨개질 시험이 없다 | - 테스트: 미작성 — 결함 종류 다섯 중 어느 것도 새로 쓰지 않았다(서버 머리 마크업과 문구 상수뿐. 문구 단언은 렌더 결과 단언이라 「쓰지 않는 것」)<br>- 테스트 이름: 제목 0개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V1(unit 몫) 부분 충족 · unit apps/web/components/mappings/state.test.ts (옮겨 온 v1 매핑 한 줄·줄 순서·열 수·빈 상태·저장 공간 오류 갈래). `--only` 결과 `GATE_PARTIAL_RESULT=green checks=1 sha=64ff7bc files=1`, 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=64ff7bc`. ui_lint `--stack nextjs` 종료 0. V1 integration(TC-006·007)은 래퍼 밖이라 미실행 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). 새 export 는 신규 파일(`state.ts`·`StorageErrorPanel.tsx`·`MappingRow.tsx`)뿐이고 `MappingsScreen` 은 props 없는 시그니처 그대로(caller `app/mappings/page.tsx` 하나) | 판정 넷을 임시로 망가뜨림(짝 안 방향 정렬 끔, `listPairs` 대신 저장 순서 그대로, 보이는 열 거르기 끔, 읽기 실패를 빈 목록으로) → `GATE_PARTIAL_RESULT=red`, 망가뜨린 넷의 시험 4개가 실패하고 건드리지 않은 2개는 통과. 되돌린 뒤 green | - 테스트: apps/web/components/mappings/state.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 1·화면 동작 3<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 1개 삭제 — 계획의 「한 방향만 있는 짝은 한 줄」 은 v1 한 방향 옮기기 시험이 같은 변이(늘 두 줄)를 잡아 뺐다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V1(unit 몫) 부분 충족 · unit apps/web/components/mappings/state.test.ts 「줄 안 지우기」 묶음(그대로 두기·한 방향 지우기·마지막 줄 뒤 빈 상태·쓰기 막힘 오류·한 번에 한 줄). `--only` 결과 `GATE_PARTIAL_RESULT=green checks=1 sha=6bc427a files=1`, 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=6bc427a`. ui_lint `--stack nextjs` 종료 0. 인수 TC-007(integration)은 래퍼 밖이라 이 batch 에서 미실행 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). `MappingRow` props 가 바뀌었으나 caller 는 `MappingsScreen.tsx` 하나(이 batch 에서 함께 고침). `MappingsState`·`MappingsAction` 유니온 확장은 같은 화면 안 export | 지우기 판정 넷을 임시로 망가뜨림(이미 열린 줄이 있으면 열기 무시, 닫기 무시, 지운 뒤 목록 갱신 안 함, 쓰기 실패 때 확인 닫음) → `GATE_PARTIAL_RESULT=red`, 지우기 시험 5개가 모두 실패하고 목록 시험 6개는 통과. 되돌린 뒤 green | - 테스트: apps/web/components/mappings/state.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 5<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 2개 삭제 — 「한 방향뿐인 짝 지우기 → 짝째 사라짐」 은 「마지막 줄 지우기 → 빈 상태」 가 같은 변이를 잡고, 「v1 부활 없음」 은 `lib/mapping-store.test.ts` 「마지막 짝을 지운 뒤 다시 읽어도 v1 이 되살아나지 않는다」 가 이미 단언하며 `state.ts` 의 어떤 변이도 물지 않아 뺐다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 unit 충족 · unit apps/web/components/mappings/state.test.ts 「줄 안 고치기」 묶음(열기 값·한 행 바꾸기·보이는 열·저장 뒤 저장본·접힘·숨은 열 보존·쓰기 막힘·다른 탭 삭제·지우기 확인에서 고치기). `--only` 결과 `GATE_PARTIAL_RESULT=green checks=1 sha=b2565d7 files=1`. V1 integration(TC-006·007·011)·V2 integration 미실행 — 래퍼 `--only apps/web/test/acceptance/i2-mappings.test.ts` 가 「partial_gate 의 어느 명령에도 안 맞는 파일」(`checks=0`)로 받지 않아 메인 몫으로 남김. V3 static 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=b2565d7`. V4 static 충족 · `seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` → `RESULT tool=seo_static rc=0 errors=0 warnings=0`, `out/mappings/index.html` 에 `noindex`·`저장한 열 맞춤`·`<h1>` 하나, `out/sitemap.xml`·`out/llms.txt` 에 `mappings` 0건(Grep). V5 static 충족 · ui_lint `--stack nextjs` 종료 0. V6 대기 — device(사람이 PR 에 사진, 워커 참고 캡처 `.shots/r0-375.png`·`r0-1280.png`·`r0-375-dark.png`, `WEB_SHOT_RESULT=ok shots=3` 두 폭 scrollWidth 375/375·1280/1280, scrollY 0, 콘솔 0). V7 은 커밋 뒤 대조(보고에 적음). V8 out-of-scope. Key 18개(`data-ux-key` Grep)가 4.3 UXKEY 표와 일치 | skip: graphify MCP 연결 실패(CONNECTION_CLOSED). `MappingRow` props 에 `onEdit` 추가, `MappingListRow` 에 `mapping` 추가 — caller 는 `MappingsScreen.tsx` 하나(이 batch 에서 함께 고침) | 고치기 판정 다섯을 임시로 망가뜨림(열 때 source 를 모두 비움·이미 열린 줄이 있으면 열기 무시, 바꾸기가 모든 행을 바꿈, 보이는 열 거르기 끔, 저장 pairs 에서 숨은 열 비움, `not_found` 때 패널 유지) → 고치기 시험 9개 중 8개 red. 남은 「저장하면 접힌다」 는 저장 성공 뒤 패널을 그대로 두는 변이를 따로 넣어 그 1개만 red. 되돌린 뒤 green | - 테스트: apps/web/components/mappings/state.test.ts ← V1 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 8(null 빈값은 숨은 열의 source 보존)<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 2개 삭제 — 「한 줄 연 채 다른 줄 고치기 → 앞 줄 닫힘」 은 「지우기 확인을 연 줄에서 고치기」 가 같은 변이(열린 줄이 있으면 열기 무시)를 잡고, 「선택지 글자가 열 문자 + 머리글」 은 렌더 문구 단언이라(인수 시험 `isSourceText` 는 머리글만 같아도 통과) 뺐다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 리뷰 반영 | V1·V2 integration 충족 · 메인이 `npm run build:acceptance` 뒤 `npm run test:acceptance` 를 두 번 돌렸다(리뷰 반영 전·후). 두 번 모두 8 파일 19건 passed, `apps/web/.ultra/acceptance-report.json` 에 TC-i2-001~011 과 이전 증분 001·002·003·004·005·006·008·009 가 모두 있다. V3 static 충족 · 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`. V4 static 충족 · 운영 설정 `npm run build` 뒤 `RESULT tool=seo_static rc=0 errors=0 warnings=0`, `out/mappings/index.html` 에 `noindex`·`<h1 …03.screen_title>저장한 열 맞춤`, `out/sitemap.xml`·`out/llms.txt` 에 `mappings` 0건. V5 static 충족 · ui_lint 종료 0 | skip: graphify MCP 연결 실패. `MappingRow` props 는 그대로이고 내부 ref·effect 만 더했다 | 해당 없음: 포커스 이동은 DOM 동작이라 node 단위 시험이 없다. 인수 시험이 버튼 글자·Key 를 그대로 찾는 것을 다시 돌려 확인했다 | - 테스트: 미작성 — 사전 리뷰 권장 두 건(닫은 뒤 포커스를 연 버튼으로 돌려주기, 줄 버튼을 짝 이름·방향에 `aria-describedby` 로 잇기)은 jsdom 이 없는 node 시험으로 볼 수 없는 화면 동작이다<br>- 테스트 이름: 제목 0개<br>- 케이스 판단: 시나리오 0개<br>- 주석 문체: 직역·의인화·자리 0건 |

사전 리뷰에서 남긴 참고 사항(고치지 않음):

- `lib/mapping-store.ts` 의 `updatePairMapping` 이 `savedAt` 을 지금 시각으로 바꾼다. ADR-0002 2절 원문은 「마지막으로 쓴 시각은 그대로」 라고 적는다. 그래서 한 짝의 두 방향 가운데 고친 줄이 저장 직후 위로 올라간다. TASK-1 영역이라 이 task 는 고치지 않고 PR 에 적는다.
- 고치기 저장은 화면이 들고 있던 대상 열 목록으로 열 짝 전체를 덮는다. 다른 탭에서 같은 짝·방향을 새 견본으로 다시 저장한 직후라면 옛 대상 열이 되살아날 수 있다. 좁은 경합이라 기록만 남긴다.
- 지운 줄은 화면에서 사라지므로 포커스를 돌려줄 버튼이 없다. 이때 포커스는 문서 처음으로 간다.

## N. Notes

- 문구는 brief 4.3 표, Key 는 같은 절 UXKEY 표(`03.*` 열여덟 개: `back_link`·`screen_title`·`storage_note`·`mapping_list`·`mapping_row`·`edit_button`·`delete_button`·`edit_panel`·`save_button`·`cancel_button`·`delete_confirm`·`delete_question`·`confirm_delete_button`·`keep_button`·`empty_message`·`empty_link`·`error_panel`·`error_title`)가 정본이다. 이 문서의 batch 마다 새로 단 Key 를 그 batch 끝에 표와 대조한다(`Grep` 으로 `data-ux-key` 목록).
- TC 원문(006·007·011·013)과 ADR-0002 2절 해당 부분은 `context/TASK-2.md` 에 있다.
