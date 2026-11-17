# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다. 화면 문구·상태·UX Key 는 `brief.md` 4.3, UXDR-0003 은 4.5, 디자인 토큰은 4.6 이다. 시험 공통 전략은 `context/TASK-0d.md` 2절, ADR-0002 6절 시그니처 전체는 `context/TASK-0a.md` 2절, 저장본 v2 결정 전문은 `context/TASK-1.md` 3절에 있다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `epics/order-excel-courier-converter-i2/test-plan.md` | `165d01a69401c916df886869204cfd38474e961f` |
| Product `decisions/adr/0002-browser-decrypt-pair-store.md` | `82b6916f1adb22a6e155367c249ce9b6d21db1f0` |
| Product `epics/order-excel-courier-converter-i2/analytics-spec.md` | `24fd36ac01e1ddd44edb8692b9c4c28f1b1a3cf2` |
| Product `epics/order-excel-courier-converter-i2/prd.md` | `6ee137a8fb507638c99311c129f1045e1ca223d4` |

## 2. 이 task 가 green 으로 만드는 TC 원문

### TC-order-excel-courier-converter-i2-006 옮겨 온 매핑이 관리 화면에 보이고 고친 매핑이 다음 변환에 쓰인다
verifies: AC-order-excel-courier-converter-i2-006; observes: EVT-order-excel-courier-converter-i2-04; oracle: integration

- 전제: 새 브라우저 컨텍스트에 v1 저장본 하나를 심는다(1절). 방향 to_courier, 마켓 스마트스토어, 택배사 CJ대한통운, 원본 머리글 `주문번호·수취인명·수취인연락처·수취인연락처2·배송지주소`, 견본 머리글 `받는분성명·수취인 전화·받는분주소·고객주문번호`, 열 짝 받는분성명←수취인명, 수취인 전화←수취인연락처, 받는분주소←배송지주소, 고객주문번호←주문번호. GA4 수집 기록 준비. 주문 엑셀은 같은 원본 머리글 10행이고 수취인연락처와 수취인연락처2 는 행마다 서로 다른 값이다.
- 동작: `/mappings` 를 연다. 「스마트스토어와 CJ대한통운」·「주문을 택배 양식으로」 줄의 `03.edit_button` 을 누른다. `03.edit_panel` 의 「수취인 전화」 행 선택 상자를 「수취인연락처2」 로 바꾸고 `03.save_button` 을 누른다. `03.back_link` 로 `/` 로 간다. `01.pair_select` 에서 「스마트스토어와 CJ대한통운」 을 고르고(이미 골라져 있으면 그대로) 주문 엑셀만 올려 `01.convert_button` 을 누른다.
- 관측 결과:
  - `/mappings` 에서 `03.screen_title` 이 「저장한 열 맞춤」 이고(release.json `/mappings` 스모크 문구) `03.mapping_row` 가 정확히 한 개이며 그 줄에 「스마트스토어와 CJ대한통운」 과 「주문을 택배 양식으로」 가 있다.
  - 저장 뒤 `03.edit_panel` 이 보이지 않는다.
  - `/` 에서 `01.pair_select` 선택지에 「스마트스토어와 CJ대한통운」 이 있고 업로드 뒤 `01.saved_notice` 가 보이며 `01.mapping_panel` 은 보이지 않는다.
  - 내려받은 파일의 「수취인 전화」 열 행 i 가 원본 행 i 의 수취인연락처2 값과 같고 수취인연락처 값과 다르다. 수집 기록에 `convert_complete`(`ep.direction=to_courier`, `epn.row_count=10`)가 한 건 있다.

### TC-order-excel-courier-converter-i2-007 지운 매핑은 다시 쓰이지 않고 마지막까지 지우면 빈 상태가 보인다
verifies: AC-order-excel-courier-converter-i2-007; oracle: integration

