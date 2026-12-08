import type { Dish } from '@/content'

import { DishCard } from './DishCard'

/** One dish chapter: a camera beat whose panel scrolls over the sticky map. */
export function ChapterBeat({ dish, index }: { dish: Dish; index: number }) {
  const headingId = `dish-${dish.id}-title`
  return (
    <article
      id={`dish-${dish.id}`}
      aria-labelledby={headingId}
      data-chapter-id={dish.id}
      data-beat=""
      data-beat-kind="chapter"
      data-dish-id={dish.id}
      data-dish-float={index}
      data-lat={dish.anchor[1]}
      className="flex min-h-[150svh] scroll-mt-16 items-start px-4 pt-[54svh] pb-[20svh] lg:items-center lg:px-[6vw] lg:pt-[20svh]"
    >
      <div className="journey-panel w-full max-w-[30rem] rounded-2xl border border-ink/10 bg-paper/92 p-6 shadow-paper lg:p-8">
        <DishCard dish={dish} headingId={headingId} />
      </div>
    </article>
  )
}
