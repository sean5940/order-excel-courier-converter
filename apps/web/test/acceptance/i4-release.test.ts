// 네 번째 증분 배포 전 검사와 공유 이미지 인수 시험(TC-order-excel-courier-converter-i4-005·008).
// TC 문장은 context/TASK-0d.md 3절 원문이다. 배포용 빌드 사본(.ultra/out-release)은 파일로 읽는다.
// 공통 머리는 정적 서버·브라우저·컨텍스트 닫기만 준비한다. 견본 매핑 패널은 견주지 않는다.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, test } from 'vitest'
import { setupAcceptanceEnv } from './support/flows'
import { findTitleBoxes, metaContents, OG_PNG_PATH, OG_SOURCE_HTML, pngSize, readMetas } from './support/html'
import { OUT_RELEASE_DIR, listReleaseTextFiles, readReleaseFile, runReleaseCheck } from './support/release'

const env = setupAcceptanceEnv()

/** 배포용 빌드 사본을 만들 때 넘긴 운영 주소 */
const SITE_URL = 'https://songjang-excel.web.app'
const SITE_PREFIX = `${SITE_URL}/`

/**
 * localhost·127.0.0.1·0.0.0.0 을 호스트로 쓴 주소. `//호스트` 꼴과 함께 빌드에 박히는
 * `"127.0.0.1:8080"`(호스트:포트 문자열)·`"127.0.0.1"` 꼴도 센다.
 * 낱말만 있는 경우(polyfills 의 `"localhost"===s.host`)는 세지 않는다.
 */
