import Link from 'next/link'
import type { JSX } from 'react'

// 두 페이지는 배포 때 만들어져 아직 없다. 없는 경로를 미리 받지 않게 prefetch 를 끈다.
export function SiteFooter(): JSX.Element {
  return (
    <footer className="border-t border-hairline">
      <nav aria-label="법적 안내" className="mx-auto flex w-full max-w-[720px] flex-wrap gap-x-4 px-4 py-4">
        <Link
          href="/privacy"
          prefetch={false}
          className="inline-flex min-h-11 items-center text-label text-ink-muted underline underline-offset-4"
        >
          개인정보 처리방침
        </Link>
        <Link
          href="/operator"
          prefetch={false}
          className="inline-flex min-h-11 items-center text-label text-ink-muted underline underline-offset-4"
        >
          운영자 정보
        </Link>
      </nav>
    </footer>
  )
}
