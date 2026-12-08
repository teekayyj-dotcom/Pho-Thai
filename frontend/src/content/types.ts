/** Content model — docs/architecture.md §9.2. */

export type Lang = 'en' | 'th' | 'vi'

/** Ngũ hành (five elements): Kim, Mộc, Thủy, Hỏa, Thổ. */
export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'

/** [longitude, latitude] in degrees. */
export type LonLat = [number, number]

export type DishTag = 'bo' | 'ga' | 'vit' | 'hai-san' | 'kho' | 'cuon' | 'trang-tay'

export interface Asset {
  id: string
  kind: 'illustration' | 'photo' | 'video' | 'texture'
  /** Import URL once the file exists; `null` while the asset is still a placeholder. */
  src: string | null
  status: 'placeholder' | 'commissioned' | 'final'
  /** Artist / photographer and licence. */
  credit: string
  /** Final aspect ratio (width / height) so placeholders reserve the right box. */
  aspect: number
  /** e.g. ['bangkok'] → requires review.noReligiousRoyalSymbols (§9.4). */
  depicts?: string[]
  review?: { noSmoke: boolean; noBamboo: boolean; noReligiousRoyalSymbols?: boolean; reviewer: string }
}

export interface Dish {
  /** Stable id, also the key in content/locales/{lng}/dishes.json. */
  id: string
  /** Journey order, north → south (§9.1). */
  order: number
  status: 'confirmed' | 'proposed'
  /** Official 2025 province code = TopoJSON feature id. */
  provinceCode: string
  /** Merger context (2025 reform). Display text lives in dishes.json `place`. */
  locality: { formerProvince?: string; formerDistrict?: string; note?: string }
  /** Approximate pin position of the locality; steam-trail waypoint; transit distance. */
  anchor: LonLat
  element: Element
  /** Only Phở Hà Nội and Phở Nam Định — see architecture §9.3. */
  heritage?: 'national-ich'
  tags: DishTag[]
  assets: Asset[]
}