const LOCAL_HOST_ADDRESS =
  /(?:https?:)?\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?![\w.-])|["'`](?:localhost|127\.0\.0\.1|0\.0\.0\.0):\d+|["'`](?:127\.0\.0\.1|0\.0\.0\.0)["'`]/i

const OG_WIDTH = 1200
const OG_HEIGHT = 630
const TITLE_TEXT = '송장 엑셀 변환기'

/** 지금 환경을 복사해 운영 주소 환경값 둘을 지운다. site 를 주면 SDLC_SITE_URL 로 넣는다 */
function checkEnv(site?: string): NodeJS.ProcessEnv {
  const next: NodeJS.ProcessEnv = { ...process.env }
  delete next.SDLC_SITE_URL
  delete next.SITE_BASE_URL
  if (site !== undefined) next.SDLC_SITE_URL = site
  return next
}

/** 배포용 빌드 사본 안 파일 글자. 파일이 없으면 단언으로 실패한다 */
function releaseText(path: string): string {
  expect(existsSync(join(OUT_RELEASE_DIR, path)), `.ultra/out-release/${path} 가 있어야 한다`).toBe(true)
  return readReleaseFile(path)
}

function parseUrl(value: string): URL | null {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

describe('배포 전 검사와 공유 이미지', () => {
  test(
    'TC-order-excel-courier-converter-i4-005 운영 주소 없이 만든 빌드는 배포 전 검사에서 멈추고 운영 주소로 만든 빌드는 그 주소만 가리킨다',
    async () => {
      expect(existsSync(OUT_RELEASE_DIR), `${OUT_RELEASE_DIR} 가 있어야 한다`).toBe(true)

      // 1. 운영 주소 환경값 없이 시험 빌드를 검사하면 종료 코드 1 이다
      const empty = runReleaseCheck('out', checkEnv())
      expect(empty.status, `운영 주소 없이 out 을 검사한 종료 코드. stderr: ${empty.stderr}`).toBe(1)
      expect(empty.stderr, '운영 주소 없이 out 을 검사한 표준 오류').toContain('운영 주소가 비었습니다')

      // 2. 운영 주소를 주고 운영 주소 없이 만든 시험 빌드를 검사하면 종료 코드 1 이다
      const mismatch = runReleaseCheck('out', checkEnv(SITE_URL))
      expect(mismatch.status, `운영 주소로 out 을 검사한 종료 코드. stderr: ${mismatch.stderr}`).toBe(1)
      expect(mismatch.stderr, '운영 주소로 out 을 검사한 표준 오류').toContain('운영 주소 없이 만든 빌드입니다')

      // 3. 운영 주소로 배포용 빌드 사본을 검사하면 종료 코드 0 이다
      const passed = runReleaseCheck('.ultra/out-release', checkEnv(SITE_URL))
      expect(passed.status, `운영 주소로 .ultra/out-release 를 검사한 종료 코드. stderr: ${passed.stderr}`).toBe(0)
      expect(passed.stdout, '운영 주소로 .ultra/out-release 를 검사한 표준 출력').toContain(`운영 주소 ${SITE_URL} 확인`)

      // 4. 사본의 sitemap·robots·og:image 가 운영 주소를 가리키고 글자 파일 어디에도 로컬 호스트 주소가 없다
      const locs = Array.from(releaseText('sitemap.xml').matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g), (match) => match[1])
      expect(locs.length, 'sitemap.xml 의 <loc> 수').toBeGreaterThan(0)
      expect(locs.filter((loc) => !loc.startsWith(SITE_PREFIX)), '운영 주소로 시작하지 않는 <loc>').toEqual([])
      const sitemapLines = releaseText('robots.txt')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => /^sitemap:/i.test(line))
        .map((line) => line.replace(/^sitemap:\s*/i, ''))
      expect(sitemapLines.length, 'robots.txt 의 Sitemap: 줄 수').toBeGreaterThan(0)
      expect(sitemapLines.filter((line) => !line.startsWith(SITE_PREFIX)), '운영 주소로 시작하지 않는 Sitemap: 줄').toEqual([])
      for (const file of ['index.html', 'reverse/index.html', 'pricing/index.html']) {
        const images = metaContents(readMetas(releaseText(file)), 'og:image')
        expect(images.length, `${file} 의 og:image 개수`).toBe(1)
        expect((images[0] ?? '').startsWith(SITE_PREFIX), `${file} 의 og:image 「${images[0]}」 가 운영 주소로 시작한다`).toBe(true)
      }
      const textFiles = listReleaseTextFiles()
      expect(textFiles.length, '사본 안 글자 파일 수').toBeGreaterThan(0)
      expect(
        textFiles.filter((file) => LOCAL_HOST_ADDRESS.test(readReleaseFile(file))),
        '로컬 호스트 주소가 든 글자 파일',
      ).toEqual([])

      // 5. 두 변환 화면 HTML 에 스모크 문구가 있다
      expect(releaseText('index.html'), 'index.html').toContain('송장 엑셀 변환기')
      expect(releaseText('reverse/index.html'), 'reverse/index.html').toContain('송장을 마켓 양식으로')
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i4-008 배포용 빌드의 공유 이미지가 1200×630 이고 원본에 서비스 이름 글자가 온전히 보인다',
    async () => {
      // og:image 경로의 파일이 커밋된 1200×630 PNG 와 같다
      const metas = readMetas(releaseText('index.html'))
      const images = metaContents(metas, 'og:image')
      expect(images.length, 'index.html 의 og:image 개수').toBe(1)
      const pathname = parseUrl(images[0] ?? '')?.pathname
      expect(pathname, `og:image 「${images[0]}」 의 경로`).toBe('/og-image.png')
      const imagePath = join(OUT_RELEASE_DIR, pathname ?? '')
      expect(existsSync(imagePath), `${imagePath} 가 있어야 한다`).toBe(true)
      const bytes = readFileSync(imagePath)
      expect(pngSize(bytes), '공유 이미지의 PNG 크기').toEqual({ width: OG_WIDTH, height: OG_HEIGHT })
      expect(existsSync(OG_PNG_PATH), `${OG_PNG_PATH} 가 있어야 한다`).toBe(true)
      expect(bytes.equals(readFileSync(OG_PNG_PATH)), '사본의 공유 이미지와 public/og-image.png 바이트가 같다').toBe(true)
      expect(metaContents(metas, 'og:image:width'), 'og:image:width').toEqual([String(OG_WIDTH)])
      expect(metaContents(metas, 'og:image:height'), 'og:image:height').toEqual([String(OG_HEIGHT)])

      // 1200×630 창에서 원본 HTML 을 열면 서비스 이름 글자가 창 안에 온전히 보인다
      expect(existsSync(OG_SOURCE_HTML), `${OG_SOURCE_HTML} 가 있어야 한다`).toBe(true)
      const { context } = await env.harness({ viewport: { width: OG_WIDTH, height: OG_HEIGHT } })
      const page = await context.newPage()
      let error = ''
      try {
        await page.goto(pathToFileURL(OG_SOURCE_HTML).href, { waitUntil: 'load', timeout: 30_000 })
        await page.evaluate(() => document.fonts.ready.then(() => true))
      } catch (e) {
        error = String(e)
      }
      expect(error, 'og-image.html 을 열고 글꼴을 기다릴 수 있어야 한다').toBe('')
      const boxes = await findTitleBoxes(page, TITLE_TEXT)
      const shownBoxes = boxes.filter(
        (box) =>
          box.width > 0 &&
          box.height > 0 &&
          box.left >= 0 &&
          box.top >= 0 &&
          box.right <= OG_WIDTH &&
          box.bottom <= OG_HEIGHT &&
          box.shown,
      )
      expect(shownBoxes.length, `「${TITLE_TEXT}」 요소 상자 ${JSON.stringify(boxes)}`).toBeGreaterThanOrEqual(1)
    },
    180_000,
  )
})
