<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-18
last-reviewed: 2026-11-18
status: draft
epic-key: order-excel-courier-converter-i4
task-id: TASK-2
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/tasks/TASK-2.md
  - .planning/epics/order-excel-courier-converter-i4/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 배포 전 검사 scripts/release-check.mjs 로 운영 주소 없이 만든 빌드를 막는다

## 판정 요약

- 만드는 것: TASK-0a 가 둔 `checkReleaseOutput` 스텁을 ADR-0004 2절 「운영 주소 검사」대로 채우고 CLI 를 붙인다. 시험 안에서 만든 임시 디렉토리로 네 경우와 통과를 보는 단위 시험을 더한다. batch 1개.
- 지금 판정할 것: 없음. task V·brief 와 다르게 가는 결정이 없다.
- 남은 위험:
  - 로컬 호스트 주소 검사는 ADR 원문의 `http(s)://`·`//` 뒤 호스트에 더해 따옴표 바로 뒤 호스트:포트(`"127.0.0.1:8080"`)와 따옴표로 감싼 IP 도 센다. 시험 빌드 `out/_next/static/chunks/app/pricing/page-*.js` 에 에뮬레이터 호스트가 `let t="127.0.0.1:8080"` 꼴로 박히고 `http://` 는 실행 중에 붙어서, `//` 꼴만 보면 ADR 이 막겠다고 한 「에뮬레이터 주소를 넣은 시험 빌드」 가 통과한다. QA 인수 시험 TC-005 4단계와 같은 기준이다. 라이브러리가 이런 꼴의 글자를 넣으면 운영 빌드도 막히는데, ADR 3절 Negative 대로 출처를 고치고 검사에서 빼지 않는다.
  - 운영 주소 비교는 「기대 주소 그 자체」 또는 「기대 주소/」로 시작해야 맞다고 본다. 앞부분만 같은 다른 호스트(`https://songjang-excel.web.app.evil.example`)를 막는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 바꿀 파일이 둘이고 batch 가 하나라 impl-plan·impl-worker subagent 없이 워커 세션이 직접 구현했다(무인 워커 작은 변경 예외).
- A2: 단위 시험은 `scripts/release-check.test.mjs` 로 둔다. `tsconfig.json` 이 `allowJs: false` 라 `.ts` 시험에서 `.mjs` 를 가져오면 TS7016 으로 막힌다. vitest 기본 포함 꼴이 `*.test.mjs` 를 잡아 CIC-0018 명령이 그대로 돌린다.
- A3: 운영 주소가 비었거나 틀리면 그 문제 하나만 돌려준다. 기대 주소가 없으면 출처를 견줄 수 없어서다.
- A4: 필요한 파일(`sitemap.xml`·`robots.txt`·세 페이지)이 없거나 `<loc>`·`Sitemap:` 줄·`og:image` 메타가 하나도 없으면 `origin_mismatch` 로 센다. 문제 코드 넷 안에서 가장 가까운 것이다.
- A5: 「운영 주소 없이 만든 빌드입니다」 는 불일치 값이 로컬 호스트를 가리킬 때 그 줄 끝에 덧붙인다. 운영 주소 없이 만든 빌드는 `siteUrl()` 기본값 `http://localhost:3000` 으로 채워지기 때문이다.
- A6: 글자 파일의 로컬 호스트 주소는 파일마다 한 번만 센다.
- A8: CLI 실행 판별은 `import.meta.url` 과 `process.argv[1]` 을 `realpathSync` 로 푼 실제 경로끼리 견준다. Node 가 `import.meta.url` 을 실제 경로로 풀어서 심볼릭 링크로 부르면 두 값이 어긋나 검사 없이 종료 0 으로 끝날 수 있다는 리뷰 지적을 받았다.
- A7: 로컬 호스트 꼴을 ADR 원문보다 넓힌 근거는 판정 요약 「남은 위험」 첫 줄이다. ADR 의 결정(에뮬레이터 빌드를 막는다)을 지키는 쪽으로 넓혔고 결정 자체를 바꾸지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/scripts/release-check.mjs` | 수정 | 스텁을 판정과 CLI 로 채운다 | read |
| `apps/web/scripts/release-check.test.mjs` | 신규 | `checkReleaseOutput` 단위 시험 7건 | read |

**손대지 말 것**: `lib/site.ts`, 페이지 metadata·sitemap·robots·llms.txt·`public/og-image.png`·`scripts/og-image/`, `firebase.json`, `package.json`, `apps/web/test/`, `.github/`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 배포 전 검사 판정과 CLI | `apps/web/scripts/release-check.mjs`, `apps/web/scripts/release-check.test.mjs` | 새 시험 파일 `apps/web/scripts/release-check.test.mjs`. 게이트 래퍼 전체(부분 게이트가 `.mjs` 를 맡지 않는다) |

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `npm run build:acceptance` 뒤 `npm run test:acceptance` 리포트에서 TC-i4-005·008, TC-i3-008·009 passed |
| V2 | 게이트 래퍼 `GATE_VERIFY_RESULT=green`, 단위 시험 7건 |
| V3 | TC-i4-005 1단계가 같은 명령(운영 주소 환경값을 지운 `node scripts/release-check.mjs out`)으로 종료 1·「운영 주소가 비었습니다」를 본다. 워커 권한에 `node` 직접 실행이 없어 이 경로로 확인했다 |
| V4 | `seo_static.py .ultra/out-release --base-url https://songjang-excel.web.app --no-faq` |
| V5 | Grep 으로 `console\.`·`fetch(` 0줄, `^import` 세 줄 모두 `node:` |
| V6 | `git diff --name-only origin/epic/order-excel-courier-converter-i4...HEAD` |
| V7 | 운영 배포 뒤 사람 서명(이 task 에서 돌리지 않는다) |

