import { describe, expect, it } from 'vitest'
import { presetStatusAfterResult, presetStatusAfterSubmit } from './state'

const VALID = 'seller@example.com'
const INVALID = 'seller@example'

describe('알림 받기를 눌렀을 때 패널 상태', () => {
  it('형식이 틀린 이메일로 누르면 형식 오류가 되어 요청을 보내지 않는다', () => {
    expect(presetStatusAfterSubmit('form', INVALID)).toBe('invalid')
  })

  it('형식이 맞는 이메일로 누르면 보내는 중이 된다', () => {
    expect(presetStatusAfterSubmit('form', VALID)).toBe('sending')
  })

  it('형식 오류를 본 뒤 이메일을 고쳐 다시 누르면 보내는 중이 된다', () => {
    expect(presetStatusAfterSubmit('invalid', VALID)).toBe('sending')
  })

  it('보내지 못한 뒤 다시 보내기를 누르면 보내는 중이 된다', () => {
    expect(presetStatusAfterSubmit('failed', VALID)).toBe('sending')
  })

  it('보내는 중에 다시 누르면 아무 일도 없어 요청이 하나만 나간다', () => {
    expect(presetStatusAfterSubmit('sending', VALID)).toBeNull()
  })
})

describe('사전 등록 결과에 따른 패널 상태', () => {
  it('저장되면 완료가 된다', () => {
    expect(presetStatusAfterResult({ ok: true })).toBe('done')
  })

  it('연결이 끊기거나 서버가 실패를 돌려주면 보내기 실패가 된다', () => {
    expect(presetStatusAfterResult({ ok: false, reason: 'network' })).toBe('failed')
  })

  it('이메일 형식으로 거절되면 형식 오류가 된다', () => {
    expect(presetStatusAfterResult({ ok: false, reason: 'invalid_email' })).toBe('invalid')
  })
})
