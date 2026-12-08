import { useLayoutEffect, useRef } from 'react'

import { getDish } from '@/content'
import { useMapContext } from '@/features/map'
import { Wisp } from '@/features/steam'

import { useJourney } from './JourneyContext'

/**
 * One soft steam wisp rising over the active dish region. Uses the shared `<Wisp>`, which takes a slot
 * from the global filter budget (≤ 2 filtered elements) and is hidden under reduced motion / static on
 * low-end devices. Follows the map camera without React re-renders.
 */
export function ActiveWisp() {
  const { activeDishId } = useJourney()
  const { camera, frame } = useMapContext()
  const ref = useRef<HTMLDivElement>(null)
  const dish = activeDishId ? getDish(activeDishId) : undefined

  useLayoutEffect(() => {
    const xy = dish ? frame.projection(dish.anchor) : null
    if (!xy) return
    const place = (tr: { k: number; x: number; y: number }) => {
      const el = ref.current
      if (el) el.style.transform = `translate(${(xy[0] * tr.k + tr.x).toFixed(1)}px, ${(xy[1] * tr.k + tr.y).toFixed(1)}px)`
    }
    place(camera.transformOf(camera.state))
    return camera.subscribe(place)
  }, [camera, frame, dish])

  if (!dish) return null
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute top-0 left-0">
      <Wisp key={dish.id} className="absolute -bottom-2 -left-10 h-32 w-20 opacity-80" scale={18} />
    </div>
  )
}
