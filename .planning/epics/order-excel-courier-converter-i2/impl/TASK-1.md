<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-17
last-reviewed: 2026-11-17
status: draft
epic-key: order-excel-courier-converter-i2
task-id: TASK-1
input-docs:
  - .planning/epics/order-excel-courier-converter-i2/brief.md
  - .planning/epics/order-excel-courier-converter-i2/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 암호 파일 열기와 짝 저장본(v2)을 두 변환 화면에 붙인다

## 판정 요약

- 만드는 것: `decrypt.ts` 스텁을 Agile 복호로 채우고, `read.ts` 가 암호 파일을 `encrypted`·`encrypted_unsupported` 로 가르며, `mapping-store.ts` v2 함수와 `pairLabel` 을 채운 뒤, 두 변환 화면(`ConvertScreen`·`PasswordPanel`·`components/convert/**`)을 저장한 짝·암호 패널·열 맞춤 새로 정하기 흐름과 이번 증분 Key·문구로 바꾼다. 화면 명세(brief 4.1·4.2 문구·상태·UX Key 표)가 있는 UI task 다. batch 14개.
- UX 요지와 다르게 간 곳: 「저장한 열 맞춤 관리」 링크를 UXDR-0003 「위쪽 브랜드 줄 오른쪽」 대신 `ConvertScreen` 맨 위 오른쪽 줄(탭 위)에 둔다. 브랜드 줄은 `app/page.tsx`·`app/reverse/page.tsx` 의 `<h1>` 이라 task 가 고치지 못하게 막은 파일에 있다.
- 지금 판정할 것(brief 에 근거가 없어 이 문서가 정한 기본값):
  1. 위 링크 위치(UX 요지와 다름).
  2. 암호 패널의 「다른 파일 올리기」: ADR-0002 6절 시그니처 `onReupload: () => void` 를 지키려고 `ConvertScreen` 이 숨은 `<input type=file>` 을 들고 `onReupload` 가 그 입력란을 연다. 인수 시험 `uploadTo` 는 Key 요소 안에 file 입력란이 없으면 filechooser 경로로 올리므로 그 경로에 기댄다(대안: `(file: File) => void` 로 바꾸되 ADR 6절·`api-shape.test.ts` 를 같이 고친다).
  3. 견본 파일이 암호 파일이면 풀지 않고 「풀 수 없는 방식」 안내 패널(`reupload_button`)로 보낸다. `file_locked` 도 보내지 않는다(주문·회신 파일만).
  4. 「같은 짝 안내」 문구는 `new_pair_note` Key 를 그대로 쓴다(Key 표에 별도 항목이 없다). 02 레지스트리에 없는 Key 넷(`password_error`·`unsupported_guide`·`unsupported_title`·`new_pair_note`)은 02 요소에 달지 않는다.
  5. 변환이 끝나면 저장된 짝이 바로 골라진 상태로 바뀌고 저장 알림 꼴로 다시 판정한다(변환 직후 화면은 명세에 없다).
- 남은 위험: V7(두 폭 사진)은 `device` 하나뿐이고 사람이 PR 에 붙인다. V9(실제 스마트스토어 암호 파일, TC-012)는 이 task 밖이다. spinCount 100000 반복이 느린 기기에서 수 초 걸린다. 인수 시험이 크로미엄·gtag 인터넷 접속을 요구해 워커 환경에서 못 돌 수 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1(시험 층): `apps/web` 에 vitest 환경 설정과 jsdom·testing-library 가 없다(기본 node 환경). 그래서 `widget` 게이트가 없다. 화면 판정은 `components/convert/state.ts` 의 순수 reducer·선택자로 뽑아 `unit` 으로, DOM 에 닿는 동작은 인수 시험(`integration`)으로 본다. `ConvertScreen`·`PasswordPanel` 은 DOM 시험을 새로 만들지 않는다.
- A2(XML): node 환경에 `DOMParser` 가 없고 의존을 더하지 않는다. `EncryptionInfo` 의 XML(`keyData`·`p:encryptedKey` 속성)은 정규식으로 속성만 뽑는다.
- A3(컨테이너 대안): 암호 입력은 파일 칸 아래 화면 안 패널이다(UXDR-0003). 모달·바텀시트는 같은 결정이 배제했고, 라우트는 암호·파일 바이트가 URL·라우트 상태로 샐 위험이 있어 배제한다.
- A4(깨진 컨테이너): CFB 서명이 있으나 `XLSX.CFB.read` 가 던지고 바이트에 UTF-16LE `EncryptionInfo`·`EncryptedPackage` 가 있으면 `unsupported` 로 본다. 지금 `read.test.ts` 의 가짜 컨테이너 시험(`cfbWithStream`)이 `isEncryptedWorkbook` 참을 기대해서 이 폴백이 필요하다.
- A5(고정 파일): `test/acceptance/fixtures/encrypted-smartstore.xlsx` 의 `EncryptionInfo` 판을 못 읽었다(`node` 실행이 권한으로 거부됨). `officecrypto-tool` 기본값이 Agile 이라는 가정이고, batch 3 워커가 `encryptionKind` 로 확인해 `unsupported` 면 `read.test.ts` 기대값을 `encrypted_unsupported` 로 바꾼다.
- A6(v1 옮기기): v1 이 하나도 없으면 v2 를 쓰지 않고 빈 저장본을 돌려준다. v2 쓰기가 막혀도 옮긴 저장본은 돌려준다(다음 읽기에서 다시 옮김). 깨진 v2 키는 빈 저장본(v1 을 다시 옮기지 않는다).
- A7(`updatePairMapping`): 시그니처에 `now` 가 없어 고친 매핑의 `savedAt` 은 `new Date().toISOString()`, `lastUsedAt` 은 건드리지 않는다. TASK-2 가 이 함수를 쓴다.
- A8(`SavedMatch` 타입): `matchSaved` 와 함께 쓸 곳이 없어져 같이 지우고 `api-shape.test.ts` 사본도 뺀다(V4 는 두 함수만 요구한다).
- A9(상태 판정): 짝·견본·파일이 바뀔 때마다 `derive` 한 함수가 `mapping`·`fromSaved`·`issue` 를 다시 정한다. 사용자가 고른 열(`pair_changed`)은 `derive` 를 부르지 않는다. 짝 선택이 바뀌면 견본을 비운다.
- A10(`file_unlocked`): `unlockWorkbook` 이 ok 일 때 한 번 보낸다(이어지는 파싱이 `no_rows` 여도 이미 푼 것이다).

## 2. 영향 파일

