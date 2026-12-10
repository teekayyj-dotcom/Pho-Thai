import { Suspense, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { BOWL_PARTS, stopOfStyle, stops, stopsByProvince, stylesAt, stylesByPart, useStyleText } from '@/content'
import { StyleSummary } from '@/features/journey'
import { type MapPin, useNearViewport, VietnamMap } from '@/features/map'
import { useIsDesktop } from '@/hooks/useJourneyBreakpoint'

const HIGHLIGHT = [...stopsByProvince.keys()]
const PINS: MapPin[] = stops.map((s) => ({ id: s.id, anchor: s.anchor }))

const linkClass =
  'text-jade-deep underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none'

/** Selected province: the phở styles read at its stop, or a "none yet" note. */
function ProvinceDetails({ code, headingId, onNavigate }: { code: string; headingId?: string; onNavigate?: () => void }) {
  const { t } = useTranslation('map')
  const list = (stopsByProvince.get(code) ?? []).flatMap(stylesAt)
  return (
    <div className="flex flex-col gap-6">
      {headingId ? (
        <h3 id={headingId} lang="vi" className="font-display text-3xl text-ink">
          {t(`provinces.${code}` as 'provinces.01')}
        </h3>
      ) : null}
      {list.length ? (
        list.map((style) => (
          <div key={style.id} className="flex flex-col gap-3 border-t border-ink/10 pt-4">
            <StyleSummary style={style} headingAs="h4" />
            <a href={`#${style.id}`} onClick={onNavigate} className={`self-start ${linkClass}`}>
              {t('explore.readChapter')}
            </a>
          </div>
        ))
      ) : (
        <p className="text-ink-soft">{t('explore.noDish')}</p>
      )}
    </div>
  )
}

/** Always-present list of the ten styles by bowl part: the keyboard/screen-reader equivalent of the map.
 *  A style with a stop selects its province; the coda (no stop) links straight to its page. */
function StyleList({ selectedCode, onSelect }: { selectedCode: string | null; onSelect: (code: string) => void }) {
  const { t } = useTranslation('map')
  const styleText = useStyleText()
  const itemClass =
    'flex w-full items-baseline gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-paper-deep focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none aria-pressed:bg-paper-deep'
  return (
    <nav aria-label={t('explore.listTitle')}>
      <h3 className="text-label font-medium tracking-[0.08em] text-jade-deep">{t('explore.listTitle')}</h3>
      <div className="mt-3 grid gap-4">
        {BOWL_PARTS.map((part) => (
          <div key={part}>
            <p className="px-3 text-sm text-ink-soft">{t(`parts.${part}.name`)}</p>
            <ul className="mt-1 grid gap-0.5">
              {(stylesByPart.get(part) ?? []).map((s) => {
                const stop = stopOfStyle(s.id)
                const name = (
                  <span lang="vi" className="font-medium text-ink">
                    {styleText(s.id).name}
                  </span>
                )
                return (
                  <li key={s.id}>
                    {stop ? (
                      <button
                        type="button"
                        aria-pressed={selectedCode === stop.provinceCode}
                        onClick={() => onSelect(stop.provinceCode)}
                        className={itemClass}
                      >
                        {name}
                        <span className="text-sm text-ink-soft" lang="vi">
                          · {t(`provinces.${stop.provinceCode}` as 'provinces.01')}
                        </span>
                      </button>
                    ) : (
                      <a href={`#${s.id}`} className={itemClass}>
                        {name}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

function ExploreContent() {
  const { t } = useTranslation('map')
  const desktop = useIsDesktop()
  const mapBoxRef = useRef<HTMLDivElement>(null)
  const near = useNearViewport(mapBoxRef)
  const [selected, setSelected] = useState<string | null>(null)
  const select = (code: string | null) => setSelected(code)
  const pins = useMemo(() => PINS, [])

  return (
    <>
      <header className="max-w-prose">
        <p className="text-label font-medium tracking-[0.08em] text-jade-deep">{t('explore.eyebrow')}</p>
        <h2 id="explore-title" className="mt-2 font-display text-chapter text-ink">
          {t('explore.title')}
        </h2>
        <p className="mt-4 text-body text-ink-soft">{t('explore.intro')}</p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div
          ref={mapBoxRef}
          className="relative h-[78svh] min-h-[28rem] overflow-hidden rounded-2xl border border-ink/10 bg-paper/40 lg:h-[min(84svh,880px)]"
        >
          {near ? (
            <VietnamMap
              mode="explore"
              highlightCodes={HIGHLIGHT}
              pins={pins}
              selectedCode={selected}
              onSelect={select}
            />
          ) : null}
        </div>

        {desktop ? (
          <aside
            aria-labelledby="explore-panel-title"
            className="flex max-h-[min(84svh,880px)] flex-col gap-6 overflow-y-auto rounded-2xl border border-ink/10 bg-paper-deep/60 p-6"
          >
            <h3 id="explore-panel-title" className="sr-only">
              {t('explore.panelTitle')}
            </h3>
            {selected ? (
              <>
                <ProvinceDetails code={selected} headingId="explore-selected-title" />
                <Button variant="outline" className="self-start" onClick={() => select(null)}>
                  {t('explore.clear')}
                </Button>
              </>
            ) : (
              <p className="text-ink-soft">{t('explore.prompt')}</p>
            )}
            <div className="border-t border-ink/10 pt-6">
              <StyleList selectedCode={selected} onSelect={select} />
            </div>
          </aside>
        ) : (
          <>
            <StyleList selectedCode={selected} onSelect={select} />
            <Sheet open={selected !== null} onOpenChange={(open) => !open && select(null)}>
              <SheetContent side="bottom" className="max-h-[80svh] overflow-y-auto bg-paper px-5 pb-8">
                {selected ? (
                  <>
                    <SheetHeader className="px-0">
                      <SheetTitle lang="vi" className="font-display text-3xl text-ink">
                        {t(`provinces.${selected}` as 'provinces.01')}
                      </SheetTitle>
                      <SheetDescription className="sr-only">{t('explore.panelTitle')}</SheetDescription>
                    </SheetHeader>
                    <ProvinceDetails code={selected} onNavigate={() => select(null)} />
                  </>
                ) : null}
              </SheetContent>
            </Sheet>
          </>
        )}
      </div>
    </>
  )
}

/** Explore mode: any of the 34 provinces by pointer, touch or keyboard; the journey's stop provinces highlighted. */
export function ExploreSection() {
  return (
    <section id="explore" aria-labelledby="explore-title" className="px-4 py-24 lg:px-[6vw]">
      <Suspense fallback={<div className="min-h-[60svh]" />}>
        <ExploreContent />
      </Suspense>
    </section>
  )
}
