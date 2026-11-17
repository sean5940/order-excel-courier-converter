// 정적 서버가 내는 HTML 의 meta 태그와 이미지 크기를 읽는다(TC-008·009).
// 앱의 og 구현 상수는 가져오지 않는다. 값은 시험이 글자로 둔다(블랙박스).
import { fileURLToPath } from 'node:url'
import type { Page } from 'playwright'

export type MetaTag = { name: string | null; property: string | null; content: string | null }

/** 주소를 받아 상태·content-type·본문을 돌려준다. 연결에 실패하면 status 0 이다 */
export async function fetchResource(url: string): Promise<{ status: number; contentType: string; body: Buffer }> {
  try {
    const response = await fetch(url)
    return {
      status: response.status,
      contentType: response.headers.get('content-type') ?? '',
      body: Buffer.from(await response.arrayBuffer()),
    }
  } catch {
    return { status: 0, contentType: '', body: Buffer.alloc(0) }
  }
}

function unescapeHtml(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

/** HTML 글자에서 meta 태그를 순서대로 읽는다. 속성 순서와 따옴표 종류는 가리지 않는다 */
export function readMetas(html: string): MetaTag[] {
  const metas: MetaTag[] = []
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attrs = new Map<string, string>()
    for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      attrs.set(match[1].toLowerCase(), unescapeHtml(match[2] ?? match[3] ?? ''))
    }
    metas.push({ name: attrs.get('name') ?? null, property: attrs.get('property') ?? null, content: attrs.get('content') ?? null })
  }
  return metas
}

/** name 이나 property 가 key 인 meta 의 content 목록 */
export function metaContents(metas: MetaTag[], key: string): string[] {
  return metas.filter((meta) => (meta.name === key || meta.property === key) && meta.content !== null).map((meta) => meta.content as string)
}

export type TitleBox = { left: number; top: number; right: number; bottom: number; width: number; height: number; shown: boolean }

/**
 * 글자가 정확히 제목 글자인 요소 가운데 가장 깊은 것(같은 글자인 자식 요소가 없는 것)의 상자와 숨김 여부.
 * `<h1><span>송장</span> 엑셀 변환기</h1>` 처럼 글자 일부를 자식으로 감싼 마크업도 h1 을 찾는다.
 * 브라우저 안에서 도는 함수라 바깥 변수를 쓰지 않는다
 */
export async function findTitleBoxes(page: Page, text: string): Promise<TitleBox[]> {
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

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** PNG 바이트의 가로·세로. 서명 8바이트와 IHDR 이 맞지 않으면 null 이다 */
export function pngSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24) return null
  if (!PNG_SIGNATURE.every((value, index) => bytes[index] === value)) return null
  const ihdr = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15])
  if (ihdr !== 'IHDR') return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

/** 공유 이미지 원본 HTML 과 내보낸 PNG 의 절대 경로 */
export const OG_SOURCE_HTML = fileURLToPath(new URL('../../../scripts/og-image/og-image.html', import.meta.url))
export const OG_PNG_PATH = fileURLToPath(new URL('../../../public/og-image.png', import.meta.url))
