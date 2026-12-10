import { useTranslation } from 'react-i18next'

import { ELEMENT_TOKEN, LangText, type Stop, styleNumber, stylesAt, useStopText, useStyleText } from '@/content'

import { StylePage } from './StylePage'

/**
 * One map stop: a camera beat that holds the province while its panel and then its phở style pages
 * scroll over the sticky map. The beat spans the whole section, so the camera stays put until the
 * last page has passed.
 */
export function StopBeat({ stop, index }: { stop: Stop; index: number }) {
  const { t } = useTranslation('map')
  const text = useStopText()(stop.id)
  const styleText = useStyleText()
  const headingId = `stop-${stop.id}-title`
  const here = stylesAt(stop)

  return (
    <section
      id={`stop-${stop.id}`}
      aria-labelledby={headingId}
      data-chapter-id={`stop-${stop.id}`}
      data-beat=""
      data-beat-kind="chapter"
      data-stop-id={stop.id}
      data-dish-float={index}
      data-lat={stop.anchor[1]}
      className="scroll-mt-16"
    >
      <div className="flex min-h-[115svh] items-start px-4 pt-[54svh] pb-[8svh] lg:items-center lg:px-[6vw] lg:pt-[18svh]">
        <div className="journey-panel flex w-full max-w-[30rem] flex-col gap-4 rounded-2xl border border-ink/10 bg-paper/92 p-6 shadow-paper lg:p-8">
          <p className="flex items-center gap-2 text-label font-medium tracking-[0.08em] text-ink-soft tabular-nums">
            <span
              aria-hidden="true"
              className="inline-block size-2 rounded-full"
              style={{ background: `var(--color-${ELEMENT_TOKEN[stop.element]})` }}
            />
            {t('journey.stopNumber', { n: String(index + 1).padStart(2, '0') })}
          </p>
          <div>
            <h3 id={headingId} lang="vi" className="font-display text-chapter text-ink">
              {text.name}
            </h3>
            <p className="mt-2 text-ink-soft">
              <LangText text={text.place} />
            </p>
          </div>
          <p className="text-lede text-ink">
            <LangText text={text.kicker} />
          </p>
          <p className="text-body text-ink-soft">
            <LangText text={text.lede} />
          </p>
          <nav aria-label={t('journey.stylesHere')} className="border-t border-ink/10 pt-4">
            <p className="text-label font-medium tracking-[0.08em] text-jade-deep">{t('journey.stylesHere')}</p>
            <ul className="mt-2 grid gap-1">
              {here.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="inline-flex items-baseline gap-3 rounded text-ink underline-offset-4 hover:text-jade-deep hover:underline focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none"
                  >
                    <span className="text-sm text-ink-soft tabular-nums" aria-hidden="true">
                      {styleNumber(s)}
                    </span>
                    <span lang="vi">{styleText(s.id).name}</span>
                    <span className="text-sm text-ink-soft">· {t(`parts.${s.part}.name`)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {here.map((s) => (
        <StylePage key={s.id} style={s} />
      ))}
    </section>
  )
}
