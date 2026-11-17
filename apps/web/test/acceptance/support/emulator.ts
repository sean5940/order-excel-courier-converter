// Firestore 에뮬레이터 REST 읽기·비우기(TASK-0c 의 Firebase 설정: 127.0.0.1:8080, demo-order-excel-courier-converter).
import type { BrowserContext } from 'playwright'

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

/**
 * 에뮬레이터의 모든 문서를 지운다. 에뮬레이터가 없으면 조용히 넘어가고 시험 단언이 그 사실을 드러낸다.
 * projectId 를 주면 그 프로젝트만 지운다(isolateEmulatorProject 로 옮긴 시험).
 */
export async function clearEmulator(projectId: string = PROJECT_ID): Promise<void> {
  try {
    await fetch(`http://${EMULATOR_HOST}/emulator/v1/projects/${projectId}/databases/(default)/documents`, {
      method: 'DELETE',
    })
  } catch {
    // 에뮬레이터 밖에서 돈 경우다
  }
}

/**
 * 컨텍스트가 에뮬레이터로 보내는 요청의 프로젝트 이름을 projectId 로 바꿔 보낸다.
 * 시험 파일은 병렬로 돈다. 이전 증분 pricing.test.ts 는 같은 프로젝트를 비우고 문서 수를 세므로,
 * 이번 증분 사전 등록 시험이 같은 프로젝트에 쓰면 그 시험의 문서 수가 흔들린다.
 * 에뮬레이터는 프로젝트마다 데이터를 따로 두고 같은 규칙을 쓰므로 저장 경로는 그대로 실제 에뮬레이터를 지난다.
 */
export async function isolateEmulatorProject(context: BrowserContext, projectId: string): Promise<void> {
  const swap = (text: string) => text.split(`projects/${PROJECT_ID}/`).join(`projects/${projectId}/`)
  await context.route(
    (url) => url.host === EMULATOR_HOST,
    async (route) => {
      const request = route.request()
      const headers = Object.fromEntries(Object.entries(request.headers()).map(([name, value]) => [name, swap(value)]))
      const body = request.postData()
      await route
        .continue({ url: swap(request.url()), headers, ...(body === null ? {} : { postData: swap(body) }) })
        .catch(() => undefined)
    },
  )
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
