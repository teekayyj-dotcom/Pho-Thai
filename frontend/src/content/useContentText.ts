import { useTranslation } from 'react-i18next'

export interface StyleTopic {
  label: string
  body: string
}

export interface StyleText {
  name: string
  kicker: string
  lede: string
  topics: StyleTopic[]
  alt: { hero: string }
}

export interface StopText {
  name: string
  place: string
  kicker: string
  lede: string
}

/** Localized text of a phở style (namespace `styles`, src/content/locales/{lng}/styles.json). */
export function useStyleText() {
  const { t } = useTranslation('styles')
  return (id: string): StyleText => t(id as 'pho-ha-noi', { returnObjects: true }) as unknown as StyleText
}

/** Localized text of a map stop (namespace `stops`, src/content/locales/{lng}/stops.json). */
export function useStopText() {
  const { t } = useTranslation('stops')
  return (id: string): StopText => t(id as 'ha-noi', { returnObjects: true }) as unknown as StopText
}
