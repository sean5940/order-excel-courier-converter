// 스텁 — 뒤 구현 task 가 채운다

export type SheetData = { fileName: string; headers: string[]; rows: string[][] }
export type ReadError =
  | { kind: 'not_excel' }
  | { kind: 'encrypted' }
  | { kind: 'no_rows' }
export type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: ReadError }

export function isEncryptedWorkbook(_data: ArrayBuffer): boolean {
  return false
}

export function parseDataFile(_data: ArrayBuffer, _fileName: string): ReadResult {
  return { ok: false, error: { kind: 'not_excel' } }
}

export function parseTemplateFile(_data: ArrayBuffer, _fileName: string):
  { ok: true; headers: string[] } | { ok: false; error: Exclude<ReadError, { kind: 'no_rows' }> } {
  return { ok: false, error: { kind: 'not_excel' } }
}

export async function readFile(file: File, as: 'data'): Promise<ReadResult>
export async function readFile(file: File, as: 'template'): Promise<ReturnType<typeof parseTemplateFile>>
export async function readFile(
  _file: File,
  _as: 'data' | 'template',
): Promise<ReadResult | ReturnType<typeof parseTemplateFile>> {
  return { ok: false, error: { kind: 'not_excel' } }
}