## 6. 자가검증 기록

### batch 1

- 테스트: `apps/web/scripts/release-check.test.mjs`
  - `checkReleaseOutput > 운영 주소가 비면 site_url_empty 로 실패한다`
  - `checkReleaseOutput > https 가 아니거나 로컬 호스트인 운영 주소는 site_url_invalid 다`
  - `checkReleaseOutput > 다른 출처를 가리키는 sitemap·og:image 는 파일 이름과 함께 origin_mismatch 다`
  - `checkReleaseOutput > 운영 주소 없이 만든 빌드를 운영 주소로 검사하면 그 사실을 덧붙인다`
  - `checkReleaseOutput > 주소 끝 / 와 비슷한 앞부분 출처를 가르고 빠진 파일·메타도 origin_mismatch 다`
  - `checkReleaseOutput > 글자 파일 안 로컬 호스트 주소는 상대 경로와 함께 localhost_url 이다`
  - `checkReleaseOutput > 운영 주소만 가리키는 산출물은 통과하고 끝 / 를 걷은 출처를 돌려준다`
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/order-excel-courier-converter-i4` → `GATE_VERIFY_RESULT=green checks=5`. 단위 시험 리포트 285건 통과·0건 실패, `release-check.test.mjs` 포함.
- V1: `npm run build:acceptance` 뒤 `npm run test:acceptance` → 41건 중 34건 통과. TC-i4-005·i4-008·i3-008·i3-009 모두 passed. 실패 7건(TC-i4-001·002·003·004·007·009·010)은 견본 매핑 패널과 「비워 두기」 로 TASK-1 몫이고 이 task 가 바꾼 파일을 거치지 않는다.
- V3: TC-i4-005 1단계(같은 명령)가 passed.
- 로컬 호스트 꼴을 넓힌 뒤(A7) 다시 확인: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=d0dfa0a`(작업트리 변경 포함), `npm run build:acceptance` 뒤 `npx vitest run test/acceptance/i4-release.test.ts test/acceptance/i3-og.test.ts` → 4건 통과(TC-i4-005·008, TC-i3-008·009). 시험 빌드 `out/` 의 pricing 청크에 `"127.0.0.1:8080"` 이 있음을 Grep 으로 확인했고 단위 시험에 같은 꼴을 더했다.
- 리뷰 반영 뒤(A8, 따옴표 IP 시험 양성 `'0.0.0.0'`·음성 `"127.0.0.1.nip.io"` 추가) 다시 확인: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=27c81d0`(작업트리 변경 포함), `npm run build:acceptance` 뒤 같은 인수 시험 4건 통과. TC-i4-005 가 CLI 종료 코드 1·1·0 을 단언하므로 바뀐 실행 판별로도 CLI 가 돈다.
- V4: `RESULT tool=seo_static rc=0 errors=0 warnings=0`.
- V5: Grep 결과 `console\.`·`fetch(` 0줄, import 세 줄(`node:fs`·`node:path`·`node:url`).
