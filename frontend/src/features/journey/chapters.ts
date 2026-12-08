import { type Dish, dishes, distanceKm, type LonLat } from '@/content'

/** Journey chapters = visible dishes in north → south order (architecture §9.1). */
export const chapters: readonly Dish[] = dishes

export interface JourneySegment {
  index: number
  from: Dish
  to: Dish
  /** Great-circle distance between anchors (computed, never typed by hand). */
  km: number
  /** Huế → Pleiku: the camera pulls back over the East Sea to frame Hoàng Sa and Trường Sa. */
  viaSea: boolean
  /** No transit interlude between two dishes of the same province (Phở Hà Nội → Phở cuốn Trúc Bạch). */
  showTransit: boolean
}

export const segments: readonly JourneySegment[] = chapters.slice(1).map((to, i) => {
  const from = chapters[i]
  return {
    index: i,
    from,
    to,
    km: distanceKm(from, to),
    viaSea: from.provinceCode === '46' && to.provinceCode === '52',
    showTransit: from.provinceCode !== to.provinceCode,
  }
})

/** Steam-trail waypoints over the East Sea for the Huế → Pleiku transit, per layout. */
export const SEA_WAYPOINTS: Record<'landscape' | 'portrait', LonLat[]> = {
  landscape: [
    [110.4, 16.3],
    [111.0, 14.3],
  ],
  portrait: [
    [109.5, 15.9],
    [109.8, 14.6],
  ],
}

/** Latitude rail extent: Lũng Cú (north) → Mũi Cà Mau (south). */
export const LAT_NORTH = 23.39
export const LAT_SOUTH = 8.6
