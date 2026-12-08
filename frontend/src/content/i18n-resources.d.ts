import type dishes from './locales/en/dishes.json'
import type map from './locales/en/map.json'

/** Registers the editorial namespaces' key shapes with i18next (see src/i18n/i18next.d.ts). */
declare global {
  interface PhoContentResources {
    dishes: typeof dishes
    map: typeof map
  }
}

export {}
