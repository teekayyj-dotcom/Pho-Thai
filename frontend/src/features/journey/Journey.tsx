import { Fragment, lazy, Suspense, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BOWL_PARTS, CODA_STYLE_ID, getStyle, styleNumber, stylesByPart, useStyleText } from '@/content'
import { useNearViewport } from '@/features/map'
import { EASE, gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

import { chapters, LAT_NORTH, LAT_SOUTH, segments } from './chapters'
import { JourneyContext, type JourneyContextValue } from './JourneyContext'
import { LatitudeRail } from './LatitudeRail'
import { StopBeat } from './StopBeat'
import { StylePage } from './StylePage'
import { TransitBlock } from './TransitBlock'

const JourneyStage = lazy(() => import('./JourneyStage'))

const coda = getStyle(CODA_STYLE_ID)

/**
 * The map journey: a sticky watercolor map stage with stop chapters scrolling over it, north → south.
 * At each stop, the phở style pages open over the held map; phở chay closes the journey over the
 * whole country. The map module loads when the journey approaches the viewport.
 */
export function Journey() {
  const { t } = useTranslation('map')
  const styleText = useStyleText()
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<SVGGElement>(null)
  const railMarkerRef = useRef<HTMLDivElement>(null)
  const railReadoutRef = useRef<HTMLSpanElement>(null)
  const [activeStopId, setActiveStopId] = useState<string | null>(null)
  const near = useNearViewport(containerRef)

  const ctx = useMemo<JourneyContextValue>(
    () => ({ activeStopId, setActiveStopId, containerRef, stageRef, trailRef, railMarkerRef, railReadoutRef }),
    [activeStopId],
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
                <p className="text-label font-medium tracking-[0.08em] text-ink-soft">{t('journey.partsTitle')}</p>
                <div className="mt-3 grid gap-4">
                  {BOWL_PARTS.map((part) => (
                    <div key={part} className="border-t border-ink/10 pt-3">
                      <p className="font-medium text-jade-deep">{t(`parts.${part}.name`)}</p>
                      <p className="text-sm text-ink-soft">{t(`parts.${part}.body`)}</p>
                      <ol className="mt-2 grid gap-1 text-sm">
                        {(stylesByPart.get(part) ?? []).map((s) => (
                          <li key={s.id}>
                            <a
                              href={`#${s.id}`}
                              className="inline-flex gap-3 rounded text-ink underline-offset-4 hover:text-jade-deep hover:underline focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none"
                            >
                              <span className="text-ink-soft tabular-nums" aria-hidden="true">
                                {styleNumber(s)}
                              </span>
                              <span lang="vi">{styleText(s.id).name}</span>
                            </a>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              </nav>
            </div>
          </header>

          {chapters.map((stop, i) => {
            const seg = segments[i]
            return (
              <Fragment key={stop.id}>
                <StopBeat stop={stop} index={i} />
                {seg ? <TransitBlock segment={seg} /> : null}
              </Fragment>
            )
          })}

          {/* Finale: the camera pulls back to the whole country; phở chay closes the journey. */}
          <div data-beat="" data-beat-kind="finale" data-dish-float={chapters.length - 1} data-lat={LAT_SOUTH}>
            <div className="flex h-[80svh] items-end px-4 pb-[6svh] lg:items-center lg:px-[6vw] lg:pb-0">
              <p className="journey-panel max-w-[30rem] rounded-xl bg-paper/88 px-5 py-4 text-lede text-ink">
                {t('journey.codaNote')}
              </p>
            </div>
            {coda ? <StylePage style={coda} headingAs="h3" /> : null}
            <div aria-hidden="true" className="h-[30svh]" />
          </div>
        </div>
      </div>
    </JourneyContext>
  )
}
