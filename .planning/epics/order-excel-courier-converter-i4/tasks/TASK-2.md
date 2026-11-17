<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: order-excel-courier-converter-i4
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-order-excel-courier-converter-i4-004]
tested-by: [TC-order-excel-courier-converter-i4-005, TC-order-excel-courier-converter-i4-008, TC-order-excel-courier-converter-i4-006]
decided-by: [ADR-0004]
input-docs:
  - .planning/epics/order-excel-courier-converter-i4/brief.md
  - .planning/epics/order-excel-courier-converter-i4/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 배포 전 검사 scripts/release-check.mjs 로 운영 주소 없이 만든 빌드를 막는다

## 1. 목적

운영 주소 환경값 없이 만든 정적 빌드가 배포되지 않게 한다. `node scripts/release-check.mjs <out 디렉토리>` 가 운영 주소가 비었거나 잘못됐거나, sitemap·robots·세 페이지 `og:image` 가 그 주소로 시작하지 않거나, 산출물 글자 파일이 localhost 를 가리키면 종료 1 로 실패한다. release.json 의 빌드 명령 끝이 이 검사라 S6 배포가 그 자리에서 멈춘다. 시험·로컬 빌드는 막지 않는다.

- 연결되는 brief 능력 (Capability): REQ-004, ADR-0004 2절 「운영 주소 검사」·「TC-…-i3-008 의 기대 출처」, 6절 `checkReleaseOutput`, 7절 CIC-0018·0020
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 `SDLC_SITE_URL` 없이 만든 빌드로 배포하려 하면 「운영 주소가 비었습니다」 로 멈추고, 운영 주소로 만든 빌드는 「운영 주소 <주소> 확인」 으로 통과한다. 배포된 사이트의 sitemap·robots·공유 이미지 주소는 운영 주소를 가리킨다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/scripts/release-check.mjs`(스텁을 채운다)
  - 단위 시험: `apps/web/scripts/release-check.test.mjs`(새 파일, vitest 기본 포함 꼴 `*.test.mjs`) 또는 같은 내용을 `apps/web/scripts/release-check.test.ts` 로
- 지킬 것(context/TASK-2.md 의 ADR-0004 2절 사본 그대로):
  - 기대 주소는 검사 시점 환경의 `SDLC_SITE_URL`(없으면 `SITE_BASE_URL`)이다. 둘 다 비었으면 `site_url_empty` 이고 메시지는 「운영 주소가 비었습니다. SDLC_SITE_URL 을 넘겨 다시 빌드하세요」 다. `https://` 로 시작하지 않거나 호스트가 `localhost`·`127.0.0.1`·`0.0.0.0` 이면 `site_url_invalid` 다.
  - `sitemap.xml` 의 모든 `<loc>`, `robots.txt` 의 `Sitemap:` 줄, `index.html`·`reverse/index.html`·`pricing/index.html` 의 `og:image` 메타 `content` 가 기대 주소로 시작해야 한다. 아니면 `origin_mismatch`(어느 파일의 무엇인지 함께)다. 환경값 없이 만든 빌드를 운영 주소로 검사하면 「운영 주소 없이 만든 빌드입니다」 를 덧붙인다.
  - out 디렉토리 아래 글자 파일(`.html`·`.xml`·`.txt`·`.json`·`.js`·`.css`·`.webmanifest`)에 `localhost`·`127.0.0.1`·`0.0.0.0` 을 호스트로 가리키는 주소(`http(s)://` 나 `//` 뒤)가 있으면 `localhost_url`(파일 상대 경로와 함께)이다.
  - 실패면 표준 오류에 메시지 줄들과 종료 1, 통과면 표준 출력에 「운영 주소 <주소> 확인」 한 줄과 종료 0. `console` 대신 `process.stdout.write`·`process.stderr.write` 를 쓴다(`no-console`). 의존성을 더하지 않고 Node 내장 모듈만 쓴다. `checkReleaseOutput` 은 파일 시스템을 읽기만 한다.
  - CLI 는 `import.meta.url` 이 실행 파일일 때만 돈다(단위 시험이 import 해도 종료하지 않게).
- 명시적 제외 (non-goals): `lib/site.ts` 의 `siteUrl` 순서(그대로), 페이지 metadata·sitemap·robots·llms.txt·`public/og-image.png`·`scripts/og-image/`(바꾸지 않는다. 이미지를 새로 만들지 않는다), `firebase.json` 의 `predeploy`(ADR-0004 4절 B 로 거절), release.json(Product, 이미 빌드 명령 끝에 이 검사가 있다), 견본 매핑 패널(TASK-1), 인수 시험(QA 소유), CI workflow(인프라 소유), `package.json`
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `cd apps/web && npm ci && npm run build`(운영 주소 없이도 성공해야 한다, CIC-0019), `npm run build:acceptance` 의 두 빌드(TASK-0a), 이전 증분 TC-i3-008·009 와 공유 이미지 바이트

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지. TASK-0a 스텁과 `.ultra/out-release` 를 만드는 `build:acceptance`, TASK-0d 인수 시험이 들어와 있다)
- 외부 자원·결정: 없음