- 전제: 새 브라우저 컨텍스트에 v1 저장본 둘을 심는다. 둘 다 스마트스토어·CJ대한통운이다. to_courier 는 원본 머리글 `가열·나열·다열`, 견본 머리글 `A칸·B칸·C칸`, 열 짝 A칸←다열, B칸←가열, C칸←나열. to_market 은 원본 머리글 `고객주문번호·운송장번호`, 견본 머리글 `주문번호·송장번호`, 열 짝 주문번호←고객주문번호, 송장번호←운송장번호. 머리글을 이름이 겹치지 않게 지어 저장본이 아니면 저 열 짝이 채워질 까닭이 없게 했다. 주문 엑셀은 `가열·나열·다열` 5행, 견본은 `A칸·B칸·C칸` 머리글 행만 있다.
- 동작과 관측 결과(한 시험 안에서 차례로):
  1. `/mappings` 를 연다. `03.mapping_row` 가 두 개다.
  2. 「주문을 택배 양식으로」 줄의 `03.delete_button` 을 누른다. 그 줄 안에 `03.delete_confirm` 이 보이고 `03.delete_question` 이 「이 열 맞춤을 지울까요?」 다. `03.keep_button` 을 누르면 확인이 닫히고 줄이 두 개 그대로다. 다시 `03.delete_button` 을 누르고 `03.confirm_delete_button` 을 누른다. `03.mapping_row` 가 한 개이고 남은 줄에 「송장을 마켓 양식으로」 가 있으며 「주문을 택배 양식으로」 글자가 든 줄이 없다.
  3. 남은 줄도 같은 방법으로 지운다. `03.mapping_row` 가 0개이고 `03.empty_message` 가 「저장한 열 맞춤이 없어요」 이며 `03.empty_link` 가 「주문을 택배 양식으로 변환하기」 로 보인다. `03.empty_link` 를 누르면 주소가 `/` 다.
  4. `/` 에서 `01.pair_select` 가 보이지 않는다. 스마트스토어·CJ대한통운을 고르고 주문 엑셀과 견본을 올린다. `01.saved_notice` 가 보이지 않고 `01.mapping_panel` 이 보인다. 패널의 A칸·B칸·C칸 행 가운데 지운 매핑의 원본 열(A칸←다열, B칸←가열, C칸←나열)이 채워진 행이 하나도 없다.
  5. 페이지를 다시 열고 `/mappings` 를 열어도 `03.empty_message` 가 보인다(지운 매핑이 v1 에서 되살아나지 않는다).

### TC-order-excel-courier-converter-i2-011 여러 마켓 합치기 사전 등록에만 multi_market_preregister 가 난다
verifies: AC-order-excel-courier-converter-i2-003; observes: EVT-order-excel-courier-converter-i2-07; oracle: integration

- 전제: Firestore 에뮬레이터가 비어 있다. 비운 브라우저 컨텍스트. GA4 수집 기록 준비. `/pricing` 화면과 Key 는 이전 증분 그대로다(`ux.order_excel_courier_converter.03.*`, keys.md N절).
- 동작과 관측 결과:
  1. `/pricing?feature=bundle` 을 열고 동의를 수락한 뒤 `03.email_input` 에 `tc011-b@example.com` 을 넣고 보낸다. `03.done_message` 가 보인 뒤 `preregister_submit`(`ep.feature=bundle`)이 한 건이고 `multi_market_preregister` 는 0건이다.
  2. 새 컨텍스트에서 `/pricing?feature=multi_market` 을 열고 동의를 수락한 뒤 `tc011-m@example.com` 으로 보낸다. `preregister_submit`(`ep.feature=multi_market`) 뒤에 `multi_market_preregister`(`ep.feature=multi_market`)가 한 건 기록된다.
  3. 두 이벤트의 매개변수 키가 `feature` 하나뿐이고 어떤 수집 요청에도 두 이메일 값이 없다.

