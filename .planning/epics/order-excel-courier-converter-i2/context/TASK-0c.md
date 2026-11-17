# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 ADR-0002 에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

원본: Product `decisions/adr/0002-browser-decrypt-pair-store.md` (git_blob `82b6916f1adb22a6e155367c249ce9b6d21db1f0`)

## 1. 7절 CI 체크(원문)

lite 경로라 인프라 트랙이 없어 이 ADR 이 CI 체크 절을 함께 쓴다. job 은 ADR-0001 과 같은 `.github/workflows/ci.yml` 의 다섯이고 CI 는 로컬에서 돈다(등록부 GitHub 줄). 앞의 넷이 필수이고 인수 시험 job 은 비필수다.
CIC-ID 는 프로젝트 번호라 ADR-0001 의 CIC-0001~0005 다음 번호를 쓴다. 같은 job 의 name 앞머리를 이 번호로 바꾼다(N절).
로컬 게이트 첫 줄 `cd apps/web && npm ci --prefer-offline` 은 의존성 설치라 체크로 두지 않고 job 마다 검사 단계 앞 설치 단계로 돈다(이전 증분 발견 2026-11-16 TASK-0c).
자동 TC(integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험이고 CIC-0010 이 그 디렉토리 전부를 돌린다. 단위 시험은 그 밖의 `apps/web/**/*.test.ts(x)` 이고 CIC-0008 이 돌린다.

### CIC-0006 타입 검사
checks: AC-order-excel-courier-converter-i2-003

- job: .github/workflows/ci.yml#typecheck
- 명령: `cd apps/web && npx tsc --noEmit`
- 필수: 예. `AnalyticsEvent` 유니온이 허용 밖 매개변수 키를 컴파일 단계에서 막는다.

### CIC-0007 린트
checks: AC-order-excel-courier-converter-i2-003

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예. ADR-0001 의 `fetch`·`XMLHttpRequest`·`sendBeacon` 제한에 `no-console`(error)과 앱 코드에서 `xlsx-populate` import 금지를 더한다.

### CIC-0008 단위 시험
checks: AC-order-excel-courier-converter-i2-001, AC-order-excel-courier-converter-i2-002, AC-order-excel-courier-converter-i2-004, AC-order-excel-courier-converter-i2-006, AC-order-excel-courier-converter-i2-007, AC-order-excel-courier-converter-i2-008

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다. `encryptionKind`·`unlockWorkbook`(맞는 암호·틀린 암호·Standard 머리)과 저장본 v2(옮기기·pairAdded·고치기·지우기·matchStored)를 본다.

### CIC-0009 정적 빌드
checks: AC-order-excel-courier-converter-i2-006

- job: .github/workflows/ci.yml#build
- 명령: `cd apps/web && npm ci && npm run build`
- 필수: 예. `out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다.

### CIC-0010 acceptance 인수 시험
checks: AC-order-excel-courier-converter-i2-001, AC-order-excel-courier-converter-i2-002, AC-order-excel-courier-converter-i2-003, AC-order-excel-courier-converter-i2-004, AC-order-excel-courier-converter-i2-005, AC-order-excel-courier-converter-i2-006, AC-order-excel-courier-converter-i2-007, AC-order-excel-courier-converter-i2-008

- job: .github/workflows/ci.yml#acceptance
- 명령: `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
- 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다.
- 리포트: 실패해도 `apps/web/.ultra/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`).
- 환경: ADR-0001 CIC-0005 와 같다(`.tool-versions` 의 Java 21, `firestore-debug.log` gitignore, vitest 안 playwright chromium 이 `out/` 정적 서버를 연다). 암호 파일 시험 자료는 시험 안에서 xlsx-populate(Node)로 만든다. chromium 의 `localhost` 는 보안 문맥이라 `crypto.subtle` 이 있다.

## 2. N절 해당 줄(원문)

- 로컬 게이트 맞춤: 로컬 게이트는 지금 `settings/local-gates.json` 의 `gates` 다섯 줄 그대로 둔다(`cd apps/web && npm ci --prefer-offline` · `cd apps/web && npx tsc --noEmit` · `cd apps/web && npx eslint .` · `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` · `cd apps/web && npm ci && npm run build`). 테스트 게이트는 이미 인수 시험을 뺀 꼴이라 맞출 것이 없다.
- CI 체크 목록의 출처: Source `ultra.config.json`(출처가 template 이 아니다).
- CIC 번호: CIC 는 프로젝트 번호라 ADR-0001 의 0001~0005 와 겹치지 않게 0006~0010 을 쓴다. 같은 다섯 job 을 쓰므로 job `name` 앞머리를 새 번호로 바꾼다(`CIC-0006 typecheck` 꼴). 이전 증분 에픽은 S6 를 마쳐 그 앵커를 다시 보지 않는다. job 을 따로 두 벌 두면 CI 시간이 두 배라 택하지 않았다.
