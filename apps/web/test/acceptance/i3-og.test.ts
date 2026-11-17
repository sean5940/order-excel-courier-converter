// 세 번째 증분 Open Graph 메타와 이미지 인수 시험(TC-order-excel-courier-converter-i3-008·009).
// TC 문장은 context/TASK-0d.md 3절(test-plan 2절) 원문이다. 공통 머리는 정적 서버·브라우저·컨텍스트 닫기만 준비한다.
// 열 맞춤 파일 함수는 이 파일이 견주지 않는다. TC-009 의 화소 대조 함수는 이 파일 안에만 둔다.
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { describe, expect, test } from 'vitest'
import type { Page } from 'playwright'
import { setupAcceptanceEnv } from './support/flows'
import { expectedSiteOrigin, fetchResource, metaContents, OG_PNG_PATH, OG_SOURCE_HTML, pngSize, readMetas } from './support/html'

const env = setupAcceptanceEnv()

const OG_WIDTH = 1200
const OG_HEIGHT = 630
const TITLE_TEXT = '송장 엑셀 변환기'

function parseUrl(value: string): URL | null {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

type TitleBox = { left: number; top: number; right: number; bottom: number; width: number; height: number; shown: boolean }

/**
 * 글자가 정확히 제목 글자인 요소 가운데 가장 깊은 것(같은 글자인 자식 요소가 없는 것)의 상자와 숨김 여부.
 * `<h1><span>송장</span> 엑셀 변환기</h1>` 처럼 글자 일부를 자식으로 감싼 마크업도 h1 을 찾는다.
 * 브라우저 안에서 도는 함수라 바깥 변수를 쓰지 않는다
 */
async function findTitleBoxes(page: Page, text: string): Promise<TitleBox[]> {
  try {
    return await page.evaluate((target) => {
      const boxes: TitleBox[] = []
      const textOf = (node: Element) => (node.textContent ?? '').replace(/\s+/g, ' ').trim()
      for (const element of Array.from(document.body?.querySelectorAll('*') ?? [])) {
        if (textOf(element) !== target) continue
        if (Array.from(element.children).some((child) => textOf(child) === target)) continue
        const rect = element.getBoundingClientRect()
        // opacity 는 조상 것이 곱해져서 보이는 정도가 정해진다
        let opacity = 1
        for (let node: Element | null = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity)
        const shown = getComputedStyle(element).visibility === 'visible' && opacity > 0
        boxes.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height, shown })
      }
      return boxes
    }, text)
  } catch {
    return []
  }
}

/** 두 PNG 바이트를 같은 크기로 그려 채널 차가 16 을 넘는 화소 비율을 돌려준다. 크기가 다르면 1, 그리지 못하면 null 이다 */
async function differingPixelRatio(page: Page, left: Buffer, right: Buffer): Promise<number | null> {
  const toDataUrl = (bytes: Buffer) => `data:image/png;base64,${bytes.toString('base64')}`
  try {
    return await page.evaluate(
      async ({ a, b }) => {
        const load = (src: string) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image()
            image.onload = () => resolve(image)
            image.onerror = () => reject(new Error('이미지를 읽지 못했다'))
            image.src = src
          })
        const [first, second] = await Promise.all([load(a), load(b)])
        if (first.naturalWidth !== second.naturalWidth || first.naturalHeight !== second.naturalHeight) return 1
        const pixels = (image: HTMLImageElement) => {
          const canvas = document.createElement('canvas')
          canvas.width = image.naturalWidth
          canvas.height = image.naturalHeight
          const context = canvas.getContext('2d')
          if (!context) throw new Error('canvas 를 얻지 못했다')
          context.drawImage(image, 0, 0)
          return context.getImageData(0, 0, canvas.width, canvas.height).data
        }
        const x = pixels(first)
        const y = pixels(second)
        let differing = 0
        for (let i = 0; i < x.length; i += 4) {
          if ([0, 1, 2, 3].some((channel) => Math.abs(x[i + channel] - y[i + channel]) > 16)) differing += 1
        }
        return differing / (x.length / 4)
      },
      { a: toDataUrl(left), b: toDataUrl(right) },
    )
  } catch {
    return null
  }
}

