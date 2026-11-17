import * as XLSX from 'xlsx'

export type EncryptionKind = 'agile' | 'unsupported'

// Web Crypto 는 ArrayBuffer 위의 뷰만 받는다
type Bytes = Uint8Array<ArrayBuffer>

const CFB_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
// BIFF(.xls) 레코드 번호. FILEPASS 가 있으면 암호가 걸린 파일이다
const BIFF_FILEPASS = 0x002f
const BIFF_EOF = 0x000a

// xlsx 타입은 CFB 를 any 로 둬서 여기서 쓰는 멤버만 적는다
type CfbEntry = { name: string; content?: ArrayLike<number> }
type CfbContainer = { FileIndex: CfbEntry[] }
const CFB = XLSX.CFB as { read: (data: Uint8Array, options: { type: 'array' }) => CfbContainer }

function utf16le(text: string): number[] {
  return [...text].flatMap((char) => [char.charCodeAt(0), 0])
}

function includesBytes(bytes: Uint8Array, pattern: number[]): boolean {
  for (let start = 0; start + pattern.length <= bytes.length; start += 1) {
    if (pattern.every((value, offset) => bytes[start + offset] === value)) return true
  }
  return false
}

function openContainer(bytes: Uint8Array): CfbContainer | null {
  try {
    return CFB.read(bytes, { type: 'array' })
  } catch {
    return null
  }
}

function streamBytes(container: CfbContainer, name: string): Bytes | null {
  const entry = container.FileIndex.find((candidate) => candidate.name === name)
  return entry === undefined ? null : Uint8Array.from(entry.content ?? [])
}

/** EncryptionInfo 앞 8바이트가 주 판 4, 부 판 4, 플래그 0x40 이면 Agile 이다([MS-OFFCRYPTO] 2.3.4.10) */
function isAgileHeader(info: Uint8Array): boolean {
  if (info.length < 8) return false
  const view = new DataView(info.buffer, info.byteOffset, info.byteLength)
  return view.getUint16(0, true) === 4 && view.getUint16(2, true) === 4 && view.getUint32(4, true) === 0x40
}

function hasFilepass(workbook: Uint8Array): boolean {
  let position = 0
  while (position + 4 <= workbook.length) {
    const id = workbook[position] | (workbook[position + 1] << 8)
    const size = workbook[position + 2] | (workbook[position + 3] << 8)
    if (id === BIFF_FILEPASS) return true
    if (id === BIFF_EOF) return false
    position += 4 + size
  }
  return false
}

export function encryptionKind(data: ArrayBuffer): EncryptionKind | null {
  const bytes = new Uint8Array(data)
  if (!CFB_SIGNATURE.every((value, index) => bytes[index] === value)) return null

  const container = openContainer(bytes)
  if (container === null) {
    // 컨테이너를 못 읽어도 암호 스트림 이름이 있으면 풀 수 없는 암호 파일로 본다
    const marked = includesBytes(bytes, utf16le('EncryptionInfo')) || includesBytes(bytes, utf16le('EncryptedPackage'))
    return marked ? 'unsupported' : null
  }

  const info = streamBytes(container, 'EncryptionInfo')
  if (info !== null || streamBytes(container, 'EncryptedPackage') !== null) {
    const hasSubtle = globalThis.crypto?.subtle !== undefined
    return info !== null && isAgileHeader(info) && hasSubtle ? 'agile' : 'unsupported'
  }

  const workbook = streamBytes(container, 'Workbook') ?? streamBytes(container, 'Book')
  return workbook !== null && hasFilepass(workbook) ? 'unsupported' : null
}

export type UnlockResult =
  | { ok: true; data: ArrayBuffer }
  | { ok: false; reason: 'wrong_password' | 'unsupported' }

