/**
 * Keep the reader's place across a language switch (architecture §5.1): remember which section or
 * chapter sits at the viewport centre and how far into it, then return there after the reflow.
 * Chapters should carry `data-chapter-id`; sections fall back to their `id`.
 */
export interface ScrollAnchor {
  selector: string
  ratio: number
}

const CANDIDATES = '[data-chapter-id], main section[id]'

export function captureScrollAnchor(): ScrollAnchor | null {
  const mid = window.innerHeight / 2
  const els = Array.from(document.querySelectorAll<HTMLElement>(CANDIDATES))
  // Prefer the innermost (chapters are nested inside sections).
  for (let i = els.length - 1; i >= 0; i--) {
    const el = els[i]
    const r = el.getBoundingClientRect()
    if (r.top <= mid && r.bottom >= mid && r.height > 0) {
      const selector = el.dataset.chapterId
        ? `[data-chapter-id="${CSS.escape(el.dataset.chapterId)}"]`
        : `#${CSS.escape(el.id)}`
      return { selector, ratio: (mid - r.top) / r.height }
    }
  }
  return null
}

export function anchorScrollTop(anchor: ScrollAnchor): number | null {
  const el = document.querySelector<HTMLElement>(anchor.selector)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return window.scrollY + r.top + anchor.ratio * r.height - window.innerHeight / 2
}
