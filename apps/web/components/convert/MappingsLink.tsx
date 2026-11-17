import Link from 'next/link'
import type { JSX } from 'react'
import { COMMON_COPY, uxKey, type ScreenCopy } from './copy'

// 「저장한 열 맞춤 관리」 글자 링크. 누르면 /mappings 로 이동한다
export function MappingsLink(props: { copy: ScreenCopy }): JSX.Element {
  return (
    <Link
      href="/mappings"
      data-ux-key={uxKey(props.copy, 'mappings_link')}
      className="inline-flex min-h-11 items-center text-label font-semibold text-primary underline underline-offset-4"
    >
      {COMMON_COPY.mappingsLink}
    </Link>
  )
}
