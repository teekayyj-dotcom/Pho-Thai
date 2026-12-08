import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { BrandLockup } from '@/components/brand/BrandLockup'

const YEAR = new Date().getFullYear()

export function SiteFooter({ lang }: { lang: string }) {
  const { t } = useTranslation()
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-5 py-10 text-sm text-ink-soft md:flex-row md:items-center md:justify-between md:px-10">
        <BrandLockup size="sm" />
        <p className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span>{t('footer.rights', { year: YEAR })}</span>
          <span>{t('footer.artNote')}</span>
          <Link to={`/${lang}/about`} className="text-jade-deep underline decoration-jade-deep/30 hover:decoration-jade-deep">
            {t('nav.about')}
          </Link>
        </p>
      </div>
    </footer>
  )
}
