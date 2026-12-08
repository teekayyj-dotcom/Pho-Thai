import type { Asset, Dish, Element } from './types'

/**
 * The phở dishes, in journey order (north → south). Province codes follow the post-1 July 2025
 * 34-unit scheme (docs/architecture.md §9.1). Anchors are approximate locality coordinates, for the
 * map pin and steam trail only — not survey data.
 *
 * `status: 'proposed'` dishes are hidden unless VITE_SHOW_PROPOSED_DISHES=true (client confirmation pending).
 */

function placeholderIllustration(dishId: string): Asset {
  return {
    id: `${dishId}-hero`,
    kind: 'illustration',
    src: null,
    status: 'placeholder',
    credit: 'Placeholder — commissioned watercolor illustration pending',
    aspect: 4 / 3,
  }
}

const ALL_DISHES: Dish[] = [
  {
    id: 'pho-trang-kim',
    order: 1,
    status: 'confirmed',
    provinceCode: '08',
    locality: {
      formerProvince: 'Hà Giang',
      formerDistrict: 'Quản Bạ',
      note: 'Post-2025 commune name still to verify (district level abolished).',
    },
    anchor: [105.05, 23.05],
    element: 'tho',
    tags: ['trang-tay'],
    assets: [placeholderIllustration('pho-trang-kim')],
  },
  {
    id: 'pho-vit-quay-cao-bang',
    order: 2,
    status: 'confirmed',
    provinceCode: '04',
    locality: {},
    anchor: [106.26, 22.67],
    element: 'hoa',
    tags: ['vit'],
    assets: [placeholderIllustration('pho-vit-quay-cao-bang')],
  },
  {
    id: 'pho-hai-san-quang-ninh',
    order: 3,
    status: 'proposed',
    provinceCode: '22',
    locality: { note: 'Proposed by the client, pending confirmation.' },
    anchor: [107.08, 20.95],
    element: 'thuy',
    tags: ['hai-san'],
    assets: [placeholderIllustration('pho-hai-san-quang-ninh')],
  },
  {
    id: 'pho-ha-noi',
    order: 4,
    status: 'confirmed',
    provinceCode: '01',
    locality: {},
    anchor: [105.85, 21.03],
    element: 'kim',
    heritage: 'national-ich',
    tags: ['bo'],
    assets: [placeholderIllustration('pho-ha-noi')],
  },
  {
    id: 'pho-cuon-truc-bach',
    order: 5,
    status: 'confirmed',
    provinceCode: '01',
    locality: { note: 'Ngũ Xã / Trúc Bạch area; current ward name after the 2025 reform still to verify.' },
    anchor: [105.84, 21.05],
    element: 'moc',
    tags: ['cuon'],
    assets: [placeholderIllustration('pho-cuon-truc-bach')],
  },
  {
    id: 'pho-nam-dinh',
    order: 6,
    status: 'confirmed',
    provinceCode: '37',
    locality: { formerProvince: 'Nam Định' },
    anchor: [106.17, 20.42],
    element: 'tho',
    heritage: 'national-ich',
    tags: ['bo'],
    assets: [placeholderIllustration('pho-nam-dinh')],
  },
  {
    id: 'pho-hue',
    order: 7,
    status: 'confirmed',
    provinceCode: '46',
    locality: { note: 'Distinct local style to be confirmed with sources (content brief, open question 4).' },
    anchor: [107.59, 16.46],
    element: 'thuy',
    tags: [],
    assets: [placeholderIllustration('pho-hue')],
  },
  {
    id: 'pho-kho-pleiku',
    order: 8,
    status: 'confirmed',
    provinceCode: '52',
    locality: { note: 'Pleiku, Gia Lai (Gia Lai merged with Bình Định in 2025).' },
    anchor: [108.0, 13.98],
    element: 'tho',
    tags: ['kho'],
    assets: [placeholderIllustration('pho-kho-pleiku')],
  },
  {
    id: 'pho-sai-gon',
    order: 9,
    status: 'confirmed',
    provinceCode: '79',
    locality: {},
    anchor: [106.7, 10.78],
    element: 'moc',
    tags: ['bo'],
    assets: [placeholderIllustration('pho-sai-gon')],
  },
]

/** Preview flag for proposed dishes (e.g. `VITE_SHOW_PROPOSED_DISHES=true npm run dev`). */
export const SHOW_PROPOSED_DISHES = import.meta.env.VITE_SHOW_PROPOSED_DISHES === 'true'

/** Every dish in the registry, including proposed ones (for tooling / checks). */
export const allDishes: readonly Dish[] = ALL_DISHES

/** Dishes shown on the site, in journey order. */
export const dishes: readonly Dish[] = ALL_DISHES.filter(
  (d) => d.status === 'confirmed' || SHOW_PROPOSED_DISHES,
).sort((a, b) => a.order - b.order)

export type DishId = (typeof ALL_DISHES)[number]['id']

export function getDish(id: string): Dish | undefined {
  return dishes.find((d) => d.id === id)
}

/** Visible dishes grouped by province code. */
export const dishesByProvince: ReadonlyMap<string, readonly Dish[]> = dishes.reduce((m, d) => {
  m.set(d.provinceCode, [...(m.get(d.provinceCode) ?? []), d])
  return m
}, new Map<string, Dish[]>())

/** Display number of a visible dish in the journey ("01", "02", …). */
export function dishNumber(dish: Dish): string {
  return String(dishes.indexOf(dish) + 1).padStart(2, '0')
}

const EARTH_RADIUS_KM = 6371

const rad = (deg: number) => (deg * Math.PI) / 180

/** Great-circle (haversine) distance between two dishes' anchors, rounded to km — same maths as
 *  d3.geoDistance, kept dependency-free so d3-geo stays in the lazy map chunk. Never typed by hand. */
export function distanceKm(a: Dish, b: Dish): number {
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
