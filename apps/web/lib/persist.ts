export type PersistOutcome = 'already' | 'granted' | 'denied' | 'unsupported' | 'skipped'

// 페이지를 연 뒤 첫 부름만 실제로 일한다
let requested = false

export async function requestPersistenceOnce(manager?: StorageManager): Promise<PersistOutcome> {
  if (requested) return 'skipped'
  requested = true
  try {
    const storage = manager ?? globalThis.navigator?.storage
    if (storage === undefined || (typeof storage.persist !== 'function' && typeof storage.persisted !== 'function')) {
      return 'unsupported'
    }
    if (typeof storage.persisted === 'function') {
      try {
        if (await storage.persisted()) return 'already'
      } catch {
        // 확인이 던져도 요청 단계로 간다
      }
    }
    if (typeof storage.persist !== 'function') return 'unsupported'
    return (await storage.persist()) ? 'granted' : 'denied'
  } catch {
    return 'denied'
  }
}

export function resetPersistenceOnceForTest(): void {
  requested = false
}
