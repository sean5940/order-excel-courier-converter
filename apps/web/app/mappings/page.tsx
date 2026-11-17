import type { Metadata } from 'next'
import type { JSX } from 'react'
import { MappingsScreen } from '../../components/MappingsScreen'
import { SERVICE_NAME } from '../../lib/seo'

// 검색에 노출하지 않는 화면이라 pageMetadata 를 쓰지 않고 sitemap·llms.txt 에도 넣지 않는다.
export const metadata: Metadata = {
  title: `저장한 열 맞춤 - ${SERVICE_NAME}`,
  description: '이 브라우저에 저장한 마켓·택배사별 열 맞춤을 고치거나 지워요.',
  robots: { index: false, follow: true },
}

export default function MappingsPage(): JSX.Element {
  return <MappingsScreen />
}
