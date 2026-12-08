import { Dialog as DialogPrimitive } from 'radix-ui'
import { useRef, useState } from 'react'

import { BrandLockup } from '@/components/brand/BrandLockup'
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog'
import { SteamRibbons, Wash } from '@/features/steam'
import { chooseLanguage, suggestLanguage, type AppLanguage } from '@/i18n'
import { EASE, gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { LANGUAGE_OPTIONS } from './languages'

/**
 * Gentle staggered reveal of the gate content. A child of the portalled dialog content, so it only
 * runs once the content is really in the DOM.
 */
function GateReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_QUERIES.motion, () => {
        gsap.from('[data-gate-reveal]', {
          opacity: 0,
          y: 14,
          duration: 1.4,
          ease: EASE.revealSoft,
          stagger: 0.12,
          delay: 0.2,
        })
      })
    },
    { scope: ref },
  )
  return <div ref={ref}>{children}</div>
}

type LanguageGateProps = {
  onChosen: (lng: AppLanguage) => void
}

/**
 * First-visit language chooser: a modal dialog (focus trapped, aria-modal) over watercolor paper
 * with a little silky steam. Three options in lockup order; `navigator.language` only pre-highlights
 * one (and gives it initial focus) — the visitor still confirms.
 */
export function LanguageGate({ onChosen }: LanguageGateProps) {
  const [suggested] = useState(suggestLanguage)
  const [pending, setPending] = useState<AppLanguage | null>(null)
  const suggestedRef = useRef<HTMLButtonElement>(null)

  async function handleChoose(lng: AppLanguage) {
    if (pending) return
    setPending(lng)
    await chooseLanguage(lng)
    onChosen(lng)
  }

  return (
    <div className="relative min-h-svh overflow-hidden">
      {/* Paper scene behind the dialog (decorative) */}
      <Wash id="gate-jade" tone="jade" play="mount" origin="30% 30%" strength={0.55} className="-top-[10%] -left-[15%] h-[70%] w-[70%]" />
      <Wash id="gate-peach" tone="peach" play="mount" origin="70% 70%" strength={0.5} className="-right-[12%] -bottom-[12%] h-[65%] w-[60%]" />
      <SteamRibbons
        id="gate-ribbons"
        set="divider"
        mode="intro"
        delay={0.6}
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-[58%] h-[22vh] w-full opacity-90"
      />

      <Dialog open modal>
        <DialogPortal>
          <DialogOverlay className="bg-paper/20 supports-backdrop-filter:backdrop-blur-[1px]" />
          <DialogPrimitive.Content
            aria-describedby="gate-prompt"
            onEscapeKeyDown={(e) => e.preventDefault()}
            onPointerDownOutside={(e) => e.preventDefault()}
            onInteractOutside={(e) => e.preventDefault()}
            onOpenAutoFocus={(e) => {
              e.preventDefault()
              suggestedRef.current?.focus()
            }}
            className="fixed top-1/2 left-1/2 z-(--z-gate) w-[min(92vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-steam/75 px-6 py-10 text-center shadow-paper ring-1 ring-ink/10 outline-none backdrop-blur-md sm:px-12 sm:py-12"
          >
            <GateReveal>
            <div data-gate-reveal className="flex justify-center">
              <BrandLockup size="md" />
            </div>

            <DialogPrimitive.Title
              data-gate-reveal
              className="mt-9 font-display text-3xl leading-[1.3] font-normal text-ink sm:text-4xl"
            >
              {LANGUAGE_OPTIONS.map((o, i) => (
                <span key={o.lng}>
                  {i > 0 && (
                    <span aria-hidden="true" className="mx-2 text-copper">
                      ·
                    </span>
                  )}
                  <span lang={o.lng}>{o.hello}</span>
                </span>
              ))}
            </DialogPrimitive.Title>

            <p id="gate-prompt" data-gate-reveal className="mt-3 text-sm text-ink-soft">
              {LANGUAGE_OPTIONS.map((o, i) => (
                <span key={o.lng}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  <span lang={o.lng}>{o.prompt}</span>
                </span>
              ))}
            </p>

            <ul data-gate-reveal className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {LANGUAGE_OPTIONS.map((o) => {
                const isSuggested = o.lng === suggested
                return (
                  <li key={o.lng} className="sm:flex-1">
                    <button
                      ref={isSuggested ? suggestedRef : undefined}
                      type="button"
                      lang={o.lng}
                      disabled={pending !== null}
                      aria-current={isSuggested ? 'true' : undefined}
                      onClick={() => void handleChoose(o.lng)}
                      className={cn(
                        'group flex w-full items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-left ring-1 transition-[background-color,box-shadow,color] duration-500 ease-(--ease-silk) disabled:cursor-wait sm:flex-col sm:items-center sm:justify-center sm:px-3 sm:py-5 sm:text-center',
                        'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-jade-deep',
                        isSuggested
                          ? 'bg-copper-deep text-steam ring-copper-deep hover:bg-ink'
                          : 'bg-paper/70 text-ink ring-ink/12 hover:bg-paper-deep hover:ring-ink/20',
                        pending === o.lng && 'opacity-80',
                      )}
                    >
                      <span className="font-display text-xl leading-snug">{o.label}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'text-[0.65rem] font-semibold tracking-[0.16em]',
                          isSuggested ? 'text-steam/80' : 'text-ink-soft',
                        )}
                      >
                        {o.code}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            </GateReveal>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </div>
  )
}
