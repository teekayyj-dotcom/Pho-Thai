import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { useDishText } from '@/content'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

import type { JourneySegment } from './chapters'

const easeOutQuad = (p: number) => 1 - (1 - p) * (1 - p)

/**
 * Interlude between two chapters: "from → to" and a km counter driven by scroll (decorative).
 * The Huế → Pleiku transit is also a camera beat that frames Hoàng Sa and Trường Sa.
 */
export function TransitBlock({ segment }: { segment: JourneySegment }) {
  const { t } = useTranslation('map')
  const dishText = useDishText()
  const rootRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_QUERIES.motion, () => {
        const counter = counterRef.current
        if (!counter) return
        const set = (p: number) => {
          counter.textContent = String(Math.round(segment.km * easeOutQuad(p)))
        }
        const st = ScrollTrigger.create({
          id: `journey-transit-${segment.index}`,
          trigger: rootRef.current,
          start: 'top 85%',
          end: 'center center',
          onUpdate: (self) => set(self.progress),
        })
        set(st.progress)
      })
      // Reduced motion: the final value rendered below stays as is.
    },
    { scope: rootRef, dependencies: [segment.km] },
  )

  const beat = segment.viaSea
    ? {
        'data-beat': '',
        'data-beat-kind': 'overview',
        'data-from-id': segment.from.id,
        'data-to-id': segment.to.id,
        'data-dish-float': String(segment.index + 0.5),
        'data-lat': String((segment.from.anchor[1] + segment.to.anchor[1]) / 2),
      }
    : {}

  return (
    <div
      ref={rootRef}
      {...beat}
      aria-hidden="true"
      className={`flex items-center px-4 lg:px-[6vw] ${segment.viaSea ? 'h-[130svh]' : 'h-[80svh]'}`}
    >
      <div className="rounded-xl bg-paper/80 px-5 py-4">
        <p className="text-label font-medium tracking-[0.08em] text-ink-soft" lang="vi">
          {t('journey.transit', { from: dishText.get(segment.from.id).name, to: dishText.get(segment.to.id).name })}
        </p>
        <p className="mt-1 font-display text-5xl text-husk-gold tabular-nums">
          <span ref={counterRef}>{segment.km}</span> <span className="text-2xl">{t('journey.km')}</span>
        </p>
        <p className="mt-1 text-sm text-ink-soft">{segment.viaSea ? t('journey.transitSea') : t('journey.transitNote')}</p>
      </div>
    </div>
  )
}
