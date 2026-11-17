'use client'

import type { JSX } from 'react'
import type { Courier, Market } from '../lib/catalog'

export type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'

// 스텁. 패널 본문은 TASK-1 이 채운다
export function PresetOffer(_props: { market: Market; courier: Courier;
  onShown: (market: Market, courier: Courier) => void }): JSX.Element {
  return <div />
}
