// 스텁 — 뒤 구현 task 가 채운다
import type { Feature } from './catalog'

export function isValidEmail(_value: string): boolean {
  return false
}

export type PreregisterResult = { ok: true } | { ok: false; reason: 'invalid_email' | 'network' }

export async function submitPreregistration(_email: string, _feature: Feature,
  _opts?: { timeoutMs?: number /* 기본 10000 */ }): Promise<PreregisterResult> {
  return { ok: false, reason: 'network' }
}

export function buildCommitBody(_projectId: string, _docId: string, _email: string, _feature: Feature): unknown {
  return null
}

export function newDocId(): string {                   // 20자 영숫자
  return ''
}