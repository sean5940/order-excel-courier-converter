# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0003-mapping-file-persist-og.md` | `c4b3280692f5d97e4facab91f35b1383e8c8d275` |

## 2. ADR-0003 7절 CI 체크(원문)

lite 경로라 인프라 트랙이 없어 이 ADR 이 CI 체크 절을 함께 쓴다. job 은 ADR-0001·0002 와 같은 `.github/workflows/ci.yml` 의 다섯이고 CI 는 로컬에서 돈다(등록부 GitHub 줄). 앞의 넷이 필수이고 인수 시험 job 은 비필수다.
CIC-ID 는 프로젝트 번호라 ADR-0002 의 CIC-0006~0010 다음 번호를 쓴다. 같은 job 의 name 앞머리를 이 번호로 바꾼다(N절).
로컬 게이트 첫 줄 `cd apps/web && npm ci --prefer-offline` 은 의존성 설치라 체크로 두지 않고 job 마다 검사 단계 앞 설치 단계로 돈다(ADR-0002 7절과 같다).
자동 TC(integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험이고 CIC-0015 가 그 디렉토리 전부를 돌린다. 단위 시험은 그 밖의 `apps/web/**/*.test.ts(x)` 이고 CIC-0013 이 돌린다.

### CIC-0011 타입 검사
checks: AC-order-excel-courier-converter-i3-006

- job: .github/workflows/ci.yml#typecheck
- 명령: `cd apps/web && npx tsc --noEmit`
- 필수: 예. `AnalyticsEvent` 유니온이 새 세 이벤트의 매개변수를 `place`·`pair_count`·`result` 로 묶어 다른 키를 컴파일 단계에서 막는다.

### CIC-0012 린트
checks: AC-order-excel-courier-converter-i3-006

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예. ADR-0001·0002 의 네트워크 API 제한(`fetch`·`XMLHttpRequest`·`sendBeacon` 은 `lib/preregister.ts`·`lib/consent.ts` 밖 금지)과 `no-console` 이 매핑 파일 코드에도 걸린다. 앱 코드(`app/`·`components/`·`lib/`)에서 `@fontsource/*` import 를 막는 줄을 `no-restricted-imports` 에 더한다.

### CIC-0013 단위 시험
checks: AC-order-excel-courier-converter-i3-002, AC-order-excel-courier-converter-i3-004, AC-order-excel-courier-converter-i3-005, AC-order-excel-courier-converter-i3-006, AC-order-excel-courier-converter-i3-007, AC-order-excel-courier-converter-i3-008

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다. `buildMappingFile`(허용 칸만)·`parseMappingFile`(꼴마다 invalid)·`importPairs`(바꾸기·더하기·남기기·순서 유지·실패 때 그대로)·`updatePairMapping`(시각 유지)·`requestPersistenceOnce`(already·denied·unsupported·두 번째 skipped)와 `public/og-image.png` 의 IHDR 1200×630 을 본다.

### CIC-0014 정적 빌드
checks: AC-order-excel-courier-converter-i3-008

- job: .github/workflows/ci.yml#build
- 명령: `cd apps/web && npm ci && npm run build`
- 필수: 예. `out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생기고 세 색인 페이지 HTML 에 `og:image` 메타가 들어간다.

### CIC-0015 acceptance 인수 시험
checks: AC-order-excel-courier-converter-i3-001, AC-order-excel-courier-converter-i3-002, AC-order-excel-courier-converter-i3-003, AC-order-excel-courier-converter-i3-004, AC-order-excel-courier-converter-i3-005, AC-order-excel-courier-converter-i3-006, AC-order-excel-courier-converter-i3-007, AC-order-excel-courier-converter-i3-008

- job: .github/workflows/ci.yml#acceptance
- 명령: `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
- 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다.
- 리포트: 실패해도 `apps/web/.ultra/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`).
- 환경: ADR-0002 CIC-0010 과 같다(`.tool-versions` 의 Java 21, `firestore-debug.log` gitignore, vitest 안 playwright chromium 이 `out/` 정적 서버를 연다). 「다른 브라우저」 는 같은 chromium 의 새 브라우저 문맥(저장소가 빈 문맥)으로 만든다. 영구화 시험은 문맥의 init script 로 `navigator.storage.persisted`·`persist` 를 바꿔 부른 횟수를 센다. 내려받은 매핑 파일은 playwright 의 download 이벤트로 받아 내용을 읽고 그 파일을 새 문맥의 `03.import_input` 에 넣는다.

## 3. ADR-0003 N절 해당 줄(원문)

- 로컬 게이트 맞춤: 로컬 게이트는 `settings/local-gates.json` 의 `gates` 다섯 줄 그대로 둔다(`cd apps/web && npm ci --prefer-offline` · `cd apps/web && npx tsc --noEmit` · `cd apps/web && npx eslint .` · `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` · `cd apps/web && npm ci && npm run build`). 테스트 게이트는 이미 인수 시험을 뺀 꼴이라 맞출 것이 없다.
- CIC 번호: ADR-0002 의 0006~0010 과 겹치지 않게 0011~0015 를 쓰고 같은 다섯 job 의 `name` 앞머리를 새 번호로 바꾼다(`CIC-0011 typecheck` 꼴). 이전 증분 에픽은 S6 를 마쳐 그 앵커를 다시 보지 않는다.

## 4. 지금 `.github/workflows/ci.yml` 의 이름(참고)

job id 와 이름 앞머리가 `typecheck`=`CIC-0006 타입 검사`, `lint`=`CIC-0007 린트`, `unit`=`CIC-0008 단위 시험`, `build`=`CIC-0009 정적 빌드`, `acceptance`=`CIC-0010 acceptance 인수 시험` 이다. 머리 주석은 「CI 체크 정의(ADR-0002 7절)」 다. 명령은 위 7절과 같다.
