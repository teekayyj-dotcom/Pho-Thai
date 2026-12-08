import { Suspense } from 'react'

import { Journey } from '@/features/journey'

/** Map journey: sticky watercolor map, one chapter per dish, north → south (architecture §4.2). */
export function JourneySection() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="relative">
      <Suspense fallback={<div className="min-h-svh" />}>
        <Journey />
      </Suspense>
    </section>
  )
}
