import { useTranslation } from 'react-i18next'

import { LAT_NORTH, LAT_SOUTH } from './chapters'
import { useJourney } from './JourneyContext'

const TICKS = [23, 20, 17, 14, 11]

/** Decorative latitude rail (aria-hidden). The journey driver moves the marker and readout. */
export function LatitudeRail() {
  const { t } = useTranslation('map')
  const { railMarkerRef, railReadoutRef } = useJourney()
  const pct = (lat: number) => `${(((LAT_NORTH - lat) / (LAT_NORTH - LAT_SOUTH)) * 100).toFixed(2)}%`

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-5 z-(--z-hud) hidden h-[58vh] -translate-y-1/2 md:block"
    >
      <div className="absolute inset-y-0 right-0 w-px bg-ink/20" />
      {TICKS.map((lat) => (
        <div key={lat} className="absolute right-0 flex items-center gap-2" style={{ top: pct(lat) }}>
          <span className="text-[0.65rem] whitespace-nowrap text-ink-soft tabular-nums">{t('journey.latitude', { value: lat })}</span>
          <span className="h-px w-2 bg-ink/30" />
        </div>
      ))}
      <div ref={railMarkerRef} className="absolute right-0 flex items-center gap-2" style={{ top: '0%' }}>
        <span
          ref={railReadoutRef}
          className="-translate-y-1/2 rounded-full bg-paper/85 px-2 py-0.5 text-[0.7rem] font-medium whitespace-nowrap text-jade-deep tabular-nums"
        />
        <span className="-translate-y-1/2 translate-x-[3.5px] size-2 rounded-full border border-jade-deep bg-steam" />
      </div>
    </div>
  )
}
