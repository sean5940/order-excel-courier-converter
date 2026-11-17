# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0004-preset-offer-release-check.md` | `0cf672d95f06aa026e717c3a1be72529a56ffbfb` |

## 2. ADR-0004 7절 CI 체크(원문)

lite 경로라 인프라 트랙이 없어 이 ADR 이 CI 체크 절을 함께 쓴다. job 은 ADR-0001~0003 과 같은 `.github/workflows/ci.yml` 의 다섯이고 CI 는 로컬에서 돈다(등록부 GitHub 줄). 앞의 넷이 필수이고 인수 시험 job 은 비필수다.
CIC-ID 는 프로젝트 번호라 ADR-0003 의 CIC-0011~0015 다음 번호를 쓴다. 같은 job 의 name 앞머리를 이 번호로 바꾼다(N절).
로컬 게이트 첫 줄 `cd apps/web && npm ci --prefer-offline` 은 의존성 설치라 체크로 두지 않고 job 마다 검사 단계 앞 설치 단계로 돈다(ADR-0002·0003 7절과 같다).
자동 TC(integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험이고 CIC-0020 이 그 디렉토리 전부를 돌린다. 단위 시험은 그 밖의 `apps/web/**/*.test.ts(x)`·`*.test.mjs` 이고 CIC-0018 이 돌린다.

### CIC-0016 타입 검사
checks: AC-order-excel-courier-converter-i4-004

- job: .github/workflows/ci.yml#typecheck
- 명령: `cd apps/web && npx tsc --noEmit`
- 필수: 예. `AnalyticsEvent` 유니온이 `preset_offer`·`preset_request` 의 매개변수를 `market`·`courier` 로 묶어 다른 키를 컴파일 단계에서 막고, `Feature` 와 `PreregisterFeature` 를 나눠 잠긴 기능 이벤트에 `preset_mapping` 이 들어가지 않게 한다.

### CIC-0017 린트
checks: AC-order-excel-courier-converter-i4-004

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예. ADR-0001 의 네트워크 API 제한(`fetch`·`XMLHttpRequest`·`sendBeacon` 은 `lib/preregister.ts`·`lib/consent.ts` 밖 금지)이 `PresetOffer` 에도 걸리고 `no-console` 이 `scripts/release-check.mjs` 에도 걸린다.

### CIC-0018 단위 시험
checks: AC-order-excel-courier-converter-i4-001, AC-order-excel-courier-converter-i4-003, AC-order-excel-courier-converter-i4-004, AC-order-excel-courier-converter-i4-005, AC-order-excel-courier-converter-i4-007

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다. `needsPresetOffer`(저장 짝·미저장 짝·to_market 만 저장된 짝·저장소 막힘)·`presetButtonLabel`(기타 이름)·`recordOffer`/`isOfferDay`(Asia/Seoul 날짜 경계)·`buildCommitBody`(feature preset_mapping)·`sanitizeParams`(feature 셋)·`suggestMapping`(품목명 ← 상품명)·`checkReleaseOutput`(빈 주소·localhost 산출물·다른 출처·맞는 산출물을 시험 안에서 만든 작은 디렉토리로)을 본다.

### CIC-0019 정적 빌드
checks: AC-order-excel-courier-converter-i4-005

- job: .github/workflows/ci.yml#build
- 명령: `cd apps/web && npm ci && npm run build`
- 필수: 예. 운영 주소 없이도 빌드는 성공하고 `out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다. 배포 전 검사는 이 job 이 아니라 release.json 의 빌드 명령과 CIC-0020 이 돌린다.

### CIC-0020 acceptance 인수 시험
checks: AC-order-excel-courier-converter-i4-001, AC-order-excel-courier-converter-i4-002, AC-order-excel-courier-converter-i4-003, AC-order-excel-courier-converter-i4-004, AC-order-excel-courier-converter-i4-005, AC-order-excel-courier-converter-i4-007

- job: .github/workflows/ci.yml#acceptance
- 명령: `cd apps/web && SDLC_SITE_URL=https://songjang-excel.web.app npm run build && rm -rf .ultra/out-release && mkdir -p .ultra && cp -R out .ultra/out-release && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
- 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다.
- 리포트: 실패해도 `apps/web/.ultra/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`).
- 환경: ADR-0003 CIC-0015 와 같다(`.tool-versions` 의 Java 21, `firestore-debug.log` gitignore, vitest 안 playwright chromium 이 `out/` 정적 서버를 연다). 첫 빌드는 운영 주소를 넘긴 배포용 빌드라 `.ultra/out-release` 로 옮겨 두고, 둘째 빌드(에뮬레이터·시험 측정 ID, 운영 주소 없음)가 `out/` 을 채운다. AC-order-excel-courier-converter-i4-005 시험은 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 지운 환경으로 `node scripts/release-check.mjs out` 을 돌려 종료 1 과 「운영 주소가 비었습니다」 를 보고, `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `node scripts/release-check.mjs .ultra/out-release` 를 돌려 종료 0 을 보며 그 사본의 sitemap·robots·세 페이지 `og:image` 를 직접 읽는다. 네트워크 기록 시험(AC-order-excel-courier-converter-i4-004)은 playwright 의 `request` 이벤트로 모든 요청의 주소·본문을 모은다.

## 3. ADR-0004 N절 해당 줄(원문)

- 로컬 게이트 맞춤: 로컬 게이트는 `settings/local-gates.json` 의 `gates` 다섯 줄 그대로 둔다(`cd apps/web && npm ci --prefer-offline` · `cd apps/web && npx tsc --noEmit` · `cd apps/web && npx eslint .` · `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json` · `cd apps/web && npm ci && npm run build`). 테스트 게이트는 이미 인수 시험을 뺀 꼴이라 맞출 것이 없다. `ultra.config.json` 의 `tc_runners` `prepare` 는 CIC-0020 명령의 두 빌드와 사본 복사(`… && cp -R out .ultra/out-release && … npm run build`)로 바꾸고 `wrap` 은 그대로 `firebase-tools emulators:exec` 다(S4a 가 옮긴다).
- CIC 번호: ADR-0003 의 0011~0015 와 겹치지 않게 0016~0020 을 쓰고 같은 다섯 job 의 `name` 앞머리를 새 번호로 바꾼다(`CIC-0016 typecheck` 꼴). 이전 증분 에픽은 S6 를 마쳐 그 앵커를 다시 보지 않는다.

## 4. 지금 `.github/workflows/ci.yml` 의 이름(참고, 2026-11-18 epic root 기준)

job id 와 이름 앞머리가 `typecheck`=`CIC-0011 타입 검사`, `lint`=`CIC-0012 린트`, `unit`=`CIC-0013 단위 시험`, `build`=`CIC-0014 정적 빌드`, `acceptance`=`CIC-0015 acceptance 인수 시험` 이다. 머리 주석은 「CI 체크 정의(ADR-0003 7절)」 다. acceptance job 의 인수 시험 단계는 시험 빌드 하나만 만든다(`.ultra/out-release` 없음).
