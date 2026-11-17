// 배포 전 검사 checkReleaseOutput 단위 시험. 시험마다 임시 디렉토리에 작은 out 을 만들어 본다.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { checkReleaseOutput } from './release-check.mjs'

const SITE = 'https://songjang-excel.web.app'

/** @type {string[]} */
const created = []

afterEach(() => {
  for (const dir of created.splice(0)) rmSync(dir, { recursive: true, force: true })
})

/**
 * 파일 경로(out 루트 기준)와 글자로 임시 out 디렉토리를 만든다.
 * @param {Record<string, string>} files
 */
function makeOut(files) {
  const dir = mkdtempSync(join(tmpdir(), 'release-check-'))
  created.push(dir)
  for (const [path, text] of Object.entries(files)) {
    const full = join(dir, path)
    mkdirSync(dirname(full), { recursive: true })
    writeFileSync(full, text)
  }
  return dir
}

/** @param {string} image */
function page(image) {
  return `<html><head><meta property="og:image" content="${image}"/><meta property="og:image:width" content="1200"/></head><body>송장 엑셀 변환기</body></html>`
}

/**
 * 주어진 출처로 채운 맞는 꼴의 out 파일들.
 * @param {string} origin
 */
function buildFiles(origin) {
  return {
    'sitemap.xml': `<?xml version="1.0"?><urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/reverse</loc></url></urlset>`,
    'robots.txt': `User-Agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
    'index.html': page(`${origin}/og-image.png`),
    'reverse/index.html': page(`${origin}/og-image.png`),
    'pricing/index.html': page(`${origin}/og-image.png`),
    '_next/static/chunks/app.js': 'const a="https://www.googletagmanager.com/gtag/js";if("localhost"===s.host){}',
  }
}

/** @param {ReturnType<typeof checkReleaseOutput>} result */
function problemsOf(result) {
  return result.ok ? [] : result.problems
}

describe('checkReleaseOutput', () => {
  test('운영 주소가 비면 site_url_empty 로 실패한다', () => {
    const dir = makeOut(buildFiles(SITE))
    for (const value of [undefined, '', '   ']) {
      const problems = problemsOf(checkReleaseOutput(dir, value))
      expect(problems.map((problem) => problem.code)).toEqual(['site_url_empty'])
      expect(problems[0]?.message).toContain('운영 주소가 비었습니다')
    }
  })

  test('https 가 아니거나 로컬 호스트인 운영 주소는 site_url_invalid 다', () => {
    const dir = makeOut(buildFiles(SITE))
    for (const value of ['http://localhost:3000', 'https://localhost', 'https://127.0.0.1:8080', 'https://0.0.0.0', 'http://songjang-excel.web.app', 'songjang-excel.web.app']) {
      expect(problemsOf(checkReleaseOutput(dir, value)).map((problem) => problem.code), value).toEqual(['site_url_invalid'])
    }
  })

  test('다른 출처를 가리키는 sitemap·og:image 는 파일 이름과 함께 origin_mismatch 다', () => {
    const files = buildFiles(SITE)
    files['sitemap.xml'] = `<urlset><url><loc>${SITE}/</loc></url><url><loc>https://other.example.com/reverse</loc></url></urlset>`
    files['pricing/index.html'] = page('https://other.example.com/og-image.png')
    const problems = problemsOf(checkReleaseOutput(makeOut(files), SITE))
    expect(problems.map((problem) => [problem.code, problem.file])).toEqual([
      ['origin_mismatch', 'sitemap.xml'],
      ['origin_mismatch', 'pricing/index.html'],
    ])
    expect(problems[0]?.message).toContain('https://other.example.com/reverse')
    expect(problems[1]?.message).toContain('og:image')
    expect(problems.some((problem) => problem.message.includes('운영 주소 없이 만든 빌드입니다'))).toBe(false)
  })

  test('운영 주소 없이 만든 빌드를 운영 주소로 검사하면 그 사실을 덧붙인다', () => {
    const problems = problemsOf(checkReleaseOutput(makeOut(buildFiles('http://localhost:3000')), SITE))
    const mismatches = problems.filter((problem) => problem.code === 'origin_mismatch')
    expect(mismatches.map((problem) => problem.file)).toEqual([
      'sitemap.xml',
      'sitemap.xml',
      'robots.txt',
      'index.html',
      'reverse/index.html',
      'pricing/index.html',
    ])
    for (const problem of mismatches) expect(problem.message).toContain('운영 주소 없이 만든 빌드입니다')
  })

  test('주소 끝 / 와 비슷한 앞부분 출처를 가르고 빠진 파일·메타도 origin_mismatch 다', () => {
    const files = buildFiles(SITE)
    files['index.html'] = page(`${SITE}.evil.example/og-image.png`)
    files['reverse/index.html'] = '<html><head></head></html>'
    delete files['robots.txt']
    const problems = problemsOf(checkReleaseOutput(makeOut(files), `${SITE}/`))
    expect(problems.map((problem) => [problem.code, problem.file])).toEqual([
      ['origin_mismatch', 'robots.txt'],
      ['origin_mismatch', 'index.html'],
      ['origin_mismatch', 'reverse/index.html'],
    ])
  })

  test('글자 파일 안 로컬 호스트 주소는 상대 경로와 함께 localhost_url 이다', () => {
    const files = buildFiles(SITE)
    files['_next/static/chunks/emulator.js'] = 'const u="http://localhost:3000/x";'
    files['_next/static/css/app.css'] = 'a{background:url(//127.0.0.1:8080/b.png)}'
    files['manifest.webmanifest'] = '{"start_url":"https://0.0.0.0/"}'
    files['_next/static/chunks/preregister.js'] = 'async function u(e){let t="127.0.0.1:8080";if(t)return{base:"http://"+t}}'
    files['_next/static/chunks/bare-ip.js'] = "const host='0.0.0.0';"
    files['notes.bin'] = 'http://localhost:3000/binary-is-not-text'
    files['ok.txt'] = 'https://localhost.example.com/ 와 "127.0.0.1.nip.io" 와 localhost 낱말은 세지 않는다'
    const problems = problemsOf(checkReleaseOutput(makeOut(files), SITE))
    expect(problems.map((problem) => [problem.code, problem.file]).sort()).toEqual([
      ['localhost_url', '_next/static/chunks/bare-ip.js'],
      ['localhost_url', '_next/static/chunks/emulator.js'],
      ['localhost_url', '_next/static/chunks/preregister.js'],
      ['localhost_url', '_next/static/css/app.css'],
      ['localhost_url', 'manifest.webmanifest'],
    ])
    expect(problems.find((problem) => problem.file === '_next/static/css/app.css')?.message).toContain('//127.0.0.1')
  })

  test('운영 주소만 가리키는 산출물은 통과하고 끝 / 를 걷은 출처를 돌려준다', () => {
    const dir = makeOut(buildFiles(SITE))
    expect(checkReleaseOutput(dir, SITE)).toEqual({ ok: true, origin: SITE })
    expect(checkReleaseOutput(dir, `${SITE}/`)).toEqual({ ok: true, origin: SITE })
  })
})
