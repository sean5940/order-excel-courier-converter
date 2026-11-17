// 배포용 빌드 사본(apps/web/.ultra/out-release)과 배포 전 검사 스크립트를 읽고 부른다(TC-005·008, i3-008).
// support/server.ts 가 OUT_DIR 를 정하는 방식을 따른다. 앱 구현 상수는 가져오지 않는다(블랙박스).
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const WEB_ROOT = fileURLToPath(new URL('../../../', import.meta.url))
export const OUT_RELEASE_DIR = fileURLToPath(new URL('../../../.ultra/out-release', import.meta.url))

const TEXT_EXTENSIONS = new Set(['.html', '.xml', '.txt', '.json', '.js', '.css', '.webmanifest'])

/** 배포용 빌드 사본 안 파일의 글자. 경로는 사본 루트 기준이다(예: `index.html`, `reverse/index.html`) */
export function readReleaseFile(path: string): string {
  return readFileSync(join(OUT_RELEASE_DIR, path), 'utf8')
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )
}

/** 배포용 빌드 사본 안 글자 파일 경로(사본 루트 기준, `/` 구분)를 재귀로 모은다 */
export function listReleaseTextFiles(): string[] {
  return walk(OUT_RELEASE_DIR)
    .filter((file) => TEXT_EXTENSIONS.has(extname(file)))
    .map((file) => relative(OUT_RELEASE_DIR, file).split('\\').join('/'))
}

export type ReleaseCheckResult = { status: number | null; stdout: string; stderr: string }

/** 배포 전 검사 스크립트를 자식 프로세스로 돌린다. dir 은 apps/web 기준 경로다(`out`, `.ultra/out-release`) */
export function runReleaseCheck(dir: string, env: NodeJS.ProcessEnv): ReleaseCheckResult {
  const result = spawnSync(process.execPath, ['scripts/release-check.mjs', dir], {
    cwd: WEB_ROOT,
    env,
    encoding: 'utf8',
    timeout: 60_000,
  })
  return { status: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '' }
}
