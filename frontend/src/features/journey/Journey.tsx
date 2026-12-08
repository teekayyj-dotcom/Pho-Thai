import { Fragment, lazy, Suspense, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { LangText, useDishText } from '@/content'
import { useNearViewport } from '@/features/map'
import { EASE, gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

import { ChapterBeat } from './ChapterBeat'
import { chapters, LAT_NORTH, LAT_SOUTH, segments } from './chapters'
import { JourneyContext, type JourneyContextValue } from './JourneyContext'
import { LatitudeRail } from './LatitudeRail'
import { TransitBlock } from './TransitBlock'

const JourneyStage = lazy(() => import('./JourneyStage'))

/**
 * The map journey: a sticky watercolor map stage with dish chapters scrolling over it, north → south.
 * The map module loads when the journey approaches the viewport.
 */
export function Journey() {
  const { t } = useTranslation('map')
  const dishText = useDishText()
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<SVGGElement>(null)
  const railMarkerRef = useRef<HTMLDivElement>(null)
  const railReadoutRef = useRef<HTMLSpanElement>(null)
  const [activeDishId, setActiveDishId] = useState<string | null>(null)
  const near = useNearViewport(containerRef)

  const ctx = useMemo<JourneyContextValue>(
    () => ({ activeDishId, setActiveDishId, containerRef, stageRef, trailRef, railMarkerRef, railReadoutRef }),
    [activeDishId],
  )

  // Panels fade up as they enter (motion only; under reduced motion they are simply there).
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.utils.toArray<HTMLElement>('.journey-panel').forEach((el, i) => {
          gsap.from(el, {
            opacity: 0,
            y: 36,
            duration: 1.2,
            ease: EASE.reveal,
            scrollTrigger: { id: `journey-panel-${i}`, trigger: el, start: 'top 88%', once: true },
          })
        })
      })
    },
    { scope: containerRef },
  )

  return (
    <JourneyContext value={ctx}>
      <div ref={containerRef} className="relative">
        <div ref={stageRef} className="sticky top-0 z-(--z-stage) h-svh w-full overflow-hidden">
          {near ? (
            <Suspense fallback={null}>
              <JourneyStage />
            </Suspense>
          ) : null}
          <LatitudeRail />
        </div>

        <div className="relative z-(--z-panel) -mt-[100svh]">
          <header
            data-beat=""
            data-beat-kind="intro"
            data-dish-float="0"
            data-lat={LAT_NORTH}
            className="flex min-h-svh items-end px-4 pb-[12svh] lg:items-center lg:px-[6vw] lg:pb-0"
          >
            <div className="max-w-[30rem] rounded-2xl bg-paper/88 p-6 lg:p-8">
              <p className="text-label font-medium tracking-[0.08em] text-jade-deep">{t('journey.eyebrow')}</p>
              <h2 id="journey-title" className="mt-2 font-display text-chapter text-ink">
                {t('journey.title')}
              </h2>
              <p className="mt-4 text-body text-ink-soft">{t('journey.intro')}</p>
              <nav aria-label={t('journey.chapters')} className="mt-6">
                <ol className="grid gap-1.5 text-sm">
                  {chapters.map((d, i) => (
                    <li key={d.id}>
                      <a
                        href={`#dish-${d.id}`}
                        className="inline-flex gap-3 rounded text-ink underline-offset-4 hover:text-jade-deep hover:underline focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none"
                      >
                        <span className="text-ink-soft tabular-nums" aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span lang="vi">{dishText.get(d.id).name}</span>
                        <span className="sr-only">
                          {' — '}
                          <LangText text={dishText.get(d.id).place} />
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </header>

          {chapters.map((dish, i) => {
            const seg = segments[i]
            return (
              <Fragment key={dish.id}>
                <ChapterBeat dish={dish} index={i} />
                {seg?.showTransit ? <TransitBlock segment={seg} /> : null}
              </Fragment>
            )
          })}

          <div
            data-beat=""
            data-beat-kind="finale"
            data-dish-float={chapters.length - 1}
            data-lat={LAT_SOUTH}
            aria-hidden="true"
            className="h-[100svh]"
          />
        </div>
      </div>
    </JourneyContext>
  )
}
