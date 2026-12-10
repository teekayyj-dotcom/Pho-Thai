import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { ELEMENT_TOKEN, LangText, type PhoStyle, styleNumber, useStyleText } from '@/content'
import { EASE, gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'
import { stripLangTags } from '@/lib/text'

import { BowlDiagram } from './BowlDiagram'

type Heading = 'h3' | 'h4'

const easeOut = (p: number) => 1 - (1 - p) * (1 - p)

/**
 * One phở style as a full page that opens over the held map.
 *
 * Motion (no-preference only): the paper sheet opens as a widening circle of steam from where the
 * camera frames the stop (right of the panels on desktop, upper band on mobile), driven directly by
 * scroll so it reverses cleanly; inside, three layers drift at different speeds — the element wash
 * (slowest), the large number (fastest), the illustration — while the text reads at scroll speed.
 * Reduced motion: the sheet is simply there, nothing moves.
 */
export function StylePage({ style, headingAs: H = 'h4' }: { style: PhoStyle; headingAs?: Heading }) {
  const { t } = useTranslation('map')
  const text = useStyleText()(style.id)
  const rootRef = useRef<HTMLElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const headingId = `${style.id}-title`
  const accent = `var(--color-${ELEMENT_TOKEN[style.element]})`
  const number = styleNumber(style)
  const hero = style.assets.find((a) => a.kind === 'photo' || a.kind === 'illustration')

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MOTION_QUERIES.motion, desktop: MOTION_QUERIES.desktop }, (ctx) => {
        const root = rootRef.current
        const sheet = sheetRef.current
        if (!ctx.conditions?.motion || !root || !sheet) return
        const desktop = Boolean(ctx.conditions.desktop)

        // Opening: circle centre in sheet coordinates, measured on every refresh.
        let cx = 0
        let cy = 0
        let rMax = 0
        const measure = () => {
          const w = sheet.offsetWidth
          const vh = window.innerHeight
          cx = w * (desktop ? 0.7 : 0.5)
          cy = vh * (desktop ? 0.42 : 0.3)
          rMax = Math.hypot(Math.max(cx, w - cx), Math.max(cy, vh - cy)) * 1.08
        }
        const open = (p: number) => {
          if (p >= 1) sheet.style.clipPath = 'none'
          else sheet.style.clipPath = `circle(${(rMax * easeOut(Math.max(p, 0))).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`
        }
        measure()
        const opener = ScrollTrigger.create({
          id: `style-open-${style.id}`,
          trigger: sheet,
          start: 'top bottom',
          end: 'top 12%',
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            measure()
            open(self.progress)
          },
          onUpdate: (self) => open(self.progress),
        })
        open(opener.progress)

        // Parallax layers across the whole page travel.
        const travel = { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true }
        gsap.fromTo(
          '.style-wash',
          { yPercent: -18 },
          { yPercent: 18, ease: 'none', scrollTrigger: { ...travel, id: `style-wash-${style.id}` } },
        )
        gsap.fromTo(
          '.style-numeral',
          { yPercent: 45 },
          { yPercent: -45, ease: 'none', scrollTrigger: { ...travel, id: `style-numeral-${style.id}` } },
        )
        gsap.fromTo(
          '.style-figure',
          { y: 48 },
          { y: -48, ease: 'none', scrollTrigger: { ...travel, id: `style-figure-${style.id}` } },
        )

        // Text settles in once the page is open.
        gsap.from('.style-reveal', {
          opacity: 0,
          y: 28,
          duration: 1.2,
          ease: EASE.reveal,
          stagger: 0.12,
          scrollTrigger: { id: `style-reveal-${style.id}`, trigger: sheet, start: 'top 45%', once: true },
        })

        return () => {
          sheet.style.clipPath = ''
        }
      })
    },
    { scope: rootRef, dependencies: [style.id] },
  )

  return (
    <article
      ref={rootRef}
      id={style.id}
      aria-labelledby={headingId}
      data-chapter-id={style.id}
      className="scroll-mt-16 py-[16svh]"
    >
      <div ref={sheetRef} className="relative overflow-clip bg-paper shadow-paper">
        {/* parallax layers (decorative) */}
        <div
          aria-hidden="true"
          className="style-wash pointer-events-none absolute -top-[20%] -right-[25%] h-[90%] w-[85%] rounded-full opacity-30 blur-3xl"
          style={{ background: `radial-gradient(closest-side, ${accent}, transparent)` }}
        />
        <span
          aria-hidden="true"
          className="style-numeral pointer-events-none absolute top-[8svh] right-[4vw] font-display text-[min(38vw,22rem)] leading-none text-ink/[0.05] tabular-nums select-none"
        >
          {number}
        </span>

        <div className="relative mx-auto grid min-h-svh max-w-6xl content-center gap-10 px-5 py-[14svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-16 lg:px-[6vw]">
          <div className="flex max-w-[68ch] flex-col gap-5">
            <div className="style-reveal flex items-center gap-4">
              <BowlDiagram part={style.part} accent={accent} />
              <p className="flex flex-col text-label font-medium tracking-[0.08em] text-ink-soft tabular-nums">
                <span>{t('journey.styleNumber', { n: number })}</span>
                <span className="text-jade-deep">{t(`parts.${style.part}.name`)}</span>
              </p>
            </div>

            <div className="style-reveal">
              <H id={headingId} lang="vi" className="font-display text-chapter text-ink">
                {text.name}
              </H>
              <p className="mt-3 text-lede text-ink">
                <LangText text={text.kicker} />
              </p>
            </div>

            {style.heritage === 'national-ich' ? (
              <p className="style-reveal self-start rounded-full border border-jade-deep/30 bg-jade-wash/30 px-3 py-1 text-label text-jade-deep">
                {t('heritage.nationalIch')}
              </p>
            ) : null}

            <p className="style-reveal text-body text-ink-soft">
              <LangText text={text.lede} />
            </p>

            <dl className="style-reveal grid gap-5 border-t border-ink/10 pt-5">
              {text.topics.map((topic) => (
                <div key={topic.label}>
                  <dt className="text-label font-medium tracking-[0.08em] text-jade-deep">
                    <LangText text={topic.label} />
                  </dt>
                  <dd className="mt-1 text-body text-ink">
                    <LangText text={topic.body} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {hero ? (
            <figure className="style-figure m-0 self-center">
              {hero.src && hero.status !== 'placeholder' ? (
                <img
                  src={hero.src}
                  srcSet={hero.srcSet}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  width={800}
                  height={Math.round(800 / hero.aspect)}
                  alt={stripLangTags(text.alt.hero)}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded-2xl object-cover shadow-paper"
                  style={{ aspectRatio: hero.aspect }}
                />
              ) : (
                <div
                  role="img"
                  aria-label={stripLangTags(text.alt.hero)}
                  className="flex w-full items-center justify-center rounded-2xl border border-dashed border-ink/20 bg-paper-deep/80 p-6 text-center text-sm text-ink-soft"
                  style={{ aspectRatio: hero.aspect }}
                >
                  {t('illustrationPending')}
                </div>
              )}
            </figure>
          ) : null}
        </div>
      </div>
    </article>
  )
}
