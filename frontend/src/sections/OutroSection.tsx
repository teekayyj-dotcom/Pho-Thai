import { useRef } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { CountryOverviewMap } from '@/features/map'
import { Dewdrop, SteamRibbons, Wash } from '@/features/steam'
import { EASE, gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

/**
 * Outro: the steam settles. Heritage note with the exact approved wording (architecture §9.3),
 * credits/data-source link to About, the whole-country map frame (incl. Hoàng Sa & Trường Sa),
 * and a last ribbon that thins and fades out.
 */
export function OutroSection({ lang }: { lang: string }) {
  const { t } = useTranslation()
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.from('[data-outro-reveal]', {
          opacity: 0,
          y: 20,
          duration: 1.6,
          ease: EASE.reveal,
          stagger: 0.14,
          scrollTrigger: { id: 'outro-reveal', trigger: rootRef.current, start: 'top 65%', once: true },
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <section ref={rootRef} id="outro" aria-labelledby="outro-title" className="relative overflow-hidden py-28 md:py-40">
      <Wash id="outro-jade" tone="jade" origin="40% 50%" strength={0.45} className="top-[10%] -left-[18%] h-[80%] w-[60%]" />
      <SteamRibbons
        id="outro-ribbons"
        set="rising"
        mode="settle"
        trigger={rootRef}
        preserveAspectRatio="xMidYMax meet"
        className="absolute right-[4%] bottom-0 h-full w-[38%] max-w-md opacity-90 md:right-[10%]"
      />

      <div className="relative mx-auto grid max-w-[90rem] gap-16 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-7">
          <p data-outro-reveal="" className="label">
            {t('outro.kicker')}
          </p>
          <h2 id="outro-title" data-outro-reveal="" className="mt-4 text-chapter leading-[1.08]">
            {t('outro.title')}
          </h2>
          <p data-outro-reveal="" className="mt-6 max-w-[52ch] text-lede text-ink-soft">
            {t('outro.body')}
          </p>
          <div data-outro-reveal="" className="mt-12 max-w-md">
            <CountryOverviewMap />
          </div>
        </div>

        <aside
          data-outro-reveal=""
          aria-labelledby="heritage-label"
          className="self-end rounded-2xl bg-steam/70 p-7 shadow-paper ring-1 ring-ink/10 backdrop-blur-sm md:col-span-5 md:p-9"
        >
          <p id="heritage-label" className="label flex items-center gap-2.5">
            <Dewdrop size={12} />
            {t('heritage.label')}
          </p>
          <p className="mt-4 font-display text-xl leading-snug text-ink md:text-2xl">
            <Trans i18nKey="heritage.nationalIch" components={{ vi: <span lang="vi" /> }} />
          </p>
          <p className="mt-3 text-ink-soft">{t('heritage.unescoDossier')}</p>
          <p className="mt-5 text-xs text-ink-soft">{t('heritage.source')}</p>
        </aside>
      </div>

      <div className="relative mx-auto mt-20 flex max-w-[90rem] flex-wrap items-center gap-x-8 gap-y-4 px-5 md:px-10">
        <Link
          to={`/${lang}/about`}
          className="inline-flex items-center rounded-full bg-copper-deep px-6 py-3 text-sm font-medium text-steam no-underline transition-colors duration-500 hover:bg-ink"
        >
          {t('outro.credits')}
        </Link>
        <a href="#hero" className="text-sm font-medium text-jade-deep underline decoration-jade-deep/30 hover:decoration-jade-deep">
          {t('outro.backToTop')}
        </a>
      </div>
    </section>
  )
}