### TC-order-excel-courier-converter-i2-013 운영 GA4 에 새 이벤트가 허용 매개변수로 잡히고 locked_convert 가 전환이다
verifies: AC-order-excel-courier-converter-i2-003; observes: EVT-order-excel-courier-converter-i2-01, EVT-order-excel-courier-converter-i2-02, EVT-order-excel-courier-converter-i2-03, EVT-order-excel-courier-converter-i2-06; oracle: device_manual; web-path: /, /reverse; phase: post_deploy

- 전제: S6 가 운영(Firebase Hosting `songjang-excel`, 프로젝트 `songjang-excel-sean5940`)에 배포했고 운영 측정 ID 로 GA4 에 이벤트와 전환을 걸었다. 운영 측정 ID·웹 스트림 설정·전환 표시는 시험 측정 ID 를 쓰는 자동 TC 가 볼 수 없다.
- 동작: GA4 관리 화면에서 운영 웹 스트림의 향상된 측정이 꺼져 있고 `locked_convert` 가 주요 이벤트(전환)로 표시돼 있는지 본다. 운영 `/` 에서 동의를 수락하고 시험용 암호 파일(표지 값만 담은 Agile 파일)을 암호로 열어 변환한다. 이어 `/` 에서 「새 짝 만들기」 로 다른 짝을 만들어 변환하고 `/reverse` 에서 회신 파일을 한 번 변환한다. 개발자 도구 네트워크 탭과 GA4 실시간(DebugView) 보고서를 함께 본다.
- 관측 결과: 향상된 측정이 꺼져 있고 `locked_convert` 가 전환이다. 실시간 보고서에 `file_locked`·`file_unlocked`·`locked_convert`·`convert_complete`·`pair_add` 가 보인다. 운영에서 나간 수집 요청의 매개변수 키가 `direction`·`market`·`courier`·`row_count`·`mapping_source`·`feature` 밖에 없고 시험 암호나 셀 값이 든 요청이 없다. 서명에 이 사실을 적는다.

## 3. ADR-0002 2절 결정(원문, 이 task 에 해당하는 항목)

- **저장 공간 오류**(UX-03 error): localStorage 접근이 예외를 던지면(개인 정보 보호 창, 사이트 데이터 차단, 용량 초과) 저장 함수는 `{ ok: false, reason: 'storage_unavailable' }` 를 돌려준다. 변환 화면은 변환과 내려받기를 그대로 하고 저장만 건너뛴다(ADR-0001 과 같다). 관리 화면은 오류 패널을 보인다. v2 JSON 이 깨졌으면 빈 저장본으로 읽고 다음 저장 때 덮는다.
- **관리 화면 고치기**(AC-order-excel-courier-converter-i2-006): 대상 열마다 고를 수 있는 원본 열은 그 매핑에 저장된 원본 머리글뿐이다. `updatePairMapping` 은 열 짝 목록만 바꾸고 원본·견본 머리글과 마지막으로 쓴 시각은 그대로 둔다. 지우기는 `deletePairMapping` 이 그 방향만 지우고 두 방향 모두 없어진 짝은 짝째 지운다(UX-03 delete-confirm).
- **v1 옮기기**(REQ-order-excel-courier-converter-i2-005, AC-order-excel-courier-converter-i2-006): `loadStore` 가 v2 키가 없을 때만 v1 두 키(ADR-0001 6절 `SavedMapping` 꼴)를 읽어 각각 그 마켓·택배사 짝의 그 방향으로 옮기고(두 방향이 같은 짝이면 한 짝으로 합친다, 마지막으로 쓴 시각은 `savedAt`) v2 를 쓴다. v1 키는 지우지 않는다. 배포를 되돌리면 이전 판이 v1 을 그대로 읽게 하려는 것이다. v2 가 한 번 생기면 다시 옮기지 않으므로 관리 화면에서 지운 매핑이 v1 에서 되살아나지 않는다(AC-order-excel-courier-converter-i2-007).
- **짝 이름**: 「<마켓>와 <택배사>」 의 조사는 고정 목록 라벨마다 받침으로 미리 정한 값을 쓴다(`pairLabel`, 스마트스토어와·쿠팡과·11번가와·G마켓과·옥션과·기타와).
- **지표**(일부): `multi_market_preregister` 는 `preregister_submit` 이 feature multi_market 으로 성공했을 때 바로 뒤에 한 번 더 보낸다(MET-order-excel-courier-converter-i2-04 분자). 이벤트는 `track` 하나로만 보내고 매개변수 키 허용 목록 여섯은 바꾸지 않는다.
- **검색 노출**(spec 5절): `/` 의 `metadata` 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 를 더한다. `/mappings` 는 `metadata.robots = { index: false, follow: true }` 이고 `sitemap.ts`·`llms.txt` 에 넣지 않는다. `/mappings` 의 껍데기(제목 「저장한 열 맞춤」·저장 위치 안내)는 서버 컴포넌트로 정적 HTML 에 두고 목록만 클라이언트가 그린다. `/reverse`·`/pricing` 은 그대로다. FAQ 는 두지 않는다(Product `pipeline.yaml` `release.seo_faq: false`).