## 4. 검증 기준

명령은 저장소 루트에서 돈다. diff 기준은 `epic/order-excel-courier-converter-i4` 다.

- [ ] V1: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && npm run test:acceptance` 의 리포트 `apps/web/.ultra/acceptance-report.json` 에서 `TC-order-excel-courier-converter-i4-005`·`008` 로 시작하는 시험이 모두 passed 다(integration 층). `TC-order-excel-courier-converter-i3-008`·`i3-009` 도 passed 다(회귀).
- [ ] V2: 필수 게이트 `cd apps/web && npx tsc --noEmit`, `cd apps/web && npx eslint .`, `cd apps/web && npx vitest run --exclude 'test/acceptance/**' --reporter=default --reporter=json --outputFile.json=.ultra/test-report.json`, `cd apps/web && npm ci && npm run build` 이 모두 종료 코드 0 이다. 단위 시험이 시험 안에서 만든 작은 디렉토리로 `checkReleaseOutput` 의 네 경우를 본다: 빈 주소(`site_url_empty`), `http://localhost:3000` 주소(`site_url_invalid`), 다른 출처를 가리키는 sitemap·og:image(`origin_mismatch` 와 파일 이름), 글자 파일 안 `http://localhost:3000/x`·`//127.0.0.1:8080`(`localhost_url` 과 상대 경로), 맞는 산출물(`ok: true`, `origin`).
- [ ] V3: `cd apps/web && npm run build:acceptance` 뒤 `cd apps/web && node scripts/release-check.mjs out` 이 종료 코드 1 이고 표준 오류에 「운영 주소가 비었습니다」 가 든다(이 명령 줄에는 운영 주소 환경값이 없다).
- [ ] V4: V3 의 빌드 뒤 `python3 ~/.ai-config/scripts/sdlc/seo_static.py apps/web/.ultra/out-release --base-url https://songjang-excel.web.app --no-faq` 가 찾는 것이 0건이다(종료 코드 0). 배포용 빌드 사본이 운영 주소로 SEO 정적 요건을 모두 갖췄다.
- [ ] V5: `grep -n "console\.\|fetch(" apps/web/scripts/release-check.mjs` 결과가 0줄이다. `grep -n "^import" apps/web/scripts/release-check.mjs` 가 `node:` 로 시작하는 내장 모듈만 낸다.
- [ ] V6: `git diff --name-only epic/order-excel-courier-converter-i4...HEAD` 가 2절 「영향 모듈·디렉토리」 밖의 파일을 담지 않는다. `apps/web/test/`·`.github/`·`apps/web/components/`·`apps/web/lib/`·`apps/web/app/`·`apps/web/public/`·`firestore.rules` 경로가 없다.
- [ ] V7: TC-order-excel-courier-converter-i4-006 은 device_manual·`phase: post_deploy` 다. 이 task 에서 돌리지 않고 운영 배포 뒤 사람이 배포된 `og:image` 를 열어 DESIGN.md 「공유 이미지」 와 대조해 서명한다(S5 가 배포 뒤로 넘긴다). 배포 전 자동 관측은 V1 의 TC-005·008 이 맡는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/infra/firebase-gcp.md
- TC 원문(005·006·008)과 ADR-0004 2절 「운영 주소 검사」·6절 `checkReleaseOutput`·7절 CIC-0020 사본, release.json 사본은 `context/TASK-2.md` 에 있다.
- TASK-1 과 나란히 돈다. 이 task 의 쓰기 범위는 `apps/web/scripts/release-check.*` 뿐이라 TASK-1 과 겹치지 않는다.
- 통합 확인: 두 구현 task 를 모두 기대는 통합 task 를 두지 않았다(lite 구현 task 상한 둘). `seo_static` 0건은 이 task V4(배포용 빌드 사본, 운영 주소), `ui_lint` 0건은 화면을 바꾸는 TASK-1 V6 이 본다. 이 task 는 화면 코드를 바꾸지 않는다. 인수 시험 전체 green 은 두 task 가 머지된 뒤 S5 가 본다.
- release.json 의 `build.command` 는 `cd apps/web && npm ci && npm run build && node scripts/release-check.mjs out` 이다. 이 명령은 운영 주소 없이는 일부러 실패하므로 로컬 게이트(`ultra.config.json` `gates`)의 마지막 줄로 두지 않는다. 게이트 마지막 줄은 운영 주소 없이 도는 `cd apps/web && npm ci && npm run build` 그대로다(ADR-0004 N절). 운영 빌드와 같은 꼴은 V3(실패 쪽)·V1 의 TC-005 3단계(통과 쪽)가 본다.
- 남은 위험: 라이브러리가 번들에 `localhost` 를 가리키는 문자열을 넣으면 운영 빌드도 `localhost_url` 로 막힌다(ADR-0004 3절 Negative). 그때는 출처를 고치고 검사 대상에서 빼지 않는다. 그런 문자열이 지금 번들에 있으면 TC-005 4단계와 V1 이 잡는다. 이 task 에서 앱 코드를 고쳐야 하면 범위 밖이므로 멈추고 PR 에 적는다.
