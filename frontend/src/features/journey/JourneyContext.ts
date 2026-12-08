import { createContext, type RefObject, useContext } from 'react'

export interface JourneyContextValue {
  activeDishId: string | null
  setActiveDishId: (id: string | null) => void
  /** Scroll container holding the sticky stage and the chapter beats (`[data-beat]`). */
  containerRef: RefObject<HTMLDivElement | null>
  stageRef: RefObject<HTMLDivElement | null>
  /** `<g>` holding the steam-trail segments (`[data-seg]`). */
  trailRef: RefObject<SVGGElement | null>
  railMarkerRef: RefObject<HTMLDivElement | null>
  railReadoutRef: RefObject<HTMLSpanElement | null>
}

export const JourneyContext = createContext<JourneyContextValue | null>(null)

export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext)
  if (!ctx) throw new Error('useJourney must be used inside <Journey>')
  return ctx
}

/** The dish whose chapter is currently centred in the viewport (null between chapters / outside the journey). */
export function useActiveChapter(): string | null {
  return useJourney().activeDishId
}
