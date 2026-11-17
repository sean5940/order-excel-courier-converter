// 배포 전 검사(ADR-0004 2절 「운영 주소 검사」). 정적 빌드 out 디렉토리가 운영 주소만 가리키는지 본다.
// release.json 의 빌드 명령 끝에서 `node scripts/release-check.mjs out` 으로 돌고, 실패하면 배포가 그 자리에서 멈춘다.
// 파일 시스템은 읽기만 하고 Node 내장 모듈만 쓴다. 출력은 console 대신 process.stdout·stderr 로 낸다(no-console).
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * @typedef {{ code: 'site_url_empty' | 'site_url_invalid' | 'origin_mismatch' | 'localhost_url'; file?: string; message: string }} ReleaseProblem
 * @typedef {{ ok: true; origin: string } | { ok: false; problems: ReleaseProblem[] }} ReleaseCheckResult
 */

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0'])

/** og:image 를 보는 세 페이지(out 루트 기준) */
const OG_PAGES = ['index.html', 'reverse/index.html', 'pricing/index.html']

/** 로컬 호스트 주소를 찾는 글자 파일 확장자 */
const TEXT_EXTENSIONS = new Set(['.html', '.xml', '.txt', '.json', '.js', '.css', '.webmanifest'])

/**
 * 로컬 호스트를 가리키는 주소. `http(s)://` 나 `//` 바로 뒤에 로컬 호스트가 오는 꼴이 기본이다.
 * 에뮬레이터 호스트는 번들에 `"127.0.0.1:8080"` 처럼 따옴표 친 호스트:포트로 박히고 주소는 실행 중에 짓는다.
 * 그래서 따옴표 바로 뒤 호스트:포트와 따옴표로 감싼 IP(포트 없이 호스트만 넘긴 에뮬레이터 설정) 도 센다.
 * QA 인수 시험 TC-005 4단계와 같은 기준이다. `localhost.example.com` 처럼 호스트가 이어지거나
 * `"localhost"===s.host` 처럼 낱말만 있으면 세지 않는다.
 */
const LOCAL_HOST_URL =
  /(?:https?:)?\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?![\w.-])|["'`](?:localhost|127\.0\.0\.1|0\.0\.0\.0):\d+|["'`](?:127\.0\.0\.1|0\.0\.0\.0)["'`]/i

const EMPTY_MESSAGE = '운영 주소가 비었습니다. SDLC_SITE_URL 을 넘겨 다시 빌드하세요'
const NO_SITE_BUILD_MESSAGE = '운영 주소 없이 만든 빌드입니다'

/**
 * 운영 주소를 검사해 끝 `/` 를 걷은 기대 주소를 돌려준다. 문제가 있으면 problem 을 돌려준다.
 * @param {string | undefined} siteUrl
 * @returns {{ base: string } | { problem: ReleaseProblem }}
 */
function normalizeSiteUrl(siteUrl) {
  const value = (siteUrl ?? '').trim()
  if (value === '') return { problem: { code: 'site_url_empty', message: EMPTY_MESSAGE } }
  let parsed = null
  try {
    parsed = new URL(value)
  } catch {
    parsed = null
  }
  if (!value.startsWith('https://') || parsed === null || LOCAL_HOSTS.has(parsed.hostname)) {
    return {
      problem: {
        code: 'site_url_invalid',
        message: `운영 주소 ${value} 가 맞지 않습니다. https:// 로 시작하고 localhost·127.0.0.1·0.0.0.0 이 아닌 주소를 넘기세요`,
      },
    }
  }
  return { base: value.replace(/\/+$/, '') }
}

/**
 * 값이 로컬 호스트를 가리키는 주소인가. 운영 주소 없이 만든 빌드는 siteUrl() 기본값 localhost 로 채워진다.
 * @param {string} value
 */
function pointsToLocalHost(value) {
  try {
    return LOCAL_HOSTS.has(new URL(value).hostname)
  } catch {
    return false
  }
}

/**
 * @param {string} value
 * @param {string} base
 */
function startsWithBase(value, base) {
  return value === base || value.startsWith(`${base}/`)
}

/**
 * 기대 주소로 시작하지 않는 값의 문제. 로컬 호스트를 가리키면 운영 주소 없이 만든 빌드라고 덧붙인다.
 * @param {string} file
 * @param {string} what
 * @param {string} value
 * @param {string} base
 * @returns {ReleaseProblem}
 */
function mismatch(file, what, value, base) {
  const suffix = pointsToLocalHost(value) ? ` ${NO_SITE_BUILD_MESSAGE}` : ''
  return {
    code: 'origin_mismatch',
    file,
    message: `${file} 의 ${what} 「${value}」 가 운영 주소 ${base} 로 시작하지 않습니다.${suffix}`,
  }
}

/**
 * @param {string} file
 * @param {string} what
 * @returns {ReleaseProblem}
 */
function missing(file, what) {
  return { code: 'origin_mismatch', file, message: `${file} 에 ${what} 이 없습니다.` }
}

/**
 * out 루트 기준 파일 글자. 없으면 null.
 * @param {string} outDir
 * @param {string} file
 */
function readText(outDir, file) {
  const path = join(outDir, file)
  if (!existsSync(path) || !statSync(path).isFile()) return null
  return readFileSync(path, 'utf8')
}

