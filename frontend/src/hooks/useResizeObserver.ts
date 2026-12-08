import { type RefObject, useLayoutEffect, useState } from 'react'

export interface Size {
  width: number
  height: number
}

/** Content-box size of an element, rounded to whole px (memo-friendly for map projections). */
export function useResizeObserver<T extends Element>(ref: RefObject<T | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = (w: number, h: number) => {
      const width = Math.round(w)
      const height = Math.round(h)
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }))
    }
    const rect = el.getBoundingClientRect()
    update(rect.width, rect.height)
    const ro = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width, entry.contentRect.height)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])

  return size
}
