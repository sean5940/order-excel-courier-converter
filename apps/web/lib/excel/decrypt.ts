// 스텁이다. 복호 판정은 TASK-1 이 채운다.
export type EncryptionKind = 'agile' | 'unsupported'

export function encryptionKind(_data: ArrayBuffer): EncryptionKind | null {
  return null
}

export type UnlockResult =
  | { ok: true; data: ArrayBuffer }
  | { ok: false; reason: 'wrong_password' | 'unsupported' }

export async function unlockWorkbook(
  _data: ArrayBuffer,
  _password: string,
  _opts?: { subtle?: SubtleCrypto },
): Promise<UnlockResult> {
  return { ok: false, reason: 'unsupported' }
}
