import type { BowlPart } from '@/content'
import { cn } from '@/lib/utils'

/**
 * A small line drawing of a bowl in three layers — noodles, broth, toppings — with the part a style
 * changes picked out in its accent. Decorative: the part is also named in text next to it.
 */
export function BowlDiagram({ part, accent, className }: { part: BowlPart; accent: string; className?: string }) {
  const on = (p: BowlPart) => (p === part ? { stroke: accent, opacity: 1 } : { opacity: 0.32 })

  return (
    <svg viewBox="0 0 120 84" aria-hidden="true" className={cn('h-auto w-24 overflow-visible', className)} fill="none">
      {/* steam */}
      <g className="stroke-steam-shadow" strokeWidth="1.6" strokeLinecap="round">
        <path d="M46 18c-4-5 4-8 0-14" />
        <path d="M60 16c-4-5 4-8 0-14" />
        <path d="M74 18c-4-5 4-8 0-14" />
      </g>
      {/* bowl */}
      <path d="M10 36c2 24 20 40 50 40s48-16 50-40" className="fill-paper-deep stroke-ink/40" strokeWidth="1.6" />
      <path d="M44 76l2 6h28l2-6" className="stroke-ink/40" strokeWidth="1.6" />
      {/* broth — nước dùng */}
      <ellipse
        cx="60"
        cy="36"
        rx="50"
        ry="10"
        className="fill-broth/40 stroke-ink"
        strokeWidth={part === 'nuoc-dung' ? 2.4 : 1.6}
        style={part === 'nuoc-dung' ? { stroke: accent, fill: accent, fillOpacity: 0.35 } : { opacity: 0.32 }}
      />
      {/* noodles — bánh phở */}
      <g className="stroke-ink" strokeWidth={part === 'banh-pho' ? 2.2 : 1.4} strokeLinecap="round" style={on('banh-pho')}>
        <path d="M22 38c6-4 10 4 16 0s10 4 16 0 10 4 16 0 10 4 16 0 8 3 12 0" />
        <path d="M28 42c6-4 10 4 16 0s10 4 16 0 10 4 16 0 10 4 14 0" />
      </g>
      {/* toppings — thịt & ăn kèm */}
      <g className="stroke-ink" strokeWidth={part === 'an-kem' ? 2.2 : 1.4} style={on('an-kem')}>
        <path d="M36 32c4-4 12-4 16 0" />
        <path d="M54 30c4-4 12-4 16 0" />
        <path d="M72 32c4-4 12-4 16 0" />
        <circle cx="48" cy="36" r="1.6" />
        <circle cx="68" cy="35" r="1.6" />
      </g>
    </svg>
  )
}
