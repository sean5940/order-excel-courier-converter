# TASK-0c 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

## 1. ADR-0001 7절 CI 체크

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

lite 경로라 인프라 트랙이 없어 이 ADR 이 CI 체크 절을 함께 쓴다. CI 는 로컬에서 돈다(등록부 GitHub 줄, ADR-0049). job 은 `.github/workflows/ci.yml` 에 둔다. 앞의 넷이 필수이고 인수 시험 job 은 비필수다.
자동 TC(integration·golden)는 모두 `apps/web/test/acceptance/` 아래 vitest 시험으로 두고 CIC-0005 가 그 디렉토리 전부를 돌린다. 단위 시험은 그 밖의 `apps/web/**/*.test.ts(x)` 이고 CIC-0003 이 돌린다.

### CIC-0001 타입 검사
checks: AC-order-excel-courier-converter-001, AC-order-excel-courier-converter-004

- job: .github/workflows/ci.yml#typecheck
- 명령: `cd apps/web && npx tsc --noEmit`
- 필수: 예. `AnalyticsEvent` 유니온이 허용 밖 매개변수 키를 컴파일 단계에서 막는다.

### CIC-0002 린트
checks: AC-order-excel-courier-converter-004

- job: .github/workflows/ci.yml#lint
- 명령: `cd apps/web && npx eslint .`
- 필수: 예. ESLint `no-restricted-imports`·`no-restricted-globals` 로 `fetch`·`XMLHttpRequest`·`navigator.sendBeacon` 을 `lib/preregister.ts`·`lib/consent.ts` 밖에서 쓰지 못하게 한다.

### CIC-0003 단위 시험
checks: AC-order-excel-courier-converter-001, AC-order-excel-courier-converter-002, AC-order-excel-courier-converter-003, AC-order-excel-courier-converter-008

- job: .github/workflows/ci.yml#unit
- 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`
- 필수: 예. 인수 시험(`test/acceptance/`)을 뺀다.

### CIC-0004 정적 빌드
checks: AC-order-excel-courier-converter-001, AC-order-excel-courier-converter-005

- job: .github/workflows/ci.yml#build
- 명령: `cd apps/web && npm run build`
- 필수: 예. `out/` 에 `index.html`·`reverse/index.html`·`pricing/index.html`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다.

### CIC-0005 acceptance 인수 시험
checks: AC-order-excel-courier-converter-001, AC-order-excel-courier-converter-002, AC-order-excel-courier-converter-003, AC-order-excel-courier-converter-004, AC-order-excel-courier-converter-005, AC-order-excel-courier-converter-006, AC-order-excel-courier-converter-007, AC-order-excel-courier-converter-008

- job: .github/workflows/ci.yml#acceptance
- 명령: `cd apps/web && NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST=127.0.0.1:8080 NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-TEST000000 npm run build && npx firebase-tools emulators:exec --only firestore --project demo-order-excel-courier-converter "npx vitest run test/acceptance --reporter=default --reporter=json --outputFile.json=.ultra/acceptance-report.json"`
- 필수: 아니오. job id 에 acceptance 가 들어 필수 체크에서 빠진다.
- 리포트: 실패해도 `apps/web/.ultra/acceptance-report.json` 을 artifact `ultra-acceptance-report` 로 올린다(업로드 단계 `if: always()`).
- 환경: `firebase-tools` 15 는 Java 21 이상이라 저장소 `.tool-versions` 에 `java zulu-21.54.109` 를 적는다(등록부 3절). 에뮬레이터 로그 `firestore-debug.log` 를 `.gitignore` 에 넣는다. 브라우저 시험은 vitest 안에서 `playwright` 라이브러리의 chromium 으로 `out/` 을 띄운 정적 서버를 연다.

## 2. ADR-0001 N절 로컬 게이트 맞춤

원본: 같은 파일 (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`)

- 로컬 게이트 맞춤: 로컬 게이트는 이 스택의 `["cd apps/web && npx tsc --noEmit", "cd apps/web && npx eslint .", "cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json"]` 로 맞추고 `test_report` 는 `apps/web/.ultra/test-report.json` 이다. 테스트 게이트는 인수 시험을 뺀 꼴이다.

## 3. S4a 가 쓴 `ultra.config.json` 의 gates(저장소 루트, git 이 추적하지 않는다)

S4a 엔지니어 생산 세션이 2026-11-16 에 쓴 값이다. V3 대조 기준이다.

```json
[
  "cd apps/web && npm ci --prefer-offline",
  "cd apps/web && npx tsc --noEmit",
  "cd apps/web && npx eslint .",
  "cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json",
  "cd apps/web && npm ci && npm run build"
]
```

첫 줄은 새 worktree 의 의존성 설치, 마지막 줄은 release.json `build.command`(S6 운영 빌드) 그대로다. `test_report` 는 Flutter json 전용이라 이 설정에서 뺐다.

## 4. Firebase 설정(`firebase.json`)의 근거

원본: Product `decisions/adr/0001-browser-convert-static-firebase.md` (git_blob `d4da30466376117ed6c771f52e049dd1f488c6bc`) 3절 Risks

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 스크립트 공격으로 셀 값이 밖으로 나간다 | REQ-004 위반 | `firebase.json` 응답 헤더에 `Content-Security-Policy`(`connect-src 'self' https://firestore.googleapis.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`)를 둔다. 인수 테스트가 셀 값 포함 요청 0건을 본다 |
| `firestore.rules` 가 S6 배포에서 올라가지 않는다 | 사전 등록이 권한 거부로 실패해 MET-01 분자가 0 | 스모크 뒤 운영에서 사전 등록 한 건을 넣어 본다(QA 의 배포 뒤 TC). `firebase.json` 에 `firestore.rules` 를 묶어 hosting 과 함께 배포한다 |

원본: Product `epics/order-excel-courier-converter/release.json` (git_blob `c32d6705a633307bc83480fc167769ebc2c76c50`)

- `"target": "firebase-hosting"`, `"project": "songjang-excel-sean5940"`, `"site": "songjang-excel"`, `"build": {"command": "cd apps/web && npm ci && npm run build", "output_dir": "apps/web/out", "cwd": "."}`

계획 메모(S4a 결정, 사본 밖): 꼴은 아래와 같다. 값은 위 원문에서 왔다.

```json
{
  "hosting": {
    "site": "songjang-excel",
    "public": "apps/web/out",
    "cleanUrls": true,
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "headers": [
      { "source": "**", "headers": [
        { "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; connect-src 'self' https://firestore.googleapis.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'" }
      ] }
    ]
  },
  "firestore": { "rules": "firestore.rules" },
  "emulators": { "firestore": { "port": 8080 }, "ui": { "enabled": false } }
}
```

- 에뮬레이터는 CSP 를 쓰지 않는다(인수 시험은 정적 서버로 `out/` 을 연다). `connect-src` 에 에뮬레이터 주소가 없어도 시험이 막히지 않는다.
- 인수 시험 스크립트 `test:acceptance` 는 `apps/web` 에서 돌고 firebase-tools 는 위로 올라가며 저장소 루트의 이 파일을 찾는다.