실재를 Read 로 확인했다(qmd 색인이 0건이라 qmd 결과는 없고 출처는 `read`). graphify MCP 는 연결 실패(`CONNECTION_CLOSED`)라 쓰지 못했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/excel/decrypt.ts` | 수정 | 스텁(`encryptionKind` 항상 null, `unlockWorkbook` 항상 unsupported)을 판별·Agile 복호로 채운다 | read |
| `apps/web/lib/excel/decrypt.test.ts` | 신규 | 판별(Agile·Standard 3.2·xls FILEPASS·평문)과 복호(맞는 암호·틀린 암호·4096 조각 경계·한글 암호) | read |
| `apps/web/lib/excel/read.ts` | 수정 | `readTable` 이 `isEncryptedWorkbook`(바이트 문자열 검색)만 보고 `encrypted` 하나를 낸다. `encryptionKind` 로 두 갈래를 가르고 `ReadFailure` 좁힘을 걷는다 | read |
| `apps/web/lib/excel/read.test.ts` | 수정 | 암호 파일 두 갈래 시험 추가, 고정 파일 기대값 확인 | read |
| `apps/web/lib/catalog.ts` | 수정 | `pairLabel` 스텁(빈 문자열)에 조사 고정 표를 채운다 | read |
| `apps/web/lib/catalog.test.ts` | 신규 | 마켓 여섯 조사와 택배사 라벨 | read |
| `apps/web/lib/mapping-store.ts` | 수정 | v2 함수 일곱·`recordLocked`·`isLockedDay` 스텁을 채우고 `saveMapping`·`matchSaved`·`SavedMatch` 를 없앤다. `SavedMapping`·`mappingStorageKey`·`loadMapping`·`FIRST_CONVERT_KEY`·`recordConvert` 는 그대로(`test/acceptance/support/storage.ts` 가 앞의 둘을 import) | read |
| `apps/web/lib/mapping-store.test.ts` | 수정 | v1 쓰기·판정 시험을 v2 시험으로 옮긴다(`recordConvert` 시험은 그대로) | read |
| `apps/web/lib/api-shape.test.ts` | 수정 | `ReadResult`·`TemplateResult` 사본을 ADR 원형으로 되돌리고 `saveMapping`·`matchSaved`·`SavedMatch` 단언을 뺀다 | read |
| `apps/web/components/ConvertScreen.tsx` | 수정 | v1 `loadMapping`·`saveMapping` 사용, `data_read` 가 `readFile` 로 암호 판별 없음, 이전 Key. 저장본 v2·암호 흐름·이벤트 순서·숨은 file 입력란으로 바꾼다 | read |
| `apps/web/components/PasswordPanel.tsx` | 수정 | 빈 `<div />` 스텁. 비제어 암호 입력란·진행 막대·오류 문구를 채운다 | read |
| `apps/web/components/convert/copy.ts` | 수정 | Key 접두가 이전 증분(`ux.order_excel_courier_converter.`)이고 `hasSavedAndLockedKeys` 로 02 의 Key 를 뺀다. 이번 증분 접두와 새 문구로 바꾼다 | read |
| `apps/web/components/convert/state.ts` | 수정 | v1 `SavedMapping` 한 개 기준 상태. 저장한 짝 목록·선택·암호 상태·`derive` 로 바꾼다 | read |
| `apps/web/components/convert/state-upload.test.ts` | 수정 | v1 저장본 기준 시험을 짝 선택 기준으로 옮긴다 | read |
| `apps/web/components/convert/state-saved-edit.test.ts` | 수정 | 같은 이유로 옮긴다 | read |
| `apps/web/components/convert/state-pairs.test.ts` | 신규 | 짝 선택·새 짝 안내·열 맞춤 새로 정하기 판정 | read |
| `apps/web/components/convert/state-locked.test.ts` | 신규 | 암호 파일 선택·여는 중·틀린 암호·풀 수 없는 방식 전이 | read |
| `apps/web/components/convert/FilePanel.tsx` | 수정 | 마켓·택배사 선택 상자가 늘 보인다. 「저장한 짝」 선택 상자·조건부 선택 상자·견본 칸·암호 파일 이름 표시를 더한다 | read |
| `apps/web/components/convert/IssuePanel.tsx` | 수정 | `encrypted` 안내가 이전 Key·제목이다. 풀 수 없는 방식 안내·「열 맞춤 새로 정하기」 버튼으로 바꾼다 | read |
| `apps/web/components/convert/MappingPanel.tsx` | 수정 | 새 짝·같은 짝 안내(`new_pair_note`)를 더한다 | read |
| `apps/web/components/convert/SavedNotice.tsx` | 수정 | `savedOrLockedKey` 를 쓴다. 02 에도 Key 가 생겨 직접 `uxKey` 로 바꾼다 | read |
| `apps/web/components/convert/MappingsLink.tsx` | 신규 | 「저장한 열 맞춤 관리」 글자 링크(`mappings_link`) | read |

**손대지 말 것**: `apps/web/app/**`(`page.tsx`·`layout.tsx`·`mappings/page.tsx` 포함), `apps/web/test/**`(인수 시험·support·fixtures, QA 소유), `.github/**`, `lib/analytics.ts`·`lib/consent.ts`·`ConsentBanner`, `lib/preregister.ts`·`lib/seo.ts`, `package.json` 의존성, `lib/excel/convert.ts`·`lib/download.ts`, `LockedFeatures`(이전 Key 유지), `UploadButton.tsx`·`ConvertAction.tsx`·`StepTabs.tsx`(Key 는 `uxKey` 가 바꾸므로 코드 변경 없음), `PricingScreen`.
`MappingsScreen.tsx` 는 지금 빈 `<div />` 스텁이고 `JSX` 타입만 import 한다(Read 로 확인). `saveMapping`·`matchSaved`·v1 함수를 import 하지 않으므로 이 task 가 그 두 함수를 지워도 컴파일이 깨지지 않는다. 고치지 않는다. TASK-2 가 쓸 `loadStore`·`listPairs`·`updatePairMapping`·`deletePairMapping` 은 batch 5~7 이 실제 본문으로 채워 둔다.

## 3. Commit 로드맵

batch 하나가 commit 하나다. 모든 commit 메시지 끝에 `Refs: TASK-1`. 게이트(전체): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i2`. batch 중간은 같은 명령에 `--only <시험 파일>` 을 붙이고(경로는 저장소 루트 기준), 커밋 전 마지막 한 번은 `--only` 없이 돌린다. 인수 시험은 래퍼가 돌리지 않는다(V1 절 참고).
batch 9 는 `state.ts` 모델 교체라 쪼개면 중간 커밋이 `tsc` red 가 되어 6개·200줄 초과를 인정한다(TASK-0a 문서 batch 2 와 같은 사유). 나머지는 파일 5개 안이다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 암호 방식 판별 | `apps/web/lib/excel/decrypt.ts`, `apps/web/lib/excel/decrypt.test.ts` | `--only apps/web/lib/excel/decrypt.test.ts`, 이어 전체 게이트 |
| 2 | Agile 복호 | `apps/web/lib/excel/decrypt.ts`, `apps/web/lib/excel/decrypt.test.ts` | 같은 파일 `--only`, 전체 게이트 |
| 3 | 읽기 오류 두 갈래 | `apps/web/lib/excel/read.ts`, `apps/web/lib/excel/read.test.ts`, `apps/web/lib/api-shape.test.ts`, `apps/web/components/convert/state.ts`, `apps/web/components/convert/IssuePanel.tsx` | `--only apps/web/lib/excel/read.test.ts`, 전체 게이트(`tsc` 가 사본 대조) |
| 4 | 짝 이름 조사 | `apps/web/lib/catalog.ts`, `apps/web/lib/catalog.test.ts` | `--only apps/web/lib/catalog.test.ts`, 전체 게이트 |
| 5 | 저장본 v2 읽기와 v1 옮기기 | `apps/web/lib/mapping-store.ts`, `apps/web/lib/mapping-store.test.ts` | `--only apps/web/lib/mapping-store.test.ts`, 전체 게이트 |
| 6 | 짝 저장·저장본 적용 판정·암호 파일 날짜 | `apps/web/lib/mapping-store.ts`, `apps/web/lib/mapping-store.test.ts` | 같은 파일 `--only`, 전체 게이트 |
| 7 | 저장본 고치기·지우기 | `apps/web/lib/mapping-store.ts`, `apps/web/lib/mapping-store.test.ts` | 같은 파일 `--only`, 전체 게이트 |
| 8 | 화면 Key·문구 이전과 관리 링크 | `apps/web/components/convert/copy.ts`, `apps/web/components/convert/IssuePanel.tsx`, `apps/web/components/convert/SavedNotice.tsx`, `apps/web/components/convert/MappingsLink.tsx`, `apps/web/components/ConvertScreen.tsx` | 전체 게이트, `ui_lint.py`, 이전 증분 인수 시험(order-to-courier 등)이 새 Key 로 도는지 |
| 9 | 저장한 짝 고르기와 저장본 v2 연결 | `apps/web/components/convert/state.ts`, `apps/web/components/convert/state-upload.test.ts`, `apps/web/components/convert/state-saved-edit.test.ts`, `apps/web/components/convert/state-pairs.test.ts`, `apps/web/components/convert/FilePanel.tsx`, `apps/web/components/ConvertScreen.tsx` | 상태 시험 세 파일 `--only`, 전체 게이트, 인수 `i2-pairs.test.ts` 의 004·005·009 |
| 10 | v1 쓰기·판정 경로 제거 | `apps/web/lib/mapping-store.ts`, `apps/web/lib/mapping-store.test.ts`, `apps/web/lib/api-shape.test.ts` | 전체 게이트, V4 첫 검사 |
| 11 | 빠진 열에서 「열 맞춤 새로 정하기」 | `apps/web/components/convert/state.ts`, `apps/web/components/convert/state-pairs.test.ts`, `apps/web/components/convert/IssuePanel.tsx`, `apps/web/components/ConvertScreen.tsx`, `apps/web/components/convert/copy.ts` | `--only` 상태 시험, 전체 게이트, 인수 TC-008 |
| 12 | 새 짝·같은 짝 안내 | `apps/web/components/convert/state.ts`, `apps/web/components/convert/state-pairs.test.ts`, `apps/web/components/convert/MappingPanel.tsx`, `apps/web/components/ConvertScreen.tsx`, `apps/web/components/convert/copy.ts` | `--only` 상태 시험, 전체 게이트, 인수 TC-004 2단계 |
| 13 | 암호 파일 판별·`file_locked`·풀 수 없는 방식 안내·`locked_convert` | `apps/web/components/convert/state.ts`, `apps/web/components/convert/state-locked.test.ts`, `apps/web/components/convert/FilePanel.tsx`, `apps/web/components/ConvertScreen.tsx` | `--only` 상태 시험, 전체 게이트, 인수 TC-002 4단계 |
| 14 | 암호 패널로 파일 열기 | `apps/web/components/PasswordPanel.tsx`, `apps/web/components/convert/state.ts`, `apps/web/components/convert/state-locked.test.ts`, `apps/web/components/convert/copy.ts`, `apps/web/components/ConvertScreen.tsx` | `--only` 상태 시험, 전체 게이트, 인수 V1·V2 전부 |

### batch 상세

공통: 새 문구는 brief 4.1·4.2 「보이는 문구」 표 글자 그대로, Key 는 `uxkey:` 를 뗀 값. 오류 색은 `text-error`·`border-error` 토큰만, 색 리터럴·`...`·이모지·영문 대문자 라벨 금지(`ui_lint`).

1. `encryptionKind(data)`: CFB 서명이 없으면 null(zip 평문 포함). `XLSX.CFB.read(bytes, {type:'array'})` 후 `EncryptionInfo`·`EncryptedPackage` 스트림을 찾는다. 하나라도 있으면 암호 파일이다. `EncryptionInfo` 앞 8바이트가 major 4·minor 4·flags 0x40 이면 `agile`, 아니면(3.2·4.2·Extensible·4바이트 미만) `unsupported`. 암호 표지가 없고 `Workbook`·`Book` 스트림이 있으면 BIFF 레코드(id u16LE, size u16LE)를 앞에서 훑어 0x002F(FILEPASS)가 나오면 `unsupported`(EOF 0x000A·스트림 끝에서 멈춤), 없으면 null. `globalThis.crypto?.subtle` 이 없으면 암호 파일은 `unsupported`. 가정 A4 폴백을 넣는다. `XLSX.CFB` 는 타입이 `any` 라 쓰는 멤버만 지역 타입으로 둔다. 시험(`decrypt.test.ts`): `xlsx-populate` 로 Agile 파일·`XLSX.CFB` 로 3.2 머리 컨테이너·`Workbook` 스트림에 BOF+FILEPASS 를 쓴 컨테이너·평문 xlsx(null)·subtle 없음(`vi.stubGlobal('crypto', undefined)`). 도우미는 시험 파일 안에 두고 `test/**` 를 import 하지 않는다.
2. `unlockWorkbook(data, password, opts)`: `opts?.subtle ?? globalThis.crypto?.subtle` 없거나 `encryptionKind(data) !== 'agile'` 이면 `unsupported`. ADR-0002 2절 순서(MS-OFFCRYPTO 2.3.4.10~2.3.4.15)대로: 정규식으로 `keyData`·`p:encryptedKey` 속성 추출(hashAlgorithm 이 SHA512 아니거나 blockSize·keyBits 가 어긋나면 `unsupported`), H0=SHA-512(salt+암호 UTF-16LE), spinCount 번 `await subtle.digest` 반복, 블록 키 셋(`fea7d2763b4b9e79`·`d7aa0f6d3061344e`·`146e0be7abacd0d6`)으로 키를 만들고 keyBits/8 로 자르거나 0x36 으로 채운다. 검증 입력·검증 해시·패키지 키는 `p:encryptedKey` salt 를 IV 로 푼다. SHA-512(검증 입력) 와 검증 해시가 다르면 `wrong_password`. 패키지는 앞 8바이트 LE64 가 원래 길이, 4096 바이트 조각마다 IV=SHA-512(keyData.salt+조각번호 LE32) 앞 16바이트. CBC 덧붙임 처리는 내부 함수 하나(`aesCbcDecryptRaw`)에 모은다(조각 마지막 암호문 블록을 IV 로 16바이트 0x10 을 암호화한 앞 16바이트를 뒤에 붙여 복호). 무결성 HMAC 은 검사하지 않는다. 전체를 try/catch 로 감싸 예외를 던지지 않고 암호·바이트·키를 어디에도 남기지 않는다(`console` 금지, `no-console` 이 막는다). 시험: Agile 파일(맞는 암호, 한글 섞은 암호)의 셀 값을 `XLSX.read` 로 되읽어 원본과 같음, 4096 바이트를 넘는 파일(조각 경계·길이 자르기), 틀린 암호 `wrong_password`, Standard 3.2·쓰레기 바이트 `unsupported` 이고 던지지 않음. spinCount 100000 이라 시험 제한시간을 30초로 둔다.
3. `readTable`: 서명 검사 뒤 `encryptionKind` 로 `agile`→`encrypted`, `unsupported`→`encrypted_unsupported`. `isEncryptedWorkbook` 는 `encryptionKind(data) !== null`. `ReadFailure` 좁힘과 안 쓰게 된 `utf16le`·`includesBytes` 를 지운다. `TableResult` 오류 타입·`TemplateResult`(`Exclude<ReadError,{kind:'no_rows'}>`)·`ReadResult` 가 ADR 사본과 같아지고 `api-shape.test.ts` 사본을 같이 되돌린다. `state.ts` 는 `Issue.kind` 에 `'encrypted_unsupported'` 토큰만 더하고, `IssuePanel` 은 지금 `encrypted` 안내 분기를 두 갈래에 쓴다(이후 batch 8·13 이 최종 꼴로). 시험: Agile·Standard 컨테이너가 각각 `encrypted`·`encrypted_unsupported`, 고정 파일 기대값 확인(A5).
4. `PAIR_JOSA`(스마트스토어 와·쿠팡 과·11번가 와·G마켓 과·옥션 과·기타 와)와 `pairLabel = "<마켓 라벨><조사> <택배사 라벨>"`. 시험은 여섯 마켓과 택배사 하나로 `it.each`.
5. `loadStore`: `getItem` 이 던지면 `{ok:false, reason:'storage_unavailable'}`. `oecc.mappings.v2` 가 있으면 모양 검사 뒤 돌려주고(`version` 2·`pairs` 배열·짝 id 가 `pairId(market,courier)` 와 같음, 어긋나면 빈 저장본, 쓰지 않음), 없으면 v1 두 키를 `loadMapping` 으로 읽어 각각 그 마켓·택배사 짝의 그 방향으로 옮긴다(같은 짝이면 한 짝으로 합치고 `lastUsedAt` 은 둘 중 늦은 `savedAt`). v1 이 하나도 없으면 쓰지 않는다. `pairId`·`listPairs`(매핑 하나 이상, `lastUsedAt` 내림차순)·`getStoredMapping`. 시험: 두 키 옮기기(v1 보존)·같은 짝 합치기·v2 가 있으면 다시 안 옮김·깨진 JSON·`getItem` 던짐.
6. `savePairMapping`: `loadStore` 실패면 그대로 실패, 아니면 그 짝·방향을 바꾸거나 더하고 `lastUsedAt=now.toISOString()` 을 쓴다. `pairAdded` 는 저장 전 `listPairs(store).length ≥ 1` 이고 이 짝 id 가 저장 전에 없을 때만 true. `setItem` 이 던지면 `storage_unavailable`. `matchStored(stored, headers)`: null→`none`, `findMissingColumns` 가 있으면 `missing`, 아니면 `applied`(`sourceHeaders` 를 올린 파일 머리글로 바꿈). `recordLocked(now)` 는 `seoulDateString(now)` 만 `oecc.locked_day.v1` 에 적고(던지면 무시), `isLockedDay` 는 같은 날짜인지. 시험: pairAdded 네 경우(첫 짝·같은 짝·다른 방향·새 짝), `matchStored` 세 갈래와 열 순서·추가 열, 서울 날짜 경계(UTC 15:30).
7. `updatePairMapping`: 없는 짝·방향이면 `not_found`, `pairs` 의 `source` 가 저장된 `sourceHeaders` 밖이면 null, 쓰기 실패면 `storage_unavailable`(A7). `deletePairMapping`: 방향을 지우고 두 방향이 다 없으면 짝을 지운다. 지운 뒤 짝이 없어도 v2 를 써서 v1 이 다시 옮겨지지 않게 한다. 시험: 고치기 정상·밖의 source·not_found, 지우기 한 방향·두 방향·마지막 짝 뒤 재로드가 v1 을 되살리지 않음.
8. `uxKey` 접두를 `ux.order_excel_courier_converter_i2.` 로 바꾸고 `hasSavedAndLockedKeys`·`savedOrLockedKey` 를 없앤다. 01 에만 있는 요소(`password_error`·`unsupported_guide`·`unsupported_title`·`new_pair_note`)용 헬퍼(`uxKeyOf01`)가 02 에서 `undefined` 를 돌려준다. `IssuePanel` 의 `encrypted`·`encrypted_unsupported` 분기: 제목 「이 파일의 암호 방식은 여기서 열 수 없어요」·설명·세 단계·「파일 다시 올리기」, Key `unsupported_guide`·`unsupported_title`. `MappingsLink`(next/link `/mappings`, 「저장한 열 맞춤 관리」, `mappings_link`)를 `ConvertScreen` 맨 위 오른쪽 줄에 둔다. 이 batch 에서 이전 증분 인수 시험이 새 Key 로 읽히는지 먼저 본다.
9. `ScreenState`: `store: SavedPair[]`·`selection: {kind:'pair', id} | {kind:'new'}`(처음은 `new`)·`market`·`courier`·`data`·`template`·`mapping`·`fromSaved`·`editing`·`issue`·`progress`(v1 `saved` 필드 삭제). 액션: `store_loaded{store}`(짝이 있으면 첫 짝 선택·그 짝 마켓·택배사 반영)·`pair_selected{selection}`(견본을 비우고 `derive`)·`market_changed`·`courier_changed`·`data_read`·`template_read`·`pair_changed`·`edit_opened`·`convert_*`·`convert_finished{store}`(저장한 짝 선택으로 바꾸고 `derive`). `derive`: 선택이 짝이고 그 방향 저장 매핑이 있으면 `matchStored` 로 `applied`(`fromSaved`)·`missing`(`missing_columns` 오류, 이 batch 는 `data` null 유지); 저장 매핑이 없거나 선택이 `new` 면 견본이 있을 때만 `suggestFor`. 선택자: `showsPairSelect`(짝 ≥1)·`showsMarketCourier`(`new`)·`showsTemplateUpload`(짝 선택에 그 방향 저장 매핑이 없을 때)·`showsSavedNotice`·`mappingSourceOf`(저장 매핑 그대로 `saved`). `FilePanel`: 맨 위 「저장한 짝」 `<select>`(`pair_select`, 선택지는 `pairLabel` 문장과 맨 끝 「새 짝 만들기」, 새 짝 선택값은 `'new'`)와 위 선택자대로 마켓·택배사 상자·견본 칸을 숨기고 보인다. `ConvertScreen`: 마운트 뒤 `loadStore`→`listPairs`(실패는 빈 목록). 변환 끝 순서는 `downloadBytes` → `savePairMapping`(실패해도 계속) → `convert_complete` → (`repeat_convert`: `recordConvert` 가 7일 안이고 `mapping_source` saved) → (`locked_convert`: batch 13 에서) → (`pair_add`: `pairAdded`). 시험: 상태 시험 세 파일에서 저장한 짝 적용·`new` 선택 시 저장본 무시·선택 바뀌면 견본 비움·변환 뒤 저장한 짝 선택·`mapping_source` 판정.
10. `saveMapping`·`matchSaved`·`SavedMatch` 삭제. `mapping-store.test.ts` 의 `saveMapping` 을 쓰던 `loadMapping` 시험은 `setItem` 으로 값을 심는 꼴로 바꾸고 `matchSaved` 시험은 `matchStored` 시험(batch 6)으로 옮겼으니 지운다. `api-shape.test.ts` 에서 세 단언과 사본 타입 `SavedMatch` 를 뺀다. 이어 V4 첫 검사를 돌린다.
11. `Issue` 의 `missing_columns` 가 `sheet` 를 품는다(`data` 는 비운 채). `remap_started` 가 짝 저장 매핑의 `targetHeaders` 로 `suggestFor` 를 돌려 `data`·`mapping` 을 열고(`fromSaved` false, 견본 칸은 계속 숨김) 짝 선택은 그대로 둔다. `IssuePanel` 의 빠진 열 오류: 제목·설명 아래 「파일 머리글이 바뀌었다면 이 파일로 열 맞춤을 새로 정해 주세요.」, 주 행동 `remap_button`(「열 맞춤 새로 정하기」, primary)·보조 `reupload_button`(secondary). `ConvertScreen` 이 `onRemap` 을 넘긴다. 변환 뒤 `mapping_source` 는 new 이고 `pairAdded` 는 false(같은 짝). 시험: 오류가 시트를 품는지·`remap_started` 뒤 견본 머리글이 저장한 것인지·원본 머리글이 올린 파일 것인지.
12. `newPairNoteOf(state)`: 짝 목록이 비지 않고 선택이 `new` 이며 열 맞추기 패널이 보일 때 `pairId(market,courier)` 가 이미 저장돼 있으면 `'same'`, 아니면 `'new'`, 그 밖은 null. `MappingPanel` 이 패널 안에 `new_pair_note`(01 에만 Key)로 「변환하면 이 짝의 열 맞춤이 새로 저장돼요. 저장한 다른 짝은 그대로 남아요.」 또는 「이미 저장한 짝이에요. 변환하면 이 짝의 열 맞춤이 새것으로 바뀌어요.」 를 보인다. 처음 방문(짝 없음)은 안내가 없다. 시험: 세 경우(new·same·null).
13. 상태에 `locked: {fileName, kind:'agile'|'unsupported'} | null`. `ConvertScreen.readData` 가 `file.arrayBuffer()` 를 한 번 읽어 `encryptionKind` 를 본다. null 이면 `parseDataFile`→`data_read`. 아니면 `track(file_locked)`(direction, market=선택된 짝의 마켓 또는 선택 상자 값)와 `recordLocked(new Date())` 를 한 번 하고 `file_locked` 액션(`data`·`mapping`·`issue` 비움, 열 맞추기·변환 숨김). 암호 바이트는 `ref` 에만 둔다. `FilePanel` 이 잠긴 파일 이름을 파일 칸에 남긴다. 이 batch 는 `unsupported`·`agile` 둘 다 `IssuePanel` 의 안내(`{kind:'encrypted_unsupported'}`)를 보인다(batch 14 가 agile 을 암호 패널로 바꿈). 변환 끝의 `locked_convert`(`isLockedDay(now)`)를 `convert_complete`(`repeat_convert`) 다음에 보낸다. 견본 파일이 암호 파일이면 `IssuePanel` 이 같은 안내를 보이고 `file_locked` 는 없다(판정 3). 시험: 잠금 전이(데이터 비움·다른 파일 고르면 해제·틀린 `kind`).
14. `PasswordPanel`: `<form>` 안에 자물쇠 선 아이콘 제목(`password_title`)·설명·`<label>`「파일 암호」+`<input type="password" autoComplete="off" ref>`(`password_input`)·주 `unlock_button`·보조 `reupload_button`(「다른 파일 올리기」, `onReupload`). 제출하면 `ref` 값을 읽고 바로 `value=''` 로 비운 뒤 `onUnlock(값)`. 비제어 입력이라 암호가 React 상태·저장소·이벤트에 닿지 않는다. `status` `opening` 이면 입력란·버튼을 잠그고 버튼 자리에 `progress`(`role="status"`)의 「파일을 여는 중」과 진행 막대, `wrong` 이면 입력란 테두리 `border-error`·`password_error`(오류 아이콘+「암호가 맞지 않아요. 다시 넣어 주세요.」)와 입력란 포커스(처음 보일 때도 포커스). `ConvertScreen.unlock`: `unlock_started`(첫 그림 뒤에 시작하려고 `requestAnimationFrame`+`setTimeout 0`) → `unlockWorkbook(ref 의 바이트, 암호)` → ok 면 `track(file_unlocked)`·바이트 `ref` 비우기·`data_read(parseDataFile(풀린 바이트, 이름))`, `wrong_password` 면 `unlock_failed` 로 `wrong`, `unsupported` 면 `kind` 를 `unsupported` 로 바꿔 풀 수 없는 방식 안내. 숨은 file 입력란(`ConvertScreen` 소유)이 `onReupload` 로 열려 `readData` 를 부른다. 시험: `opening`→`wrong`→성공 전이·`unsupported` 로의 전이.

## 4. 검증 매핑

V1·V2 는 인수 시험이라 `gate_verify.sh` 가 돌리지 않는다(래퍼의 vitest 줄이 `test/acceptance/**` 를 뺀다). 그래도 게이트 값은 `integration` 이다. 실행 조건을 `package.json`·support 파일로 확인했다.
`npm run build:acceptance` 가 환경값(`NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000` 등)을 박아 `apps/web/out` 을 만들고, `npm run test:acceptance` 는 `firebase emulators:exec --only firestore`(Java·포트 8080 필요) 안에서 `vitest run test/acceptance` 를 돈다. 정적 서버(`support/server.ts`)가 `out` 을 읽고 `playwright` 1.55.0 크로미엄과 `googletagmanager.com` 인터넷이 필요하다. V1 의 여덟 TC(`i2-unlock`·`i2-pairs`)는 에뮬레이터를 켜지 않는 파일(`setupAcceptanceEnv()` 인자 없음)이라 `npx vitest run test/acceptance/i2-unlock.test.ts test/acceptance/i2-pairs.test.ts --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json` 로 Java 없이 돌 수 있다. V2 는 `pricing.test.ts`(005·006)가 `{ emulator: true }` 라 정식 `test:acceptance` 가 필요하다. 크로미엄·Java 설치 여부는 이 환경에서 확인하지 못했다. 워커 환경에 없으면 V1·V2 를 미실행으로 기록하고 사유를 「6. 자가검증 기록」 에 남긴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 14 | integration | 빌드 뒤 `i2-unlock.test.ts`(001·002·003·010)·`i2-pairs.test.ts`(004·005·008·009) 여덟 시험을 리포트에서 확인. 중간 확인은 batch 9(004·005·009)·11(008)·13(002 4단계)에서 | V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-001`·`002`·`003`·`004`·`005`·`008`·`009`·`010` 으로 시작하는 시험이 모두 passed 다(integration 층). |
| V1 | 14 | unit | `state-pairs.test.ts`·`state-locked.test.ts`·`state-upload.test.ts`·`state-saved-edit.test.ts` 가 화면 동작 판정(짝 선택·저장 알림·새 짝 안내·빠진 열 새로 정하기·암호 상태 전이·`mapping_source`)을 reducer 로 단언 | V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i2-001`·`002`·`003`·`004`·`005`·`008`·`009`·`010` 으로 시작하는 시험이 모두 passed 다(integration 층). |
| V2 | 14 | integration | 같은 리포트에서 이전 증분 여덟 시험(order-to-courier·invoice-to-market·privacy·pricing)이 passed. 중간 확인은 batch 8(Key 이전)·9·10 뒤 `order-to-courier`·`invoice-to-market`·`privacy` 세 파일 | V2: 같은 리포트에서 이전 증분 시험 `TC-order-excel-courier-converter-001`·`002`·`003`·`004`·`005`·`006`·`008`·`009` 로 시작하는 시험이 모두 passed 다(회귀). |
| V3 | 14 | static | 매 batch 전체 게이트(`npm ci`·`tsc --noEmit`·`eslint .`·`vitest run --exclude 'test/acceptance/**'`·`npm ci && npm run build`)가 `GATE_VERIFY_RESULT=green` | V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `xlsx-populate` 로 만든 Agile 파일을 `encryptionKind` 가 `agile` 로 보고 맞는 암호의 `unlockWorkbook` 이 원래 셀 값을 돌려주며 틀린 암호가 `wrong_password` 인 시험, Standard(3.2) 머리를 `unsupported` 로 보는 시험, `loadStore` 가 v1 두 키를 한 짝으로 옮기고 v1 을 지우지 않으며 v2 가 있으면 다시 옮기지 않는 시험, `savePairMapping` 의 `pairAdded` 가 첫 짝·같은 짝·다른 방향에서 false 이고 새 짝에서 true 인 시험, `matchStored` 의 `applied`·`missing` 시험. |
| V3 | 6 | unit | `decrypt.test.ts`(batch 1·2: Agile 파일 판별·맞는 암호 셀 값·틀린 암호·3.2 머리), `mapping-store.test.ts`(batch 5·6: 옮기기·v2 있으면 안 옮김·`pairAdded` 네 경우·`matchStored`)가 `--only` 와 전체 게이트에서 통과 | V3: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험에 다음이 있다: `xlsx-populate` 로 만든 Agile 파일을 `encryptionKind` 가 `agile` 로 보고 맞는 암호의 `unlockWorkbook` 이 원래 셀 값을 돌려주며 틀린 암호가 `wrong_password` 인 시험, Standard(3.2) 머리를 `unsupported` 로 보는 시험, `loadStore` 가 v1 두 키를 한 짝으로 옮기고 v1 을 지우지 않으며 v2 가 있으면 다시 옮기지 않는 시험, `savePairMapping` 의 `pairAdded` 가 첫 짝·같은 짝·다른 방향에서 false 이고 새 짝에서 true 인 시험, `matchStored` 의 `applied`·`missing` 시험. |
| V4 | 14 | static | batch 10 뒤 `apps/web/lib`·`apps/web/components` 의 `export function saveMapping`·`export function matchSaved` 가 0줄(`Grep` 도구로 두 디렉토리를 각각 본다), batch 14 뒤 `sessionStorage` 0줄과 암호를 `useState`·저장소로 넘기는 줄 0줄을 같은 방식으로 본다 | V4: `apps/web/lib/` 와 `apps/web/components/` 에 `saveMapping`·`matchSaved` export 가 없고(`grep -rn "export function saveMapping\|export function matchSaved" apps/web/lib apps/web/components` 결과 0줄), 암호 입력값을 `useState`·`localStorage`·`sessionStorage` 에 넘기는 코드가 없다(`grep -rn "sessionStorage" apps/web/lib apps/web/components` 결과 0줄). |
| V5 | 14 | static | 화면 batch 8~14 마다 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 종료 코드 0 | V5: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 가 종료 코드 0 이다. |
| V6 | 14 | static | 전체 게이트가 만든 `apps/web/out` 에 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 를 돌려 `static_text_empty`·`page_h1_not_one` 줄이 없음. 변환 화면 제목은 `app/**` 의 `<h1>` 하나뿐이고 화면 컴포넌트는 `<h2>` 만 쓴다 | V6: `cd apps/web && npm run build` 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/out --base-url https://songjang-excel.web.app --no-faq` 출력에 `static_text_empty`·`page_h1_not_one` 줄이 없다(변환 화면 정적 문구와 제목 하나. 나머지 SEO 코드는 TASK-2 가 0건으로 본다). |
| V7 | 14 | device | `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse` 를 375·1280 폭으로 찍고(동의 배너가 뜬 375 폭 포함), 기록 경로 `.planning/epics/order-excel-courier-converter-i2/measurements/YYYY-MM-DD-TASK-1-shots.md` 에 사진 위치·가로 넘침 여부·변환 버튼이 배너에 안 가린다는 확인을 적고 PR 에 붙인다 | V7: `python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 `/`·`/reverse` 를 375·1280 폭으로 찍어 PR 에 붙인다. 두 폭 모두 가로 넘침이 없고, 동의 배너가 떠 있는 375 폭 사진에서 `convert_button` 영역이 배너에 가려지지 않는다. |
| V8 | 14 | static | 마지막 batch 뒤 `git diff --name-only origin/epic/order-excel-courier-converter-i2...HEAD` 가 2절 표의 파일 목록(영향 파일 22개)의 부분집합이고 `apps/web/test/`·`.github/`·`apps/web/app/` 경로가 없다 | V8: `git diff --name-only epic/order-excel-courier-converter-i2...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/app/` 아래 경로가 없다. |
| V9 | 14 | out-of-scope | task V 가 스스로 「이 task 에서 돌리지 않는다」 고 적은 device_manual TC-012 다. 머지 뒤 S5 전에 사람이 실제 스마트스토어 암호 파일로 서명하고 unsupported 면 ADR-0002 4절 B 를 결정으로 올린다 | V9: TC-order-excel-courier-converter-i2-012 는 device_manual 이다(`phase` 없음). 이 task 에서 돌리지 않는다. 머지 뒤 S5 전에 사람이 실제 스마트스토어 암호 파일로 확인해 서명한다. unsupported 로 판정되면 ADR-0002 4절 B 를 결정으로 올린다. |

## 5. 리스크·트레이드오프

- 리스크: Agile 복호는 ADR 순서 한 곳이라도 어긋나면 전부 `wrong_password` 가 된다. 대응: batch 2 시험이 `xlsx-populate` 가 만든 실제 파일로 맞는 암호·4096 경계·한글 암호를 모두 본다. 그래도 실제 스마트스토어 파일이 Agile 인지는 TC-012(사람)만 본다.
- 리스크: 공용 심볼 fan-in. `ReadError`·`ReadResult`·`TemplateResult` 는 `read.ts`·`state.ts`·`IssuePanel.tsx`·`ConvertScreen.tsx`·`read.test.ts`·`state-*.test.ts`·`api-shape.test.ts` 가 쓴다(5 초과). 대응: batch 3 이 `state.ts`·`IssuePanel.tsx`·`api-shape.test.ts` 를 같은 commit 에 묶어 `tsc` green 을 지킨다. `saveMapping`(`ConvertScreen.tsx`·`mapping-store.test.ts`·`api-shape.test.ts`)·`matchSaved`(`state.ts`·`mapping-store.test.ts`·`api-shape.test.ts`)는 caller 3개씩이고 batch 9 가 소비처를 갈아 끼운 뒤 batch 10 이 지운다. graphify skip 사유: MCP 연결 실패(`CONNECTION_CLOSED`). 대신 `Grep`(`files_with_matches`, 일곱 파일)과 단일 파일 Read 로 caller 를 확인했다.
- 리스크: spinCount 100000 반복이 느린 기기에서 수 초 걸린다. 대응: 「파일을 여는 중」 진행 표시로 대기를 알리고 시간 기준값은 두지 않는다(ADR-0002 2절). 시험은 데스크톱 크로미엄만 본다.
- 리스크: Playwright `uploadTo` 가 `<button>` 인 `reupload_button` 에 filechooser 경로를 쓴다. 대응: 인수 TC-010 에서 먼저 확인하고, 안 되면 판정 요약 2번 대안(prop 이 `File` 을 받음)으로 바꾼다.
- 트레이드오프: 상태 판정을 `derive` 하나에 모으면 어느 입력이 바뀌어도 같은 규칙이 돌지만, 사용자가 연 `editing` 은 짝 선택이 바뀔 때 접힌다.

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
| 1 | V3 충족(`encryptionKind` 부분: Agile 파일 agile·Standard 3.2 머리 unsupported) · unit apps/web/lib/excel/decrypt.test.ts, 전체 게이트 green | skip: 공용 심볼 `encryptionKind`·`EncryptionKind` 시그니처 불변(스텁 본문만 채움), graphify 그래프 파일 없음(`graphify-out/graph.json` 미존재)·MCP 연결 실패 | `isAgileHeader` 호출을 빼고 `info !== null && hasSubtle` 만 보게 했더니 Standard 3.2 시험이 `expected 'agile' to be 'unsupported'` 로 red, 되돌려 green | - 테스트: apps/web/lib/excel/decrypt.test.ts ← V3 — 케이스 6개 / 경계값 2·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V3 충족(`unlockWorkbook` 부분: 맞는 암호 원래 셀 값·틀린 암호 wrong_password·Standard 3.2 unsupported) · unit apps/web/lib/excel/decrypt.test.ts, 전체 게이트 green | skip: 공용 심볼 `unlockWorkbook`·`UnlockResult` 시그니처 불변(스텁 본문만 채움), graphify 그래프 파일 없음·MCP 연결 실패 | 조각 IV 의 번호를 `le32(0)` 으로 고정했더니 4096 바이트 넘는 파일 시험만 red(나머지 10개 green), 되돌려 green | - 테스트: apps/web/lib/excel/decrypt.test.ts ← V3 — 케이스 5개 / 경계값 0·단위 변환 2·판정 순서 3·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>- 모킹: 없음(Node 의 실제 `crypto.subtle` 사용)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 충족(`readTable` 두 갈래: Agile→encrypted·Standard→encrypted_unsupported, 고정 파일은 Agile 로 확인) · unit apps/web/lib/excel/read.test.ts, 전체 게이트 green(`tsc` 가 api-shape 사본 대조) | skip: graphify 그래프 파일 없음·MCP 연결 실패. 대신 Grep 으로 `ReadResult`·`ReadError`·`TemplateResult`·`parseTemplateFile` 을 쓰는 파일 5개(`read.ts`·`read.test.ts`·`api-shape.test.ts`·`state.ts`·`state-upload.test.ts`) 확인. 오류 종류만 하나 늘어난 타입 확장이고 `tsc` green | `readTable` 이 두 방식 모두 `encrypted` 를 돌려주게 했더니 Standard 시험이 `kind: "encrypted"` 로 red, 되돌려 green | - 테스트: apps/web/lib/excel/read.test.ts ← V3 — 케이스 1개 추가 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 0<br>- 테스트 이름: 추가한 제목 1개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 1개 = 케이스 1개, 암호 방식별 분기 V3 대응(기존 고정 파일 시험이 Agile 쪽을 이미 봄)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 해당 없음(짝 이름 조사 표는 task V 문구에 없고 batch 4 가 지정한 시험) · unit apps/web/lib/catalog.test.ts, 전체 게이트 green | skip: 공용 심볼 `pairLabel` 시그니처 불변(스텁 본문만 채움), graphify MCP 연결 실패(`CONNECTION_CLOSED`) | 스마트스토어 조사 `와` 를 `과` 로 바꿨더니 smartstore 케이스만 `expected '스마트스토어과 CJ대한통운'` 로 red(나머지 6개 green), 되돌려 green | - 테스트: apps/web/lib/catalog.test.ts ← 지정 V 없음(impl 문서 batch 4 지정, 화면에 그대로 보이는 문구) — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (고정 표 조회라 결함 종류 다섯에 안 들어간다. 종류 합계가 케이스 수와 다른 이유)<br>- 테스트 이름: 제목 2개 대조(`it.each` 한 줄이 여섯 케이스), 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 조사 6개는 마켓마다 다른 값이라 반복이 아님. 결함 종류에는 못 대 impl 문서 지정으로만 남김<br>- 모킹: 없음<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족(`loadStore` 의 v1 두 키 옮기기·v1 안 지움·v2 있으면 다시 안 옮김) · unit apps/web/lib/mapping-store.test.ts, 전체 게이트 green | skip: 공용 심볼(`pairId`·`loadStore`·`listPairs`·`getStoredMapping`) 시그니처 불변(스텁 본문만 채움), graphify MCP 연결 실패. 대신 `components/**` 에서 v2 함수를 import 하는 곳이 아직 없음을 Grep 으로 확인 | v2 가 있어도 v1 을 먼저 옮기게(`text !== null && migrateV1(target) === null`) 바꿨더니 「v2 가 이미 있으면 다시 옮기지 않고」·「v2 가 깨진 JSON 이면」 두 시험이 red, 되돌려 green | - 테스트: apps/web/lib/mapping-store.test.ts ← V3 — 케이스 9개 / 경계값 2·단위 변환 0·판정 순서 3·null 빈값 4·화면 동작 0<br>- 테스트 이름: 제목 9개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 대응<br>- 모킹: 없음(가짜 Storage 하나만 대체, 상한 미만)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 6 | V3 충족(`savePairMapping` 의 `pairAdded` 네 경우·`matchStored` applied·missing) · unit apps/web/lib/mapping-store.test.ts, 전체 게이트 green | skip: 공용 심볼(`savePairMapping`·`matchStored`·`recordLocked`·`isLockedDay`) 시그니처 불변(스텁 본문만 채움), graphify MCP 연결 실패 | `pairAdded` 를 `existing === undefined` 하나로 줄이고 `recordLocked` 가 UTC 날짜를 적게 했더니 첫 짝 `pairAdded` 시험과 서울 날짜 시험 둘, 셋이 red(`3 failed`), 되돌려 green | - 테스트: apps/web/lib/mapping-store.test.ts ← V3 — 케이스 14개 / 경계값 6·단위 변환 1·판정 순서 4·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 11개 대조(`it.each` 한 줄이 셋), 걸린 것 없음<br>- 케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>- 모킹: 없음(가짜 Storage, `setItem` 만 던지게 바꾼 것 하나, 상한 미만)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 7 | V3 직접 매핑 없음(고치기·지우기는 TASK-2 관리 화면이 쓰는 함수) · unit apps/web/lib/mapping-store.test.ts, 전체 게이트 green | skip: 공용 심볼(`updatePairMapping`·`deletePairMapping`) 시그니처 불변(스텁 본문만 채움), graphify MCP 연결 실패 | 두 방향이 비어도 짝을 남기고 밖의 source 도 그대로 두게 했더니 3개 red(밖 source null 처리·남은 방향까지 지우면 짝 사라짐·마지막 짝 뒤 재로드), 되돌려 green | - 테스트: apps/web/lib/mapping-store.test.ts ← 지정 V 없음(impl 문서 batch 7 지정, TASK-2 가 쓰는 함수의 계약) — 케이스 7개 / 경계값 2·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 결함 종류 대응<br>- 모킹: 없음(가짜 Storage 하나, 상한 미만)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 8 | V5 충족 · static `ui_lint.py apps/web --stack nextjs` 종료 0. V3 전체 게이트 green(`tsc` 가 `savedOrLockedKey`·`hasSavedAndLockedKeys` 를 쓰던 곳이 없음을 확인). V2 중간 확인(이전 증분 인수 시험이 새 Key 로 도는지)은 미실행 — 이전 증분 TC-003 이 `01.pair_select` 를 단언해 batch 9 뒤에야 돌 수 있어 batch 9 뒤로 미뤘다 | skip: graphify 그래프 파일 없음(`.planning/graphify-out/` 비어 있음)·MCP 연결 실패. 대신 Grep 으로 `savedOrLockedKey`·`hasSavedAndLockedKeys` 를 쓰던 파일 2개(`IssuePanel.tsx`·`SavedNotice.tsx`)를 확인하고 둘 다 이 batch 에서 고쳤다. `uxKey` 는 시그니처 그대로고 접두만 바뀌었다(caller 8개 파일, 코드 변경 없음) | 미실행 — 이 batch 에 단위 시험이 없다(아래 테스트 칸) | - 테스트: 미작성 — Key 접두·문구를 바꾸고 링크를 더한 것뿐이라 결함 종류 다섯에 드는 새 판정이 없다. `uxKeyOf01` 은 화면 번호 비교 하나로 시험용 속성을 다는지 정하고, 그 값을 단언하면 렌더 결과를 되읽는 시험이 된다. Key 는 인수 시험(`i2-unlock` 002 의 `unsupported_guide`, 이전 증분 시험의 `keyI2`)이 본다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 9 | V1 부분 충족(짝 선택·저장 알림·`mapping_source`·새 짝 뒤 짝 선택 판정) · unit `components/convert/state-pairs.test.ts`·`state-upload.test.ts`·`state-saved-edit.test.ts`, 전체 게이트 green. V1 integration 중간 확인: `i2-pairs.test.ts` 의 005·009 통과, 004 는 2단계 `01.new_pair_note`(batch 12 몫), 008 은 2단계 `01.remap_button`(batch 11 몫)에서 멈춤 — 둘 다 batch 9 몫 단계(짝 선택지·새 짝 만들기·마켓 선택 숨김)는 지난 뒤다. V2 중간 확인 integration: `order-to-courier`(001·003·008·009)·`invoice-to-market`(002)·`privacy`(004) 6개 통과(batch 8 Key 이전 포함). V5 충족 · static `ui_lint` 종료 0 | skip: graphify 그래프 파일 없음·MCP 연결 실패. 대신 Grep 으로 확인: `ScreenState`·`ScreenAction`(`saved_loaded`→`store_loaded`·`pair_selected`, `convert_finished` 의 `saved`→`store`)과 `FilePanel` props 를 쓰는 곳은 `ConvertScreen.tsx` 와 상태 시험 세 파일뿐이고 모두 이 batch 에서 고쳤다(caller 4개, 5 이하) | `showsTemplateUpload` 가 방향을 안 보게(`selection.kind === 'new'`) 하고 `convert_finished` 가 짝을 고르지 않게 했더니 `state-pairs.test.ts` 의 「송장 화면에서 고르면 견본 칸이 보인다」·「새 짝으로 변환을 마치면」 둘이 red(9 passed·2 failed), 되돌려 green | - 테스트: components/convert/state-pairs.test.ts ← V1 — 케이스 11개 / 경계값 2·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 7. components/convert/state-upload.test.ts ← V1 — 케이스 3개 고침(저장한 짝 적용·새 짝 만들기면 저장본 무시·빠진 열) / 화면 동작 2·null 빈값 1. components/convert/state-saved-edit.test.ts ← V1 — 케이스 2개 고침(`mapping_source` saved·new, 픽스처만 v2 짝으로) / 화면 동작 2<br>- 테스트 이름: 새로 쓰거나 고친 제목 13개 대조, `$selection.kind`·`$direction`·`$shown` 이 내부 값(`pair`·`to_courier`·`false`)으로 찍히던 세 `it.each` 제목 → 케이스마다 문장 이름(`$name`)으로 고침<br>- 케이스 판단: state-pairs 시나리오 11개 = 케이스 11개, 모두 V1·결함 종류 대응. state-upload 「저장본과 같은 머리글의 견본을 먼저 올려도 저장본 적용」 1개 삭제 — 짝을 고르면 견본 칸이 숨어 그 시나리오가 화면에서 생기지 않는다. state-saved-edit 「마켓을 바꾸면 저장 알림 대신 열 맞추기 패널」 1개 삭제 — 마켓 선택 상자는 새 짝일 때만 보여 저장본과 만나지 않고, 저장본을 무시하는 판정은 state-upload 「새 짝 만들기를 고르고…」 가 본다<br>- 모킹: 없음(순수 reducer)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 10 | V4 첫 검사 충족 · static Grep 도구로 `apps/web/lib`·`apps/web/components` 를 따로 보아 `export function saveMapping\|export function matchSaved` 0건. V3 전체 게이트 green(`tsc` 가 `api-shape.test.ts` 사본과 대조). V2 중간 확인은 batch 9 뒤 실행분(`order-to-courier`·`invoice-to-market`·`privacy` 6개 통과)으로 갈음 — batch 10 은 화면이 이미 안 쓰는 export 와 그 시험만 지워 화면 동작이 바뀌지 않는다 | skip: graphify 그래프 파일 없음·MCP 연결 실패. 대신 Grep 으로 `saveMapping`·`matchSaved`·`SavedMatch` 를 쓰던 곳을 확인: batch 9 뒤 남은 caller 는 `mapping-store.test.ts`·`api-shape.test.ts` 둘이고 이 batch 에서 고쳤다(caller 0, 앱 코드 쪽은 `ConvertScreen.tsx`·`state.ts` 가 batch 9 에서 이미 v2 함수로 바뀜) | 미실행 — 코드를 지우기만 한 batch 라 새 판정이 없다. 지운 것의 판별자는 V4 Grep 이고 위에서 0건을 확인했다 | - 테스트: apps/web/lib/mapping-store.test.ts ← V3 — 케이스 2개 고침(`loadMapping` 같은 방향·다른 방향, `saveMapping` 대신 저장소에 v1 값을 심어 시작) / null 빈값 2. 「matchSaved」 묶음 3개 삭제 — 같은 세 갈래(none·missing·applied, 열 순서·추가 열 포함)를 batch 6 의 「matchStored」 묶음이 본다. apps/web/lib/api-shape.test.ts ← V4 — `saveMapping`·`SavedMatch`·`matchSaved` 단언 셋과 사본 타입 `SavedMatch` 삭제<br>- 테스트 이름: 고친 제목 2개와 바꾼 describe 이름 1개(`saveMapping·loadMapping` → `loadMapping`) 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V3·결함 종류 대응. 삭제 3개는 위 사유<br>- 모킹: 없음(가짜 Storage 하나)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 11 | | | | |
| 12 | | | | |
| 13 | | | | |
| 14 | | | | |

## N. Notes

- 입력 사본: `context/TASK-1.md`(TC 원문·ADR-0002 2절·analytics 이벤트), `context/TASK-0a.md` 2절(6절 시그니처), `context/TASK-0d.md` 2절(시험 공통 전략). 스택 참고: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`(화면 batch 시작 전에 읽는다).
- 인수 시험에서 뽑은 화면 계약(QA 소유라 읽기만 했다): `pair_select`·`market_select`·`courier_select` 는 네이티브 `<select>`. 저장한 짝이 있으면 마지막으로 쓴 짝이 처음부터 골라져 있고 그때 `market_select`·`template_upload` 는 숨는다. 02 의 짝 목록은 어느 방향이든 매핑이 하나라도 있는 짝을 모두 보인다. `reupload_button` 은 오류 패널·풀 수 없는 방식 안내·암호 패널 셋이 같은 Key 이고 암호 패널에서는 `password_panel` 안에 있다. 암호 입력란은 「파일 열기」 직후 값이 빈 문자열이거나 DOM 에서 빠져야 하고, `01.progress` 에 「파일을 여는 중」 이 한 번은 나타나야 한다. `convert_complete` 가 먼저 기록된 뒤 `repeat_convert`·`locked_convert`·`pair_add` 가 온다. `file_locked` 는 파일마다 한 번(틀린 암호 재시도로 늘지 않음). `oecc.locked_day.v1` 은 날짜 글자 하나다.
- `verify_gate_mapping.py` 는 `GATE_MAPPING=green`(경고 1건은 V9 `out-of-scope`)이다. 고정 파일 판 확인은 `node` 실행이 권한으로 거부돼 못 했다.
