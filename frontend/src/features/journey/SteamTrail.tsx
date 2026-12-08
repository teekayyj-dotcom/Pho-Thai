import './journey.css'

import { curveBasis, line } from 'd3-shape'
import { useMemo } from 'react'

import { useMapContext } from '@/features/map'

import { SEA_WAYPOINTS, segments } from './chapters'
import { useJourney } from './JourneyContext'

type Pt = [number, number]

const curve = line<Pt>().curve(curveBasis)

/** Lazy S-curve between two points: control points offset perpendicular to the chord. */
function sCurve(a: Pt, b: Pt, bend: number): Pt[] {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy)
  const off = Math.max(len * bend, 8)
  const nx = len ? -dy / len : 0
  const ny = len ? dx / len : 1
  return [
    a,
    [a[0] + dx * 0.33 + nx * off, a[1] + dy * 0.33 + ny * off],
    [a[0] + dx * 0.66 - nx * off, a[1] + dy * 0.66 - ny * off],
    b,
  ]
}

/**
 * The steam trail drawn between consecutive dish anchors (camera layer, base coordinates).
 * The journey driver draws each segment with DrawSVG on scroll and fades older segments to 15 %.
 */
export function SteamTrail() {
  const { frame } = useMapContext()
  const { trailRef } = useJourney()

  const paths = useMemo(() => {
    const p = (ll: [number, number]) => (frame.projection(ll) ?? [0, 0]) as Pt
    return segments.map((s) => {
      const a = p(s.from.anchor)
      const b = p(s.to.anchor)
      if (s.viaSea) {
        const via = SEA_WAYPOINTS[frame.layout].map(p)
        return { main: curve([a, ...via, b]) ?? '', strand: curve([a, ...via.map(([x, y]): Pt => [x + 6, y + 4]), b]) ?? '' }
      }
      return { main: curve(sCurve(a, b, 0.16)) ?? '', strand: curve(sCurve(a, b, 0.22)) ?? '' }
    })
  }, [frame])

  return (
    <g ref={trailRef} className="steam-trail" aria-hidden="true" pointerEvents="none">
      {paths.map((d, j) => (
        <g key={segments[j].from.id} data-seg={j}>
          <path className="trail-shadow" d={d.main} />
          <path className="trail-main" d={d.main} />
          <path className="trail-strand" d={d.strand} />
        </g>
      ))}
    </g>
  )
}