describe('UX-order-excel-courier-converter-i3 Open Graph', () => {
  test(
    'TC-order-excel-courier-converter-i3-008 색인 페이지가 같은 사이트 절대 주소의 1200×630 Open Graph 이미지를 가리킨다',
    async () => {
      const base = env.server().baseUrl
      const origin = new URL(expectedSiteOrigin()).origin

      // 색인 페이지 셋: og:image 한 개가 사이트 절대 주소이고 크기·카드 메타가 맞다
      for (const path of ['/', '/reverse', '/pricing']) {
        const html = await fetchResource(`${base}${path}`)
        expect(html.status, `${path} 응답 상태`).toBe(200)
        const metas = readMetas(html.body.toString('utf8'))
        const images = metaContents(metas, 'og:image')
        expect(images.length, `${path} 의 og:image 개수`).toBe(1)
        const image = images[0] ?? ''
        expect(image, `${path} 의 og:image`).toMatch(/^https?:\/\//)
        const url = parseUrl(image)
        expect(url?.origin, `${path} og:image 의 출처`).toBe(origin)
        expect(url?.pathname, `${path} og:image 의 경로`).toBe('/og-image.png')
        expect(metaContents(metas, 'og:image:width'), `${path} 의 og:image:width`).toEqual([String(OG_WIDTH)])
        expect(metaContents(metas, 'og:image:height'), `${path} 의 og:image:height`).toEqual([String(OG_HEIGHT)])
        expect(metaContents(metas, 'twitter:card'), `${path} 의 twitter:card`).toEqual(['summary_large_image'])

        // 그 경로를 정적 서버에 요청하면 1200×630 PNG 가 온다
        const png = await fetchResource(`${base}${url?.pathname ?? '/og-image.png'}`)
        expect(png.status, `${path} og:image 요청 상태`).toBe(200)
        expect(png.contentType, `${path} og:image 의 content-type`).toContain('image/png')
        expect(pngSize(png.body), `${path} og:image 의 PNG 크기`).toEqual({ width: OG_WIDTH, height: OG_HEIGHT })
      }

      // 관리 화면은 색인하지 않는다
      const mappings = await fetchResource(`${base}/mappings`)
      expect(mappings.status, '/mappings 응답 상태').toBe(200)
      const mappingMetas = readMetas(mappings.body.toString('utf8'))
      expect(metaContents(mappingMetas, 'og:image').length, '/mappings 의 og:image 개수').toBe(0)
      expect(
        metaContents(mappingMetas, 'robots').some((content) => content.includes('noindex')),
        '/mappings 의 robots 메타에 noindex',
      ).toBe(true)

      // 두 변환 화면의 HTML 에 화면 문구가 있다
      const home = await fetchResource(`${base}/`)
      expect(home.body.toString('utf8'), '/ 의 HTML').toContain('송장 엑셀 변환기')
      const reverse = await fetchResource(`${base}/reverse`)
      expect(reverse.body.toString('utf8'), '/reverse 의 HTML').toContain('송장을 마켓 양식으로')
    },
    180_000,
  )

  test(
    'TC-order-excel-courier-converter-i3-009 Open Graph 이미지에 「송장 엑셀 변환기」 글자가 보인다',
    async () => {
      // 원본 HTML 과 커밋된 PNG 가 있어야 아래 대조가 의미가 있다
      expect(existsSync(OG_SOURCE_HTML), `${OG_SOURCE_HTML} 가 있어야 한다`).toBe(true)
      expect(existsSync(OG_PNG_PATH), `${OG_PNG_PATH} 가 있어야 한다`).toBe(true)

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

      // 글자가 정확히 제목인 요소가 창 안에 온전히 들고 숨지 않았다
      const boxes = await findTitleBoxes(page, TITLE_TEXT)
      const visibleBoxes = boxes.filter(
        (box) =>
          box.width > 0 &&
          box.height > 0 &&
          box.left >= 0 &&
          box.top >= 0 &&
          box.right <= OG_WIDTH &&
          box.bottom <= OG_HEIGHT &&
          box.shown,
      )
      expect(visibleBoxes.length, `「${TITLE_TEXT}」 요소 상자 ${JSON.stringify(boxes)}`).toBeGreaterThanOrEqual(1)

      // 찍은 화면과 커밋된 PNG 를 화소로 견준다
      let shot: Buffer | null = null
      let committed: Buffer | null = null
      try {
        shot = await page.screenshot({ type: 'png' })
        committed = await readFile(OG_PNG_PATH)
      } catch {
        shot = null
        committed = null
      }
      expect(shot, '화면을 찍고 PNG 를 읽을 수 있어야 한다').not.toBeNull()
      expect(committed, '화면을 찍고 PNG 를 읽을 수 있어야 한다').not.toBeNull()
      const comparer = await context.newPage()
      const ratio = await differingPixelRatio(comparer, shot ?? Buffer.alloc(0), committed ?? Buffer.alloc(0))
      expect(ratio, '두 이미지를 canvas 로 그릴 수 있어야 한다').not.toBeNull()
      expect(ratio ?? 1, '채널 차가 16 을 넘는 화소 비율').toBeLessThanOrEqual(0.005)
    },
    180_000,
  )
})