// MS-OFFCRYPTO 2.3.4.13 의 블록 키 셋: 검증 입력·검증 해시·패키지 키를 풀 때 각각 쓴다
const BLOCK_VERIFIER_INPUT = [0xfe, 0xa7, 0xd2, 0x76, 0x3b, 0x4b, 0x9e, 0x79]
const BLOCK_VERIFIER_VALUE = [0xd7, 0xaa, 0x0f, 0x6d, 0x30, 0x61, 0x34, 0x4e]
const BLOCK_PACKAGE_KEY = [0x14, 0x6e, 0x0b, 0xe7, 0xab, 0xac, 0xd0, 0xd6]
const SEGMENT_SIZE = 4096

type AgileParams = {
  keyDataSalt: Bytes
  spinCount: number
  salt: Bytes
  verifierInput: Bytes
  verifierValue: Bytes
  keyValue: Bytes
}

function concat(...parts: ArrayLike<number>[]): Bytes {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

function le32(value: number): Bytes {
  const out = new Uint8Array(4)
  new DataView(out.buffer).setUint32(0, value, true)
  return out
}

function passwordBytes(password: string): Bytes {
  const out = new Uint8Array(password.length * 2)
  for (let index = 0; index < password.length; index += 1) {
    const unit = password.charCodeAt(index)
    out[index * 2] = unit & 0xff
    out[index * 2 + 1] = unit >> 8
  }
  return out
}

function fromBase64(text: string): Bytes {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0))
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index])
}

function tagOf(xml: string, name: string): string | null {
  return new RegExp(`<(?:\\w+:)?${name}\\b[^>]*>`).exec(xml)?.[0] ?? null
}

function attrOf(tag: string, name: string): string | null {
  return new RegExp(`(?<![\\w:])${name}="([^"]*)"`).exec(tag)?.[1] ?? null
}

/** EncryptionInfo 의 XML 에서 복호에 쓰는 속성만 뽑는다. SHA-512·AES-256-CBC 가 아니면 null */
function parseAgile(info: Uint8Array): AgileParams | null {
  const xml = new TextDecoder().decode(info.subarray(8))
  const keyData = tagOf(xml, 'keyData')
  const encryptedKey = tagOf(xml, 'encryptedKey')
  if (keyData === null || encryptedKey === null) return null
  for (const tag of [keyData, encryptedKey]) {
    const supported =
      attrOf(tag, 'hashAlgorithm') === 'SHA512' &&
      attrOf(tag, 'cipherAlgorithm') === 'AES' &&
      attrOf(tag, 'cipherChaining') === 'ChainingModeCBC' &&
      attrOf(tag, 'blockSize') === '16' &&
      attrOf(tag, 'keyBits') === '256'
    if (!supported) return null
  }
  const keyDataSalt = attrOf(keyData, 'saltValue')
  const spinCount = attrOf(encryptedKey, 'spinCount')
  const salt = attrOf(encryptedKey, 'saltValue')
  const verifierInput = attrOf(encryptedKey, 'encryptedVerifierHashInput')
  const verifierValue = attrOf(encryptedKey, 'encryptedVerifierHashValue')
  const keyValue = attrOf(encryptedKey, 'encryptedKeyValue')
  if (keyDataSalt === null || spinCount === null || salt === null) return null
  if (verifierInput === null || verifierValue === null || keyValue === null) return null
  return {
    keyDataSalt: fromBase64(keyDataSalt),
    spinCount: Number(spinCount),
    salt: fromBase64(salt),
    verifierInput: fromBase64(verifierInput),
    verifierValue: fromBase64(verifierValue),
    keyValue: fromBase64(keyValue),
  }
}

async function sha512(subtle: SubtleCrypto, data: Bytes): Promise<Bytes> {
  return new Uint8Array(await subtle.digest('SHA-512', data))
}

/**
 * AES-CBC 복호. Agile 암호문에는 PKCS#7 덧붙임이 없는데 Web Crypto 복호는 덧붙임을 요구한다.
 * 마지막 암호문 블록을 IV 로 0x10 열여섯 개를 암호화한 앞 16바이트를 뒤에 붙이면 덧붙임 블록이 정상으로 벗겨지고 평문만 남는다.
 */
