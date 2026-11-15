import { Suspense } from 'react'
import type { JSX } from 'react'
import { PricingScreen } from '../../components/PricingScreen'

export default function PricingPage(): JSX.Element {
  return (
    <Suspense fallback={null}>
      <PricingScreen />
    </Suspense>
  )
}
