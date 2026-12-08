import { useTranslation } from 'react-i18next'

export interface DishTopic {
  label: string
  body: string
}

export interface DishText {
  name: string
  place: string
  kicker: string
  lede: string
  topics: DishTopic[]
  alt: { hero: string }
}

/** Localized editorial text of a dish (namespace `dishes`, src/content/locales/{lng}/dishes.json). */
export function useDishText() {
  const { t, i18n } = useTranslation('dishes')
  return {
    lang: i18n.resolvedLanguage ?? 'en',
    get(id: string): DishText {
      return t(id as 'pho-ha-noi', { returnObjects: true }) as unknown as DishText
    },
  }
}
