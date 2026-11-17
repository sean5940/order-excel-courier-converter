// 내려받은 파일을 종류별로 가르고 바이트·글자·JSON 으로 읽는다(열 맞춤 파일 .json 과 변환 결과 .xlsx 가 한 목록에 섞인다).
// 첫 실패가 vitest expect 단언(AssertionError)이 되도록, 읽기 예외는 잡아 expect 로 바꾼다.
import { readFile } from 'node:fs/promises'
import { expect } from 'vitest'
import type { Download } from 'playwright'
import type { FilePayload } from './excel'
import { sleep, waitUntil } from './ui'

export type DownloadKind = 'xlsx' | 'json'

/** 제안된 파일 이름의 확장자로 종류를 가른다 */
export function downloadKind(download: Download): DownloadKind | 'other' {
  const name = download.suggestedFilename().toLowerCase()
  if (name.endsWith('.xlsx')) return 'xlsx'
  if (name.endsWith('.json')) return 'json'
  return 'other'
}

export function downloadsOfKind(downloads: Download[], kind: DownloadKind): Download[] {
  return downloads.filter((download) => downloadKind(download) === kind)
}

/**
 * 그 종류의 내려받기가 count 개에 닿을 때까지 기다린 뒤 정확히 count 개인지 단언한다.
 * count 에 닿은 뒤 1초 더 기다려 늦게 온 중복 내려받기도 센다.
 */
export async function expectDownloadsOfKind(
  downloads: Download[],
  kind: DownloadKind,
  count: number,
  timeout = 30_000,
): Promise<Download[]> {
  const reached = await waitUntil(() => downloadsOfKind(downloads, kind).length, (v) => v >= count, timeout)
  if (reached >= count) await sleep(1_000)
  const found = downloadsOfKind(downloads, kind)
  expect(found.length, `${kind} 내려받기 수. 전체 내려받기: ${JSON.stringify(downloads.map((d) => d.suggestedFilename()))}`).toBe(count)
  return found
}

export async function readDownloadBytes(download: Download): Promise<Buffer> {
  let bytes: Buffer | null = null
  try {
    const path = await download.path()
    bytes = await readFile(path)
  } catch {
    bytes = null
  }
  expect(bytes, `${download.suggestedFilename()} 를 읽을 수 있어야 한다`).not.toBeNull()
  return bytes ?? Buffer.alloc(0)
}

/** 내려받은 파일을 UTF-8 글자로 읽는다 */
export async function readDownloadText(download: Download): Promise<string> {
  return (await readDownloadBytes(download)).toString('utf8')
}

export async function readJsonDownload(download: Download): Promise<unknown> {
  const text = await readDownloadText(download)
  let parsed: { value: unknown } | null = null
  try {
    parsed = { value: JSON.parse(text) as unknown }
  } catch {
    parsed = null
  }
  expect(parsed, `${download.suggestedFilename()} 가 JSON 이어야 한다`).not.toBeNull()
  return parsed?.value
}

/** 같은 이름·application/json 으로 다른 문맥에 올릴 파일 값 */
export async function downloadPayload(download: Download): Promise<FilePayload> {
  return { name: download.suggestedFilename(), mimeType: 'application/json', buffer: await readDownloadBytes(download) }
}
