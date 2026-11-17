import type { PreregisterFeature } from './catalog'
import { track } from './analytics'

const EMAIL_MAX_LENGTH = 254
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const DOC_ID_LENGTH = 20
const DOC_ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const DOC_ID_BYTE_LIMIT = 248                      // 62 의 배수. 이 값 이상인 바이트는 버려 글자 치우침을 없앤다
const DEFAULT_TIMEOUT_MS = 10000
const PRODUCTION_BASE = 'https://firestore.googleapis.com'
const EMULATOR_PROJECT_ID = 'demo-order-excel-courier-converter'

export function isValidEmail(value: string): boolean {
  const email = value.trim()
  return email.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(email)
}

export type PreregisterResult = { ok: true } | { ok: false; reason: 'invalid_email' | 'network' }

export function buildCommitBody(projectId: string, docId: string, email: string, feature: PreregisterFeature): unknown {
  return {
    writes: [
      {
        update: {
          name: `projects/${projectId}/databases/(default)/documents/preregistrations/${docId}`,
          fields: { email: { stringValue: email }, feature: { stringValue: feature } },
        },
        updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { exists: false },
      },
    ],
  }
}

export function newDocId(): string {                   // 20자 영숫자
  let id = ''
  while (id.length < DOC_ID_LENGTH) {
    const bytes = crypto.getRandomValues(new Uint8Array(DOC_ID_LENGTH))
    for (const byte of bytes) {
      if (byte >= DOC_ID_BYTE_LIMIT) continue
      id += DOC_ID_ALPHABET[byte % DOC_ID_ALPHABET.length]
      if (id.length === DOC_ID_LENGTH) break
    }
  }
  return id
}

type Target = { base: string; projectId: string; apiKey: string | null }

// 환경값은 이 리터럴 그대로 읽어야 Next 가 빌드 때 값으로 바꿔 넣는다.
async function findTarget(signal: AbortSignal): Promise<Target> {
  const emulatorHost = process.env.NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST
  if (emulatorHost) return { base: `http://${emulatorHost}`, projectId: EMULATOR_PROJECT_ID, apiKey: null }

  const response = await fetch('/__/firebase/init.json', { signal })
  if (!response.ok) throw new Error('init.json 응답 실패')
  const config: { projectId?: unknown; apiKey?: unknown } = await response.json()
  if (typeof config.projectId !== 'string' || typeof config.apiKey !== 'string') throw new Error('init.json 형식 오류')
  return { base: PRODUCTION_BASE, projectId: config.projectId, apiKey: config.apiKey }
}

export async function submitPreregistration(email: string, feature: PreregisterFeature,
  opts?: { timeoutMs?: number /* 기본 10000 */ }): Promise<PreregisterResult> {
  const trimmed = email.trim()
  if (!isValidEmail(trimmed)) return { ok: false, reason: 'invalid_email' }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS)
  try {
    const { base, projectId, apiKey } = await findTarget(controller.signal)
    const query = apiKey === null ? '' : `?key=${encodeURIComponent(apiKey)}`
    const response = await fetch(`${base}/v1/projects/${projectId}/databases/(default)/documents:commit${query}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildCommitBody(projectId, newDocId(), trimmed, feature)),
      signal: controller.signal,
    })
    if (!response.ok) return { ok: false, reason: 'network' }
    track({ name: 'preregister_submit', params: { feature } })
    if (feature === 'multi_market') track({ name: 'multi_market_preregister', params: { feature } })
    if (feature === 'preset_mapping') track({ name: 'preset_preregister', params: { feature } })
    return { ok: true }
  } catch {
    return { ok: false, reason: 'network' }
  } finally {
    clearTimeout(timer)
  }
}
