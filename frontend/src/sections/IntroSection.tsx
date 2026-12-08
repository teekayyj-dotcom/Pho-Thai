import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { SteamRibbons } from '@/features/steam'
import { gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'
import { parseLangRuns, segmentWords, stripLangTags } from '@/lib/text'

/**
 * Intro: a sticky statement revealed word by word as you scroll (CSS sticky + scrub, no pin).
 * Words come from Intl.Segmenter, so Thai is split by words, never by characters. The container
 * keeps the full sentence in a screen-reader-only copy; the word pieces are aria-hidden.
 */
export function IntroSection() {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage ?? 'en'
  const rootRef = useRef<HTMLElement>(null)
  const statement = t('intro.statement')

  const pieces = useMemo(
    () =>
      parseLangRuns(statement).flatMap((run, r) =>
        segmentWords(run.text, run.lang ?? lang).map((seg, i) => ({ ...seg, lang: run.lang, key: `${r}-${i}` })),
      ),
    [statement, lang],
  )

  useGSAP(
    () => {
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const mm = gsap.matchMedia()
      mm.add({ motion: MOTION_QUERIES.motion, reduce: MOTION_QUERIES.reduce }, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.set(words, { opacity: 1 })
          return
        }
        gsap
          .timeline({
            scrollTrigger: {
              id: 'intro-words',
              trigger: rootRef.current,
              start: 'top 35%',
              end: 'bottom bottom',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.12, duration: 0.6 })
      })
    },
    { scope: rootRef, dependencies: [statement, lang] },
  )

  return (
    <section ref={rootRef} id="intro" aria-labelledby="intro-kicker" className="relative h-[260svh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <SteamRibbons
          id="intro-ribbons"
          set="divider"
          mode="scrub"
          trigger={rootRef}
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-[8svh] h-[18svh] w-full"
        />
        <div className="relative mx-auto w-full max-w-[90rem] px-5 md:px-10">
          <h2 id="intro-kicker" className="label mb-8 font-sans">
            {t('intro.kicker')}
          </h2>
          <p className="max-w-[26ch] font-display text-statement font-normal text-ink md:max-w-[30ch]">
            {/* Full sentence for assistive tech (aria-label is not allowed on a paragraph) */}
            <span className="sr-only">{stripLangTags(statement)}</span>
            {pieces.map((p) =>
              p.isWord ? (
                <span key={p.key} data-word="" aria-hidden="true" lang={p.lang} className="inline-block">
                  {p.text}
                </span>
              ) : (
                <span key={p.key} aria-hidden="true">
                  {p.text}
                </span>
              ),
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
