import { useRef } from 'react'

import { stops, stopsByProvince } from '@/content'
import { cn } from '@/lib/utils'

import { useNearViewport } from './useNearViewport'
import { VietnamMap } from './VietnamMap'
import type { MapPin } from './VietnamMapImpl'

const HIGHLIGHT = [...stopsByProvince.keys()]
const PINS: MapPin[] = stops.map((s) => ({ id: s.id, anchor: s.anchor }))

/**
 * Static whole-country frame — Hoàng Sa & Trường Sa included (in place on landscape, in insets on
 * portrait) — with the journey's stop provinces washed in. For the Outro. Give it a size via `className`
 * (default: 4:5 box, 70svh max). Loads lazily when it approaches the viewport.
 */
export function CountryOverviewMap({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const near = useNearViewport(ref)
  return (
    <div ref={ref} className={cn('relative aspect-[4/5] max-h-[70svh] w-full', className)}>
      {near ? <VietnamMap mode="overview" highlightCodes={HIGHLIGHT} pins={PINS} /> : null}
    </div>
  )
}
