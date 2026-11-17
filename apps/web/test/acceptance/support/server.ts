// 시험 빌드(apps/web/out)를 빈 포트의 정적 서버로 띄운다(test-plan 1절).
// next.config 의 trailingSlash 때문에 /reverse 와 /reverse/ 를 모두 reverse/index.html 로 답한다.
import { createServer, type Server } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AddressInfo } from 'node:net'

export const OUT_DIR = fileURLToPath(new URL('../../../out', import.meta.url))

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

async function resolveFile(urlPath: string): Promise<string | null> {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '')
  const base = join(OUT_DIR, clean)
  const candidates = [base, join(base, 'index.html'), `${base}.html`]
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate)
      if (info.isFile()) return candidate
    } catch {
      // 다음 후보를 본다
    }
  }
  return null
}

export type StaticServer = { baseUrl: string; close: () => Promise<void> }

export async function startStaticServer(): Promise<StaticServer> {
  const server: Server = createServer(async (req, res) => {
    const urlPath = new URL(req.url ?? '/', 'http://localhost').pathname
    const file = await resolveFile(urlPath)
    if (!file) {
      const notFound = await resolveFile('/404.html')
      res.writeHead(404, { 'content-type': MIME['.html'] })
      res.end(notFound ? await readFile(notFound) : 'not found')
      return
    }
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' })
    res.end(await readFile(file))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}
