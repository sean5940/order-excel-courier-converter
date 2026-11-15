import type { JSX } from 'react'
import { ConvertScreen } from '../../components/ConvertScreen'
import { JsonLd } from '../../components/JsonLd'
import { pageMetadata } from '../../lib/seo'

export const metadata = pageMetadata('reverse')

export default function ReversePage(): JSX.Element {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 py-6">
      <h1 className="text-title font-bold">송장 엑셀 변환기</h1>
      <ConvertScreen direction="to_market" />
      <JsonLd page="reverse" />
    </main>
  )
}
