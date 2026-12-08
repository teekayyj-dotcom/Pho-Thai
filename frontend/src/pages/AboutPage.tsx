import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'

import { Wash } from '@/features/steam'
import { stripLangTags } from '@/lib/text'

/** `/:lang/about` — credits, data sources and licences (placeholders until assets and data are final). */
export function AboutPage() {
  const { lang = 'en' } = useParams()
  const { t } = useTranslation()

  useEffect(() => {
    document.title = stripLangTags(t('meta.aboutTitle'))
    return () => {
      document.title = stripLangTags(t('meta.title'))
    }
  }, [t])

  return (
    <article className="relative mx-auto max-w-[90rem] px-5 pt-36 pb-28 md:px-10 md:pt-44">
      <Wash id="about-jade" tone="jade" play="mount" origin="30% 40%" strength={0.4} className="-top-[6%] -left-[20%] h-[60%] w-[70%]" />
      <div className="relative max-w-(--container-prose)">
        <h1 className="text-chapter leading-[1.08]">{t('about.title')}</h1>
        <p className="mt-6 text-lede text-ink-soft">{t('about.intro')}</p>

        <section aria-labelledby="about-credits" className="mt-16 border-t border-ink/10 pt-8">
          <h2 id="about-credits" className="label font-sans">
            {t('about.creditsTitle')}
          </h2>
          <p className="mt-4">{t('about.credits')}</p>
        </section>

        <section aria-labelledby="about-data" className="mt-12 border-t border-ink/10 pt-8">
          <h2 id="about-data" className="label font-sans">
            {t('about.dataTitle')}
          </h2>
          <p className="mt-4">{t('about.data')}</p>
        </section>

        <Link
          to={`/${lang}`}
          className="mt-16 inline-flex items-center rounded-full bg-copper-deep px-6 py-3 text-sm font-medium text-steam no-underline transition-colors duration-500 hover:bg-ink"
        >
          {t('about.back')}
        </Link>
      </div>
    </article>
  )
}
