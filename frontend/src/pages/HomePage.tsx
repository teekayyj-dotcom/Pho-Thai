import { useParams } from 'react-router-dom'

import { ExploreSection } from '@/sections/ExploreSection'
import { HeroSection } from '@/sections/HeroSection'
import { IntroSection } from '@/sections/IntroSection'
import { JourneySection } from '@/sections/JourneySection'
import { OutroSection } from '@/sections/OutroSection'

/** `/:lang` — the whole journey: hero → intro → map journey → explore → outro (architecture §4.2). */
export function HomePage() {
  const { lang = 'en' } = useParams()

  return (
    <>
      <HeroSection />
      <IntroSection />
      <JourneySection />
      <ExploreSection />
      <OutroSection lang={lang} />
    </>
  )
}
