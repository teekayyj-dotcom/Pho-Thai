import { useRef } from 'react'

import { EASE, gsap, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'
import { cn } from '@/lib/utils'

const TONES = {
  jade: 'var(--color-jade-wash)',
  peach: 'var(--color-peach)',
  broth: 'var(--color-broth)',
} as const

export interface WashProps {
  tone?: keyof typeof TONES
  /** Mask origin, e.g. '30% 40%'. */
  origin?: string
  /** `view`: bleeds in when scrolled into view; `mount`: on first render. */
  play?: 'view' | 'mount'
  /** Peak opacity of the pigment. */
  strength?: number
  id: string
  className?: string
}

/**
 * Watercolor wash (placeholder until painted WebP washes arrive): layered soft pigment blooms that
 * "bleed in" through an animated radial mask (mask-size 0 → 140%, 1.6 s, power1.out).
 * Reduced motion: shown at its final state.
 */
export function Wash({ tone = 'jade', origin = '50% 50%', play = 'view', strength = 0.5, id, className }: WashProps) {
  const ref = useRef<HTMLDivElement>(null)
  const c = TONES[tone]

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add({ motion: MOTION_QUERIES.motion, reduce: MOTION_QUERIES.reduce }, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.set(el, { '--wash': '140%' })
          return
        }
        gsap.fromTo(
          el,
          { '--wash': '0%' },
          {
            '--wash': '140%',
            duration: 1.8,
            ease: EASE.reveal,
            scrollTrigger: play === 'view' ? { id: `${id}-wash`, trigger: el, start: 'top 80%', once: true } : undefined,
          },
        )
      })
    },
    { scope: ref, dependencies: [play, id] },
  )

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn('pointer-events-none absolute', className)}
      style={
        {
          '--wash': '140%',
          opacity: strength,
          backgroundImage: [
            `radial-gradient(38% 44% at 42% 46%, color-mix(in oklab, ${c} 90%, transparent), transparent 72%)`,
            `radial-gradient(30% 26% at 64% 38%, color-mix(in oklab, ${c} 70%, transparent), transparent 70%)`,
            `radial-gradient(26% 32% at 30% 66%, color-mix(in oklab, ${c} 60%, transparent), transparent 70%)`,
            `radial-gradient(48% 40% at 54% 58%, color-mix(in oklab, ${c} 40%, transparent), transparent 75%)`,
          ].join(','),
          maskImage: `radial-gradient(circle at ${origin}, black 0, black calc(var(--wash) * 0.45), transparent var(--wash))`,
          WebkitMaskImage: `radial-gradient(circle at ${origin}, black 0, black calc(var(--wash) * 0.45), transparent var(--wash))`,
          filter: 'blur(6px)',
        } as React.CSSProperties
      }
    />
  )
}
