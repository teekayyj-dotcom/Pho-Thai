import { useTranslation } from 'react-i18next'

import { ELEMENT_TOKEN, LangText, type PhoStyle, styleNumber, useStyleText } from '@/content'

type Heading = 'h3' | 'h4' | 'h5'

/** Compact style card: number · bowl part, name, kicker. Used where the full page is linked to (Explore). */
export function StyleSummary({ style, headingAs: H = 'h4' }: { style: PhoStyle; headingAs?: Heading }) {
  const { t } = useTranslation('map')
  const text = useStyleText()(style.id)
  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-center gap-2 text-label font-medium tracking-[0.08em] text-ink-soft tabular-nums">
        <span
          aria-hidden="true"
          className="inline-block size-2 rounded-full"
          style={{ background: `var(--color-${ELEMENT_TOKEN[style.element]})` }}
        />
        {t('journey.styleNumber', { n: styleNumber(style) })} · {t(`parts.${style.part}.name`)}
      </p>
      <H lang="vi" className="font-display text-3xl leading-[1.1] text-ink">
        {text.name}
      </H>
      <p className="text-ink-soft">
        <LangText text={text.kicker} />
      </p>
    </div>
  )
}
