import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { type CameraState, lerpCamera, useMapCamera, useMapContext } from '@/features/map'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { MOTION_QUERIES } from '@/lib/motion'

import { chapters, LAT_NORTH, LAT_SOUTH } from './chapters'
import { useJourney } from './JourneyContext'

interface Beat {
  el: HTMLElement
  kind: 'intro' | 'chapter' | 'overview' | 'finale'
  stopId: string | null
  /** Position along the stop sequence: chapter i → i, the sea overview → i + 0.5. */
  dishFloat: number
  lat: number
  state: CameraState
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1)
const sineInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2

/**
 * Scroll orchestration (renders nothing). Reads the chapter beats (`[data-beat]`) from the journey
 * container, maps the scroll position piecewise onto them (like the reference's camera path), and
 * drives the map camera, the steam trail (DrawSVG), the latitude rail and the active chapter.
 *
 * Motion: one smoothed scalar (lerped on the GSAP ticker) drives everything, so scrolling down and
 * back up is fully reversible with no stuck states. Reduced motion: the camera jumps to the nearest
 * beat with a 150 ms crossfade; trails appear fully drawn.
 */
export function JourneyDriver() {
  const { frame } = useMapContext()
  const cam = useMapCamera()
  const { containerRef, stageRef, trailRef, railMarkerRef, railReadoutRef, setActiveStopId } = useJourney()
  const { t } = useTranslation('map')
  const activeRef = useRef<string | null>(null)

  useGSAP(
    () => {
      const formatLat = (lat: number) => t('journey.latitude', { value: lat.toFixed(2) })
      const container = containerRef.current
      const trail = trailRef.current
      if (!container) return

      const archBounds = frame.archipelagos.map((a) => a.bounds)
      const stateFor = (el: HTMLElement): CameraState => {
        const kind = el.dataset.beatKind
        if (kind === 'chapter') {
          const stop = chapters.find((d) => d.id === el.dataset.stopId)
          return stop ? cam.frameProvinces([stop.provinceCode]) : cam.home()
        }
        if (kind === 'overview') {
          const from = chapters.find((d) => d.id === el.dataset.fromId)
          const to = chapters.find((d) => d.id === el.dataset.toId)
          const codes = [from?.provinceCode, to?.provinceCode].filter((c): c is string => c !== undefined)
          const b = codes.length ? cam.provinceBounds(codes) : null
          const all = b ? [b, ...archBounds] : archBounds
          return cam.frameBounds(
            [
              [Math.min(...all.map((x) => x[0][0])), Math.min(...all.map((x) => x[0][1]))],
              [Math.max(...all.map((x) => x[1][0])), Math.max(...all.map((x) => x[1][1]))],
            ],
            { fill: 0.9 },
          )
        }
        return cam.home()
      }

      const beats: Beat[] = Array.from(container.querySelectorAll<HTMLElement>('[data-beat]')).map((el) => ({
        el,
        kind: (el.dataset.beatKind ?? 'chapter') as Beat['kind'],
        stopId: el.dataset.beatKind === 'chapter' ? (el.dataset.stopId ?? null) : null,
        dishFloat: Number(el.dataset.dishFloat ?? 0),
        lat: Number(el.dataset.lat ?? LAT_NORTH),
        state: stateFor(el),
      }))
      if (beats.length < 2) return

      // One paused DrawSVG tween per trail segment; progress is set directly from scroll.
      const segTweens = trail
        ? Array.from(trail.querySelectorAll<SVGGElement>('[data-seg]')).map((g) => ({
            g,
            tween: gsap.fromTo(
              g.querySelectorAll('path'),
              { drawSVG: '0% 0%' },
              { drawSVG: '0% 100%', ease: 'none', duration: 1, paused: true },
            ),
          }))
        : []

      // Each beat holds from "its top reaches the viewport top" to "its bottom reaches the viewport
      // bottom"; the camera travels between holds, i.e. while the transit interludes scroll past.
      let starts: number[] = []
      let ends: number[] = []
      const measure = () => {
        const vh = window.innerHeight
        starts = []
        ends = []
        beats.forEach(({ el }) => {
          const top = el.getBoundingClientRect().top + window.scrollY
          starts.push(top)
          ends.push(Math.max(top, top + el.offsetHeight - vh))
        })
      }
      const rawFloat = (y: number) => {
        const last = beats.length - 1
        if (y <= ends[0]) return 0
        for (let i = 0; i < last; i++) {
          if (y <= ends[i]) return i
          if (y < starts[i + 1]) {
            const span = starts[i + 1] - ends[i]
            return i + (span > 0 ? (y - ends[i]) / span : 1)
          }
        }
        return last
      }

      const setActive = (f: number) => {
        const id = beats[Math.round(f)]?.stopId ?? null
        if (id !== activeRef.current) {
          activeRef.current = id
          setActiveStopId(id)
        }
      }
      const setRail = (lat: number) => {
        const marker = railMarkerRef.current
        if (marker) marker.style.top = `${(clamp01((LAT_NORTH - lat) / (LAT_NORTH - LAT_SOUTH)) * 100).toFixed(2)}%`
        const readout = railReadoutRef.current
        if (readout) readout.textContent = formatLat(lat)
      }
      const setTrail = (dishFloat: number, discrete: boolean) => {
        segTweens.forEach(({ g, tween }, j) => {
          const p = clamp01(dishFloat - j)
          tween.progress(discrete ? (p >= 0.5 ? 1 : 0) : p)
          g.style.opacity = String(1 - 0.85 * clamp01(dishFloat - j - 1))
        })
      }

      /** Render the journey at a fractional beat position. */
      const render = (f: number, discrete = false) => {
        const i = Math.min(Math.max(Math.floor(f), 0), beats.length - 2)
        const te = discrete ? Math.round(f - i) : sineInOut(clamp01(f - i))
        const a = beats[i]
        const b = beats[i + 1]
        cam.camera.apply(lerpCamera(a.state, b.state, te))
        setTrail(a.dishFloat + (b.dishFloat - a.dishFloat) * te, discrete)
        setRail(a.lat + (b.lat - a.lat) * te)
        setActive(f)
      }

      const mm = gsap.matchMedia()
      mm.add(MOTION_QUERIES, (ctx) => {
        const reduce = Boolean(ctx.conditions?.reduce)
        measure()
        let target = rawFloat(window.scrollY)
        let current = target

        if (reduce) {
          let shown = Math.round(target)
          render(shown, true)
          const st = ScrollTrigger.create({
            id: 'journey-camera',
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            invalidateOnRefresh: true,
            onRefresh: () => {
              measure()
              shown = Math.round(rawFloat(window.scrollY))
              render(shown, true)
            },
            onUpdate: () => {
              const next = Math.round(rawFloat(window.scrollY))
              if (next === shown) return
              shown = next
              const stage = stageRef.current
              if (!stage) return render(shown, true)
              gsap
                .timeline()
                .to(stage, { opacity: 0.4, duration: 0.075, ease: 'none' })
                .call(() => render(shown, true))
                .to(stage, { opacity: 1, duration: 0.075, ease: 'none' })
            },
          })
          return () => st.kill()
        }

        render(current)
        const st = ScrollTrigger.create({
          id: 'journey-camera',
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          invalidateOnRefresh: true,
          onRefresh: () => {
            measure()
            target = rawFloat(window.scrollY)
          },
          onUpdate: () => {
            target = rawFloat(window.scrollY)
          },
        })
        // Smooth follow (the "scrub" feel): ease the rendered position toward the scroll position.
        const tick = (_time: number, deltaTime: number) => {
          const diff = target - current
          if (Math.abs(diff) < 0.0005) {
            if (current !== target) {
              current = target
              render(current)
            }
            return
          }
          current += diff * (1 - Math.exp(-deltaTime / 140))
          render(current)
        }
        gsap.ticker.add(tick)
        return () => {
          gsap.ticker.remove(tick)
          st.kill()
        }
      })
    },
    { dependencies: [frame, cam, t], revertOnUpdate: true },
  )

  return null
}