/**
 * 태그 하나의 속성. 큰따옴표·작은따옴표 값을 받는다.
 * @param {string} tag
 * @returns {Map<string, string>}
 */
function attributes(tag) {
  const attrs = new Map()
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attrs.set(match[1].toLowerCase(), match[2] ?? match[3] ?? '')
  }
  return attrs
}

/**
 * HTML 안 `og:image` 메타의 content 값들. `og:image:width` 같은 하위 속성은 세지 않는다.
 * @param {string} html
 */
function ogImages(html) {
  const values = []
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = attributes(match[0])
    const key = attrs.get('property') ?? attrs.get('name')
    if (key === 'og:image' && attrs.has('content')) values.push(attrs.get('content') ?? '')
  }
  return values
}

/**
 * sitemap·robots·세 페이지 og:image 가 기대 주소로 시작하는지 본다.
 * @param {string} outDir
 * @param {string} base
 * @returns {ReleaseProblem[]}
 */
function checkOrigins(outDir, base) {
  /** @type {ReleaseProblem[]} */
  const problems = []

  const sitemap = readText(outDir, 'sitemap.xml')
  if (sitemap === null) {
    problems.push(missing('sitemap.xml', '파일'))
  } else {
    const locs = Array.from(sitemap.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g), (match) => match[1])
    if (locs.length === 0) problems.push(missing('sitemap.xml', '<loc>'))
    for (const loc of locs) {
      if (!startsWithBase(loc, base)) problems.push(mismatch('sitemap.xml', '<loc>', loc, base))
    }
  }

  const robots = readText(outDir, 'robots.txt')
  if (robots === null) {
    problems.push(missing('robots.txt', '파일'))
  } else {
    const lines = robots
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^sitemap:/i.test(line))
      .map((line) => line.replace(/^sitemap:\s*/i, ''))
    if (lines.length === 0) problems.push(missing('robots.txt', 'Sitemap: 줄'))
    for (const line of lines) {
      if (!startsWithBase(line, base)) problems.push(mismatch('robots.txt', 'Sitemap: 줄', line, base))
    }
  }

  for (const page of OG_PAGES) {
    const html = readText(outDir, page)
    if (html === null) {
      problems.push(missing(page, '파일'))
      continue
    }
    const images = ogImages(html)
    if (images.length === 0) problems.push(missing(page, 'og:image 메타'))
    for (const image of images) {
      if (!startsWithBase(image, base)) problems.push(mismatch(page, 'og:image', image, base))
    }
  }

  return problems
}

/**
 * dir 아래 파일 경로를 재귀로 모은다.
 * @param {string} dir
 * @returns {string[]}
 */
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : entry.isFile() ? [join(dir, entry.name)] : [],
  )
}

/**
 * 글자 파일 안 로컬 호스트 주소. 파일마다 한 번만 센다.
 * @param {string} outDir
 * @returns {ReleaseProblem[]}
 */
function checkLocalHostUrls(outDir) {
  if (!existsSync(outDir) || !statSync(outDir).isDirectory()) return []
  /** @type {ReleaseProblem[]} */
  const problems = []
  for (const path of walk(outDir)) {
    if (!TEXT_EXTENSIONS.has(extname(path).toLowerCase())) continue
    const found = readFileSync(path, 'utf8').match(LOCAL_HOST_URL)
    if (found === null) continue
    const file = relative(outDir, path).split('\\').join('/')
    problems.push({
      code: 'localhost_url',
      file,
      message: `${file} 에 로컬 호스트 주소 「${found[0]}」 가 있습니다.`,
    })
  }
  return problems
}

/**
 * 정적 빌드 out 디렉토리가 운영 주소만 가리키는지 본다. 파일 시스템은 읽기만 한다.
 * @param {string} outDir
 * @param {string | undefined} siteUrl
 * @returns {ReleaseCheckResult}
 */
export function checkReleaseOutput(outDir, siteUrl) {
  const site = normalizeSiteUrl(siteUrl)
  if ('problem' in site) return { ok: false, problems: [site.problem] }

  const problems = [...checkOrigins(outDir, site.base), ...checkLocalHostUrls(outDir)]
  if (problems.length > 0) return { ok: false, problems }
  return { ok: true, origin: site.base }
}

/** CLI: node scripts/release-check.mjs <outDir> */
function main() {
  const outDir = process.argv[2]
  if (!outDir) {
    process.stderr.write('사용법: node scripts/release-check.mjs <out 디렉토리>\n')
    return 1
  }
  const result = checkReleaseOutput(resolve(outDir), process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL)
  if (!result.ok) {
    process.stderr.write(result.problems.map((problem) => `${problem.message}\n`).join(''))
    return 1
  }
  process.stdout.write(`운영 주소 ${result.origin} 확인\n`)
  return 0
}

/**
 * 이 파일이 node 로 바로 실행됐는가. 시험이 import 할 때는 돌지 않는다.
 * Node 는 import.meta.url 을 실제 경로로 풀므로 심볼릭 링크로 불러도 어긋나지 않게 양쪽을 실제 경로로 견준다.
 */
function isEntryPoint() {
  const entry = process.argv[1]
  if (!entry) return false
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(resolve(entry))
  } catch {
    return false
  }
}

if (isEntryPoint()) {
  process.exitCode = main()
}
