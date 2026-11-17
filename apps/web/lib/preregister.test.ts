import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { track } from './analytics'
import { buildCommitBody, isValidEmail, newDocId, submitPreregistration } from './preregister'

vi.mock('./analytics', () => ({ track: vi.fn() }))

const EMULATOR_HOST_ENV = 'NEXT_PUBLIC_PREREGISTER_EMULATOR_HOST'

// 254자짜리 이메일: 지역 부분을 길게 늘려 전체 길이를 맞춘다.
function emailOfLength(length: number): string {
  const tail = '@example.com'
  return 'a'.repeat(length - tail.length) + tail
}

describe('isValidEmail', () => {
  it('이름@도메인.최상위 꼴이면 참이다', () => {
    expect(isValidEmail('name@example.com')).toBe(true)
  })

  it('@ 가 없으면 거짓이다', () => {
    expect(isValidEmail('not-an-email')).toBe(false)
  })

  it('@ 뒤에 점이 없으면 거짓이다', () => {
    expect(isValidEmail('a@b')).toBe(false)
  })

  it('가운데에 공백이 있으면 거짓이다', () => {
    expect(isValidEmail('a b@c.d')).toBe(false)
  })

  it('254자면 참이고 255자면 거짓이다', () => {
    expect(isValidEmail(emailOfLength(254))).toBe(true)
    expect(isValidEmail(emailOfLength(255))).toBe(false)
  })

  it('앞뒤 공백을 걷은 길이가 254자면 공백이 붙어 있어도 참이다', () => {
    expect(isValidEmail(`  ${emailOfLength(254)}  `)).toBe(true)
  })
})

describe('newDocId', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('20자 영숫자를 돌려주고 부를 때마다 다른 값이다', () => {
    const first = newDocId()
    const second = newDocId()

    expect(first).toMatch(/^[A-Za-z0-9]{20}$/)
    expect(second).not.toBe(first)
  })

  it('바이트가 247 이하면 쓰고 248 이상이면 버리고 다시 뽑는다', () => {
    let drawCount = 0
    const getRandomValues = (bytes: Uint8Array) => {
      // 첫 뽑기는 247, 248 뒤에 255 를 채우고, 다음 뽑기부터 1 로 채운다.
      drawCount += 1
      const firstDraw = drawCount === 1
      bytes.fill(firstDraw ? 255 : 1)
      if (firstDraw) {
        bytes[0] = 247
        bytes[1] = 248
      }
      return bytes
    }
    vi.stubGlobal('crypto', { getRandomValues })

    expect(newDocId()).toBe('9' + 'B'.repeat(19))
  })
})

describe('buildCommitBody', () => {
  it('쓰기 하나에 서버 시각 transform 과 새 문서만 허용하는 조건을 담고 칸은 email·feature 둘뿐이다', () => {
    const body = buildCommitBody('proj-1', 'doc123', 'name@example.com', 'bundle')

    expect(body).toEqual({
      writes: [
        {
          update: {
            name: 'projects/proj-1/databases/(default)/documents/preregistrations/doc123',
            fields: { email: { stringValue: 'name@example.com' }, feature: { stringValue: 'bundle' } },
          },
          updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }],
          currentDocument: { exists: false },
        },
      ],
    })
  })

  it('견본 매핑 알림 신청이면 feature 칸에 preset_mapping 을 담고 칸은 email·feature 둘뿐이다', () => {
    const body = buildCommitBody('proj-1', 'doc123', 'name@example.com', 'preset_mapping') as {
      writes: { update: { fields: Record<string, unknown> } }[]
    }

    expect(body.writes[0].update.fields).toEqual({
      email: { stringValue: 'name@example.com' },
      feature: { stringValue: 'preset_mapping' },
    })
  })
})