async function aesCbcDecryptRaw(subtle: SubtleCrypto, key: CryptoKey, iv: Bytes, data: Bytes): Promise<Bytes> {
  const lastBlock = data.subarray(data.length - 16)
  const padded = await subtle.encrypt({ name: 'AES-CBC', iv: lastBlock }, key, new Uint8Array(16).fill(0x10))
  return new Uint8Array(await subtle.decrypt({ name: 'AES-CBC', iv }, key, concat(data, new Uint8Array(padded, 0, 16))))
}

async function decryptAgile(subtle: SubtleCrypto, info: Bytes, encryptedPackage: Bytes, password: string): Promise<UnlockResult> {
  const params = parseAgile(info)
  if (params === null) return { ok: false, reason: 'unsupported' }

  // H0 = SHA-512(salt + 암호), Hn = SHA-512(n 의 LE32 + Hn-1) 를 spinCount 번 돈다
  let hash = await sha512(subtle, concat(params.salt, passwordBytes(password)))
  const round = new Uint8Array(4 + hash.length)
  const roundView = new DataView(round.buffer)
  for (let count = 0; count < params.spinCount; count += 1) {
    roundView.setUint32(0, count, true)
    round.set(hash, 4)
    hash = await sha512(subtle, round)
  }
  const keyFor = async (block: number[]): Promise<CryptoKey> => {
    const material = (await sha512(subtle, concat(hash, block))).slice(0, 32)
    return subtle.importKey('raw', material, 'AES-CBC', false, ['encrypt', 'decrypt'])
  }

  const verifierInput = await aesCbcDecryptRaw(subtle, await keyFor(BLOCK_VERIFIER_INPUT), params.salt, params.verifierInput)
  const verifierValue = await aesCbcDecryptRaw(subtle, await keyFor(BLOCK_VERIFIER_VALUE), params.salt, params.verifierValue)
  if (!sameBytes(await sha512(subtle, verifierInput), verifierValue.subarray(0, 64))) {
    return { ok: false, reason: 'wrong_password' }
  }

  const packageKeyBytes = await aesCbcDecryptRaw(subtle, await keyFor(BLOCK_PACKAGE_KEY), params.salt, params.keyValue)
  const packageKey = await subtle.importKey('raw', packageKeyBytes, 'AES-CBC', false, ['encrypt', 'decrypt'])

  // 앞 8바이트가 원래 길이, 이어서 4096바이트 조각마다 IV 가 다르다
  const originalLength = Number(new DataView(encryptedPackage.buffer, encryptedPackage.byteOffset).getBigUint64(0, true))
  const body = encryptedPackage.subarray(8)
  const parts: Bytes[] = []
  for (let index = 0; index * SEGMENT_SIZE < body.length; index += 1) {
    const iv = (await sha512(subtle, concat(params.keyDataSalt, le32(index)))).slice(0, 16)
    const segment = body.subarray(index * SEGMENT_SIZE, (index + 1) * SEGMENT_SIZE)
    parts.push(await aesCbcDecryptRaw(subtle, packageKey, iv, segment))
  }
  return { ok: true, data: concat(...parts).slice(0, originalLength).buffer }
}

export async function unlockWorkbook(
  data: ArrayBuffer,
  password: string,
  opts?: { subtle?: SubtleCrypto },
): Promise<UnlockResult> {
  const subtle = opts?.subtle ?? globalThis.crypto?.subtle
  if (subtle === undefined || encryptionKind(data) !== 'agile') return { ok: false, reason: 'unsupported' }
  try {
    const container = openContainer(new Uint8Array(data))
    const info = container === null ? null : streamBytes(container, 'EncryptionInfo')
    const encryptedPackage = container === null ? null : streamBytes(container, 'EncryptedPackage')
    if (info === null || encryptedPackage === null) return { ok: false, reason: 'unsupported' }
    return await decryptAgile(subtle, info, encryptedPackage, password)
  } catch {
    // 깨진 파일이나 복호 중 예외는 풀 수 없는 파일로 알린다. 암호와 바이트는 어디에도 남기지 않는다
    return { ok: false, reason: 'unsupported' }
  }
}
