# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. 아래는 승인된 S3 묶음에서 이 task 가 따르는 원문을 그대로 옮긴 것이다.

## 1. 출처

| 원본 | git_blob |
|---|---|
| Product `decisions/adr/0004-preset-offer-release-check.md` | `0cf672d95f06aa026e717c3a1be72529a56ffbfb` |
| Product `epics/order-excel-courier-converter-i4/test-plan.md` | `134272e90b6dbf2facbf02652d3f42dd86626311` |
| Product `epics/order-excel-courier-converter-i4/release.json` | `a4b4202dc004e6aef2ce97fa1e6a29302a0f4f0f` |

## 2. ADR-0004 2절 해당 부분(원문)

- **운영 주소 검사**(REQ-order-excel-courier-converter-i4-004, AC-order-excel-courier-converter-i4-005): 환경값 이름은 S6 가 넘기는 `SDLC_SITE_URL` 이고 옛 별칭 `SITE_BASE_URL` 도 받는다. `siteUrl()` 의 순서(`SDLC_SITE_URL` → `SITE_BASE_URL` → `http://localhost:3000`)는 바꾸지 않는다. 시험용 빌드와 로컬 게이트 빌드는 지금처럼 환경값 없이 만들어진다(spec N절). 대신 배포 전 검사 `node scripts/release-check.mjs <out 디렉토리>` 를 새로 두고 release.json 의 `build.command` 끝에 잇는다. S6 는 그 명령 전체를 `SDLC_SITE_URL` 과 함께 돌리므로 검사가 실패하면 빌드가 실패해 배포하지 않는다. 검사는 아래를 모두 본다.
  - 기대 주소: 검사 시점 환경의 `SDLC_SITE_URL`(없으면 `SITE_BASE_URL`)다. 둘 다 비었으면 `site_url_empty` 로 실패하고 「운영 주소가 비었습니다. SDLC_SITE_URL 을 넘겨 다시 빌드하세요」 를 낸다. `https://` 로 시작하지 않거나 호스트가 `localhost`·`127.0.0.1`·`0.0.0.0` 이면 `site_url_invalid` 다.
  - `sitemap.xml` 의 모든 `<loc>`, `robots.txt` 의 `Sitemap:` 줄, `index.html`·`reverse/index.html`·`pricing/index.html` 의 `og:image` 메타 `content` 가 기대 주소로 시작한다. 아니면 `origin_mismatch`(어느 파일의 무엇인지 함께)다. 환경값 없이 만든 빌드를 운영 주소로 검사하면 여기서 「운영 주소 없이 만든 빌드입니다」 를 덧붙여 실패한다.
  - out 디렉토리 아래 글자 파일(`.html`·`.xml`·`.txt`·`.json`·`.js`·`.css`·`.webmanifest`)에 `localhost`·`127.0.0.1`·`0.0.0.0` 을 호스트로 가리키는 주소(`http(s)://` 나 `//` 뒤)가 하나라도 있으면 `localhost_url`(파일 상대 경로와 함께)이다. 에뮬레이터 주소를 넣은 시험 빌드도 여기서 떨어진다(배포하면 안 되는 빌드다).
  - 실패면 종료 코드 1 과 원인 줄들을 표준 오류로 낸다. 통과면 종료 코드 0 과 「운영 주소 <주소> 확인」 한 줄을 표준 출력으로 낸다. `console` 대신 `process.stdout.write`·`process.stderr.write` 를 쓴다(`no-console`).
- **TC-order-excel-courier-converter-i3-008 의 기대 출처**(spec N절이 넘긴 것): 운영 주소를 넘긴 빌드에서만 `og:image` 출처를 본다. 기대 출처는 그 빌드에 넘긴 `SDLC_SITE_URL` 값이다. 인수 시험 준비 단계가 `SDLC_SITE_URL=https://songjang-excel.web.app` 로 따로 만든 배포용 빌드 사본(`.ultra/out-release`, 7절 CIC-0020)을 읽는다. 환경값 없는 빌드의 `localhost` 출처를 기대하는 단언은 더 두지 않는다.

ADR-0004 3절 Negative(원문 발췌): 운영 주소 검사는 out 디렉토리의 글자만 본다. 라이브러리가 `localhost` 를 가리키는 문자열을 번들에 넣으면 운영 빌드도 막힌다. 그때는 그 문자열의 출처를 고치고 검사 대상에서 빼지 않는다.

