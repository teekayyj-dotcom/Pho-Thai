import { type GeoPath, type GeoProjection, geoMercator, geoPath } from 'd3-geo'

import { type Bounds, type Rect, unionBounds } from './bounds'
import type { ArchipelagoFeature, ArchipelagoId, GeoData, ProvinceFeature } from './geo'

/** docs/architecture.md §6.4: landscape shows the archipelagos in place; portrait shows them in insets. */
export type MapLayout = 'landscape' | 'portrait'


export interface InsetBox extends Rect {
  id: ArchipelagoId
  parent: '48' | '56'
  /** Island outlines fitted into the box (same coordinate space as the box). */
  d: string
  /** Box area reserved for the label, below the islands. */
  labelY: number
}

export interface ArchipelagoMark {
  id: ArchipelagoId
  parent: '48' | '56'
  /** Base-coordinate bounds of the island group (landscape: true position; portrait: the inset box). */
  bounds: Bounds
  center: [number, number]
  /** Island outlines at their true position (landscape only — portrait draws them in `geoInsets`). */
  d: string | null
}

export interface MapFrame {
  width: number
  height: number
  layout: MapLayout
  projection: GeoProjection
  path: GeoPath
  /** Provinces drawn in this layout (portrait: archipelago parts removed). */
  provinces: ProvinceFeature[]
  provincePaths: Map<string, string>
  coastline: string
  archipelagos: ArchipelagoMark[]
  /** Portrait only: classic insets placed in the sea, inside the camera group. */
  geoInsets: InsetBox[]
  /** Sea label anchor (base coords) and text anchor. */
  seaLabel: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }
  /** Base-coordinate bounds of the whole composition (country + insets). */
  fullBounds: Bounds
}

export type { Bounds, Rect }

export const ARCHIPELAGO_PARENT: Record<ArchipelagoId, '48' | '56'> = { 'hoang-sa': '48', 'truong-sa': '56' }

const LABEL_SPACE = 28

/** Fit island outlines into a box with room for a two-line label below. */
export function fitInset(feature: ArchipelagoFeature, box: Rect, pad = 8): { d: string; labelY: number } {
  const inner: Bounds = [
    [box.x + pad, box.y + pad],
    [box.x + box.w - pad, box.y + box.h - pad - LABEL_SPACE],
  ]
  const projection = geoMercator().fitExtent(inner, feature)
  return { d: geoPath(projection)(feature) ?? '', labelY: box.y + box.h - LABEL_SPACE + 4 }
}


const rectBounds = (r: Rect): Bounds => [
  [r.x, r.y],
  [r.x + r.w, r.y + r.h],
]

export function computeFrame(geo: GeoData, width: number, height: number): MapFrame {
  const layout: MapLayout = width >= height ? 'landscape' : 'portrait'
  const pad = Math.max(12, Math.min(width, height) * 0.05)
  const extent: Bounds = [
    [pad, pad],
    [width - pad, height - pad],
  ]
  const provinces = layout === 'landscape' ? geo.provinces : geo.mainland
  const fitTarget = layout === 'landscape' ? geo.country : geo.countryMainland
  const projection = geoMercator().fitExtent(extent, fitTarget)
  const path = geoPath(projection)

  const provincePaths = new Map(provinces.map((f) => [f.id, path(f) ?? '']))
  const coastline = path(fitTarget) ?? ''

  let archipelagos: ArchipelagoMark[]
  let geoInsets: InsetBox[] = []
  let seaLabel: MapFrame['seaLabel']

  if (layout === 'landscape') {
    archipelagos = geo.archipelagos.map((f) => {
      const bounds = path.bounds(f) as Bounds
      return {
        id: f.id,
        parent: ARCHIPELAGO_PARENT[f.id],
        bounds,
        center: [(bounds[0][0] + bounds[1][0]) / 2, (bounds[0][1] + bounds[1][1]) / 2],
        d: path(f) ?? '',
      }
    })
    const [sx, sy] = projection([112.2, 13.2]) ?? [width * 0.75, height * 0.55]
    seaLabel = { x: sx, y: sy, anchor: 'middle' }
  } else {
    // Insets sit in the sea east of the coast: Hoàng Sa beside the Gulf of Tonkin / north-central coast,
    // Trường Sa off the south-east coast — the convention on Vietnamese national maps.
    const right = width - pad * 0.5
    const xAt = (lon: number, lat: number) => (projection([lon, lat]) ?? [0, 0])[0]
    const yAt = (lat: number) => (projection([108, lat]) ?? [0, 0])[1]
    const minW = 84
    const box = (lon: number, latTop: number, latBottom: number): Rect => {
      const x0 = Math.min(xAt(lon, latTop), right - minW)
      const y0 = yAt(latTop)
      const y1 = Math.min(yAt(latBottom), height - pad * 0.5)
      return { x: x0, y: y0, w: right - x0, h: Math.max(y1 - y0, 64) }
    }
    const boxes: Record<ArchipelagoId, Rect> = {
      'hoang-sa': box(107.6, 19.8, 17.45),
      'truong-sa': box(107.7, 10.35, 7.9),
    }
    geoInsets = geo.archipelagos.map((f) => {
      const r = boxes[f.id]
      return { ...r, id: f.id, parent: ARCHIPELAGO_PARENT[f.id], ...fitInset(f, r) }
    })
    archipelagos = geoInsets.map((b) => ({
      id: b.id,
      parent: b.parent,
      bounds: rectBounds(b),
      center: [b.x + b.w / 2, b.y + b.h / 2],
      d: null,
    }))
    const [, sy] = projection([108.9, 16.85]) ?? [0, height * 0.4]
    seaLabel = { x: right - 4, y: sy, anchor: 'end' }
  }

  const countryBounds = path.bounds(fitTarget) as Bounds
  const fullBounds = unionBounds([countryBounds, ...archipelagos.map((a) => a.bounds)])

  return {
    width,
    height,
    layout,
    projection,
    path,
    provinces,
    provincePaths,
    coastline,
    archipelagos,
    geoInsets,
    seaLabel,
    fullBounds,
  }
}

/** Screen boxes for the corner insets shown whenever the archipelagos leave the camera frame. */
export function cornerInsetBoxes(width: number, top: number, right: number): Record<ArchipelagoId, Rect> {
  const w = Math.round(Math.min(Math.max(width * 0.2, 140), 172))
  const h = Math.round(w * 0.8)
  const x = width - right - w
  return {
    'hoang-sa': { x, y: top, w, h },
    'truong-sa': { x, y: top + h + 8, w, h },
  }
}
