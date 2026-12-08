import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { BrandLockup } from '@/components/brand/BrandLockup'
import { LanguageSwitch } from '@/features/language-gate'
import { cn } from '@/lib/utils'

/**
 * Fixed, quiet header: lockup (home link) · chapters link (placeholder until the journey's chapter
 * index sheet exists) · EN | TH | VI. Gains a soft paper backdrop once the page scrolls.
 */
export function SiteHeader({ lang }: { lang: string }) {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-(--z-header) transition-[background-color,box-shadow,backdrop-filter] duration-700 ease-(--ease-silk)',
        scrolled ? 'bg-paper/75 shadow-[0_1px_0_0] shadow-ink/8 backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <a
        href="#main"
        className="sr-only rounded-full bg-steam px-4 py-2 text-sm text-jade-deep focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        {t('nav.skipToContent')}
      </a>
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-4 px-5 md:h-20 md:px-10">
        <Link to={`/${lang}`} aria-label={t('brand.homeLabel')} className="rounded-md no-underline">
          <BrandLockup size="sm" />
        </Link>
        <nav aria-label={t('nav.primary')} className="flex items-center gap-3 md:gap-6">
          {/* TODO(lead): replace with the chapter index Sheet once features/journey exposes chapters */}
          <a
            href="#journey"
            className="hidden text-sm font-medium text-ink-soft no-underline transition-colors duration-500 hover:text-ink sm:inline"
          >
            {t('nav.chapters')}
          </a>
          <LanguageSwitch />
        </nav>
      </div>
    </header>
  )
}
