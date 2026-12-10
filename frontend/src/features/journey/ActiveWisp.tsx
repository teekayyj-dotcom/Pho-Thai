import { useLayoutEffect, useRef } from 'react'

import { getStop } from '@/content'
import { useMapContext } from '@/features/map'
import { Wisp } from '@/features/steam'

import { useJourney } from './JourneyContext'

/**
 * One soft steam wisp rising over the active stop. Uses the shared `<Wisp>`, which takes a slot
 * from the global filter budget (≤ 2 filtered elements) and is hidden under reduced motion / static on
 * low-end devices. Follows the map camera without React re-renders.
 */
export function ActiveWisp() {
  const { activeStopId } = useJourney()
  const { camera, frame } = useMapContext()
  const ref = useRef<HTMLDivElement>(null)
  const stop = activeStopId ? getStop(activeStopId) : undefined

  useLayoutEffect(() => {
    const xy = stop ? frame.projection(stop.anchor) : null
    if (!xy) return
    const place = (tr: { k: number; x: number; y: number }) => {
      const el = ref.current
      if (el) el.style.transform = `translate(${(xy[0] * tr.k + tr.x).toFixed(1)}px, ${(xy[1] * tr.k + tr.y).toFixed(1)}px)`
    }
    place(camera.transformOf(camera.state))
    return camera.subscribe(place)
  }, [camera, frame, stop])

  if (!stop) return null
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute top-0 left-0">
      <Wisp key={stop.id} className="absolute -bottom-2 -left-10 h-32 w-20 opacity-80" scale={18} />
    </div>
  )
}