ADR-0004 4절 B(원문): 배포 전 검사를 `firebase.json` 의 hosting `predeploy` 훅에 두는 안은 거절했다. 훅은 배포 프로세스의 환경에서 돈다. S6 가 빌드에만 `SDLC_SITE_URL` 을 넘기고 배포 명령에는 넘기지 않으면 맞는 빌드도 `site_url_empty` 로 막힌다. 빌드 명령 끝에 이으면 빌드와 같은 환경을 본다.

## 3. ADR-0004 6절 이 task 몫 시그니처(원문 발췌)

```text
apps/web/scripts/release-check.mjs      // 새 파일. 배포 전 검사
  export function checkReleaseOutput(outDir: string, siteUrl: string | undefined):
    { ok: true; origin: string } | { ok: false; problems: { code: 'site_url_empty' | 'site_url_invalid' | 'origin_mismatch' | 'localhost_url'; file?: string; message: string }[] }
  // CLI: node scripts/release-check.mjs <outDir>
  //   siteUrl = process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL. 실패면 표준 오류에 message 줄들과 종료 1,
  //   통과면 표준 출력에 '운영 주소 <origin> 확인' 과 종료 0. console 을 쓰지 않는다

apps/web/lib/site.ts
  export function siteUrl(): string       // 그대로(SDLC_SITE_URL → SITE_BASE_URL → 'http://localhost:3000', 끝 '/' 없음)
```

## 4. ADR-0004 7절 해당 체크(원문 발췌)

