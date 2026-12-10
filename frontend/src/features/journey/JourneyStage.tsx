import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { ELEMENT_TOKEN, getStop } from '@/content'
import { type FocusInsets, type MapPin, VietnamMap } from '@/features/map'
import { useIsDesktop } from '@/hooks/useJourneyBreakpoint'

import { ActiveWisp } from './ActiveWisp'
import { chapters } from './chapters'
import { useJourney } from './JourneyContext'
import { JourneyDriver } from './JourneyDriver'
import { SteamTrail } from './SteamTrail'

const HIGHLIGHT = [...new Set(chapters.map((d) => d.provinceCode))]

/** Lazy chunk: the sticky map stage of the journey (map + steam trail + scroll driver). */
export default function JourneyStage() {
  const { activeStopId } = useJourney()
  const { t } = useTranslation('stops')
  const desktop = useIsDesktop()
  const active = activeStopId ? getStop(activeStopId) : undefined

  // The camera frames regions into the part of the stage not covered by chapter panels.
  const focusInsets = useMemo<FocusInsets>(
    () => (desktop ? { top: 72, left: 0.42, right: 72, bottom: 0.05 } : { top: 64, bottom: 0.48, left: 0.04, right: 0.04 }),
    [desktop],
  )

  const pins = useMemo<MapPin[]>(
    () =>
      chapters.map((d) => ({
        id: d.id,
        anchor: d.anchor,
        label: t(`${d.id}.name` as 'ha-noi.name'),
        active: d.id === activeStopId,
      })),
    [t, activeStopId],
  )
  const activeCodes = useMemo(() => (active ? [active.provinceCode] : []), [active])
  const accents = useMemo(
    () => (active ? { [active.provinceCode]: `var(--color-${ELEMENT_TOKEN[active.element]})` } : undefined),
    [active],
  )

  return (
    <VietnamMap
      mode="journey"
      highlightCodes={HIGHLIGHT}
      activeCodes={activeCodes}
      accents={accents}
      pins={pins}
      focusInsets={focusInsets}
      cameraLayer={<SteamTrail />}
    >
      <JourneyDriver />
      <ActiveWisp />
    </VietnamMap>
  )
}
