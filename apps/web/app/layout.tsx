import type { Metadata } from 'next'
import type { JSX, ReactNode } from 'react'
import { ConsentBanner } from '../components/ConsentBanner'
import { SiteFooter } from '../components/SiteFooter'
import { siteUrl } from '../lib/site'
import './globals.css'

// 페이지가 pageMetadata 로 덮어쓰기 전의 바탕 제목과, 상대 주소를 절대 주소로 만드는 metadataBase
export const metadata: Metadata = { title: '송장 엑셀 변환기', metadataBase: new URL(siteUrl()) }

export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col">
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <ConsentBanner />
      </body>
    </html>
  )
}
