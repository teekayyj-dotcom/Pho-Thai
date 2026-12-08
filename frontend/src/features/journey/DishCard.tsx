import { useTranslation } from 'react-i18next'

import { type Dish, dishNumber, ELEMENT_TOKEN, LangText, useDishText } from '@/content'
import { cn } from '@/lib/utils'

type Heading = 'h2' | 'h3' | 'h4'

/** Dish content: number, name, place (merger note), kicker, element & heritage chips, illustration, lede, topics. */
export function DishCard({
  dish,
  variant = 'chapter',
  headingAs: H = 'h3',
  headingId,
}: {
  dish: Dish
  variant?: 'chapter' | 'compact'
  headingAs?: Heading
  headingId?: string
}) {
  const { t } = useTranslation('map')
  const text = useDishText().get(dish.id)
  const hero = dish.assets.find((a) => a.kind === 'illustration')
  const accent = `var(--color-${ELEMENT_TOKEN[dish.element]})`
  const compact = variant === 'compact'

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-center gap-2 text-label font-medium tracking-[0.08em] text-ink-soft tabular-nums">
        <span aria-hidden="true" className="inline-block size-2 rounded-full" style={{ background: accent }} />
        {t('journey.chapterNumber', { n: dishNumber(dish) })}
      </p>
      <div>
        <H id={headingId} lang="vi" className={cn('font-display text-ink', compact ? 'text-3xl leading-[1.1]' : 'text-chapter')}>
          {text.name}
        </H>
        <p className="mt-2 text-ink-soft">
          <LangText text={text.place} />
        </p>
      </div>
      <p className="text-lede text-ink">
        <LangText text={text.kicker} />
      </p>

      <ul className="flex flex-wrap gap-2 text-label">
        <li className="rounded-full border border-ink/10 bg-steam/70 px-3 py-1 text-ink-soft">
          {t(`elements.${dish.element}`)}
        </li>
        {dish.heritage === 'national-ich' ? (
          <li className="rounded-full border border-jade-deep/30 bg-jade-wash/30 px-3 py-1 text-jade-deep">
            {t('heritage.nationalIch')}
          </li>
        ) : null}
        {dish.status === 'proposed' ? (
          <li className="rounded-full border border-terracotta-deep/30 px-3 py-1 text-terracotta-deep">
            {t('journey.proposed')}
          </li>
        ) : null}
      </ul>

      {!compact && hero ? (
        <figure className="m-0">
          {hero.src && hero.status !== 'placeholder' ? (
            <img
              src={hero.src}
              alt={text.alt.hero}
              loading="lazy"
              decoding="async"
              className="w-full rounded-lg"
              style={{ aspectRatio: hero.aspect }}
            />
          ) : (
            <div
              role="img"
              aria-label={text.alt.hero}
              className="flex w-full items-center justify-center rounded-lg border border-dashed border-ink/20 bg-paper-deep text-sm text-ink-soft"
              style={{ aspectRatio: hero.aspect, maxHeight: '28svh' }}
            >
              {t('illustrationPending')}
            </div>
          )}
        </figure>
      ) : null}

      {!compact ? (
        <>
          <p className="text-body text-ink-soft">
            <LangText text={text.lede} />
          </p>
          <dl className="grid gap-4 border-t border-ink/10 pt-4">
            {text.topics.map((topic) => (
              <div key={topic.label}>
                <dt className="text-label font-medium tracking-[0.08em] text-jade-deep">{topic.label}</dt>
                <dd className="mt-1 text-body text-ink">
                  <LangText text={topic.body} />
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
    </div>
  )
}
