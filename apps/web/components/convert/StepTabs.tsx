import Link from 'next/link'
import type { JSX } from 'react'
import type { Direction } from '../../lib/catalog'
import { COMMON_COPY, uxKey, type ScreenCopy } from './copy'

const TAB = 'flex min-h-11 items-center justify-center rounded-button px-3 text-center text-(length:--text-input) font-semibold'
const CURRENT = 'bg-primary text-on-primary'
const OTHER = 'border border-control-border bg-surface text-primary'

export function StepTabs(props: { copy: ScreenCopy; direction: Direction }): JSX.Element {
  const tabs = [
    { element: 'nav_order', href: '/', label: COMMON_COPY.navOrder, current: props.direction === 'to_courier' },
    { element: 'nav_reverse', href: '/reverse', label: COMMON_COPY.navReverse, current: props.direction === 'to_market' },
  ]
  return (
    <nav className="grid grid-cols-2 gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.element}
          href={tab.href}
          data-ux-key={uxKey(props.copy, tab.element)}
          aria-current={tab.current ? 'page' : undefined}
          className={`${TAB} ${tab.current ? CURRENT : OTHER}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