6절 해당 시그니처(원문 발췌):

```text
apps/web/lib/preregister.ts
  // 시그니처 그대로. 성공이고 feature 가 multi_market 이면 preregister_submit 뒤에 multi_market_preregister 를 한 번 더 보낸다

apps/web/components/MappingsScreen.tsx // 새 파일. UX-i2-03 의 목록·edit·delete-confirm·empty·error
  export function MappingsScreen(): JSX.Element

apps/web/app/page.tsx              // '/', metadata 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 를 더한다
apps/web/app/mappings/page.tsx     // '/mappings' 새 경로. export const metadata = { robots: { index: false, follow: true }, ... }
                                   // 제목·저장 위치 안내는 서버 컴포넌트 정적 HTML, <MappingsScreen /> 은 클라이언트
apps/web/app/sitemap.ts            // 그대로('/mappings' 를 넣지 않는다)
apps/web/app/llms.txt/route.ts     // 그대로('/mappings' 를 넣지 않는다)
```

`/` 의 metadata 는 지금 `app/page.tsx` 가 `lib/seo.ts` 의 `pageMetadata('home')` 를 내보내는 꼴이라 이 task 는 `lib/seo.ts` 의 home 제목·설명을 고친다.

## 4. analytics-spec EVT-07(원문)

### EVT-order-excel-courier-converter-i2-07 여러 마켓 합치기 사전 등록을 했다
instruments: MET-order-excel-courier-converter-i2-04; event-name: multi_market_preregister; trigger-path: /pricing; trigger: flow; conversion: false; collects: preregister_email

매개변수: `feature`(늘 `multi_market`).
세는 시점: 사전 등록 저장이 성공해 `preregister_submit` 을 보낸 바로 뒤, feature 가 multi_market 일 때만 한 번 더. MET-04 의 분자를 묶음배송 등록과 가르려는 파생 이벤트다. 이메일은 이벤트에 싣지 않는다.

## 5. spec 의 이 task 해당 원문

- REQ-order-excel-courier-converter-i2-004: 사용자가 매핑 관리 화면을 열면 시스템은 이 브라우저에 저장된 짝·방향별 매핑을 모두 보이고 열 짝을 고치거나 매핑을 지우게 해야 한다.
- 5절 SEO: `/` 의 제목·설명에 「스마트스토어 주문 엑셀 비밀번호」 검색어를 더해 색인하고 `/reverse`·`/pricing` 색인은 그대로 두며 브라우저마다 내용이 다른 `/mappings` 는 noindex 로 둔다.
- N절: 매핑 관리에서 고칠 수 있는 것은 대상 열마다 원본 열 고르기다. 고를 수 있는 원본 열은 저장된 견본 머리글과 원본 파일 머리글에서 나온다. 견본 자체를 바꾸려면 지우고 새로 정한다.
