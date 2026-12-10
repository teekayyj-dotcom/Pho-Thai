import { distanceKm, type LonLat, type Stop, stops } from '@/content'

/** Journey chapters = map stops in north → south order; each opens one or more phở style pages. */
export const chapters: readonly Stop[] = stops

export interface JourneySegment {
  index: number
  from: Stop
  to: Stop
  /** Great-circle distance between anchors (computed, never typed by hand). */
  km: number
  /** Nam Định → Sài Gòn: the camera pulls back over the East Sea to frame Hoàng Sa and Trường Sa. */
  viaSea: boolean
}

/** The long leg south is drawn over the East Sea (Biển Đông) rather than across the land. */
const SEA_LEG: readonly [string, string] = ['nam-dinh', 'sai-gon']

export const segments: readonly JourneySegment[] = chapters.slice(1).map((to, i) => {
  const from = chapters[i]
  return {
    index: i,
    from,
    to,
    km: distanceKm(from, to),
    viaSea: from.id === SEA_LEG[0] && to.id === SEA_LEG[1],
  }
})

/** Steam-trail waypoints over the East Sea for the Nam Định → Sài Gòn transit, per layout
 *  (west of Hainan, then offshore of the central coast, rounding Phan Thiết into Sài Gòn). */
export const SEA_WAYPOINTS: Record<'landscape' | 'portrait', LonLat[]> = {
  landscape: [
    [107.6, 18.7],
    [110.2, 15.9],
    [110.0, 12.4],
    [108.5, 10.3],
  ],
  portrait: [
    [107.4, 18.8],
    [109.6, 15.9],
    [109.7, 12.4],
    [108.4, 10.4],
  ],
}

/** Latitude rail extent: Lũng Cú (north) → Mũi Cà Mau (south). */
export const LAT_NORTH = 23.39
export const LAT_SOUTH = 8.6
