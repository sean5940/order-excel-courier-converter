// Firestore 에뮬레이터 REST 읽기·비우기(TASK-0c 의 Firebase 설정: 127.0.0.1:8080, demo-order-excel-courier-converter).
export const EMULATOR_HOST = '127.0.0.1:8080'
export const PROJECT_ID = 'demo-order-excel-courier-converter'

const DOCUMENTS = `http://${EMULATOR_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents`

export type FirestoreValue = {
  stringValue?: string
  timestampValue?: string
  integerValue?: string
  [key: string]: unknown
}

export type FirestoreDocument = { name: string; fields?: Record<string, FirestoreValue> }

/** 에뮬레이터의 모든 문서를 지운다. 에뮬레이터가 없으면 조용히 넘어가고 시험 단언이 그 사실을 드러낸다 */
export async function clearEmulator(): Promise<void> {
  try {
    await fetch(`http://${EMULATOR_HOST}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`, {
      method: 'DELETE',
    })
  } catch {
    // 에뮬레이터 밖에서 돈 경우다
  }
}

/** 컬렉션 문서 목록. 읽지 못하면 null 이다 */
export async function listDocuments(collection: string): Promise<FirestoreDocument[] | null> {
  try {
    const response = await fetch(`${DOCUMENTS}/${collection}`, { headers: { Authorization: 'Bearer owner' } })
    if (!response.ok) return null
    const json = (await response.json()) as { documents?: FirestoreDocument[] }
    return json.documents ?? []
  } catch {
    return null
  }
}
