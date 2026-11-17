export type PersistOutcome = 'already' | 'granted' | 'denied' | 'unsupported' | 'skipped'
export async function requestPersistenceOnce(_manager?: StorageManager): Promise<PersistOutcome> { return 'unsupported' }
export function resetPersistenceOnceForTest(): void {}
