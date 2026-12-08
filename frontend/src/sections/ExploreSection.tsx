import { Suspense, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { dishes, dishesByProvince, LangText, useDishText } from '@/content'
import { DishCard } from '@/features/journey'
import { type MapPin, useNearViewport, VietnamMap } from '@/features/map'
import { useIsDesktop } from '@/hooks/useJourneyBreakpoint'

const HIGHLIGHT = [...dishesByProvince.keys()]
const PINS: MapPin[] = dishes.map((d) => ({ id: d.id, anchor: d.anchor }))

/** Selected province: its featured dishes, or a "none yet" note. */
function ProvinceDetails({ code, headingId, onNavigate }: { code: string; headingId?: string; onNavigate?: () => void }) {
  const { t } = useTranslation('map')
  const list = dishesByProvince.get(code) ?? []
  return (
    <div className="flex flex-col gap-6">
      {headingId ? (
        <h3 id={headingId} lang="vi" className="font-display text-3xl text-ink">
          {t(`provinces.${code}` as 'provinces.01')}
        </h3>
      ) : null}
      {list.length ? (
        list.map((d) => (
          <div key={d.id} className="flex flex-col gap-3 border-t border-ink/10 pt-4">
            <DishCard dish={d} variant="compact" headingAs="h4" />
            <a
              href={`#dish-${d.id}`}
              onClick={onNavigate}
              className="self-start text-jade-deep underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none"
            >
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

/** Always-present list of featured dishes: the keyboard/screen-reader equivalent of the map. */
function DishList({ selectedCode, onSelect }: { selectedCode: string | null; onSelect: (code: string) => void }) {
  const { t } = useTranslation('map')
  const dishText = useDishText()
  return (
    <nav aria-label={t('explore.listTitle')}>
      <h3 className="text-label font-medium tracking-[0.08em] text-jade-deep">{t('explore.listTitle')}</h3>
      <ul className="mt-3 grid gap-1">
        {dishes.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              aria-pressed={selectedCode === d.provinceCode}
              onClick={() => onSelect(d.provinceCode)}
              className="flex w-full flex-col items-start rounded-lg px-3 py-2 text-left hover:bg-paper-deep focus-visible:ring-2 focus-visible:ring-jade-deep focus-visible:outline-none aria-pressed:bg-paper-deep"
            >
              <span lang="vi" className="font-medium text-ink">
                {dishText.get(d.id).name}
              </span>
              <span className="text-sm text-ink-soft">
                <LangText text={dishText.get(d.id).place} />
              </span>
            </button>
          </li>
        ))}
      </ul>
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
              <DishList selectedCode={selected} onSelect={select} />
            </div>
          </aside>
        ) : (
          <>
            <DishList selectedCode={selected} onSelect={select} />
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

/** Explore mode: any of the 34 provinces by pointer, touch or keyboard; dish provinces highlighted. */
export function ExploreSection() {
  return (
    <section id="explore" aria-labelledby="explore-title" className="px-4 py-24 lg:px-[6vw]">
      <Suspense fallback={<div className="min-h-[60svh]" />}>
        <ExploreContent />
      </Suspense>
    </section>
  )
}
