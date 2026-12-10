import type { Asset, BowlPart, Element, PhoStyle, Stop } from './types'

/**
 * The phở registry: ten styles, classed by the part of the bowl they change (nước dùng · ăn kèm ·
 * bánh phở), and the five map stops where they are read, north → south. Phở chay has no stop: it
 * closes the journey over the whole-country view.
 *
 * Province codes follow the post-1 July 2025 34-unit scheme (docs/architecture.md §9.1). Anchors are
 * approximate locality coordinates, for the map pin and steam trail only — not survey data.
 */

/**
 * Photos of each style, exported as WebP from frontend/assets-src/pho_img (originals, not deployed). Six
 * frames were cropped to keep woven trays out of view (brief G2: no bamboo). File name pattern:
 * `{style id}-{width}.webp`.
 */
const PHOTO_FILES = import.meta.glob<string>('../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' })

/** Width / height of each exported frame. */
const PHOTO_ASPECT: Record<string, number> = {
  'pho-trang-tay': 1.503,
  'pho-ha-noi': 1.5,
  'pho-tai-lan': 1.501,
  'pho-ga': 1.502,
  'pho-xao': 1.509,
  'pho-cuon': 1.497,
  'pho-hai-san-ha-long': 1.499,
  'pho-nam-dinh': 1.499,
  'pho-sai-gon': 1.5,
  'pho-chay': 1.512,
}

function photo(id: string): Asset {
  const variants = Object.entries(PHOTO_FILES)
    .map(([path, url]) => ({ url, m: new RegExp(`/${id}-(\\d+)\\.webp$`, 'u').exec(path) }))
    .filter((v): v is { url: string; m: RegExpExecArray } => v.m !== null)
    .map((v) => ({ url: v.url, w: Number(v.m[1]) }))
    .sort((a, b) => a.w - b.w)
  const smallest = variants[0]
  return {
    id: `${id}-photo`,
    kind: 'photo',
    src: smallest?.url ?? null,
    srcSet: variants.length > 1 ? variants.map((v) => `${v.url} ${v.w}w`).join(', ') : undefined,
    // Shown on the site, but not `final`: source/licence and the no-bamboo review still need a reviewer.
    status: smallest ? 'commissioned' : 'placeholder',
    credit: 'Pending — photographer and licence to confirm (supplied by the client in assets-src/pho_img)',
    aspect: PHOTO_ASPECT[id] ?? 3 / 2,
  }
}

function style(id: string, part: BowlPart, element: Element, heritage?: 'national-ich'): PhoStyle {
  return { id, part, element, ...(heritage ? { heritage } : {}), assets: [photo(id)] }
}

const STYLES: PhoStyle[] = [
  style('pho-trang-tay', 'banh-pho', 'tho'),
  style('pho-ha-noi', 'nuoc-dung', 'kim', 'national-ich'),
  style('pho-tai-lan', 'an-kem', 'hoa'),
  style('pho-ga', 'an-kem', 'kim'),
  style('pho-xao', 'banh-pho', 'hoa'),
  style('pho-cuon', 'banh-pho', 'moc'),
  style('pho-hai-san-ha-long', 'an-kem', 'thuy'),
  style('pho-nam-dinh', 'nuoc-dung', 'tho', 'national-ich'),
  style('pho-sai-gon', 'nuoc-dung', 'moc'),
  style('pho-chay', 'nuoc-dung', 'moc'),
]

/** Map stops in journey order (strictly north → south by latitude). */
export const stops: readonly Stop[] = [
  {
    id: 'ha-giang',
    provinceCode: '08',
    locality: {
      formerProvince: 'Hà Giang',
      formerDistrict: 'Quản Bạ',
      note: 'Tráng Kìm. Post-2025 commune name still to verify (district level abolished).',
    },
    anchor: [105.05, 23.05],
    element: 'tho',
    styleIds: ['pho-trang-tay'],
  },
  {
    id: 'ha-noi',
    provinceCode: '01',
    locality: {},
    anchor: [105.85, 21.03],
    element: 'kim',
    styleIds: ['pho-ha-noi', 'pho-tai-lan', 'pho-ga', 'pho-xao', 'pho-cuon'],
  },
  {
    id: 'ha-long',
    provinceCode: '22',
    locality: {},
    anchor: [107.08, 20.95],
    element: 'thuy',
    styleIds: ['pho-hai-san-ha-long'],
  },
  {
    id: 'nam-dinh',
    provinceCode: '37',
    locality: { formerProvince: 'Nam Định' },
    anchor: [106.17, 20.42],
    element: 'tho',
    styleIds: ['pho-nam-dinh'],
  },
  {
    id: 'sai-gon',
    provinceCode: '79',
    locality: {},
    anchor: [106.7, 10.78],
    element: 'moc',
    styleIds: ['pho-sai-gon'],
  },
]

/** The style that closes the journey, with no stop of its own. */
export const CODA_STYLE_ID = 'pho-chay'

/** All styles in reading order: stop by stop, then the coda. */
export const styles: readonly PhoStyle[] = [...stops.flatMap((s) => s.styleIds), CODA_STYLE_ID].map((id) => {
  const found = STYLES.find((p) => p.id === id)
  if (!found) throw new Error(`Unknown phở style "${id}"`)
  return found
})

export type StyleId = (typeof STYLES)[number]['id']

export const BOWL_PARTS: readonly BowlPart[] = ['nuoc-dung', 'an-kem', 'banh-pho']

export function getStop(id: string): Stop | undefined {
  return stops.find((s) => s.id === id)
}

export function getStyle(id: string): PhoStyle | undefined {
  return styles.find((s) => s.id === id)
}

/** The stop where a style is read, or `undefined` for the coda. */
export function stopOfStyle(id: string): Stop | undefined {
  return stops.find((s) => s.styleIds.includes(id))
}

export function stylesAt(stop: Stop): PhoStyle[] {
  return stop.styleIds.map((id) => getStyle(id)).filter((s): s is PhoStyle => s !== undefined)
}

/** Styles grouped by bowl part, each group in reading order. */
export const stylesByPart: ReadonlyMap<BowlPart, readonly PhoStyle[]> = new Map(
  BOWL_PARTS.map((part) => [part, styles.filter((s) => s.part === part)]),
)

/** Stops grouped by province code. */
export const stopsByProvince: ReadonlyMap<string, readonly Stop[]> = stops.reduce((m, s) => {
  m.set(s.provinceCode, [...(m.get(s.provinceCode) ?? []), s])
  return m
}, new Map<string, Stop[]>())

/** Display number of a style in reading order ("01" … "10"). */
export function styleNumber(style: PhoStyle): string {
  return String(styles.indexOf(style) + 1).padStart(2, '0')
}

const EARTH_RADIUS_KM = 6371

const rad = (deg: number) => (deg * Math.PI) / 180

/** Great-circle (haversine) distance between two stops' anchors, rounded to km — same maths as
 *  d3.geoDistance, kept dependency-free so d3-geo stays in the lazy map chunk. Never typed by hand. */
export function distanceKm(a: Stop, b: Stop): number {
  const [lon1, lat1] = a.anchor.map(rad)
  const [lon2, lat2] = b.anchor.map(rad)
  const h = Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
  return Math.round(2 * Math.asin(Math.min(1, Math.sqrt(h))) * EARTH_RADIUS_KM)
}

/** Ngũ hành accent token per element (§7.5). */
export const ELEMENT_TOKEN: Record<Element, string> = {
  kim: 'copper',
  moc: 'jade',
  thuy: 'jade-deep',
  hoa: 'terracotta',
  tho: 'husk-gold',
}