describe('submitPreregistration', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.mocked(track).mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv(EMULATOR_HOST_ENV, '')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  function emulatorMode() {
    vi.stubEnv(EMULATOR_HOST_ENV, '127.0.0.1:8080')
  }

  function sentBody(callIndex: number) {
    return JSON.parse(fetchMock.mock.calls[callIndex][1].body)
  }

  it('형식이 틀린 이메일이면 요청도 이벤트도 없이 invalid_email 을 돌려준다', async () => {
    emulatorMode()

    const result = await submitPreregistration('not-an-email', 'bundle')

    expect(result).toEqual({ ok: false, reason: 'invalid_email' })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(track).not.toHaveBeenCalled()
  })

  it('에뮬레이터 주소가 있으면 그 주소로 commit 을 보내고 200 이면 ok 와 이벤트 한 건을 남긴다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))

    const result = await submitPreregistration('  name@example.com ', 'bundle')

    expect(result).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('http://127.0.0.1:8080/v1/projects/demo-order-excel-courier-converter/databases/(default)/documents:commit')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' })
    const write = sentBody(0).writes[0]
    expect(write.update.name).toMatch(/^projects\/demo-order-excel-courier-converter\/databases\/\(default\)\/documents\/preregistrations\/[A-Za-z0-9]{20}$/)
    expect(write.update.fields).toEqual({ email: { stringValue: 'name@example.com' }, feature: { stringValue: 'bundle' } })
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith({ name: 'preregister_submit', params: { feature: 'bundle' } })
  })

  it('여러 마켓 합치기 신청이 성공하면 사전 등록 이벤트 뒤에 여러 마켓 이벤트가 한 번 더 남는다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))

    const result = await submitPreregistration('name@example.com', 'multi_market')

    expect(result).toEqual({ ok: true })
    expect(vi.mocked(track).mock.calls).toEqual([
      [{ name: 'preregister_submit', params: { feature: 'multi_market' } }],
      [{ name: 'multi_market_preregister', params: { feature: 'multi_market' } }],
    ])
  })

  it('견본 매핑 알림 신청이 성공하면 사전 등록 이벤트 뒤에 견본 매핑 이벤트가 남고 여러 마켓 이벤트는 없다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))

    const result = await submitPreregistration('name@example.com', 'preset_mapping')

    expect(result).toEqual({ ok: true })
    expect(vi.mocked(track).mock.calls).toEqual([
      [{ name: 'preregister_submit', params: { feature: 'preset_mapping' } }],
      [{ name: 'preset_preregister', params: { feature: 'preset_mapping' } }],
    ])
  })

  it('견본 매핑 알림 신청을 서버가 500 으로 거절하면 network 를 돌려주고 이벤트가 하나도 남지 않는다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 500 }))

    const result = await submitPreregistration('name@example.com', 'preset_mapping')

    expect(result).toEqual({ ok: false, reason: 'network' })
    expect(track).not.toHaveBeenCalled()
  })

  it('여러 마켓 합치기 신청 이벤트의 인자에는 이메일이 들어 있지 않다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))

    await submitPreregistration('name@example.com', 'multi_market')

    expect(JSON.stringify(vi.mocked(track).mock.calls)).not.toContain('name@example.com')
  })

  it('묶음배송 합치기 신청이 성공하면 여러 마켓 이벤트는 남지 않는다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))

    await submitPreregistration('name@example.com', 'bundle')

    expect(track).not.toHaveBeenCalledWith(expect.objectContaining({ name: 'multi_market_preregister' }))
  })

  it('여러 마켓 합치기 신청의 이메일 형식이 틀리면 이벤트가 하나도 남지 않는다', async () => {
    emulatorMode()

    await submitPreregistration('not-an-email', 'multi_market')

    expect(track).not.toHaveBeenCalled()
  })

  it('서버가 500 으로 답하면 network 를 돌려주고 이벤트를 남기지 않는다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 500 }))

    const result = await submitPreregistration('name@example.com', 'multi_market')

    expect(result).toEqual({ ok: false, reason: 'network' })
    expect(track).not.toHaveBeenCalled()
  })

  it('요청이 연결 실패로 던져지면 network 를 돌려주고 이벤트를 남기지 않는다', async () => {
    emulatorMode()
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const result = await submitPreregistration('name@example.com', 'multi_market')

    expect(result).toEqual({ ok: false, reason: 'network' })
    expect(track).not.toHaveBeenCalled()
  })

  it('응답이 제한 시간 안에 오지 않으면 요청을 끊고 network 를 돌려준다', async () => {
    emulatorMode()
    fetchMock.mockImplementation((_url: string, init: { signal: AbortSignal }) =>
      new Promise((_resolve, reject) => {
        init.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
      }))

    const result = await submitPreregistration('name@example.com', 'multi_market', { timeoutMs: 10 })

    expect(result).toEqual({ ok: false, reason: 'network' })
    expect(track).not.toHaveBeenCalled()
  })

  it('같은 입력으로 두 번 보내면 문서 id 가 매번 새로 만들어진다', async () => {
    emulatorMode()
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))

    await submitPreregistration('name@example.com', 'bundle')
    await submitPreregistration('name@example.com', 'bundle')

    expect(sentBody(0).writes[0].update.name).not.toBe(sentBody(1).writes[0].update.name)
  })

  it('에뮬레이터 주소가 없으면 init.json 에서 프로젝트와 키를 읽어 운영 주소로 commit 을 보낸다', async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ projectId: 'proj-1', apiKey: 'key-1' }))
      .mockResolvedValueOnce(new Response('{}', { status: 200 }))

    const result = await submitPreregistration('name@example.com', 'bundle')

    expect(result).toEqual({ ok: true })
    expect(fetchMock.mock.calls[0][0]).toBe('/__/firebase/init.json')
    expect(fetchMock.mock.calls[1][0]).toBe('https://firestore.googleapis.com/v1/projects/proj-1/databases/(default)/documents:commit?key=key-1')
    expect(sentBody(1).writes[0].update.name).toMatch(/^projects\/proj-1\/databases\/\(default\)\/documents\/preregistrations\//)
  })

  it('init.json 을 읽지 못하면 commit 을 보내지 않고 network 를 돌려준다', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }))

    const result = await submitPreregistration('name@example.com', 'bundle')

    expect(result).toEqual({ ok: false, reason: 'network' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(track).not.toHaveBeenCalled()
  })

  it('init.json 의 apiKey 가 문자열이 아니면 commit 을 보내지 않고 network 를 돌려준다', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ projectId: 'proj-1', apiKey: 123 }))

    const result = await submitPreregistration('name@example.com', 'bundle')

    expect(result).toEqual({ ok: false, reason: 'network' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
