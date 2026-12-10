import type map from './locales/en/map.json'
import type stops from './locales/en/stops.json'
import type styles from './locales/en/styles.json'

/** Registers the editorial namespaces' key shapes with i18next (see src/i18n/i18next.d.ts). */
declare global {
  interface PhoContentResources {
    map: typeof map
    stops: typeof stops
    styles: typeof styles
  }
}

export {}