- CIC-0018 단위 시험 명령: `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`. … `checkReleaseOutput`(빈 주소·localhost 산출물·다른 출처·맞는 산출물을 시험 안에서 만든 작은 디렉토리로)을 본다. 단위 시험은 그 밖의 `apps/web/**/*.test.ts(x)`·`*.test.mjs` 이고 CIC-0018 이 돌린다.
- CIC-0019 정적 빌드: 운영 주소 없이도 빌드는 성공하고 `out/` 에 `index.html`·`reverse/index.html`·`mappings/index.html`·`pricing/index.html`·`og-image.png`·`sitemap.xml`·`robots.txt`·`llms.txt` 가 생긴다. 배포 전 검사는 이 job 이 아니라 release.json 의 빌드 명령과 CIC-0020 이 돌린다.
- CIC-0020 환경: 첫 빌드는 운영 주소를 넘긴 배포용 빌드라 `.ultra/out-release` 로 옮겨 두고, 둘째 빌드(에뮬레이터·시험 측정 ID, 운영 주소 없음)가 `out/` 을 채운다. AC-order-excel-courier-converter-i4-005 시험은 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 지운 환경으로 `node scripts/release-check.mjs out` 을 돌려 종료 1 과 「운영 주소가 비었습니다」 를 보고, `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `node scripts/release-check.mjs .ultra/out-release` 를 돌려 종료 0 을 보며 그 사본의 sitemap·robots·세 페이지 `og:image` 를 직접 읽는다.

## 5. release.json(원문)

```json
{
  "template": "release/v1",
  "epic": "order-excel-courier-converter-i4",
  "adr": "ADR-9001",
  "target": "firebase-hosting",
  "project": "songjang-excel-sean5940",
  "service_name": "송장 엑셀 변환기",
  "site": "songjang-excel",
  "build": {"command": "cd apps/web && npm ci && npm run build && node scripts/release-check.mjs out", "output_dir": "apps/web/out", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-order-excel-courier-converter-i4-005", "expect_text": "송장 엑셀 변환기"},
    {"path": "/reverse", "tc": "TC-order-excel-courier-converter-i4-005", "expect_text": "송장을 마켓 양식으로"}
  ],
  "domain": {"wanted": [], "purchase": false},
  "analytics": {"provider": "ga4", "measurement_env": "NEXT_PUBLIC_GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```

## 6. TC 원문

### TC-order-excel-courier-converter-i4-005 운영 주소 없이 만든 빌드는 배포 전 검사에서 멈추고 운영 주소로 만든 빌드는 그 주소만 가리킨다
verifies: AC-order-excel-courier-converter-i4-005; oracle: integration

- 전제: CIC-0020 준비 단계가 만든 시험 빌드 `apps/web/out/`(운영 주소 환경값 없음)과 배포용 빌드 사본 `apps/web/.ultra/out-release/`(`SDLC_SITE_URL=https://songjang-excel.web.app`). 시험은 `apps/web` 에서 자식 프로세스로 검사를 부른다.
- 동작과 관측 결과:
  1. 환경에서 `SDLC_SITE_URL`·`SITE_BASE_URL` 을 지우고 `node scripts/release-check.mjs out` 을 돌린다. 종료 코드가 1 이고 표준 오류에 「운영 주소가 비었습니다」 가 든다.
  2. `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `node scripts/release-check.mjs out` 을 돌린다(운영 주소 없이 만든 빌드를 운영 주소로 검사). 종료 코드가 1 이고 표준 오류에 「운영 주소 없이 만든 빌드입니다」 가 든다.
  3. `SDLC_SITE_URL=https://songjang-excel.web.app` 로 `node scripts/release-check.mjs .ultra/out-release` 를 돌린다. 종료 코드가 0 이고 표준 출력에 「운영 주소 https://songjang-excel.web.app 확인」 이 든다.
  4. `.ultra/out-release` 를 시험이 직접 읽는다. `sitemap.xml` 의 모든 `<loc>` 과 `robots.txt` 의 `Sitemap:` 줄이 `https://songjang-excel.web.app/` 으로 시작한다. `index.html`·`reverse/index.html`·`pricing/index.html` 마다 `og:image` 메타가 하나 있고 `content` 가 `https://songjang-excel.web.app/` 으로 시작한다. 그 디렉토리 아래 글자 파일(`.html`·`.xml`·`.txt`·`.json`·`.js`·`.css`·`.webmanifest`) 어디에도 `localhost`·`127.0.0.1`·`0.0.0.0` 을 호스트로 가리키는 주소가 0건이다.
  5. `index.html` 에 「송장 엑셀 변환기」, `reverse/index.html` 에 「송장을 마켓 양식으로」 가 있다(release.json `/`·`/reverse` 스모크 문구).

### TC-order-excel-courier-converter-i4-006 배포된 공유 이미지를 사람이 보고 DESIGN.md 「공유 이미지」 와 다른 곳이 없다고 서명한다
verifies: AC-order-excel-courier-converter-i4-006; oracle: device_manual; web-path: /; phase: post_deploy

- 전제: S6 가 이번 증분을 운영(Firebase Hosting `songjang-excel`, 프로젝트 `songjang-excel-sean5940`)에 배포했다. AC 가 배포된 사이트의 `og:image` 주소를 여는 것을 관측으로 정했고, 이미지가 DESIGN.md 「공유 이미지」 꼴과 맞는지는 사람 판단이라 자동 시험이 볼 수 없다. 배포 전에 자동으로 볼 수 있는 크기·주소·글자 요소는 TC-005·008 이 본다.
- 동작: 데스크톱 Chrome 최신판으로 운영 `/` 를 열어 페이지 소스의 `og:image` 주소를 복사해 새 탭에서 연다. Product `DESIGN.md` 「공유 이미지」 절을 옆에 띄운다.
- 관측 결과: 이미지가 1200×630 이고(탭 제목이나 개발자 도구의 크기 표시) 「송장 엑셀 변환기」 이름과 한 줄 설명이 잘리거나 겹치지 않고 읽힌다. 송장 용지 바탕, 이름·설명·노란 열 칩 한 줄 꼴이 DESIGN.md 와 같다. 서명에 확인한 주소·확인 날짜와 다른 곳이 없다는 사실만 적는다. 「B 수취인명」 모노 글자가 시스템 모노인 것은 spec N절대로 받아들인다.

### TC-order-excel-courier-converter-i4-008 배포용 빌드의 공유 이미지가 1200×630 이고 원본에 서비스 이름 글자가 온전히 보인다
verifies: AC-order-excel-courier-converter-i4-006; oracle: integration; baseline: green

- 전제: `apps/web/.ultra/out-release/` 와 커밋된 `apps/web/public/og-image.png`, 그 원본 `apps/web/scripts/og-image/og-image.html`(ADR-0003 2절·6절). 이번 증분은 이미지를 새로 만들지 않아 지금 동작이 그대로인지 보는 TC 다.
- 동작: `.ultra/out-release/index.html` 의 `og:image` 값에서 경로를 떼어 `.ultra/out-release/` 아래 그 파일을 읽는다. playwright chromium 창 1200×630, 배율 1 로 `og-image.html` 을 `file://` 로 열고 `document.fonts.ready` 를 기다린다.
- 관측 결과: 그 경로가 `/og-image.png` 이고 파일이 PNG 이며 IHDR 이 1200×630 이고 바이트가 `public/og-image.png` 와 같다. `og:image:width` 가 1200, `og:image:height` 가 630 이다. 원본 페이지에 글자가 정확히 「송장 엑셀 변환기」 인 요소가 있고 그 상자가 0×0 이 아니며 1200×630 창 안에 온전히 들고 `visibility`·`opacity` 로 숨지 않았다.
