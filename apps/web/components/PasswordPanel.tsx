'use client'

import type { JSX } from 'react'
import type { Direction } from '../lib/catalog'

// 스텁이다. 비밀번호 입력란과 안내 문구는 구현 task 가 채운다.
export function PasswordPanel(_props: {
  direction: Direction
  status: 'idle' | 'opening' | 'wrong'
  onUnlock: (password: string) => void
  onReupload: () => void
}): JSX.Element {
  return <div />
}
