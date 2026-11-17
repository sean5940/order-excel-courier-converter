// 사람이나 task 가 손으로 돌리는 스크립트다. CI 는 돌리지 않는다(npm run og:image).
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const SOURCE_HTML = fileURLToPath(new URL('./og-image.html', import.meta.url))
const OUTPUT_PNG = fileURLToPath(new URL('../../public/og-image.png', import.meta.url))

// 글꼴이 안 실리면 기본 글꼴로 찍히므로 쓰는 굵기를 모두 확인한다.
// check 는 글자를 안 주면 공백만 보므로, 굵기마다 그 굵기로 찍는 글자를 같이 준다
const FONT_CHECKS = [
  { font: '700 104px "Noto Sans KR"', text: '송장 엑셀 변환기' },
  { font: '400 40px "Noto Sans KR"', text: '주문 엑셀을 택배 양식으로, 송장을 마켓 양식으로' },
  { font: '600 36px "Noto Sans KR"', text: '받는분성명' },
]

const browser = await chromium.launch()
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.goto(pathToFileURL(SOURCE_HTML).href, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready.then(() => true))

  for (const { font, text } of FONT_CHECKS) {
    const loaded = await page.evaluate((args) => document.fonts.check(args.font, args.text), { font, text })
    if (!loaded) throw new Error(`글꼴이 실리지 않았다: ${font}`)
  }

  await mkdir(dirname(OUTPUT_PNG), { recursive: true })
  await page.screenshot({ path: OUTPUT_PNG, type: 'png' })
} finally {
  await browser.close()
}
