import type { JSX } from 'react'
import { ConvertScreen } from '../components/ConvertScreen'
import { JsonLd } from '../components/JsonLd'
import { LockedFeatures } from '../components/LockedFeatures'
import { pageMetadata } from '../lib/seo'

export const metadata = pageMetadata('home')

export default function HomePage(): JSX.Element {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 py-6">
      <h1 className="text-title font-bold">송장 엑셀 변환기</h1>
      <ConvertScreen direction="to_courier" />
      <LockedFeatures />
      <JsonLd page="home" />
    </main>
  )
}
