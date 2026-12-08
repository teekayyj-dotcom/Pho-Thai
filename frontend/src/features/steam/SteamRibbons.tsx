import { useId, useRef } from 'react'

import { EASE, gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { RIBBON_SETS, type RibbonSet, type RibbonSetName } from './ribbons'

export interface SteamRibbonsProps {
  /** A named set from ribbons.ts, or custom path data. */
  set?: RibbonSetName | RibbonSet
  /**
   * - `intro`: draws in on load (time-based), then travels and releases as the trigger scrolls away (hero).
   * - `scrub`: draw in → travel → release, all scrubbed by scroll through the trigger (dividers).
   * - `settle`: draws in on scroll, then thins and fades out (outro).
   */
  mode?: 'intro' | 'scrub' | 'settle'
  /** ScrollTrigger trigger; defaults to the SVG itself. */
  trigger?: React.RefObject<HTMLElement | null>
  /** Unique id prefix for ScrollTriggers (CLAUDE.md §8: every trigger has an id). */
  id: string
  className?: string
  preserveAspectRatio?: string
  /** Delay (s) before the intro draw-in. */
  delay?: number
}

/**
 * The signature motif: warm-white noodle/steam ribbons. Each strand is a steam-coloured core with a
 * faint steam-shadow underlay (so white reads on cream paper), both fading at the ends.
 * Motion: DrawSVG draw-in/travel/release + a slow MorphSVG undulation, staggered so it reads as silk.
 * Reduced motion: fully drawn and still.
 */
export function SteamRibbons({
  set = 'hero',
  mode = 'intro',
  trigger,
  id,
  className,
  preserveAspectRatio = 'xMidYMid meet',
  delay = 0.4,
}: SteamRibbonsProps) {
  const ribbons = typeof set === 'string' ? RIBBON_SETS[set] : set
  const rootRef = useRef<SVGSVGElement>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const paths = gsap.utils.toArray<SVGPathElement>('[data-ribbon]', root)
      const triggerEl = trigger?.current ?? root
      const strandDelay = (_: number, el: Element) => Number((el as SVGPathElement).dataset.index) * 0.16

      const mm = gsap.matchMedia()
      mm.add({ motion: MOTION_QUERIES.motion, reduce: MOTION_QUERIES.reduce }, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.set(paths, { drawSVG: '0% 100%', opacity: 1 })
          return
        }

        if (mode === 'intro') {
          gsap.fromTo(
            paths,
            { drawSVG: '0% 0%' },
            { drawSVG: '0% 100%', duration: 2.8, ease: EASE.revealSoft, delay, stagger: strandDelay },
          )
          gsap.fromTo(
            paths,
            { drawSVG: '0% 100%' },
            {
              drawSVG: '100% 100%',
              ease: 'none',
              immediateRender: false,
              stagger: (i, el) => strandDelay(i, el) * 0.4,
              scrollTrigger: {
                id: `${id}-release`,
                trigger: triggerEl,
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            },
          )
        } else {
          const tl = gsap.timeline({
            scrollTrigger: {
              id: `${id}-draw`,
              trigger: triggerEl,
              start: 'top 85%',
              end: mode === 'settle' ? 'bottom 30%' : 'bottom 15%',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          })
          tl.fromTo(paths, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', ease: 'sine.out', duration: 1, stagger: strandDelay })
          if (mode === 'scrub') {
            tl.to(paths, { drawSVG: '100% 100%', ease: 'sine.in', duration: 1, stagger: strandDelay }, '+=0.35')
          } else {
            tl.to(paths, { drawSVG: '55% 100%', opacity: 0, ease: 'sine.inOut', duration: 1.2, stagger: strandDelay }, '+=0.2')
          }
        }

        // Ambient silk: slow undulation between the two shape keys, paused while off-screen.
        const loops = paths.map((p) => {
          const i = Number(p.dataset.index)
          return gsap.to(p, {
            morphSVG: p.dataset.alt ?? p.getAttribute('d') ?? '',
            duration: 9 + (i % 4) * 1.4,
            ease: EASE.ambient,
            yoyo: true,
            repeat: -1,
            delay: -i * 1.1,
            paused: true,
          })
        })
        ScrollTrigger.create({
          id: `${id}-ambient`,
          trigger: triggerEl,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => loops.forEach((l) => (self.isActive ? l.resume() : l.pause())),
        })
      })
    },
    { scope: rootRef, dependencies: [ribbons, mode, id, delay] },
  )

  return (
    <svg
      ref={rootRef}
      viewBox={ribbons.viewBox}
      preserveAspectRatio={preserveAspectRatio}
      className={cn('pointer-events-none overflow-visible', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {ribbons.strands.map((s, i) => (
          <g key={i}>
            <linearGradient id={`${uid}-core-${i}`} gradientUnits="userSpaceOnUse" {...s.grad}>
              <stop offset="0" style={{ stopColor: 'var(--color-steam)' }} stopOpacity="0" />
              <stop offset="0.14" style={{ stopColor: 'var(--color-steam)' }} stopOpacity={s.weight} />
              <stop offset="0.8" style={{ stopColor: 'var(--color-steam)' }} stopOpacity={s.weight} />
              <stop offset="1" style={{ stopColor: 'var(--color-steam)' }} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-edge-${i}`} gradientUnits="userSpaceOnUse" {...s.grad}>
              <stop offset="0" style={{ stopColor: 'var(--color-steam-shadow)' }} stopOpacity="0" />
              <stop offset="0.16" style={{ stopColor: 'var(--color-steam-shadow)' }} stopOpacity="0.85" />
              <stop offset="0.78" style={{ stopColor: 'var(--color-steam-shadow)' }} stopOpacity="0.7" />
              <stop offset="1" style={{ stopColor: 'var(--color-steam-shadow)' }} stopOpacity="0" />
            </linearGradient>
          </g>
        ))}
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {ribbons.strands.map((s, i) => (
          <g key={i}>
            <path
              data-ribbon=""
              data-index={i}
              data-alt={s.alt}
              d={s.d}
              stroke={`url(#${uid}-edge-${i})`}
              strokeWidth={s.width + 1.6}
            />
            <path
              data-ribbon=""
              data-index={i}
              data-alt={s.alt}
              d={s.d}
              stroke={`url(#${uid}-core-${i})`}
              strokeWidth={s.width}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}
