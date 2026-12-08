import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

export interface BrandLockupProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = {
  sm: { mark: 'text-[1.65rem]', en: 'text-[0.6rem]', sub: 'text-[0.62rem]', gap: 'gap-2.5' },
  md: { mark: 'text-4xl', en: 'text-[0.68rem]', sub: 'text-xs', gap: 'gap-3' },
  lg: { mark: 'text-6xl md:text-7xl', en: 'text-xs', sub: 'text-sm', gap: 'gap-4' },
} as const

/**
 * Typographic placeholder for the logo lockup (architecture §5.3): "Phở" in Playfair Display,
 * the English line as primary, Thai and Vietnamese lines smaller. The lockup is identical in every
 * UI language. Replace the inside of this component with the logo SVG when it arrives.
 */
export function BrandLockup({ size = 'md', className }: BrandLockupProps) {
  const { t } = useTranslation()
  const s = SIZES[size]
  const line = (lng: 'en' | 'th' | 'vi') => t('brand.line', { lng })

  return (
    <span className={cn('inline-flex items-center text-ink', s.gap, className)}>
      <span lang="vi" className={cn('font-display leading-[1.1] font-medium italic', s.mark)}>
        {t('brand.wordmark', { lng: 'en' })}
      </span>
      <span aria-hidden="true" className="h-[1.6em] w-px self-center bg-ink/15" />
      <span className="flex flex-col leading-tight">
        <span lang="en" className={cn('font-sans font-semibold tracking-[0.14em] uppercase', s.en)}>
          {line('en')}
        </span>
        <span className={cn('font-sans text-ink-soft', s.sub)}>
          <span lang="th">{line('th')}</span>
          <span aria-hidden="true" className="mx-1.5 text-ink/30">·</span>
          <span lang="vi">{line('vi')}</span>
        </span>
      </span>
    </span>
  )
}
