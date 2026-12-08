import { useMemo } from 'react'

import type { CameraState, FrameOptions } from './camera'
import { type Bounds, unionBounds } from './bounds'
import { useMapContext } from './MapContext'

/**
 * Zoom-to-region helpers for code running inside `<VietnamMap>`:
 * `frameProvinces(['01'])` → camera state; `flyTo(state)` animates it with GSAP.
 */
export function useMapCamera() {
  const { camera, frame } = useMapContext()

  return useMemo(() => {
    const provinceBounds = (codes: string[]): Bounds | null => {
      const feats = frame.provinces.filter((f) => codes.includes(f.id))
      return feats.length ? unionBounds(feats.map((f) => frame.path.bounds(f) as Bounds)) : null
    }
    /** Base-px span of `deg` degrees of latitude near the centre of the country. */
    const degSpan = (deg: number) => {
      const a = frame.projection([106, 16]) ?? [0, 0]
      const b = frame.projection([106, 16 + deg]) ?? [0, 0]
      return Math.abs(a[1] - b[1])
    }
    return {
      camera,
      provinceBounds,
      degSpan,
      frameBounds: (b: Bounds, opts?: FrameOptions): CameraState => camera.frame(b, opts),
      frameProvinces: (codes: string[], opts?: FrameOptions): CameraState => {
        const b = provinceBounds(codes)
        return b ? camera.frame(b, { minSpan: degSpan(2.4), ...opts }) : camera.home()
      },
      home: () => camera.home(),
      flyTo: (s: CameraState, duration?: number) => camera.tweenTo(s, { duration }),
      jumpTo: (s: CameraState) => {
        camera.kill()
        camera.apply(s)
      },
    }
  }, [camera, frame])
}
