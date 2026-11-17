import type { Metadata } from 'next'
import Link from 'next/link'
import type { JSX } from 'react'
import { MappingsScreen } from '../../components/MappingsScreen'
import { MAPPINGS_COPY, mappingsKey } from '../../components/mappings/copy'
import { SERVICE_NAME } from '../../lib/seo'

// 검색에 노출하지 않는 화면이라 pageMetadata 를 쓰지 않고 sitemap·llms.txt 에도 넣지 않는다.
export const metadata: Metadata = {
  title: `저장한 열 맞춤 - ${SERVICE_NAME}`,
  description: '이 브라우저에 저장한 마켓·택배사별 열 맞춤을 고치거나 지워요.',
  robots: { index: false, follow: true },
}

// 머리는 서버에서 그려 정적 HTML 에 남긴다. 목록은 이 브라우저 저장본이라 MappingsScreen 이 클라이언트에서 그린다
export default function MappingsPage(): JSX.Element {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-label font-semibold">{SERVICE_NAME}</p>
        <Link
          href="/"
          data-ux-key={mappingsKey('back_link')}
          className="inline-flex min-h-11 items-center text-label font-semibold text-primary underline underline-offset-4"
        >
          {MAPPINGS_COPY.backLink}
        </Link>
      </div>
      <h1 data-ux-key={mappingsKey('screen_title')} className="mt-2 text-title font-bold">
        {MAPPINGS_COPY.screenTitle}
      </h1>
      <p data-ux-key={mappingsKey('storage_note')} className="mt-1 break-keep text-label text-ink-muted">
        {MAPPINGS_COPY.storageNote}
      </p>
      <MappingsScreen />
    </main>
  )
}
