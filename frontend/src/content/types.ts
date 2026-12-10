/** Content model — docs/architecture.md §9.2. */

export type Lang = 'en' | 'th' | 'vi'

/** Ngũ hành (five elements): Kim, Mộc, Thủy, Hỏa, Thổ. */
export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'

/** [longitude, latitude] in degrees. */
export type LonLat = [number, number]

/** The three parts of a bowl — the organising frame of the phở styles. */
export type BowlPart = 'nuoc-dung' | 'an-kem' | 'banh-pho'

export interface Asset {
  id: string
  kind: 'illustration' | 'photo' | 'video' | 'texture'
  /** Import URL once the file exists; `null` while the asset is still a placeholder. */
  src: string | null
  /** Responsive candidates (`url 800w, url 1600w`) when several widths were exported. */
  srcSet?: string
  status: 'placeholder' | 'commissioned' | 'final'
  /** Artist / photographer and licence. */
  credit: string
  /** Final aspect ratio (width / height) so placeholders reserve the right box. */
  aspect: number
  /** e.g. ['bangkok'] → requires review.noReligiousRoyalSymbols (§9.4). */
  depicts?: string[]
  review?: { noSmoke: boolean; noBamboo: boolean; noReligiousRoyalSymbols?: boolean; reviewer: string }
}

/** A stop of the map journey: one province, where one or more phở styles open as pages. */
export interface Stop {
  /** Stable id, also the key in content/locales/{lng}/stops.json. */
  id: string
  /** Official 2025 province code = TopoJSON feature id. */
  provinceCode: string
  /** Merger context (2025 reform). Display text lives in stops.json `place`. */
  locality: { formerProvince?: string; formerDistrict?: string; note?: string }
  /** Approximate pin position of the locality; steam-trail waypoint; transit distance. */
  anchor: LonLat
  /** Accent of the province wash on the map. */
  element: Element
  /** Phở styles read at this stop, in page order. */
  styleIds: string[]
}

/** A phở style: one page of the journey, classed by the part of the bowl it changes. */
export interface PhoStyle {
  /** Stable id, also the key in content/locales/{lng}/styles.json and the page anchor (#id). */
  id: string
  part: BowlPart
  element: Element
  /** Only Phở Hà Nội and Phở Nam Định — see architecture §9.3. */
  heritage?: 'national-ich'
  assets: Asset[]
}
