import type { ArchipelagoId } from './geo'

/**
 * Vietnam's offshore archipelagos — ALWAYS rendered and labelled as Vietnamese territory
 * (CLAUDE.md §4.5, architecture §6.1). Geometry comes from src/assets/geo/archipelagos.topo.json.
 * Anchors are approximate label positions [lon, lat]; labels are i18n keys in the `map` namespace.
 */
export const ARCHIPELAGOS = [
  { id: 'hoang-sa', parentProvince: '48', i18nKey: 'map:hoangSa', anchor: [112.0, 16.5] },
  { id: 'truong-sa', parentProvince: '56', i18nKey: 'map:truongSa', anchor: [114.0, 10.0] },
] as const satisfies readonly {
  id: ArchipelagoId
  parentProvince: string
  i18nKey: string
  anchor: readonly [number, number]
}[]
