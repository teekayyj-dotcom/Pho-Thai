import { useId, useRef, useState } from 'react'

import { EASE, gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { isLowEndDevice, MOTION_QUERIES, prefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { releaseFilterSlot, requestFilterSlot } from './filterBudget'

export interface WispProps {
  className?: string
  /** Seconds offset so neighbouring wisps never rise in step. */
  offset?: number
  /** Displacement strength (architecture §7.5: 12–30). */
  scale?: number
}

/**
 * Soft rising steam above the broth pot: blurred warm-white shapes pushed around by
 * feTurbulence + feDisplacementMap. Budget ≤ 2 filtered wisps on screen; off under reduced motion
 * (hidden) and on low-end devices (static unfiltered fallback).
 */
export function Wisp({ className, offset = 0, scale = 22 }: WispProps) {
  const rootRef = useRef<SVGSVGElement>(null)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [lowEnd] = useState(isLowEndDevice)
  const [filtered, setFiltered] = useState(false)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const mm = gsap.matchMedia()
      mm.add({ motion: MOTION_QUERIES.motion }, () => {
        if (lowEnd) return
        const plume = root.querySelector('[data-plume]')
        const turbulence = root.querySelector('feTurbulence')
        const displacement = root.querySelector('feDisplacementMap')

        const rise = gsap.timeline({ repeat: -1, delay: offset, paused: true })
        rise
          .fromTo(plume, { y: 40, opacity: 0 }, { y: -10, opacity: 0.9, duration: 3.4, ease: EASE.revealSoft })
          .to(plume, { y: -70, opacity: 0, duration: 4.6, ease: EASE.ambient })
        const breathe = gsap.to(turbulence, {
          attr: { baseFrequency: '0.012 0.028' },
          duration: 10,
          ease: EASE.ambient,
          yoyo: true,
          repeat: -1,
          paused: true,
        })
        const sway = gsap.to(displacement, {
          attr: { scale: scale * 1.35 },
          duration: 8,
          ease: EASE.ambient,
          yoyo: true,
          repeat: -1,
          paused: true,
        })
        const loops = [rise, breathe, sway]
        const slotId = `wisp-${uid}`

        ScrollTrigger.create({
          id: `${slotId}-budget`,
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            if (self.isActive) {
              const run = () => {
                setFiltered(true)
                loops.forEach((l) => l.resume())
              }
              if (requestFilterSlot(slotId, run)) run()
            } else {
              releaseFilterSlot(slotId)
              setFiltered(false)
              loops.forEach((l) => l.pause())
            }
          },
        })
        return () => {
          releaseFilterSlot(slotId)
          setFiltered(false)
        }
      })
    },
    { scope: rootRef, dependencies: [lowEnd, offset, scale] },
  )

  if (typeof window !== 'undefined' && prefersReducedMotion()) return null

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 160 260"
      className={cn('pointer-events-none overflow-visible', className)}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-g`} cx="50%" cy="60%" r="55%">
          <stop offset="0" style={{ stopColor: 'var(--color-steam)' }} stopOpacity="0.95" />
          <stop offset="0.55" style={{ stopColor: 'var(--color-steam)' }} stopOpacity="0.55" />
          <stop offset="1" style={{ stopColor: 'var(--color-steam)' }} stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-f`} x="-30%" y="-20%" width="160%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale={scale} xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <g data-plume="" opacity={lowEnd ? 0.7 : 0} filter={filtered ? `url(#${uid}-f)` : undefined}>
        <path
          d="M80 250 C46 214 60 170 78 140 C96 110 64 82 70 46 C74 22 92 10 96 0 C112 40 120 70 104 104 C90 136 118 168 112 204 C108 230 96 244 80 250Z"
          fill={`url(#${uid}-g)`}
        />
        <ellipse cx="64" cy="150" rx="22" ry="56" fill={`url(#${uid}-g)`} opacity="0.6" />
      </g>
    </svg>
  )
}
