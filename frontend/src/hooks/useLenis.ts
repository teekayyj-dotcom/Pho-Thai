import Lenis from 'lenis'

import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

let current: Lenis | null = null

/** The active Lenis instance, or null (reduced motion / not mounted). */
export function getLenis(): Lenis | null {
  return current
}

/** Scroll to a y position, through Lenis when it is active. */
export function scrollToY(y: number, immediate = true): void {
  if (current) current.scrollTo(y, { immediate, force: true })
  else window.scrollTo({ top: y, behavior: 'auto' })
}

/**
 * Smooth scroll (architecture §7.1): Lenis driven by the GSAP ticker, created only while motion is
 * allowed (gsap.matchMedia reverts it if the user switches to reduced motion). Mount once, near the root.
 */
export function useLenis(): void {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_QUERIES.motion, () => {
      const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9, anchors: true })
      current = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      return () => {
        gsap.ticker.remove(tick)
        gsap.ticker.lagSmoothing(500, 33)
        lenis.destroy()
        if (current === lenis) current = null
      }
    })
  })
}
