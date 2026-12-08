/**
 * Ribbon geometry for the silky steam / noodle ribbons (architecture §7.5).
 *
 * Each ribbon set is "hand-authored" as a spine (a few anchor points) plus per-anchor spread, so the
 * strands start bundled (leaving the rice grain) and fan out like silk. Two shape keys per strand
 * (`d` and `alt`) feed the slow MorphSVG undulation. When the commissioned SVG line art arrives,
 * replace a set with the exported path data (keep one `d` + one `alt` per strand).
 */

type Pt = readonly [number, number]

export interface RibbonStrand {
  /** Shape key A */
  d: string
  /** Shape key B (undulation target) */
  alt: string
  /** Stroke width of the steam-coloured core (user units) */
  width: number
  /** 0–1 visual weight (opacity of the core) */
  weight: number
  /** Gradient span along the ribbon's main axis, so both ends fade */
  grad: { x1: number; y1: number; x2: number; y2: number }
}

export interface RibbonSet {
  viewBox: string
  strands: RibbonStrand[]
}

/** Catmull-Rom through anchors → smooth cubic Bézier path data. */
function smoothPath(points: readonly Pt[], tension = 0.5): string {
  if (points.length < 2) return ''
  const f = (n: number) => Math.round(n * 10) / 10
  let d = `M${f(points[0][0])} ${f(points[0][1])}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const k = tension / 3
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k]
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k]
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}

interface SpineSpec {
  viewBox: string
  anchors: readonly Pt[]
  /** Perpendicular spread per anchor (distance between neighbouring strands) */
  spread: readonly number[]
  /** Undulation offset per anchor for shape key B (alternating sign gives a travelling wave) */
  sway: readonly number[]
  /** Per-strand stroke widths (also sets the strand count: 3–7) */
  widths: readonly number[]
  tension?: number
}

function normalAt(anchors: readonly Pt[], i: number): Pt {
  const a = anchors[Math.max(0, i - 1)]
  const b = anchors[Math.min(anchors.length - 1, i + 1)]
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  return [-dy / len, dx / len]
}

function buildSet(spec: SpineSpec): RibbonSet {
  const n = spec.widths.length
  const normals = spec.anchors.map((_, i) => normalAt(spec.anchors, i))
  const first = spec.anchors[0]
  const last = spec.anchors[spec.anchors.length - 1]
  const grad = { x1: first[0], y1: first[1], x2: last[0], y2: last[1] }

  const strands = spec.widths.map((width, s) => {
    const t = s - (n - 1) / 2
    // Slightly different phase per strand so the bundle never moves as one line.
    const phase = 1 + ((s * 37) % 7) / 18
    const key = (withSway: boolean): string =>
      smoothPath(
        spec.anchors.map(([x, y], i) => {
          const [nx, ny] = normals[i]
          const off = t * spec.spread[i] + (withSway ? spec.sway[i] * phase : 0)
          return [x + nx * off, y + ny * off] as Pt
        }),
        spec.tension,
      )
    return {
      d: key(false),
      alt: key(true),
      width,
      weight: 0.72 + 0.28 * (1 - Math.abs(t) / Math.max(1, n / 2)),
      grad,
    }
  })
  return { viewBox: spec.viewBox, strands }
}

/**
 * Hero: from the opened rice husk (left) the noodle ribbons lift, dip, rise again and settle into the
 * broth pot (right). Matches the 16:10 hero composition in sections/HeroSection.
 */
export const HERO_RIBBONS: RibbonSet = buildSet({
  viewBox: '0 0 1440 900',
  anchors: [
    [392, 322],
    [520, 286],
    [664, 352],
    [812, 300],
    [958, 238],
    [1062, 330],
    [1108, 508],
  ],
  spread: [1.5, 6, 11, 13, 16, 14, 9],
  sway: [0, -14, 18, -16, 20, -12, 0],
  widths: [3, 4.5, 5.5, 6, 5, 4, 2.5],
  tension: 0.55,
})

/** Section divider: a long, low drift across the page. */
export const DIVIDER_RIBBONS: RibbonSet = buildSet({
  viewBox: '0 0 1440 240',
  anchors: [
    [-40, 150],
    [260, 108],
    [560, 156],
    [860, 96],
    [1160, 140],
    [1480, 92],
  ],
  spread: [3, 7, 10, 9, 7, 3],
  sway: [0, 10, -12, 12, -10, 0],
  widths: [2, 3.5, 4.5, 3.5, 2],
  tension: 0.5,
})

/** Outro: steam rising and thinning out upward. */
export const RISING_RIBBONS: RibbonSet = buildSet({
  viewBox: '0 0 600 900',
  anchors: [
    [300, 900],
    [270, 720],
    [330, 540],
    [262, 360],
    [326, 180],
    [290, -20],
  ],
  spread: [2, 7, 12, 16, 20, 24],
  sway: [0, 12, -14, 16, -14, 10],
  widths: [1.5, 3, 4.5, 3, 1.5],
  tension: 0.5,
})

export const RIBBON_SETS = {
  hero: HERO_RIBBONS,
  divider: DIVIDER_RIBBONS,
  rising: RISING_RIBBONS,
} as const

export type RibbonSetName = keyof typeof RIBBON_SETS
